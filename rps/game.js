'use strict';
// 서버 주소(server/ 배포 결과). 비우면 이 브라우저 안에서만 번갈아 하는 방식으로 돈다.
const API = 'https://rps-chain.ipasssony1234.workers.dev';
const NAME = { s: '가위', r: '바위', p: '보' }, BEATS = { r: 's', s: 'p', p: 'r' };

// 연쇄 규칙: 도전자가 이기면 남는 손이 바뀌고(1승), 지면 남은 손의 연승 +1, 비기면 그대로.
function play(state, hand) {
  const { champ, streak } = state;
  if (hand === champ) return { champ, streak, result: 'draw' };
  if (BEATS[hand] === champ) return { champ: hand, streak: 1, result: 'new' };
  return { champ, streak: streak + 1, result: 'keep' };
}
// 기록에는 낸 손을 적지 않는다. 적으면 남은 손이 드러난다.
const line = (turn, next) => `${turn}번째 ${{ new: '이김', keep: `짐 (${next.streak}연승)`, draw: '비김' }[next.result]}`;
if (typeof module !== 'undefined') module.exports = { play, line };

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const api = location.hostname === 'localhost' ? 'http://localhost:8787' : API;
  const KEY = 'rps-chain-v1';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fresh = () => ({ champ: 'rsp'[Math.random() * 3 | 0], streak: 0, best: 0, turn: 0, log: [] });
  let state = fresh(), busy = false, muted = false, ac;
  if (!api) try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && NAME[saved.champ] && Array.isArray(saved.log)) state = saved;
  } catch {}

  const beep = (f, t = .08) => {
    if (muted) return;
    try {
      ac ??= new AudioContext();
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.value = f; g.gain.value = .04;
      o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + t);
    } catch {}
  };
  const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));
  const hand = (h, cls = '') => `<img class="hand ${cls}" src="img/${h}.jpg" alt="${NAME[h]}">`;
  const show = html => { $('screen').innerHTML = html; };
  const buttons = [...document.querySelectorAll('.btn')];
  const lock = on => buttons.forEach(b => { b.disabled = on; });

  async function call(path, body) {
    const res = await fetch(api + path, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(res.status);
    return res.json();
  }
  function record(s) {
    $('log').innerHTML = `<b>기록</b><span>최고 ${s.best}연승</span>` +
      (s.log.length ? s.log.map(t => `<span>${t}</span>`).join('') : '<span>아직 도전한 사람이 없어요</span>');
  }
  function waiting(s) {
    lock(!!s.locked);
    show(`<div class="q" aria-hidden="true">?</div>` + (s.locked
      ? `<p class="say">이미 겨룬 손이에요</p><p class="sub">남은 손이 바뀌면 다시 낼 수 있어요</p>`
      : `<p class="say">${s.streak ? `${s.streak}연승 중` : '남아 있는 손'}</p><p class="sub">아래 버튼으로 내세요</p>`));
    record(s);
  }
  const offline = () => { lock(true); show('<p class="say">연결이 안 돼요</p><p class="sub">잠시 뒤 다시 시도할게요</p>'); };
  async function idle() {
    busy = false;
    if (!api) return waiting(state);
    try { const s = await call('/state'); if (!busy) waiting(s); } catch { if (!busy) offline(); }
  }
  function local(h) {
    const next = play(state, h), turn = state.turn + 1, old = state.champ;
    state = { champ: next.champ, streak: next.streak, turn, best: Math.max(state.best, next.streak), log: [line(turn, next), ...state.log].slice(0, 4) };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    return { ...state, old, result: next.result };
  }
  async function challenge(h) {
    if (busy) return;
    busy = true; lock(true);
    const answer = (api ? call('/play', { hand: h }) : Promise.resolve(local(h))).catch(() => null);
    for (const [i, word] of ['가위', '바위', '보'].entries()) {
      show(`<p class="count">${word}</p>`); beep(440 + i * 110); await wait(350);
    }
    const s = await answer;
    if (!s) { busy = false; offline(); return; }
    if (!s.result) return idle(); // 그 사이 잠긴 경우
    const [title, sub] = {
      new: ['이겼어요', '이제 내 손이 남아요'],
      keep: ['졌어요', `남은 손이 ${s.streak}연승 중`],
      draw: ['비겼어요', '남은 손은 그대로예요'],
    }[s.result];
    show(`<div class="vs">
        <figure>${hand(s.old, s.result === 'new' ? 'lose' : '')}<figcaption>남은 손</figcaption></figure>
        <figure>${hand(h, s.result === 'keep' ? 'lose' : '')}<figcaption>나</figcaption></figure>
      </div><p class="say">${title}</p><p class="sub">${sub}</p><button class="ok" id="ok">${api ? '확인' : '다음 사람'}</button>`);
    $('ok').onclick = idle;
    record(s);
    if (s.result === 'new') [784, 988, 1175].forEach((f, i) => setTimeout(() => beep(f, .12), i * 110));
    else beep(s.result === 'keep' ? 196 : 330, .3);
  }

  buttons.forEach(b => { b.onclick = () => challenge(b.dataset.h); });
  $('reset').hidden = !!api;
  $('reset').onclick = () => { state = fresh(); try { localStorage.removeItem(KEY); } catch {} idle(); };
  $('mute').onclick = () => { muted = !muted; $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; $('mute').setAttribute('aria-pressed', muted); };
  // 다른 사람이 낸 결과를 따라간다 (결과 화면을 보는 중에는 건드리지 않는다)
  if (api) setInterval(() => { if (!busy && !document.hidden) idle(); }, 10000);

  // 사진 속 전구 위치(%)에 불빛을 얹어 돌린다
  const xs = n => Array.from({ length: n }, (_, i) => i);
  const side = [38.4, 46.6, 54.7, 62.8, 70.7];
  const spots = [
    ...xs(9).map(i => [4.9 + i * 11.2, 30.1]),
    ...side.map(y => [94.1, y]),
    ...xs(9).map(i => [93.1 - i * 10.83, 78.6]),
    ...[...side].reverse().map(y => [5.3, y]),
  ];
  const lamps = spots.map(([x, y]) => {
    const e = document.createElement('i');
    e.className = 'lamp'; e.style.left = x + '%'; e.style.top = y + '%';
    $('cab').append(e); return e;
  });
  let tick = 0;
  if (!still) setInterval(() => { tick++; lamps.forEach((l, i) => l.classList.toggle('on', (i + tick) % (busy ? 2 : 5) === 0)); }, 160);

  idle();
}
