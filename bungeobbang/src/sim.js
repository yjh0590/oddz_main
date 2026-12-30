// 게임 규칙. DOM을 모르며 node --test 로 검증한다.
(function (root) {
  'use strict';
  const EVENTS = typeof module !== 'undefined' ? require('./events.js') : root.EVENTS;
  const FINE = 8000;
  const RAID_STEPS = ['gas', 'cover', 'tarp'];
  const STEP_SECONDS = 2.5;
  const WARM = 0.5;
  const DAY_SECONDS = 150;
  const PRICE = { pat: 700, cream: 800 };
  const COST = { batter: 120, pat: 130, cream: 170 };
  const HEAT_RATE = [0.075, 0.11, 0.165];
  const GAS = [2, 3, 5]; // 초당, 닫힌 틀 하나당
  const UPPER_HEAT = 0.12; // 위쪽 면에 전해지는 열의 비율
  const RAW = 0.6, BURNT = 1.45, GOLD = [0.8, 1.2], POUR = [0.4, 0.7], POUR_MAX = 1.4;
  const RACK_MAX = 12;
  const GEAR = {
    mould: { name: '붕어빵 틀 추가', desc: '한 번에 한 마리 더 굽는다', cost: [12000, 18000] },
    lamp: { name: '보온등', desc: '진열대 붕어빵이 천천히 식는다', cost: [15000] },
    stove: { name: '천막 난로', desc: '손님이 더 오래 기다린다', cost: [20000] },
    permit: { name: '거리가게 허가', desc: '구청 단속이 확인만 하고 지나간다', cost: [30000] },
  };

  const no = (why) => ({ ok: false, why });
  const yes = (extra) => Object.assign({ ok: true }, extra);
  const emptyMould = () => ({ stage: 'empty', base: 0, top: 0, filling: null, done: [0, 0], flips: 0 });
  const int = (v, lo, hi, d) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : d);

  function createGame(save, random) {
    const s = save && typeof save === 'object' ? save : {};
    const gear = {};
    for (const k in GEAR) gear[k] = int(s.gear && s.gear[k], 0, GEAR[k].cost.length, 0);
    const day = int(s.day, 1, 9999, 1);
    const ally = int(s.ally, -4, 4, 0);
    const rand = random || Math.random;
    return {
      day, ally,
      rep: int(s.rep, 0, 100, 50),
      warned: s.warned === true,
      plan: plan(day, ally, rand), event: null, raid: null, log: [],
      weather: day % 3 === 2 ? 'snow' : 'clear',
      money: int(s.money, 0, 1e9, 10000),
      gear,
      moulds: Array.from({ length: 4 + gear.mould }, emptyMould),
      rack: [], customers: [], busy: 0, heat: 1, time: 0, over: false, nextCustomer: 1, seq: 0,
      random: rand,
      stats: { sales: 0, tips: 0, cost: 0, served: 0, perfect: 0, wasted: 0, lost: 0, fine: 0, extra: 0 },
    };
  }

  const save = (g) => ({ day: g.day, money: g.money, gear: Object.assign({}, g.gear), rep: g.rep, ally: g.ally, warned: g.warned });

  // 그날의 사건 일정
  function plan(day, ally, random) {
    if (day === 1) return [{ at: 50, id: 'haggle' }, { at: 100, id: 'raid' }];
    if (day === 2) return [{ at: 30, id: 'turf1' }, { at: 75, id: 'refund' }, { at: 112, id: 'cutline' }];
    const nag = () => ['haggle', 'refund', 'cutline'][Math.floor(random() * 3)];
    const mid = day % 2 ? 'raid' : day % 4 ? 'turf3' : 'turf2';
    const list = [{ at: 30, id: nag() }, { at: 75, id: mid }, { at: 115, id: nag() }];
    if (ally <= -2 && mid !== 'raid') list.push({ at: 95, id: 'raid' }); // 틀어진 이웃의 신고
    return list.sort((a, b) => a.at - b.at);
  }

  const clampInto = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  function apply(g, e) {
    g.rep = clampInto(g.rep + (e.rep || 0), 0, 100);
    g.ally = clampInto(g.ally + (e.ally || 0), -4, 4);
    if (e.money) { const delta = Math.max(-g.money, e.money); g.money += delta; g.stats.extra += delta; }
    if (e.fish) { const given = g.rack.slice().sort((a, b) => b.warm - a.warm).slice(0, e.fish); g.rack = g.rack.filter((f) => !given.includes(f)); }
    if (e.busy) g.busy = e.busy;
    if (e.say) g.log.push(e.say);
  }

  function startEvent(g, id) {
    if (id === 'raid') {
      if (g.gear.permit) { g.log.push('구청 직원이 허가증을 확인하고 지나갔어요.'); return yes({ passed: true }); }
      const left = g.ally >= 1 ? 17 : 11;
      g.raid = { phase: 'warn', left, max: left, done: {}, progress: {}, tipped: g.ally >= 1 };
      return yes();
    }
    if (!EVENTS[id]) return no('없는 사건이에요');
    g.event = { id, left: EVENTS[id].time };
    return yes();
  }

  const usable = (g, c) => g.rack.filter((f) => !c.warm || f.warm >= WARM).length;
  const tied = (g) => (g.over ? no('오늘 장사는 끝났어요') : g.busy > 0 ? no('손님 상대하느라 손이 없어요') : null);

  function choose(g, choiceId) {
    if (g.over || !g.event) return no('지금은 고를 게 없어요');
    const c = EVENTS[g.event.id].choices.find((x) => x.id === choiceId);
    if (!c) return no('없는 선택이에요');
    if (c.fish && usable(g, c) < c.fish) return no(`진열대에 ${c.warm ? '따뜻한 ' : ''}붕어빵 ${c.fish}마리가 있어야 해요`);
    g.event = null;
    apply(g, c);
    return yes();
  }

  function fine(g) {
    g.raid = null;
    g.warned = true;
    const paid = Math.min(g.money, FINE);
    g.money -= paid;
    g.stats.fine += paid;
  }

  // 걸리면 과태료. 덮지 못한 진열대는 압수
  function caught(g) {
    const covered = g.raid.done.cover;
    fine(g);
    if (!covered) g.rack = [];
    return covered;
  }

  // 천막 접기 동작은 누르고 있는 시간(dt)만큼 진행된다
  function raidStep(g, step, dt) {
    const r = g.raid;
    if (g.over || !r || r.phase !== 'warn') return no('지금은 할 수 없어요');
    if (step === 'plead') {
      if (!g.warned && g.rep >= 60) {
        g.raid = null;
        g.warned = true;
        g.log.push('"평이 좋으시네요. 오늘은 계도만 합니다. 허가를 꼭 받으세요."');
      } else {
        const covered = caught(g);
        g.log.push('사정은 통하지 않았어요. 과태료를 냈어요.' + (covered ? ' 덮어 둔 붕어빵은 지켰어요.' : ' 붕어빵도 치워졌어요.'));
      }
      return yes();
    }
    if (!RAID_STEPS.includes(step)) return no('없는 동작이에요');
    r.progress[step] = Math.min(STEP_SECONDS, (r.progress[step] || 0) + dt);
    if (r.progress[step] >= STEP_SECONDS) r.done[step] = true;
    if (RAID_STEPS.every((k) => r.done[k])) {
      r.phase = 'hidden';
      r.left = r.max = 8;
    }
    return yes();
  }

  function spend(g, won) {
    g.stats.cost += won;
    g.money = Math.max(0, g.money - won);
  }

  function pour(g, i, amount) {
    const m = g.moulds[i];
    if (tied(g)) return tied(g);
    if (m.stage === 'closed') return no('뚜껑이 닫혀 있어요');
    const layer = m.stage === 'empty' || m.stage === 'batter' ? 'base' : 'top';
    const add = Math.min(amount, POUR_MAX - m[layer]);
    if (add <= 0) return no('반죽이 넘쳐요');
    m[layer] += add;
    spend(g, add * COST.batter);
    m.stage = layer === 'base' ? 'batter' : 'topped';
    return yes();
  }

  function addFilling(g, i, kind) {
    const m = g.moulds[i];
    if (tied(g)) return tied(g);
    if (m.stage === 'empty') return no('반죽부터 부어 주세요');
    if (m.stage !== 'batter') return no('앙금은 이미 들어갔어요');
    m.filling = kind;
    m.stage = 'filled';
    spend(g, COST[kind]);
    return yes();
  }

  // 덮개까지 올린 틀은 닫고, 닫힌 틀은 뒤집는다
  function flip(g, i) {
    const m = g.moulds[i];
    if (tied(g)) return tied(g);
    if (m.stage === 'closed') { m.flips++; return yes({ closed: false }); }
    if (m.stage === 'topped') { m.stage = 'closed'; return yes({ closed: true }); }
    if (m.stage === 'filled') return no('덮개 반죽을 먼저 부어 주세요');
    return no(m.stage === 'empty' ? '빈 틀이에요' : '앙금부터 넣어 주세요');
  }

  function judge(m) {
    const [a, b] = m.done;
    if (Math.max(a, b) > BURNT) return { grade: 'burnt', quality: 0, tip: '탔어요. 조금 더 일찍 뒤집거나 꺼내세요' };
    if (Math.min(a, b) < RAW) return { grade: 'raw', quality: 0, tip: a < RAW && b < RAW ? '덜 익었어요. 조금 더 두세요' : '한쪽만 익었어요. 뒤집어 구워야 해요' };
    let q = 1, tip = '';
    for (const d of m.done) {
      if (d < GOLD[0]) { q -= (GOLD[0] - d) * 1.5; tip = '살짝 덜 노릇해요'; }
      if (d > GOLD[1]) { q -= (d - GOLD[1]) * 1.5; tip = '살짝 진하게 구워졌어요'; }
    }
    for (const p of [m.base, m.top]) {
      if (p < POUR[0]) { q -= (POUR[0] - p); tip = '반죽이 적어 속이 비쳐요'; }
      if (p > POUR[1]) { q -= (p - POUR[1]) * 0.4; tip = '반죽이 넘쳐 날개가 생겼어요'; }
    }
    return { grade: tip ? 'good' : 'perfect', quality: Math.max(0.4, q), tip: tip || '겉바속촉!' };
  }

  function takeOut(g, i) {
    const m = g.moulds[i];
    if (tied(g)) return tied(g);
    if (m.stage !== 'closed') return no('닫아서 구운 다음에 꺼낼 수 있어요');
    const r = judge(m);
    const sellable = r.quality > 0;
    if (sellable && g.rack.length >= RACK_MAX) return no('진열대가 가득 찼어요');
    const fish = { id: ++g.seq, filling: m.filling, quality: r.quality, grade: r.grade, warm: 1, done: m.done.slice(), flash: Math.max(m.base, m.top) > POUR[1] };
    if (sellable) g.rack.push(fish); else g.stats.wasted++;
    if (r.grade === 'perfect') g.stats.perfect++;
    g.moulds[i] = emptyMould();
    return yes({ grade: r.grade, tip: r.tip, fish });
  }

  const value = (f) => Math.round((PRICE[f.filling] * (0.4 + 0.6 * f.quality) * (0.7 + 0.3 * f.warm)) / 10) * 10;

  function serve(g, id) {
    const c = g.customers.find((x) => x.id === id);
    if (tied(g)) return tied(g);
    if (!c) return no('손님이 없어요');
    if (g.raid && g.raid.phase === 'hidden') return no('천막을 내려 둔 동안은 팔 수 없어요');
    const picked = [];
    for (const kind in c.want) {
      const have = g.rack.filter((f) => f.filling === kind).sort((a, b) => b.warm - a.warm);
      if (have.length < c.want[kind]) return no((kind === 'pat' ? '팥' : '슈크림') + ' 붕어빵이 모자라요');
      picked.push(...have.slice(0, c.want[kind]));
    }
    const pay = picked.reduce((s, f) => s + value(f), 0);
    const tip = Math.round((pay * 0.2 * (c.patience / c.max)) / 10) * 10;
    g.rack = g.rack.filter((f) => !picked.includes(f));
    g.customers = g.customers.filter((x) => x !== c);
    g.money += pay + tip;
    g.stats.sales += pay;
    g.stats.tips += tip;
    g.stats.served++;
    return yes({ pay, tip });
  }

  function newCustomer(g) {
    const n = 1 + Math.floor(g.random() * (g.day > 1 ? 4 : 3));
    const want = { pat: 0, cream: 0 };
    for (let i = 0; i < n; i++) want[g.random() < 0.6 ? 'pat' : 'cream']++;
    const max = (Math.max(26, 42 - g.day * 2) + n * 9) * (g.gear.stove ? 1.3 : 1);
    const free = [0, 1, 2, 3, 4, 5].filter((n) => !g.customers.some((c) => c.look === n));
    return { id: ++g.seq, want, patience: max, max, look: free[Math.floor(g.random() * free.length)] };
  }

  function setHeat(g, level) { g.heat = int(level, 0, 2, 1); }

  function tickStory(g, dt) {
    if (g.event) {
      g.event.left -= dt;
      if (g.event.left <= 0) {
        const t = EVENTS[g.event.id].timeout;
        g.event = null;
        apply(g, t);
      }
    }
    if (g.raid) {
      g.raid.left -= dt;
      if (g.raid.left <= 0) {
        if (g.raid.phase === 'warn') { const covered = caught(g); g.log.push(`단속반에 걸렸어요. 과태료 ${FINE.toLocaleString('ko-KR')}원, ${covered ? '덮어 둔 진열대는 지켰어요.' : '진열대는 압수.'}`); }
        else { g.raid = null; g.log.push('단속반이 지나갔어요. 다시 천막을 올립니다.'); }
      }
    }
    if (!g.event && !g.raid && g.plan.length && g.time >= g.plan[0].at) startEvent(g, g.plan.shift().id);
  }

  function tick(g, dt) {
    if (g.over) return;
    g.time += dt;
    g.busy = Math.max(0, g.busy - dt);
    tickStory(g, dt);
    const gasOff = g.raid && g.raid.done.gas;
    const hidden = g.raid && g.raid.phase === 'hidden';
    const snow = g.weather === 'snow';
    if (!gasOff) {
      for (const m of g.moulds) {
        if (m.stage !== 'closed') continue;
        const down = m.flips % 2;
        m.done[down] += HEAT_RATE[g.heat] * dt;
        m.done[1 - down] += HEAT_RATE[g.heat] * UPPER_HEAT * dt;
        spend(g, GAS[g.heat] * dt);
      }
    }
    for (const f of g.rack) f.warm = Math.max(0, f.warm - (dt * (snow ? 1.5 : 1)) / (g.gear.lamp ? 180 : 60));
    if (!hidden) {
      for (const c of g.customers) c.patience -= dt;
      const before = g.customers.length;
      g.customers = g.customers.filter((c) => c.patience > 0);
      g.stats.lost += before - g.customers.length;
      g.nextCustomer -= dt;
      if (g.nextCustomer <= 0 && g.customers.length < 3 && g.time < DAY_SECONDS - 15) {
        g.customers.push(newCustomer(g));
        // 평판이 좋고 눈이 오면 손님이 잦다
        g.nextCustomer = (Math.max(6, 11 - g.day * 0.5) + g.random() * 4) * (1.3 - g.rep * 0.006) * (snow ? 0.8 : 1);
      }
    }
    if (g.time >= DAY_SECONDS) { g.over = true; g.event = null; g.raid = null; g.money = Math.round(g.money / 10) * 10; }
  }

  function buy(g, key) {
    const item = GEAR[key];
    const level = g.gear[key];
    if (!item || level >= item.cost.length) return no('더 살 수 없어요');
    if (g.money < item.cost[level]) return no('돈이 모자라요');
    g.money -= item.cost[level];
    g.gear[key]++;
    if (key === 'mould') g.moulds.push(emptyMould());
    return yes();
  }

  const api = { EVENTS, FINE, STEP_SECONDS, usable, startEvent, choose, raidStep, DAY_SECONDS, PRICE, GEAR, RAW, BURNT, GOLD, POUR, createGame, save, pour, addFilling, flip, takeOut, serve, value, setHeat, tick, buy, judge };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Sim = api;
})(this);
