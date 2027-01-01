// 81칸을 목표 1 + 영역 8 + 실천 8×8 로만 저장한다. 같은 영역 이름은 두 곳에 보이지만 값은 하나.
const ring = i => (i < 4 ? i : i - 1); // 3×3에서 가운데(4)를 뺀 0..7 번호

function slotOf(block, pos) {
  if (block === 4) return pos === 4 ? { type: 'goal' } : { type: 'area', a: ring(pos) };
  return pos === 4 ? { type: 'area', a: ring(block) } : { type: 'act', a: ring(block), i: ring(pos) };
}

// 12월에 만들면 다음 해 것으로 본다
const planYear = (d = new Date()) => d.getFullYear() + (d.getMonth() === 11 ? 1 : 0);

// 예: 2027 → 정미년 붉은 양의 해
function zodiac(year) {
  const s = (year - 4) % 10, b = (year - 4) % 12;
  return {
    name: '갑을병정무기경신임계'[s] + '자축인묘진사오미신유술해'[b],
    hanja: '甲乙丙丁戊己庚辛壬癸'[s] + '子丑寅卯辰巳午未申酉戌亥'[b],
    color: ['푸른', '붉은', '노란', '흰', '검은'][s >> 1],
    animal: ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'][b]
  };
}

// scale: 글꼴마다 같은 px에서 보이는 크기가 달라 맞춰 주는 값
const FONTS = {
  gaegu: { label: '개구 손글씨', family: "Gaegu, 'Malgun Gothic', cursive", scale: 1 },
  pen: { label: '나눔 펜글씨', family: "'Nanum Pen Script', 'Malgun Gothic', cursive", scale: 1.18 },
  melody: { label: '멜로디 손글씨', family: "'Hi Melody', 'Malgun Gothic', cursive", scale: 1.05 },
  jua: { label: '둥근 주아', family: "Jua, 'Malgun Gothic', sans-serif", scale: 0.9 },
  dodum: { label: '고운 돋움', family: "'Gowun Dodum', 'Malgun Gothic', sans-serif", scale: 0.86 },
  batang: { label: '고운 바탕', family: "'Gowun Batang', 'Batang', serif", scale: 0.84 },
  gothic: { label: '깔끔한 고딕', family: "'Pretendard Variable', Pretendard, 'Malgun Gothic', sans-serif", scale: 0.84 }
};

const emptyState = (year = planYear()) => ({
  year,
  name: '',
  font: 'gaegu',
  goal: '',
  areas: Array(8).fill(''),
  acts: Array.from({ length: 8 }, () => Array(8).fill('')),
  log: {} // { '2027-01-01': ['0-3', ...] } 그날 도장 찍은 실천
});

const getValue = (s, t) => (t.type === 'goal' ? s.goal : t.type === 'area' ? s.areas[t.a] : s.acts[t.a][t.i]);

function setValue(s, t, v) {
  if (t.type === 'goal') s.goal = v;
  else if (t.type === 'area') s.areas[t.a] = v;
  else s.acts[t.a][t.i] = v;
}

// 로컬 날짜 기준 (toISOString은 한국에서 오전 9시 전이면 어제가 된다)
const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// shortcut: 도장은 칸 위치에 붙는다. 글을 바꿔도 남는다. 실천별 이력이 필요해지면 id를 따로 준다.
const stampedOn = (s, day, key) => !!s.log[day]?.includes(key);

function toggleStamp(s, day, key) {
  const list = s.log[day] || [];
  const next = list.includes(key) ? list.filter(k => k !== key) : [...list, key];
  if (next.length) s.log[day] = next;
  else delete s.log[day];
}

// 영역의 실천 8칸을 새것으로 바꾼다. 도장은 옛 글의 기록이라 함께 지운다
function replaceArea(s, a, items) {
  s.acts[a] = Array.from({ length: 8 }, (_, i) => items[i] || '');
  for (const [day, list] of Object.entries(s.log)) {
    const rest = list.filter(k => !k.startsWith(a + '-'));
    if (rest.length) s.log[day] = rest;
    else delete s.log[day];
  }
}

const stampCount = (s, key) => Object.values(s.log).filter(list => list.includes(key)).length;
const totalStamps = s => Object.values(s.log).reduce((n, list) => n + list.length, 0);

// 오늘 아직 안 찍었으면 어제까지의 연속 일수를 보여준다
function streak(s, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!s.log[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  for (; s.log[dayKey(d)]; d.setDate(d.getDate() - 1)) n++;
  return n;
}

// 적혀 있고 오늘 안 한 실천 중에서 n개
function pickActions(s, day, n, random = Math.random) {
  const pool = s.acts.flatMap((row, a) => row.map((text, i) => (text.trim() ? `${a}-${i}` : null)))
    .filter(k => k && !stampedOn(s, day, k));
  const out = [];
  while (pool.length && out.length < n) out.push(...pool.splice(Math.floor(random() * pool.length), 1));
  return out;
}

// 저장·백업 문자열이 우리 모양이 아니면 null
function parseState(raw) {
  try {
    const s = JSON.parse(raw);
    const strings = x => Array.isArray(x) && x.length === 8 && x.every(v => typeof v === 'string');
    const ok = typeof s.goal === 'string' && strings(s.areas) &&
      Array.isArray(s.acts) && s.acts.length === 8 && s.acts.every(strings);
    if (!ok) return null;
    const log = {};
    for (const [day, list] of Object.entries(s.log || {})) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(list)) continue;
      const keys = [...new Set(list.filter(k => /^[0-7]-[0-7]$/.test(k)))];
      if (keys.length) log[day] = keys;
    }
    return {
      year: Number.isInteger(s.year) ? s.year : planYear(),
      name: typeof s.name === 'string' ? s.name.slice(0, 12) : '',
      font: Object.hasOwn(FONTS, s.font) ? s.font : 'gaegu',
      goal: s.goal, areas: s.areas, acts: s.acts, log
    };
  } catch {
    return null;
  }
}

if (typeof module !== 'undefined') module.exports = {
  FONTS, ring, slotOf, planYear, zodiac, emptyState, getValue, setValue,
  dayKey, stampedOn, toggleStamp, replaceArea, stampCount, totalStamps, streak, pickActions, parseState
};
