'use strict';
const NAME = { s: '가위', r: '바위', p: '보' }, BEATS = { r: 's', s: 'p', p: 'r' };

// 연쇄 규칙: 도전자가 이기면 왕좌 교체(1승), 지면 왕의 연승 +1, 비기면 그대로.
function play(state, hand) {
  const { champ, streak } = state;
  if (hand === champ) return { champ, streak, result: 'draw' };
  if (BEATS[hand] === champ) return { champ: hand, streak: 1, result: 'new' };
  return { champ, streak: streak + 1, result: 'keep' };
}
if (typeof module !== 'undefined') module.exports = { play };

if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const KEY = 'rps-chain-v1';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fresh = () => ({ champ: 'rsp'[Math.random() * 3 | 0], streak: 0, best: 0, turn: 0, log: [] });
  let state = fresh(), busy = false, muted = false, ac, timers = [];
  try {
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
  const later = (ms, fn) => timers.push(setTimeout(fn, still ? 0 : ms));
  const hand = (h, cls = '') => `<img class="hand ${cls}" src="img/${h}.jpg" alt="${NAME[h]}">`;
  const show = html => { $('screen').innerHTML = html; };
  const buttons = [...document.querySelectorAll('.btn')];
  const lock = on => buttons.forEach(b => { b.disabled = on; });

  function record() {
    $('log').innerHTML = `<b>왕좌 기록</b><span>최고 ${state.best}연승</span>` +
      (state.log.length ? state.log.map(t => `<span>${t}</span>`).join('') : '<span>아직 도전자가 없어요</span>');
  }
  function idle() {
    timers.forEach(clearTimeout); timers = []; busy = false; lock(false);
    $('next').hidden = true;
    show(`<div class="q" aria-hidden="true">?</div>
      <p class="say">${state.streak ? `${state.streak}연승 중인 손` : '왕좌의 손'}</p>
      <p class="sub">아래 버튼으로 도전!</p>`);
    record();
  }
  function challenge(h) {
    if (busy) return;
    busy = true; lock(true);
    const old = state.champ, next = play(state, h), turn = state.turn + 1;
    const line = { new: `${turn}번 도전자 → 새 왕!`, keep: `${turn}번 도전자 → 왕 ${next.streak}연승`, draw: `${turn}번 도전자 → 비김` }[next.result];
    state = { champ: next.champ, streak: next.streak, turn, best: Math.max(state.best, next.streak), log: [line, ...state.log].slice(0, 4) };
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}

    ['가위', '바위', '보!'].forEach((w, i) => later(i * 350, () => { show(`<p class="count">${w}</p>`); beep(440 + i * 110); }));
    later(1150, () => {
      const title = { new: '왕좌 교체!', keep: '왕이 지켰다!', draw: '비겼다!' }[next.result];
      const sub = { new: `${NAME[h]}가 새 왕이 됐어요`, keep: `${next.streak}연승! 다음 도전자 오세요`, draw: '왕이 그대로 남아요' }[next.result];
      show(`<div class="vs">
          <figure>${hand(old, next.result === 'new' ? 'lose' : '')}<figcaption>왕</figcaption></figure>
          <figure>${hand(h, next.result === 'keep' ? 'lose' : '')}<figcaption>도전</figcaption></figure>
        </div><p class="say">${title}</p><p class="sub">${sub}</p>`);
      $('next').hidden = false; record();
      if (next.result === 'new') [784, 988, 1175].forEach((f, i) => setTimeout(() => beep(f, .12), i * 110));
      else beep(next.result === 'keep' ? 196 : 330, .3);
    });
  }

  buttons.forEach(b => { b.onclick = () => challenge(b.dataset.h); });
  $('next').onclick = idle;
  $('reset').onclick = () => { state = fresh(); try { localStorage.removeItem(KEY); } catch {} idle(); };
  $('mute').onclick = () => { muted = !muted; $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; $('mute').setAttribute('aria-pressed', muted); };

  // 사진 속 전구 위치(%)에 불빛을 얹어 돌린다
  const xs = n => Array.from({ length: n }, (_, i) => i);
  const spots = [
    ...xs(9).map(i => [17.1 + i * 8.16, 22.3]),
    ...xs(5).map(i => [82.1, 27 + i * 4.6]),
    ...xs(9).map(i => [81.4 - i * 7.9, 49.8]),
    ...xs(5).map(i => [17.4, 45.3 - i * 4.6]),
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
