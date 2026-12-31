// 용어 데이터(window.TERMS)로 파트 탭, 검색, 카드를 그린다.
function filterTerms(terms, part, query) {
  const q = query.trim().toLowerCase();
  return terms.filter(t =>
    (part === "전체" || t.part === part) &&
    (!q || [t.term, t.en, t.definition].some(s => s && s.toLowerCase().includes(q)))
  );
}

function checkTerms(terms) {
  const warnings = [];
  const ids = new Set();
  for (const t of terms) {
    for (const f of ["id", "part", "term", "definition", "analogy"]) {
      if (!t[f]) warnings.push(`${t.id || "?"}: ${f} 없음`);
    }
    if (ids.has(t.id)) warnings.push(`${t.id}: id 중복`);
    ids.add(t.id);
  }
  for (const t of terms) {
    for (const r of t.related || []) {
      if (!ids.has(r)) warnings.push(`${t.id}: 없는 관련 용어 ${r}`);
    }
  }
  return warnings;
}

if (typeof module !== "undefined") {
  module.exports = { filterTerms, checkTerms };
} else {
  start(window.TERMS || []);
}

function el(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
  node.append(...children);
  return node;
}

function start(terms) {
  checkTerms(terms).forEach(w => console.warn("[용어 데이터]", w));
  const byId = new Map(terms.map(t => [t.id, t]));
  const tabs = document.getElementById("tabs");
  const list = document.getElementById("list");
  const search = document.getElementById("search");
  const parts = [...new Set(terms.map(t => t.part))]; // terms.js에 처음 나온 순서
  let part = "전체";

  for (const p of ["전체", ...parts]) {
    const count = p === "전체" ? terms.length : terms.filter(t => t.part === p).length;
    const b = el("button", { type: "button", "data-part": p }, p, el("span", { class: "count" }, String(count)));
    b.addEventListener("click", () => { part = p; render(); window.scrollTo(0, 0); });
    tabs.append(b);
  }
  search.addEventListener("input", render);
  // 주소가 이미 같은 #id면 hashchange가 안 생기므로 직접 이동
  list.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && a.hash === location.hash) { e.preventDefault(); jump(); }
  });

  function card(t) {
    const cells = [
      el("div", { class: "cell" }, el("h3", {}, "① 정의"), el("p", {}, t.definition)),
      el("div", { class: "cell" }, el("h3", {}, "② 비유"), el("p", {}, t.analogy)),
    ];
    if (t.diagram) {
      const fig = el("div", { class: "figure", role: "img", "aria-label": t.diagramLabel || `${t.term} 그림` });
      fig.innerHTML = t.diagram; // 데이터는 직접 쓴 terms.js에서만 온다
      cells.push(el("div", { class: "cell cell-figure" }, el("h3", {}, "③ 그림"), fig));
    }
    const art = el("article", { class: "card", id: t.id },
      el("header", {}, el("h2", {}, t.term), t.en ? el("span", { class: "en" }, t.en) : ""),
      el("div", { class: "cells" + (t.diagram ? "" : " no-figure") }, ...cells));
    const rel = (t.related || []).filter(r => byId.has(r));
    if (rel.length) {
      const p = el("p", { class: "related" }, "관련: ");
      rel.forEach((r, i) => p.append(i ? " · " : "", el("a", { href: "#" + r }, byId.get(r).term)));
      art.append(p);
    }
    return art;
  }

  function render() {
    tabs.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.part === part));
    const shown = filterTerms(terms, part, search.value);
    list.replaceChildren();
    if (!shown.length) {
      list.append(el("p", { class: "empty" }, "찾는 용어가 없어요."));
      return;
    }
    for (const p of parts) {
      const group = shown.filter(t => t.part === p);
      if (!group.length) continue;
      list.append(el("section", {}, el("h2", { class: "part-title" }, p), ...group.map(card)));
    }
  }

  function jump() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!byId.has(id)) return;
    if (!document.getElementById(id)) { part = "전체"; search.value = ""; render(); }
    const target = document.getElementById(id);
    target.scrollIntoView({ block: "start" });
    target.classList.remove("flash");
    void target.offsetWidth;
    target.classList.add("flash");
  }

  render();
  jump();
  window.addEventListener("hashchange", jump);
}
