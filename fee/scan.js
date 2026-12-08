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

  const normalizeLabel = (value) => value.replace(/\s+/g, "");
  const amountPattern = /^[ \t:：|]*[₩￦]?\s*(\d{1,3}(?:,\s*\d{3})+|\d+)\s*원?[ \t|]*$/u;

  function parse(text, categories) {
    const monthCandidates = new Set();
    const amounts = new Map();
    const ambiguous = new Set();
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
    const sortedLabels = [...labels].sort(([a], [b]) => b.length - a.length);

    for (const line of text.normalize("NFKC").split(/\r?\n/)) {
      const compact = normalizeLabel(line);
      const yearMonth = "(\\d{4})[년./-](0?[1-9]|1[0-2])";
      const date = compact.match(new RegExp(`(?:청구월|부과월|고지월)[:|]?${yearMonth}(?:월|$)`))
        ?? compact.match(new RegExp(`${yearMonth}월(?:분)?(?:아파트)?관리비(?:고지서|납부안내)`));
      if (date) monthCandidates.add(`${date[1]}-${date[2].padStart(2, "0")}`);

      const match = sortedLabels.find(([label]) => compact.startsWith(label));
      if (!match) continue;
      const [label, name] = match;
      // 금액 열 사이 공백을 보존해 "1000 2000"을 한 금액으로 합치지 않는다.
      const end = [...line.matchAll(/\S/g)][label.length - 1]?.index + 1;
      const tail = line.slice(end);
      const amount = tail.match(amountPattern);
      if (!amount) {
        if (/^[\s:|₩￦(+-]*\d/u.test(tail)) ambiguous.add(name);
        continue;
      }
      const value = Number(amount[1].replace(/[,\s]/g, ""));
      if (!Number.isSafeInteger(value)) {
        ambiguous.add(name);
        continue;
      }
      if (amounts.has(name) && amounts.get(name) !== value) ambiguous.add(name);
      amounts.set(name, value);
    }

    for (const name of ambiguous) amounts.delete(name);
    return {
      month: monthCandidates.size === 1 ? [...monthCandidates][0] : "",
      amounts,
      ambiguous: [...ambiguous],
    };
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
      await Promise.race([ready.setParameters({ tessedit_pageseg_mode: engine.PSM.AUTO }), failed]);
      const { data } = await Promise.race([ready.recognize(image), failed]);
      return data.text;
    } finally {
      finished = true;
      clearTimeout(timeout);
      worker?.then((ready) => ready.terminate()).catch(() => {});
    }
  }

  const Scan = { parse, recognize };
  if (typeof module !== "undefined" && module.exports) module.exports = Scan;
  else root.Scan = Scan;
})(globalThis);
