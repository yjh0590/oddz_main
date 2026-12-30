// 화면과 입력. 규칙은 sim.js, 그림은 art.js.
(function () {
  'use strict';
  const S = window.Sim, A = window.Art, E = window.EVENTS;
  const $ = (id) => document.getElementById(id);
  const won = (n) => Math.round(n).toLocaleString('ko-KR') + '원';
  const NAME = { pat: '팥', cream: '슈크림' };
  const KEY = 'bungeo-save-v1';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  const load = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const store = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* 저장 불가 환경에서도 게임은 진행 */ } };

  let g = S.createGame(load(KEY));
  let tool = 'batter', running = false, pouring = null, holding = null, last = 0;

  // ---------- 소리 ----------
  let ac, sizzle, muted = load(KEY + '-mute') === true;
  function audio() {
    if (ac) return ac.resume();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.004 ? 1 : 0.22);
    const src = ac.createBufferSource(), hp = ac.createBiquadFilter();
    src.buffer = buf; src.loop = true; hp.type = 'highpass'; hp.frequency.value = 3200;
    sizzle = ac.createGain(); sizzle.gain.value = 0;
    src.connect(hp).connect(sizzle).connect(ac.destination);
    src.start();
  }
  function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
    if (!ac || muted) return;
    const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + delay;
    o.type = type; o.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t + dur);
  }
  const clank = () => { tone(190, 0.12, 'square', 0.08); tone(523, 0.09, 'triangle', 0.08, 0.02); };
  const coin = () => { tone(988, 0.12); tone(1319, 0.3, 'sine', 0.12, 0.09); };
  const buzz = () => tone(150, 0.18, 'sawtooth', 0.06);
  const whistle = () => { for (const d of [0, 0.28, 0.56]) { tone(2350, 0.22, 'square', 0.05, d); tone(2420, 0.22, 'square', 0.05, d); } };
  const flap = () => { tone(90, 0.3, 'sawtooth', 0.12); tone(60, 0.4, 'square', 0.08, 0.05); };
  const syncMute = () => { $('mute').textContent = muted ? '소리 켜기' : '소리 끄기'; $('mute').setAttribute('aria-pressed', muted); };

  let toastTimer;
  function toast(text, bad, ms = 2200) {
    const t = $('toast');
    t.textContent = text;
    t.className = 'show' + (bad ? ' bad' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.className = ''), ms);
    if (bad) buzz();
  }

  // ---------- 도구 ----------
  const TOOLS = [
    ['batter', '반죽', '<path d="M7 12h16v12a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4z" fill="#c9ced1"/><path d="M23 14l6-5-2 9-4 3z" fill="#aab0b4"/><path d="M9 12c0-6 12-6 12 0" fill="none" stroke="#6d7275" stroke-width="2.5"/><path d="M7 12h16v3H7z" fill="#f0e0a8"/>'],
    ['pat', '팥', '<path d="M3 17h26c0 8-6 12-13 12S3 25 3 17z" fill="#c9ced1"/><path d="M4 17c2-9 22-9 24 0z" fill="#6e2a27"/><g fill="#94443c"><circle cx="11" cy="14" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="21" cy="15" r="2"/></g>'],
    ['cream', '슈크림', '<path d="M3 17h26c0 8-6 12-13 12S3 25 3 17z" fill="#c9ced1"/><path d="M4 17c1-7 9-6 11-11 3 5 12 3 13 11z" fill="#f8c63e"/>'],
    ['flip', '뒤집개', '<path d="M4 28L20 12" stroke="#7a4a24" stroke-width="5" stroke-linecap="round"/><path d="M19 13l6-6c2-2 5 0 3 3" fill="none" stroke="#c9ced1" stroke-width="3" stroke-linecap="round"/>'],
    ['take', '꺼내기', '<path d="M6 12h20l-2 17H8z" fill="#c29a63"/><path d="M6 12l3-4 3 4 4-4 4 4 3-4 3 4z" fill="#a98250"/><path d="M11 19c5-4 8-2 10 0l4-3v8l-4-3c-2 2-5 4-10-2z" fill="#8a5a26"/>'],
  ];
  function pickTool(id) {
    tool = id;
    for (const b of $('tools').children) b.setAttribute('aria-pressed', b.dataset.tool === id);
  }
  TOOLS.forEach(([id, label, icon], i) => {
    const b = el('button', 'tool', `<svg viewBox="0 0 32 32" aria-hidden="true">${icon}</svg><span>${label}</span>`);
    b.type = 'button'; b.dataset.tool = id; b.setAttribute('aria-keyshortcuts', String(i + 1));
    b.addEventListener('click', () => pickTool(id));
    $('tools').append(b);
  });

  // ---------- 틀 ----------
  function smell(m) {
    const down = m.done[m.flips % 2];
    const side = m.flips ? '뒷면' : '앞면';
    if (Math.max(...m.done) > S.BURNT) return ['burnt', '탄내가 나요!'];
    if (down > S.GOLD[1]) return ['dark', side + ' 진한 냄새, 서둘러요'];
    if (down >= S.GOLD[0]) return ['gold', side + ' 노릇한 냄새!'];
    if (down >= 0.45) return ['warm', side + ' 구수해지는 중'];
    return ['raw', side + ' 지글지글'];
  }
  function mouldInfo(m) {
    if (m.stage === 'empty') return ['', '빈 틀'];
    if (m.stage === 'batter') return ['', '반죽 올림'];
    if (m.stage === 'filled') return ['', NAME[m.filling] + ' 넣음'];
    if (m.stage === 'topped') return ['', '덮었어요, 닫아 주세요'];
    return smell(m);
  }

  function paint(cv, m) {
    const x = cv.getContext('2d');
    const draw = (im) => { if (im.complete && im.naturalWidth) x.drawImage(im, 0, 0, A.W, A.H); };
    x.clearRect(0, 0, A.W, A.H);
    draw(A.plate());
    if (m.stage === 'closed') return draw(A.lid());
    if (m.stage === 'empty') return;
    draw(A.batter(m.base));
    if (m.filling) draw(A.filling(m.filling));
    if (m.stage === 'topped') {
      x.globalAlpha = Math.min(1, m.top / S.POUR[0]) * 0.96;
      draw(A.batter(Math.max(m.top, 0.4)));
      x.globalAlpha = 1;
    }
  }

  let views = [];
  function buildMoulds() {
    $('moulds').replaceChildren();
    $('moulds').dataset.count = g.moulds.length;
    views = g.moulds.map((_, i) => {
      const b = el('button', 'mould', `<canvas width="${A.W}" height="${A.H}" aria-hidden="true"></canvas>
        <i class="steam" aria-hidden="true"><b></b><b></b><b></b></i>
        <span class="gauge" aria-hidden="true"><b></b></span><span class="label"></span>`);
      b.type = 'button';
      b.addEventListener('pointerdown', (e) => { if (tool === 'batter' && e.button === 0) startPour(i); });
      b.addEventListener('keydown', (e) => {
        if (tool === 'batter' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) startPour(i); }
      });
      b.addEventListener('click', () => use(i));
      b.addEventListener('contextmenu', (e) => e.preventDefault());
      $('moulds').append(b);
      return { b, cv: b.querySelector('canvas'), label: b.querySelector('.label'), gauge: b.querySelector('.gauge b'), sig: '' };
    });
  }

  function startPour(i) {
    if (!running) return;
    const r = S.pour(g, i, 0.04);
    if (!r.ok) return toast(r.why, true);
    pouring = i;
  }
  const stopPour = () => (pouring = null);
  for (const ev of ['pointerup', 'pointercancel', 'keyup', 'blur']) window.addEventListener(ev, () => { stopPour(); holding = null; });

  function use(i) {
    if (!running || tool === 'batter') return;
    let r;
    if (tool === 'pat' || tool === 'cream') { r = S.addFilling(g, i, tool); if (r.ok) tone(330, 0.08, 'triangle'); }
    else if (tool === 'flip') { r = S.flip(g, i); if (r.ok) clank(); }
    else {
      r = S.takeOut(g, i);
      if (r.ok) {
        clank();
        toast(r.grade === 'raw' || r.grade === 'burnt' ? r.tip + ' (버렸어요)' : r.tip, r.grade === 'raw' || r.grade === 'burnt');
        popFish(views[i].b, r.fish);
      }
    }
    if (!r.ok) toast(r.why, true);
    render();
  }

  function fishCanvas(f) {
    const c = el('canvas');
    c.width = A.W; c.height = A.H;
    const im = A.fish((f.done[0] + f.done[1]) / 2, f.flash);
    const draw = () => c.getContext('2d').drawImage(im, 0, 0, A.W, A.H);
    if (im.complete && im.naturalWidth) draw(); else im.addEventListener('load', draw, { once: true });
    return c;
  }
  function popFish(host, f) {
    const c = fishCanvas(f);
    c.className = 'pop';
    host.append(c);
    setTimeout(() => c.remove(), 900);
  }

  // ---------- 손님 ----------
  const face = (seed, mad) => A.src(`p-c${seed}${mad ? '-mad' : ''}`);

  const people = new Map();
  function renderCustomers() {
    for (const [id, v] of people) if (!g.customers.some((c) => c.id === id)) { v.li.remove(); people.delete(id); }
    for (const c of g.customers) {
      let v = people.get(c.id);
      if (!v) {
        const li = el('li'), b = el('button', 'guest');
        b.type = 'button';
        const order = Object.keys(c.want).filter((k) => c.want[k]);
        b.innerHTML = `<span class="bubble">${order.map((k) => `<span class="want ${k}">${NAME[k]} <b>${c.want[k]}</b></span>`).join('')}</span><img alt="손님에게 건네기" src="${face(c.look)}"><span class="patience"><b></b></span>`;
        b.addEventListener('click', () => {
          if (!running) return;
          const r = S.serve(g, c.id);
          if (r.ok) { coin(); toast(`${won(r.pay)} 받았어요` + (r.tip ? `, 팁 ${won(r.tip)}` : '')); } else toast(r.why, true);
          render();
        });
        li.append(b); $('customers').append(li);
        v = { li, b, bar: b.querySelector('.patience b') };
        people.set(c.id, v);
      }
      const ratio = c.patience / c.max;
      v.bar.style.transform = `scaleX(${ratio})`;
      const mad = ratio < 0.35;
      if (v.b.classList.contains('grumpy') !== mad) v.b.querySelector('img').src = face(c.look, mad);
      v.b.classList.toggle('grumpy', mad);
      const can = Object.keys(c.want).every((k) => g.rack.filter((f) => f.filling === k).length >= c.want[k]);
      v.b.classList.toggle('ready', can);
    }
  }

  let rackSig = null;
  function renderRack() {
    const sig = g.rack.map((f) => f.id + (f.warm < 0.4 ? 'c' : '')).join();
    if (sig === rackSig) return;
    rackSig = sig;
    $('rack').replaceChildren(...g.rack.map((f) => {
      const li = el('li', f.warm < 0.4 ? 'cold' : '');
      li.append(fishCanvas(f), el('span', f.filling, NAME[f.filling] + (f.warm < 0.4 ? ' 식음' : '')));
      return li;
    }));
    if (!g.rack.length) $('rack').append(el('li', 'none', '진열대가 비었어요. 구운 붕어빵이 여기 놓여요.'));
  }

  // ---------- 사건 ----------
  let shownEvent = null;
  function renderEvent() {
    const box = $('event'), ev = g.event;
    const key = ev ? ev.id : null;
    if (key !== shownEvent) {
      shownEvent = key;
      box.hidden = !ev;
      if (ev) {
        const d = E[ev.id];
        $('event-face').src = A.src('p-' + d.role);
        $('event-who').textContent = d.who;
        $('event-line').textContent = d.line;
        box.dataset.role = d.role;
        $('event-choices').replaceChildren(...d.choices.map((c) => {
          const b = el('button', '', c.label + '<small></small>');
          b.type = 'button';
          b.dataset.i = d.choices.indexOf(c);
          b.addEventListener('click', () => {
            const r = S.choose(g, c.id);
            if (r.ok) { clank(); toast(g.log.shift(), false, 3600); } else toast(r.why, true);
            render();
          });
          return b;
        }));
        buzz();
      }
    }
    if (!ev) return;
    $('event-time').style.transform = `scaleX(${ev.left / E[ev.id].time})`;
    for (const b of $('event-choices').children) {
      const c = E[ev.id].choices[+b.dataset.i];
      const have = S.usable(g, c);
      b.setAttribute('aria-disabled', !!c.fish && have < c.fish);
      const text = [c.fish && `${c.warm ? '따뜻한 ' : ''}붕어빵 ${c.fish}마리 (지금 ${have})`, c.busy && `${c.busy}초 걸림`].filter(Boolean).join(', ') || '바로 끝남';
      if (b.lastChild.textContent !== text) b.lastChild.textContent = text;
    }
  }

  let raidPhase = null;
  function renderRaid() {
    const r = g.raid, phase = r ? r.phase : null;
    if (phase !== raidPhase) {
      if (phase === 'warn') { whistle(); $('raid-note').textContent = r.tipped ? '옆 사장님이 미리 알려줬어요! 시간이 넉넉합니다.' : '구청 단속반이에요! 오기 전에 접으세요.'; }
      if (phase === 'hidden') flap();
      raidPhase = phase;
      $('raid').hidden = phase !== 'warn';
      $('tarp').classList.toggle('down', phase === 'hidden');
      $('tarp').setAttribute('aria-hidden', phase !== 'hidden');
      for (const k of ['griddle', 'counter', 'street', 'rack']) $('stall').querySelector('.' + k).inert = phase === 'hidden';
    }
    const gasOff = !!(r && r.done.gas);
    $('stall').classList.toggle('gas-off', gasOff);
    $('stall').classList.toggle('covered', !!(r && r.done.cover));
    $('heat').disabled = gasOff;
    if (!r) return;
    if (phase === 'warn') {
      $('raid-left').textContent = Math.ceil(r.left) + '초';
      $('raid-time').style.transform = `scaleX(${r.left / r.max})`;
      for (const b of $('raid').querySelectorAll('[data-step]:not(.plead)')) {
        b.setAttribute('aria-pressed', !!r.done[b.dataset.step]);
        b.style.setProperty('--p', (r.progress[b.dataset.step] || 0) / S.STEP_SECONDS);
      }
    }
  }
  // 접기 동작은 꾹 누르고 있어야 진행된다(마우스, 터치, Space/Enter)
  for (const b of document.querySelectorAll('#raid [data-step]:not(.plead)')) {
    const start = () => { if (running) holding = b.dataset.step; };
    b.addEventListener('pointerdown', (e) => { if (e.button === 0) start(); });
    b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); } });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  document.querySelector('#raid .plead').addEventListener('click', () => {
    if (!running || !S.raidStep(g, 'plead').ok) return;
    toast(g.log.shift(), false, 3600);
    render();
  });

  function coach() {
    if (g.day > 1 || g.stats.served > 0) return '';
    const m = g.moulds.find((x) => x.stage !== 'empty');
    if (g.rack.length) return '손님 주문만큼 모이면 손님을 눌러 건네세요';
    if (!m) return '반죽을 고르고 빈 틀을 꾹 눌러 선까지 부으세요';
    if (m.stage === 'batter') return '팥이나 슈크림을 골라 반죽 위에 올리세요';
    if (m.stage === 'filled') return '다시 반죽을 골라 앙금을 덮으세요';
    if (m.stage === 'topped') return '뒤집개로 눌러 뚜껑을 닫으세요';
    if (!m.flips) return '노릇한 냄새가 나면 뒤집개로 뒤집으세요';
    return '뒷면도 노릇해지면 꺼내기를 누르세요';
  }

  function render() {
    $('day').textContent = g.day + '일';
    $('time').textContent = Math.max(0, Math.ceil(S.DAY_SECONDS - g.time)) + '초';
    $('money').textContent = won(g.money);
    $('rep').textContent = Math.round(g.rep);
    renderEvent();
    renderRaid();
    g.moulds.forEach((m, i) => {
      const v = views[i];
      const [mood, text] = mouldInfo(m);
      const sig = [m.stage, m.filling, Math.round(m.base * 14), Math.round(m.top * 14), text].join();
      if (sig !== v.sig) {
        v.sig = sig;
        paint(v.cv, m);
        v.label.textContent = text;
        v.b.dataset.mood = mood;
        v.b.dataset.stage = m.stage;
        v.b.setAttribute('aria-label', `틀 ${i + 1}, ${text}`);
      }
      const amount = m.stage === 'empty' || m.stage === 'batter' ? m.base : m.top;
      v.gauge.style.transform = `scaleX(${amount / 1.4})`;
      v.b.classList.toggle('pouring', pouring === i);
    });
    renderCustomers();
    renderRack();
    $('stall').classList.toggle('busy', g.busy > 0);
    const tip = g.busy > 0 ? `손님 상대 중… ${Math.ceil(g.busy)}초 동안 손을 못 써요` : coach();
    if ($('coach').textContent !== tip) $('coach').textContent = tip;
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (pouring !== null && !S.pour(g, pouring, dt * 0.65).ok) pouring = null;
    if (holding && g.raid && !g.raid.done[holding]) {
      S.raidStep(g, holding, dt);
      if (g.raid.done[holding]) clank();
    }
    const lost = g.stats.lost;
    S.tick(g, dt);
    if (g.stats.lost > lost) toast('기다리던 손님이 그냥 갔어요', true);
    if (sizzle) {
      const hot = g.raid && g.raid.done.gas ? 0 : g.moulds.filter((m) => m.stage === 'closed').length;
      sizzle.gain.value = muted ? 0 : Math.min(0.22, hot * 0.035 * (g.heat + 1) / 2) + (pouring !== null ? 0.08 : 0);
    }
    render();
    if (g.log.length) toast(g.log.shift(), false, 3600);
    if (g.over) return endDay();
    requestAnimationFrame(frame);
  }

  function run(on) {
    if (on === running) return;
    running = on;
    pouring = holding = null;
    if (on) { last = performance.now(); requestAnimationFrame(frame); }
    else if (sizzle) sizzle.gain.value = 0;
  }

  // ---------- 화면 전환 ----------
  const nextSave = () => Object.assign(S.save(g), { day: g.day + 1 });

  function renderShop() {
    $('shop').replaceChildren(...Object.entries(S.GEAR).map(([key, item]) => {
      const level = g.gear[key], price = item.cost[level];
      const li = el('li', '', `<span><b>${item.name}</b><small>${item.desc}</small></span>`);
      const b = el('button', '', price ? won(price) : '다 샀어요');
      b.type = 'button';
      b.disabled = !price || g.money < price;
      b.setAttribute('aria-label', `${item.name} ${price ? won(price) + '에 사기' : '다 샀어요'}`);
      b.addEventListener('click', () => {
        if (!S.buy(g, key).ok) return;
        coin(); store(KEY, nextSave()); renderShop(); $('next').focus();
        $('money').textContent = $('left').textContent = won(g.money);
      });
      li.append(b);
      return li;
    }));
  }

  function endDay() {
    run(false);
    const s = g.stats;
    const signed = (n) => (n < 0 ? '−' : '') + won(Math.abs(n));
    const neighbor = g.ally >= 3 ? '든든한 이웃' : g.ally >= 1 ? '말 트는 사이' : g.ally <= -2 ? '앙숙' : g.ally < 0 ? '서먹함' : g.day < 2 ? '아직 인사 전' : '데면데면';
    const rows = [['판 금액', won(s.sales)], ['팁', won(s.tips)], ['재료비와 가스비', '−' + won(s.cost)], ['사건으로 오간 돈', signed(s.extra)], ['과태료', s.fine ? '−' + won(s.fine) : won(0)],
      ['오늘 순이익', signed(s.sales + s.tips + s.extra - s.cost - s.fine)],
      ['맞은 손님', s.served + '명'], ['놓친 손님', s.lost + '명'], ['완벽하게 구운 것', s.perfect + '마리'], ['버린 것', s.wasted + '마리'],
      ['동네 평판', Math.round(g.rep) + ' / 100'], ['옆 어묵 사장님', neighbor]];
    $('receipt').innerHTML = rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('') + `<tr class="total"><th scope="row">가진 돈</th><td id="left">${won(g.money)}</td></tr>`;
    store(KEY, nextSave());
    renderShop();
    $('closing').showModal();
  }

  function newDay(data) {
    g = S.createGame(data);
    people.clear(); $('customers').replaceChildren(); rackSig = null;
    shownEvent = null; raidPhase = null; $('event').hidden = true; $('raid').hidden = true; $('tarp').classList.remove('down');
    for (const k of ['griddle', 'counter', 'street', 'rack']) $('stall').querySelector('.' + k).inert = false;
    $('stall').classList.toggle('snow', g.weather === 'snow');
    for (const r of document.querySelectorAll('[name=heat]')) r.checked = r.value === '1';
    pickTool('batter');
    buildMoulds();
    render();
  }

  function open() { audio(); run(true); if (g.weather === 'snow' && g.time === 0) toast('눈이 와요. 손님은 늘고, 붕어빵은 빨리 식어요', false, 3600); }
  function pause() {
    if (!running) return;
    run(false);
    $('paused').showModal();
  }

  $('start').addEventListener('click', () => { $('intro').close(); open(); });
  $('resume').addEventListener('click', () => $('paused').close());
  $('paused').addEventListener('close', open);
  $('pause').addEventListener('click', pause);
  $('next').addEventListener('click', () => { $('closing').close(); newDay(nextSave()); open(); });
  let armed = false;
  $('reset').addEventListener('click', () => {
    // confirm()은 아티팩트 틀에서 막히므로 두 번 눌러 확인
    if (!armed) { armed = true; $('reset').textContent = '한 번 더 누르면 기록이 지워져요'; return; }
    armed = false; $('reset').textContent = '처음부터 다시';
    store(KEY, null); $('closing').close(); newDay(null); $('intro').showModal();
  });
  for (const id of ['intro', 'closing']) $(id).addEventListener('cancel', (e) => e.preventDefault());
  $('mute').addEventListener('click', () => { muted = !muted; store(KEY + '-mute', muted); syncMute(); });
  for (const r of document.querySelectorAll('[name=heat]')) r.addEventListener('change', () => { S.setHeat(g, +r.value); clank(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = TOOLS[+e.key - 1];
    if (t && running) pickTool(t[0]);
  });

  syncMute();
  newDay(load(KEY));
  $('intro').showModal();
  A.ready.then(() => { for (const v of views) v.sig = ''; rackSig = null; render(); });
})();
