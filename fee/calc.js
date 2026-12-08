// 관리비 계산 로직 (DOM과 무관한 순수 함수)
// 브라우저(file:// 포함)에서는 window.Calc, Node 테스트에서는 module.exports 로 노출
(function (root) {
"use strict";

const DEFAULT_CATEGORIES = [
  "일반관리비",
  "청소비",
  "경비비",
  "승강기유지비",
  "장기수선충당금",
  "전기료",
  "수도료",
  "난방비",
  "급탕비",
  "가스료",
  "기타",
];

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

function isValidMonth(month) {
  return typeof month === "string" && MONTH_RE.test(month);
}

/** 레코드의 항목 금액 합계 */
function total(record) {
  if (!record || !record.items) return 0;
  return Object.values(record.items).reduce((sum, v) => sum + (Number(v) || 0), 0);
}

/** "2026-01" → "2025-12" */
function prevMonth(month) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** 월 오름차순 정렬된 새 배열 */
function sortByMonth(records) {
  return [...records].sort((a, b) => a.month.localeCompare(b.month));
}

/** 바로 전월 대비 증감. 전월 기록이 없으면 null */
function diffFromPrev(records, month) {
  const cur = records.find((r) => r.month === month);
  const prev = records.find((r) => r.month === prevMonth(month));
  if (!cur || !prev) return null;
  const amount = total(cur) - total(prev);
  const base = total(prev);
  return { amount, rate: base === 0 ? null : amount / base };
}

/** 항목별 이번 달 / 전월 비교 행 */
function categoryComparison(records, month) {
  const cur = records.find((r) => r.month === month);
  const prev = records.find((r) => r.month === prevMonth(month));
  const names = new Set([
    ...Object.keys(cur?.items ?? {}),
    ...Object.keys(prev?.items ?? {}),
  ]);
  return [...names]
    .map((name) => {
      const now = Number(cur?.items?.[name]) || 0;
      const before = prev ? Number(prev.items?.[name]) || 0 : null;
      return { name, now, before, diff: before === null ? null : now - before };
    })
    .filter((row) => row.now !== 0 || (row.before ?? 0) !== 0)
    .sort((a, b) => b.now - a.now);
}

/** 연도별 합계·월평균 */
function yearSummary(records, year) {
  const list = records.filter((r) => r.month.startsWith(`${year}-`));
  const sum = list.reduce((s, r) => s + total(r), 0);
  return { count: list.length, sum, avg: list.length ? Math.round(sum / list.length) : 0 };
}

/** 가져온 JSON 검증. 잘못된 데이터면 Error */
function parseBackup(text) {
  const data = JSON.parse(text);
  const records = Array.isArray(data) ? data : data?.records;
  if (!Array.isArray(records)) throw new Error("records 배열이 없습니다.");
  return records.map((r, i) => {
    if (!isValidMonth(r?.month)) throw new Error(`${i + 1}번째 기록의 월 형식이 잘못되었습니다.`);
    const items = {};
    for (const [k, v] of Object.entries(r.items ?? {})) {
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0) throw new Error(`${r.month} "${k}" 금액이 잘못되었습니다.`);
      items[String(k)] = n;
    }
    return { month: r.month, items, memo: String(r.memo ?? ""), paid: Boolean(r.paid) };
  });
}

function csvCell(v) {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** 월 × 항목 CSV (엑셀 한글 깨짐 방지 BOM 포함) */
function toCSV(records) {
  const sorted = sortByMonth(records);
  const cats = [...new Set(sorted.flatMap((r) => Object.keys(r.items)))];
  const header = ["월", ...cats, "합계", "납부", "메모"];
  const rows = sorted.map((r) => [
    r.month,
    ...cats.map((c) => r.items[c] ?? 0),
    total(r),
    r.paid ? "Y" : "N",
    r.memo ?? "",
  ]);
  return "﻿" + [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
}

const Calc = { DEFAULT_CATEGORIES, isValidMonth, total, prevMonth, sortByMonth, diffFromPrev, categoryComparison, yearSummary, parseBackup, toCSV };
if (typeof module !== "undefined" && module.exports) module.exports = Calc;
else root.Calc = Calc;
})(typeof globalThis !== "undefined" ? globalThis : this);
