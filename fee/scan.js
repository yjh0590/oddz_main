// OCR은 브라우저에서 실행하고, 고지서 해석은 별도 함수에서 처리한다.
(function (root) {
  "use strict";

  const aliases = {
    승강기유지비: ["승강기유지비", "승강기유지", "엘리베이터유지비"],
    장기수선충당금: ["장기수선충당금", "장충금"],
    전기료: ["전기료", "전기요금", "세대전기료", "세대전기요금", "전기료(세대)"],
    수도료: ["수도료", "수도요금", "세대수도료", "세대수도요금", "수도료(세대)"],
    가스료: ["가스료", "가스요금"],
  };

  // 고지서에만 있는 항목은 인쇄된 이름 그대로 입력란에 추가한다.
  const billLabels = ["전기공동료", "전기기본료", "공동수도료", "세대난방료", "기본난방료", "수선유지비",
    "음식물처리비용", "건물화재보험료", "정화조청소비", "물탱크청소비", "주차기검사비", "승강기검사비",
    "소방검사비", "전기검사비", "가스검사비", "수질검사비", "방역소독비", "부가세"];

  const normalizeLabel = (value) => value.replace(/\s+/g, "");
  // OCR은 천 단위 쉼표를 마침표로 읽기도 한다. 원화에는 소수점이 없다.
  const amountPattern = /^[ \t:：|]*[₩￦]?\s*(\d{1,3}(?:[.,]\s?\d{3})+|\d+)(?![.,]?\d|[%/~-]|(?!원)[가-힣])\s*원?/u;
  const secondAmount = /^[ \t|]*[₩￦]?(?:\d{1,3}(?:[.,]\d{3})+|\d{3,})/u;
  // 표의 왼쪽·오른쪽 칸이 한 줄로 합쳐지므로 줄 중간의 항목명도 찾는다.
  const labelPattern = (label) => new RegExp(
    `(?<![가-힣] ?)${[...label].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*")}(?![가-힣])`, "gu");

  function parse(text, categories) {
    const monthCandidates = new Set();
    const amounts = new Map();
    const ambiguous = new Set();
    const dueDates = new Set();
    const labels = new Map();
    for (const name of categories) {
      if (typeof name !== "string" || !name.trim()) continue;
      labels.set(normalizeLabel(name.normalize("NFKC")), name);
    }
    for (const name of categories) {
      if (!Object.hasOwn(aliases, name)) continue;
      for (const alias of aliases[name]) {
        if (!labels.has(alias)) labels.set(alias, name);
      }
    }
    for (const name of billLabels) if (!labels.has(name)) labels.set(name, name);
    if (!labels.has("부가세액")) labels.set("부가세액", labels.get("부가세"));
    const patterns = [...labels].map(([label, name]) => [labelPattern(label), name]);

    for (const line of text.normalize("NFKC").split(/\r?\n/)) {
      const compact = normalizeLabel(line);
      // OCR이 "년"을 1이나 11로, "월"을 8이나 영문자로 읽거나 빠뜨리기도 한다.
      const due = compact.match(/납부기한일?\D{0,6}(20[2-9]\d)(?:년|1{1,2})?(0[1-9]|1[0-2])(?:월|8|[A-Za-z])?\d{1,2}(?:일|%)/);
      if (due) dueDates.add(`${due[1]}-${due[2]}`);
      const yearMonth = "(20[2-9]\\d)[년./-](0?[1-9]|1[0-2])";
      const date = compact.match(new RegExp(`(?:청구월|부과월|고지월|부과년월)[:|]?${yearMonth}(?:월|$)`))
        ?? compact.match(new RegExp(`${yearMonth}월(?:분|(?:아파트)?관리비(?:고지서|납부안내))`));
      if (date) monthCandidates.add(`${date[1]}-${date[2].padStart(2, "0")}`);

      for (const [pattern, name] of patterns) {
        for (const found of line.matchAll(pattern)) {
          const tail = line.slice(found.index + found[0].length);
          const amount = tail.match(amountPattern);
          if (!amount) {
            if (/^[\s:|₩￦(+-]*\d/u.test(tail)) ambiguous.add(name);
            continue;
          }
          const value = Number(amount[1].replace(/[.,\s]/g, ""));
          if (value > 0 && value < 10) continue; // 빈칸의 표 선을 읽은 잡음
          // 금액이 연달아 두 개면 어느 쪽인지 알 수 없다.
          if (!Number.isSafeInteger(value) || secondAmount.test(tail.slice(amount[0].length))) {
            ambiguous.add(name);
            continue;
          }
          if (amounts.has(name) && amounts.get(name) !== value) ambiguous.add(name);
          amounts.set(name, value);
        }
      }
    }

    for (const name of ambiguous) amounts.delete(name);
    let month = monthCandidates.size === 1 ? [...monthCandidates][0] : "";
    // 청구 월을 못 읽으면 납부기한의 전달로 추정한다.
    const monthEstimated = !monthCandidates.size && dueDates.size === 1;
    if (monthEstimated) {
      const [year, dueMonth] = [...dueDates][0].split("-").map(Number);
      month = dueMonth === 1 ? `${year - 1}-12` : `${year}-${String(dueMonth - 1).padStart(2, "0")}`;
    }
    return { month, monthEstimated, amounts, ambiguous: [...ambiguous] };
  }

  // 한쪽만 읽은 금액은 채우고, 두 값이 서로 다르면 비워 두고 확인 대상에 올린다.
  function parsePasses(texts, categories) {
    const results = texts.map((text) => parse(text, categories));
    const amounts = new Map();
    const ambiguous = new Set();
    for (const result of results) {
      for (const [name, value] of result.amounts) {
        if (!amounts.has(name)) amounts.set(name, value);
        else if (amounts.get(name) !== value) ambiguous.add(name);
      }
    }
    for (const result of results) {
      for (const name of result.ambiguous) if (!amounts.has(name)) ambiguous.add(name);
    }
    for (const name of ambiguous) amounts.delete(name);
    const { month, monthEstimated } = parse(texts.join("\n"), categories);
    return { month, monthEstimated, amounts, ambiguous: [...ambiguous] };
  }

  function loadEngine() {
    if (root.Tesseract) return Promise.resolve(root.Tesseract);
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js";
      const timeout = setTimeout(fail, 30000);
      function fail() {
        clearTimeout(timeout);
        script.remove();
        reject(new Error("OCR engine unavailable"));
      }
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timeout);
        if (root.Tesseract) resolve(root.Tesseract);
        else fail();
      };
      document.head.append(script);
    });
  }

  async function recognize(image, onProgress) {
    const engine = await loadEngine();
    let worker;
    let finished = false;
    let timeout;
    const failed = new Promise((_, reject) => {
      timeout = setTimeout(() => reject(new Error("OCR timed out")), 120000);
      worker = engine.createWorker("kor+eng", engine.OEM.LSTM_ONLY, {
        logger: (progress) => { if (!finished) onProgress(progress); },
        errorHandler: reject,
      });
    });

    try {
      const ready = await Promise.race([worker, failed]);
      await Promise.race([ready.setParameters({ tessedit_pageseg_mode: engine.PSM.SINGLE_BLOCK }), failed]);
      const { data } = await Promise.race([ready.recognize(image, {}, { text: true, blocks: true }), failed]);
      // 표의 숫자는 전체 사진보다 표만 다시 읽을 때 훨씬 정확하다.
      const words = (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words)));
      const anchor = words.find((_, i) => words.slice(i, i + 3).map((w) => w.text).join("").startsWith("일반관"));
      if (!anchor) return [data.text];
      // shortcut: 표 크기를 이 고지서 양식(가로 42%, 세로 27%)으로 고정했다. 양식이 바뀌면 조정한다.
      const { width, height } = await createImageBitmap(image);
      const left = Math.max(0, Math.round(anchor.bbox.x0 - width * 0.02));
      const top = Math.max(0, Math.round(anchor.bbox.y0 - height * 0.01));
      const table = await Promise.race([ready.recognize(image, { rectangle: {
        left, top,
        width: Math.min(width - left, Math.round(width * 0.42)),
        height: Math.min(height - top, Math.round(height * 0.27)),
      } }), failed]);
      return [table.data.text, data.text];
    } finally {
      finished = true;
      clearTimeout(timeout);
      worker?.then((ready) => ready.terminate()).catch(() => {});
    }
  }

  const Scan = { parse, parsePasses, recognize };
  if (typeof module !== "undefined" && module.exports) module.exports = Scan;
  else root.Scan = Scan;
})(globalThis);
