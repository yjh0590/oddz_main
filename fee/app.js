// 화면 로직. 계산은 calc.js(window.Calc)에 있다.
(function () {
  "use strict";
  const C = window.Calc;
  const KEY_RECORDS = "mft.records";
  const KEY_CATS = "mft.categories";
  const SVG_NS = "http://www.w3.org/2000/svg";
  navigator.storage?.persist?.(); // 한 달에 한 번 여는 앱이라 브라우저가 기록을 비우지 않게 요청

  const $ = (id) => document.getElementById(id);
  const won = (n) => `${Math.round(n).toLocaleString("ko-KR")}원`;
  const signed = (n) => (n > 0 ? "+" : n < 0 ? "−" : "±") + Math.abs(Math.round(n)).toLocaleString("ko-KR");
  const monthLabel = (m) => `${m.slice(0, 4)}년 ${Number(m.slice(5))}월`;

  // ---------- 저장소 ----------
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  let records = (() => {
    try { return C.parseBackup(JSON.stringify(load(KEY_RECORDS, []))); } catch { return []; }
  })();
  let categories = load(KEY_CATS, C.DEFAULT_CATEGORIES.slice());
  if (!Array.isArray(categories) || !categories.length) categories = C.DEFAULT_CATEGORIES.slice();

  function persist() {
    try {
      localStorage.setItem(KEY_RECORDS, JSON.stringify(records));
      localStorage.setItem(KEY_CATS, JSON.stringify(categories));
    } catch (e) {
      toast("저장에 실패했습니다: " + e.message);
    }
  }

  // ---------- 상태 ----------
  const today = new Date();
  const thisMonth = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  let selected = thisMonth;

  const findRecord = (m) => records.find((r) => r.month === m);

  // ---------- 공통 DOM 도우미 ----------
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v);
    }
    for (const c of children) if (c != null) node.append(c);
    return node;
  }
  function svg(tag, attrs = {}, text) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (text != null) node.textContent = text;
    return node;
  }
  function deltaSpan(n, suffix = "") {
    if (n == null) return el("span", { class: "muted" }, "—");
    return el("span", { class: n > 0 ? "up" : n < 0 ? "down" : "" }, signed(n) + suffix);
  }
  let toastTimer;
  function toast(msg) {
    document.querySelector(".toast")?.remove();
    const t = el("div", { class: "toast", role: "status" }, msg);
    document.body.append(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 2200);
  }

  // ---------- 입력 폼 ----------
  const parseAmount = (s) => Number(String(s).replace(/[^\d]/g, "")) || 0;

  function amountRow(name, value) {
    const input = el("input", {
      class: "amount", inputmode: "numeric", placeholder: "0",
      "aria-label": `${name} 금액`, "data-cat": name,
    });
    input.value = value ? value.toLocaleString("ko-KR") : "";
    input.addEventListener("input", () => {
      const amount = parseAmount(input.value);
      input.value = amount ? amount.toLocaleString("ko-KR") : "";
      updateFormTotal();
    });
    const remove = el("button", {
      type: "button", class: "remove-cat", title: `${name} 항목 숨기기`, "aria-label": `${name} 항목 숨기기`,
      onclick: () => removeCategory(name),
    }, "×");
    return el("div", { class: "item-row" }, el("span", {}, name), input, remove);
  }

  function renderForm(extraNames = []) {
    $("month").value = selected;
    const rec = findRecord(selected);
    const names = new Set([...categories, ...Object.keys(rec?.items ?? {}), ...extraNames]);
    $("items").replaceChildren(...Array.from(names, (name) => amountRow(name, rec?.items?.[name])));
    $("memo").value = rec?.memo ?? "";
    $("paid").checked = rec?.paid ?? false;
    $("delete").hidden = !rec;
    updateFormTotal();
  }

  function readForm() {
    const items = {};
    for (const input of $("items").querySelectorAll(".amount")) {
      const n = parseAmount(input.value);
      if (n > 0) items[input.dataset.cat] = n;
    }
    return { month: $("month").value, items, memo: $("memo").value.trim(), paid: $("paid").checked };
  }

  function updateFormTotal() {
    $("form-total").textContent = won(C.total(readForm()));
  }

  // ---------- 고지서 사진 스캔 ----------
  let scanResult;
  let scanUrl;

  function showScanStatus(message) {
    $("scan-status").textContent = message;
    $("scan-status").hidden = !message;
  }

  function clearScan() {
    scanResult = null;
    $("scan-review").hidden = true;
    $("scan-preview").hidden = true;
    $("scan-preview").removeAttribute("src");
    if (scanUrl) URL.revokeObjectURL(scanUrl);
    scanUrl = null;
    $("scan-items").replaceChildren();
    $("scan-text").textContent = "";
    $("scan-text-panel").open = false;
    showScanStatus("");
  }

  async function prepareScanImage(preview) {
    await preview.decode();
    // 작은 글씨는 2배로 키워야 읽힌다.
    const scale = Math.min(2, 3200 / Math.max(preview.naturalWidth, preview.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(preview.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(preview.naturalHeight * scale));
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(preview, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("이미지 변환 실패"));
      }, "image/png");
    });
  }

  $("scan-button").addEventListener("click", () => $("scan-file").click());
  $("scan-close").addEventListener("click", () => {
    clearScan();
    $("scan-button").focus();
  });

  $("scan-file").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file || $("scan-button").disabled) return;
    clearScan();

    const preview = $("scan-preview");
    const names = [...new Set([...C.DEFAULT_CATEGORIES, ...categories,
      ...records.flatMap((record) => Object.keys(record.items))])];
    $("scan-button").disabled = true;
    showScanStatus("사진을 여는 중…");
    let image;
    try {
      scanUrl = URL.createObjectURL(file);
      preview.src = scanUrl;
      image = await prepareScanImage(preview);
      showScanStatus("문자 인식 파일을 불러오는 중…");
      const texts = await window.Scan.recognize(image, ({ status, progress }) => {
        if (status === "recognizing text") showScanStatus(`고지서를 읽는 중… ${Math.round(progress * 100)}%`);
      });
      scanResult = window.Scan.parsePasses(texts, names);
      const text = texts.join("\n---\n").trim();
      const { amounts, ambiguous, month, monthEstimated } = scanResult;
      $("scan-month").value = month || selected;
      $("scan-items").replaceChildren(...Array.from(amounts, ([name, amount]) =>
        el("li", {}, `${name} ${won(amount)}`)));
      $("scan-text").textContent = text;
      $("scan-text-panel").hidden = !text;
      $("scan-apply").hidden = amounts.size === 0;
      $("scan-review").hidden = false;
      preview.hidden = false;

      const messages = [amounts.size
        ? `${amounts.size}개 항목, 합계 ${won([...amounts.values()].reduce((a, b) => a + b, 0))}을 읽었습니다. 고지서의 당월부과액과 다르면 빠진 항목을 채워 주세요.`
        : "반영할 금액을 찾지 못했습니다. 사진과 인식한 원문을 확인해 주세요."];
      if (!month && amounts.size) messages.push("청구 월을 확인해 주세요.");
      if (monthEstimated) messages.push("청구 월은 납부기한에서 추정했으니 확인해 주세요.");
      if (ambiguous.length) messages.push(`직접 확인할 항목: ${ambiguous.join(", ")}`);
      showScanStatus(messages.join(" "));
    } catch {
      clearScan();
      showScanStatus(image
        ? "스캔에 실패했습니다. 인터넷 연결을 확인하거나 다른 사진으로 다시 시도해 주세요."
        : "사진을 열 수 없습니다. JPG 또는 PNG 사진으로 다시 시도해 주세요.");
    } finally {
      $("scan-button").disabled = false;
    }
  });

  $("scan-apply").addEventListener("click", () => {
    const month = $("scan-month").value;
    if (!scanResult?.amounts.size) return;
    if (!C.isValidMonth(month)) {
      $("scan-month").reportValidity();
      $("scan-month").focus();
      return;
    }

    if (month !== selected) {
      const draft = readForm();
      const saved = findRecord(selected);
      const savedItems = Object.entries(saved?.items ?? {}).filter(([, value]) => value > 0);
      const dirty = draft.memo !== (saved?.memo ?? "") || draft.paid !== (saved?.paid ?? false)
        || Object.keys(draft.items).length !== savedItems.length
        || savedItems.some(([name, value]) => draft.items[name] !== value);
      if (dirty && !confirm("청구 월을 바꾸면 현재 입력 중인 내용이 사라집니다. 계속할까요?")) return;
      selected = month;
      renderAll();
    }

    for (const [name, amount] of scanResult.amounts) {
      const input = $("items").querySelector(`[data-cat="${CSS.escape(name)}"]`);
      if (input) input.value = amount ? amount.toLocaleString("ko-KR") : "";
      else if (amount > 0) $("items").append(amountRow(name, amount));
    }
    updateFormTotal();
    clearScan();
    showScanStatus("입력란에 반영했습니다. 금액을 확인한 뒤 저장하세요.");
    $("month").focus();
  });

  function removeCategory(name) {
    if (!confirm(`"${name}" 항목을 입력 목록에서 숨길까요?\n(이미 저장된 기록의 금액은 그대로 남습니다)`)) return;
    categories = categories.filter((c) => c !== name);
    persist();
    // 지금 입력 중인 값은 유지하고, 그 항목만 화면에서 뺀다
    const row = $("items").querySelector(`[data-cat="${CSS.escape(name)}"]`)?.closest(".item-row");
    const rec = findRecord(selected);
    if (row && !(rec?.items?.[name] > 0)) row.remove();
    updateFormTotal();
  }

  $("add-cat").addEventListener("click", addCategory);
  $("new-cat").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); addCategory(); }
  });
  function addCategory() {
    const name = $("new-cat").value.trim();
    if (!name) return;
    if (categories.includes(name)) { toast("이미 있는 항목입니다."); return; }
    const draft = readForm();
    categories.push(name);
    persist();
    $("new-cat").value = "";
    renderForm(Object.keys(draft.items));
    // 입력 중이던 값 복원
    for (const input of $("items").querySelectorAll(".amount")) {
      const v = draft.items[input.dataset.cat];
      if (v) input.value = v.toLocaleString("ko-KR");
    }
    $("memo").value = draft.memo;
    $("paid").checked = draft.paid;
    updateFormTotal();
    $("items").querySelector(`[data-cat="${CSS.escape(name)}"]`)?.focus();
  }

  $("month").addEventListener("change", () => {
    if (!C.isValidMonth($("month").value)) return;
    selected = $("month").value;
    renderAll();
  });

  $("fee-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const rec = readForm();
    if (!C.isValidMonth(rec.month)) { toast("청구 월을 선택하세요."); return; }
    if (!Object.keys(rec.items).length) { toast("금액을 하나 이상 입력하세요."); return; }
    records = records.filter((r) => r.month !== rec.month).concat(rec);
    selected = rec.month;
    persist();
    renderAll();
    toast(`${monthLabel(rec.month)} 저장했습니다.`);
  });

  $("delete").addEventListener("click", () => {
    if (!confirm(`${monthLabel(selected)} 기록을 삭제할까요?`)) return;
    records = records.filter((r) => r.month !== selected);
    persist();
    renderAll();
    toast("삭제했습니다.");
  });

  // ---------- 요약 ----------
  function renderStats() {
    const year = Number(selected.slice(0, 4));
    const ys = C.yearSummary(records, year);
    const cur = findRecord(selected);
    const d = C.diffFromPrev(records, selected);
    const stat = (label, value, delta) =>
      el("div", { class: "stat" }, el("div", { class: "label" }, label), el("div", { class: "value" }, value), delta);
    $("stats").replaceChildren(
      stat(`${monthLabel(selected)}`, cur ? won(C.total(cur)) : "—",
        d ? el("div", { class: "delta" }, "전월 대비 ", deltaSpan(d.amount, "원")) : null),
      stat(`${year}년 합계`, won(ys.sum), el("div", { class: "delta muted" }, `${ys.count}개월 기록`)),
      stat(`${year}년 월평균`, ys.count ? won(ys.avg) : "—")
    );
  }

  // ---------- 차트 (최근 12개월) ----------
  function renderChart() {
    const months = [];
    let m = selected;
    for (let i = 0; i < 12; i++) { months.unshift(m); m = C.prevMonth(m); }
    const values = months.map((mm) => C.total(findRecord(mm)));
    const box = $("chart");
    if (!values.some((v) => v > 0)) {
      box.replaceChildren(el("p", { class: "empty" }, "아직 기록이 없습니다. 왼쪽에서 이번 달 관리비를 입력해 보세요."));
      return;
    }
    const W = 720, H = 240, padTop = 26, padBottom = 28, gap = 10;
    const max = Math.max(...values);
    const bw = (W - gap * (months.length - 1)) / months.length;
    const root = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "최근 12개월 관리비 막대 차트" });
    months.forEach((mm, i) => {
      const v = values[i];
      const h = max ? ((H - padTop - padBottom) * v) / max : 0;
      const x = i * (bw + gap);
      const y = H - padBottom - h;
      const g = svg("g");
      const bar = svg("rect", {
        x, y, width: bw, height: Math.max(h, v ? 2 : 0), rx: 4,
        class: "bar" + (mm === selected ? " active" : ""), tabindex: 0,
      });
      bar.append(svg("title", {}, `${monthLabel(mm)}: ${v ? won(v) : "기록 없음"}`));
      const open = () => { selected = mm; renderAll(); };
      bar.addEventListener("click", open);
      bar.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      g.append(bar);
      if (v) g.append(svg("text", { x: x + bw / 2, y: y - 6, "text-anchor": "middle", class: "val" }, `${Math.round(v / 10000)}만`));
      g.append(svg("text", { x: x + bw / 2, y: H - 8, "text-anchor": "middle" },
        mm.endsWith("-01") || i === 0 ? `${mm.slice(2, 4)}.${Number(mm.slice(5))}` : `${Number(mm.slice(5))}월`));
      root.append(g);
    });
    box.replaceChildren(root);
  }

  // ---------- 항목별 비교 ----------
  function renderCompare() {
    const rows = C.categoryComparison(records, selected);
    const box = $("compare");
    if (!rows.length) {
      box.replaceChildren(el("p", { class: "empty" }, `${monthLabel(selected)} 기록이 없습니다.`));
      return;
    }
    const prevLabel = monthLabel(C.prevMonth(selected));
    box.replaceChildren(
      el("table", {},
        el("thead", {}, el("tr", {}, el("th", {}, "항목"), el("th", {}, "이번 달"), el("th", {}, prevLabel), el("th", {}, "증감"))),
        el("tbody", {}, ...rows.map((r) =>
          el("tr", {},
            el("td", {}, r.name),
            el("td", {}, r.now.toLocaleString("ko-KR")),
            el("td", {}, r.before == null ? "—" : r.before.toLocaleString("ko-KR")),
            el("td", {}, deltaSpan(r.diff))
          )))
      )
    );
  }

  // ---------- 전체 목록 ----------
  function renderList() {
    const box = $("list");
    if (!records.length) {
      box.replaceChildren(el("p", { class: "empty" }, "저장된 기록이 없습니다."));
      return;
    }
    const sorted = C.sortByMonth(records).reverse();
    box.replaceChildren(
      el("table", {},
        el("thead", {}, el("tr", {}, el("th", {}, "월"), el("th", {}, "합계"), el("th", {}, "전월 대비"), el("th", {}, "납부"), el("th", { class: "memo" }, "메모"))),
        el("tbody", {}, ...sorted.map((r) => {
          const d = C.diffFromPrev(records, r.month);
          const tr = el("tr", { class: "clickable" + (r.month === selected ? " selected" : ""), tabindex: 0 },
            el("td", {}, monthLabel(r.month)),
            el("td", {}, won(C.total(r))),
            el("td", {}, d ? deltaSpan(d.amount) : "—"),
            el("td", {}, el("span", { class: "badge" + (r.paid ? " ok" : "") }, r.paid ? "완료" : "미납")),
            el("td", { class: "memo", title: r.memo }, r.memo)
          );
          const open = () => { selected = r.month; renderAll(); window.scrollTo({ top: 0, behavior: "smooth" }); };
          tr.addEventListener("click", open);
          tr.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
          return tr;
        }))
      )
    );
  }

  // ---------- 백업 / 복원 / CSV ----------
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = el("a", { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const stamp = () => new Date().toISOString().slice(0, 10);

  $("export-json").addEventListener("click", () => {
    download(`관리비-백업-${stamp()}.json`,
      JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), categories, records: C.sortByMonth(records) }, null, 2),
      "application/json");
  });
  $("export-csv").addEventListener("click", () => {
    if (!records.length) { toast("내보낼 기록이 없습니다."); return; }
    download(`관리비-${stamp()}.csv`, C.toCSV(records), "text/csv;charset=utf-8");
  });
  $("import-json").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const incoming = C.parseBackup(text);
      if (!confirm(`${incoming.length}개월 기록을 불러옵니다.\n같은 월의 기존 기록은 덮어씁니다. 계속할까요?`)) return;
      const months = new Set(incoming.map((r) => r.month));
      records = records.filter((r) => !months.has(r.month)).concat(incoming);
      const data = JSON.parse(text);
      if (Array.isArray(data?.categories)) {
        for (const c of data.categories) if (typeof c === "string" && c && !categories.includes(c)) categories.push(c);
      }
      persist();
      renderAll();
      toast("복원했습니다.");
    } catch (err) {
      toast("불러오기 실패: " + err.message);
    }
  });

  function renderAll() {
    renderForm();
    renderStats();
    renderChart();
    renderCompare();
    renderList();
  }

  // 이번 달 기록이 없으면 가장 최근 기록 달을 보여준다
  if (!findRecord(selected) && records.length) selected = C.sortByMonth(records).at(-1).month;
  renderAll();
})();
