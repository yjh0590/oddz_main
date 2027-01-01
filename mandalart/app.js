const KEY = 'mandalart.v1';
const $ = id => document.getElementById(id);
const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

let raw = null;
try { raw = localStorage.getItem(KEY); } catch { /* 저장소를 막은 브라우저 */ }
const saved = raw && parseState(raw);
if (raw && !saved) {
  try { localStorage.setItem(KEY + '.broken', raw); } catch { /* 백업 실패해도 앱은 연다 */ }
}

let state = saved || emptyState();
let selected = { type: 'goal' };
let block = 4; // 좁은 화면에서 보여주는 블록
let stampMode = false;
let drawn = [];
let setName = ''; // 고른 예시 세트. ''는 전체(매일·매주·가끔)
const narrow = matchMedia('(max-width: 820px)'); // 휴대폰: 아래에서 올라오는 작성창을 쓴다
const cells = []; // { input, slot, block }

const same = (x, y) => x.type === y.type && x.a === y.a && x.i === y.i;
const hasContent = () => state.goal || state.areas.some(Boolean) || state.acts.flat().some(Boolean) || totalStamps(state) > 0;

// 되돌리기: 모든 변경이 save()를 거치므로 여기서 직전 모습을 쌓는다. 새로고침하면 비워진다
const past = [];
let last = JSON.stringify(state);
let lastTag = ''; // 같은 칸에 이어서 타자하는 동안은 한 번으로 묶는다
document.addEventListener('focusout', () => { lastTag = ''; });
const showUndo = () => document.querySelectorAll('.undo').forEach(b => { b.disabled = !past.length; });

function save(tag = '') {
  const next = JSON.stringify(state);
  if (next !== last) {
    if (!tag || tag !== lastTag) past.push(last);
    if (past.length > 50) past.shift();
    last = next;
    lastTag = tag;
    showUndo();
  }
  persist();
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    showProgress('저장됨');
  } catch {
    showProgress('저장할 수 없어요. 닫기 전에 ‘백업 저장’을 눌러 주세요');
  }
}

function showProgress(note) {
  const n = state.acts.flat().filter(v => v.trim()).length;
  $('status').textContent = `실천 64칸 중 ${n}칸${note ? ' · ' + note : ''}`;
}

function fit(input) {
  // 긴 글은 글씨를 줄여 칸 안에 다 보이게 한다
  input.dataset.len = input.value.length > 24 ? 'long' : input.value.length > 12 ? 'mid' : '';
  input.style.height = 'auto';
  if (input.scrollHeight) input.style.height = input.scrollHeight + 'px';
}

function label(slot) {
  if (slot.type === 'goal') return '핵심 목표';
  const area = state.areas[slot.a] || `영역 ${slot.a + 1}`;
  return slot.type === 'area' ? `영역 ${slot.a + 1}` : `${area}의 실천 ${slot.i + 1}`;
}

function buildSheet() {
  for (let b = 0; b < 9; b++) {
    const box = el('div', { className: 'block' });
    box.dataset.block = b;
    for (let p = 0; p < 9; p++) {
      const slot = slotOf(b, p);
      const cell = el('label', { className: 'cell ' + slot.type });
      if (slot.type !== 'goal') cell.dataset.color = slot.a;
      const input = el('textarea', { rows: 1, maxLength: 40, spellcheck: false });
      input.addEventListener('focus', () => select(slot));
      input.addEventListener('input', () => {
        setValue(state, slot, input.value.replace(/\n/g, ' '));
        sync(input);
        save('type:' + label(slot));
        renderHelp();
      });
      input.addEventListener('keydown', e => {
        if (!input.readOnly && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); input.blur(); }
      });
      cell.addEventListener('click', e => {
        if (!stampMode && !narrow.matches) return;
        e.preventDefault();
        if (stampMode) stamp(slot);
        else openEditor(slot);
      });
      input.addEventListener('keydown', e => {
        if (!input.readOnly || (e.key !== 'Enter' && e.key !== ' ') || e.repeat) return;
        e.preventDefault();
        if (stampMode) stamp(slot);
        else openEditor(slot);
      });
      cell.append(input);
      box.append(cell);
      cells.push({ input, slot, block: b });
    }
    $('sheet').append(box);
  }
}

function sync(source) {
  for (const { input, slot } of cells) {
    const v = getValue(state, slot);
    if (input !== source && input.value !== v) input.value = v;
    input.setAttribute('aria-label', label(slot));
    input.placeholder = slot.type === 'goal' ? '핵심 목표' : slot.type === 'area' ? `영역 ${slot.a + 1}` : '';
    fit(input);
  }
  $('sheet-title').textContent = title();
  if ($('name') !== document.activeElement) $('name').value = state.name;
  applyFont();
  renderStamps();
  renderTabs();
}

function renderTabs() {
  const tabs = $('tabs');
  if (!tabs.children.length) {
    for (let b = 0; b < 9; b++) {
      const btn = el('button', { type: 'button' });
      if (b !== 4) btn.dataset.color = ring(b);
      btn.addEventListener('click', () => {
        const slot = slotOf(b, 4);
        select(slot, b);
      });
      tabs.append(btn);
    }
  }
  [...tabs.children].forEach((btn, b) => {
    btn.textContent = b === 4 ? '가운데' : state.areas[ring(b)] || `영역 ${ring(b) + 1}`;
    btn.setAttribute('aria-pressed', b === block);
  });
  document.querySelectorAll('.block').forEach(x => x.classList.toggle('current', +x.dataset.block === block));
}

function select(slot, showBlock) {
  selected = slot;
  const here = showBlock ?? cells.find(c => c.input === document.activeElement)?.block;
  if (here !== undefined) block = here;
  cells.forEach(c => c.input.parentElement.classList.toggle('selected', same(c.slot, slot)));
  $('help-note').textContent = '';
  renderTabs();
  cells.filter(c => c.block === block).forEach(c => fit(c.input));
  renderHelp();
  if ($('editor').open) fillEditor();
}

/* 휴대폰 작성창 */
function fillEditor() {
  const v = getValue(state, selected);
  if ($('edit').value !== v) $('edit').value = v;
  $('edit').setAttribute('aria-label', label(selected));
}

function openEditor(slot) {
  select(slot);
  fillEditor();
  $('editor').showModal();
  aboveKeyboard();
  $('help-title').focus(); // 바로 키보드가 뜨지 않게
  $('editor').scrollTop = 0;
}

// 키보드는 화면을 줄이지 않고 덮기 때문에, 가린 높이만큼 작성창을 올리고 남은 높이에 맞춘다
function aboveKeyboard() {
  const vv = window.visualViewport;
  if (!vv || vv.scale > 1.01) return; // 손가락으로 확대한 상태는 키보드가 아니다
  const covered = Math.max(0, innerHeight - vv.height - vv.offsetTop);
  $('editor').style.bottom = covered ? `${covered}px` : '';
  $('editor').style.maxHeight = covered ? `${vv.height - 8}px` : '';
}
window.visualViewport?.addEventListener('resize', aboveKeyboard);
window.visualViewport?.addEventListener('scroll', aboveKeyboard);

function layout() {
  if (narrow.matches) $('editor-body').append($('helper'));
  else {
    $('editor').close();
    document.querySelector('aside').prepend($('helper'));
  }
  cells.forEach(c => { c.input.readOnly = stampMode || narrow.matches; });
}
narrow.addEventListener('change', layout);
$('edit').addEventListener('input', () => {
  setValue(state, selected, $('edit').value);
  sync();
  save('type:' + label(selected));
  renderHelp();
});
$('edit').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('editor').close(); }
});
$('edit-close').addEventListener('click', () => $('editor').close());
// 어두운 바깥 부분을 누르면 닫는다
$('editor').addEventListener('click', e => {
  if (e.target === $('editor') && e.clientY < $('editor').getBoundingClientRect().top) $('editor').close();
});

function renderHelp() {
  renderFill();
  if ($('editor').open) fillEditor(); // 채우기·바꾸기 뒤에도 입력창이 칸의 글과 같아야 한다
  const s = selected;
  let title, question, ideas = [];

  if (s.type === 'goal') {
    title = '핵심 목표';
    question = '이 표를 다 채우면 무엇이 되어 있고 싶은가요? 떠오르지 않으면 아래에서 골라 시작해도 돼요.';
    ideas = GOALS;
  } else if (s.type === 'area') {
    title = label(s);
    question = '핵심 목표를 이루려면 무엇이 받쳐줘야 할까요?';
    ideas = Object.keys(CATEGORIES).filter(n => !state.areas.includes(n));
  } else {
    const name = state.areas[s.a];
    const cat = CATEGORIES[name];
    title = name || `영역 ${s.a + 1}`;
    if (cat) {
      question = cat.q;
    } else {
      question = name ? '직접 만든 영역이네요. 이 질문에 답하면서 채워 보세요.' : '영역 이름부터 적으면 어울리는 예시를 보여 드려요.';
    }
  }

  $('help-title').textContent = title;
  $('help-question').textContent = question;

  const cat = s.type === 'act' ? CATEGORIES[state.areas[s.a]] : null;
  const custom = s.type === 'act' && state.areas[s.a] && !cat;
  const chip = text => {
    const btn = el('button', { type: 'button', textContent: text });
    btn.addEventListener('click', () => use(text));
    const li = el('li');
    li.append(btn);
    return li;
  };
  // 실천 예시는 매일·매주·가끔으로 묶고, 이미 적은 것은 뺀다
  const grouped = () => cat.groups.flatMap((group, g) => {
    const rest = group.filter(x => !state.acts[s.a].includes(x));
    if (!rest.length) return [];
    const list = el('ul');
    list.append(...rest.map(chip));
    const li = el('li');
    li.append(el('h3', { textContent: GROUP_NAMES[g] }), list);
    return [li];
  });
  const set = cat ? currentSet(s.a) : null;
  renderSets(cat ? s.a : undefined);
  $('ideas').className = custom ? 'questions' : set ? 'area' : cat ? 'grouped' : s.type;
  $('ideas').replaceChildren(...(custom ? OWN_QUESTIONS.map(q => el('li', { textContent: q })) : set ? set.filter(x => !state.acts[s.a].includes(x)).map(chip) : cat ? grouped() : ideas.map(chip)));
}

// 선택한 칸이 비었으면 거기에, 아니면 같은 묶음의 다음 빈칸에 넣는다. 적은 글은 덮어쓰지 않는다.
function use(text) {
  let target = selected;
  if (getValue(state, target).trim()) {
    const free = target.type === 'area' ? state.areas.findIndex(v => !v.trim())
      : target.type === 'act' ? state.acts[target.a].findIndex(v => !v.trim()) : -1;
    if (free < 0) {
      $('help-note').textContent = '빈칸이 없어요. 바꾸고 싶은 칸을 지운 뒤 눌러 주세요.';
      return;
    }
    target = target.type === 'area' ? { type: 'area', a: free } : { type: 'act', a: target.a, i: free };
  }
  setValue(state, target, text);
  sync();
  save();
  select(target);
}

const currentSet = a => SETS[state.areas[a]]?.[setName];

function renderSets(a) {
  const scrolled = $('sets').scrollLeft; // 다시 그려도 넘겨 본 위치를 유지한다
  const sets = a === undefined ? null : SETS[state.areas[a]];
  $('sets').replaceChildren(...(sets ? ['', ...Object.keys(sets)] : []).map(name => {
    const btn = el('button', { type: 'button', textContent: name || '전체' });
    btn.setAttribute('aria-pressed', name === (sets[setName] ? setName : ''));
    btn.addEventListener('click', () => {
      setName = name;
      renderHelp();
      [...$('sets').children].find(b => b.textContent === (name || '전체'))?.focus();
    });
    return btn;
  }));
  $('sets').scrollLeft = scrolled;
}

// 영역 이름이 예시 목록에 있고 빈칸이 있으면 한 번에 채우기
function fillable() {
  const a = selected.a;
  const cat = a === undefined ? null : CATEGORIES[state.areas[a]];
  if (!cat) return null;
  const free = state.acts[a].flatMap((v, i) => (v.trim() ? [] : [i]));
  const rest = (currentSet(a) || cat.ideas).filter(x => !state.acts[a].includes(x));
  const n = Math.min(free.length, rest.length);
  return n ? { a, free: free.slice(0, n), rest } : null;
}

function renderFill() {
  const f = fillable();
  $('fill').hidden = !f;
  if (f) $('fill').textContent = `빈칸 ${f.free.length}개를 예시로 채우기`;
  const s = swappable();
  $('swap').hidden = !s;
  if (s) $('swap').textContent = setName && currentSet(s.a) ? `이 영역을 ‘${setName}’ 세트로 바꾸기` : '이 영역을 새 예시 8개로 바꾸기';
}

// 뭔가 적혀 있는 영역은 8칸을 한 번에 갈아 끼울 수 있다. '전체'에서는 지금 없는 예시를 고른다
function swappable() {
  const a = selected.a;
  const cat = a === undefined ? null : CATEGORIES[state.areas[a]];
  if (!cat || !state.acts[a].some(v => v.trim())) return null;
  const items = (currentSet(a) || cat.ideas.filter(x => !state.acts[a].includes(x))).slice(0, 8);
  return items.length === 8 && items.join('\n') !== state.acts[a].join('\n') ? { a, items } : null;
}

$('fill').addEventListener('click', () => {
  const f = fillable();
  if (!f) return;
  f.free.forEach((i, n) => { state.acts[f.a][i] = f.rest[n]; });
  sync();
  save();
  renderHelp();
});

$('swap').addEventListener('click', () => {
  const s = swappable();
  if (!s) return;
  const stamps = Object.values(state.log).flat().filter(k => k.startsWith(s.a + '-')).length;
  const warn = stamps ? `\n이 영역의 도장 ${stamps}개도 함께 지워져요.` : '';
  if (!confirm(`‘${state.areas[s.a]}’ 영역의 8칸을 새 예시로 바꿀까요? 지금 적은 글은 사라져요.${warn}`)) return;
  replaceArea(state, s.a, s.items);
  drawn = [];
  sync();
  save();
  renderHelp();
});

/* 도장 */
const title = () => `${state.year}년 ${state.name.trim() || '나'}의 만다라트`;
const textOf = key => { const [a, i] = key.split('-'); return state.acts[a][i]; };

function stamp(slot) {
  if (slot.type !== 'act') return;
  if (!getValue(state, slot).trim()) {
    showProgress('빈칸에는 도장을 찍을 수 없어요');
    return;
  }
  toggleStamp(state, dayKey(), `${slot.a}-${slot.i}`);
  save();
  renderStamps();
}

function renderStamps() {
  const day = dayKey();
  for (const { input, slot } of cells) {
    if (slot.type !== 'act') continue;
    const key = `${slot.a}-${slot.i}`;
    const count = input.value.trim() ? stampCount(state, key) : 0;
    const today = count > 0 && stampedOn(state, day, key);
    const cell = input.parentElement;
    if (count) cell.dataset.count = count; else delete cell.dataset.count;
    cell.classList.toggle('today', today);
    if (count) input.setAttribute('aria-label', `${label(slot)}, 도장 ${count}번${today ? ', 오늘 완료' : ''}`);
    else input.setAttribute('aria-label', label(slot));
  }
  renderToday();
}

function renderToday() {
  const day = dayKey();
  const now = new Date();
  $('today-title').textContent = `${now.getMonth() + 1}월 ${now.getDate()}일`;
  $('n-today').textContent = `${state.log[day]?.length || 0}개`;
  $('n-streak').textContent = `${streak(state)}일`;
  $('n-total').textContent = `${totalStamps(state)}개`;
  $('drawn').replaceChildren(...drawn.filter(k => textOf(k).trim()).map(key => {
    const btn = el('button', { type: 'button', textContent: textOf(key) });
    btn.setAttribute('aria-pressed', stampedOn(state, day, key));
    btn.addEventListener('click', () => { toggleStamp(state, day, key); save(); renderStamps(); });
    const li = el('li');
    li.append(btn);
    return li;
  }));
  const counts = state.areas.map((_, a) => Object.values(state.log).flat().filter(k => k.startsWith(a + '-')).length);
  const max = Math.max(1, ...counts);
  $('bars').replaceChildren(...counts.map((n, a) => {
    const li = el('li');
    li.dataset.color = a;
    const bar = el('i');
    bar.style.width = `${(n / max) * 100}%`;
    li.append(el('span', { textContent: state.areas[a] || `영역 ${a + 1}` }), bar, el('b', { textContent: n }));
    return li;
  }));
}

$('draw').addEventListener('click', () => {
  drawn = pickActions(state, dayKey(), 3);
  if (!drawn.length) showProgress('뽑을 실천이 없어요. 칸을 먼저 적거나, 오늘 것을 이미 다 했어요');
  renderToday();
});

function setMode(stamp) {
  stampMode = stamp;
  document.body.classList.toggle('stamping', stamp);
  $('mode-write').setAttribute('aria-pressed', !stamp);
  $('mode-stamp').setAttribute('aria-pressed', stamp);
  $('helper').hidden = stamp;
  $('today').hidden = !stamp;
  layout();
  renderStamps();
}
$('mode-write').addEventListener('click', () => setMode(false));
$('mode-stamp').addEventListener('click', () => setMode(true));

/* 되돌리기 */
function undo() {
  if (!past.length) return;
  last = past.pop();
  lastTag = '';
  state = parseState(last);
  drawn = [];
  persist();
  sync();
  renderHelp();
  showUndo();
}
document.querySelectorAll('.undo').forEach(b => b.addEventListener('click', undo));

/* 글씨체 */
for (const [id, f] of Object.entries(FONTS)) $('font').append(el('option', { value: id, textContent: f.label }));
const refit = () => cells.forEach(c => fit(c.input));

function applyFont() {
  const f = FONTS[state.font];
  const root = document.documentElement.style;
  if (root.getPropertyValue('--sheet-font') === f.family) return;
  root.setProperty('--sheet-font', f.family);
  root.setProperty('--scale', f.scale);
  $('font').value = state.font;
  refit();
  // 글꼴 파일은 처음 쓸 때 받으므로, 다 받은 뒤 한 번 더 맞춘다
  document.fonts?.load(`20px ${f.family}`, state.goal + state.areas.join('') + state.acts.flat().join('') || '가').then(refit, () => {});
}
$('font').addEventListener('change', () => {
  state.font = $('font').value;
  save();
  applyFont();
});

/* 이름, 이미지, 백업 */
$('name').addEventListener('input', () => {
  state.name = $('name').value;
  $('sheet-title').textContent = title();
  save('name');
});

function download(blob, name) {
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

$('png').addEventListener('click', async () => {
  try {
    download(await drawPng(state, title()), `mandalart-${state.year}.png`);
  } catch {
    showProgress('이미지를 만들지 못했어요. ‘인쇄 · PDF’를 써 주세요');
  }
});
$('backup').addEventListener('click', () =>
  download(new Blob([JSON.stringify(state)], { type: 'application/json' }), `mandalart-${state.year}-${dayKey()}.json`));
$('restore').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  $('file').value = '';
  if (!file) return;
  const next = file.size < 1e6 ? parseState(await file.text()) : null;
  if (!next) showProgress('만다라트 백업 파일이 아니에요');
  else replaceState(next);
});

/* 새해 문구 */
{
  const year = planYear();
  const z = zodiac(year);
  $('year').textContent = year;
  $('hanja').textContent = z.hanja;
  $('zodiac').textContent = `${z.name}년 ${z.color} ${z.animal}의 해`;
  const now = new Date();
  const left = Math.round((new Date(year + 1, 0, 1) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
  $('dday').textContent = now.getFullYear() === year ? `${year}년은 오늘을 포함해 ${left}일 남았어요.` : `${year}년을 미리 준비해 보세요.`;
}

/* 시작 화면 */
const picked = new Set();

function showStep(areas) {
  $('step-purpose').hidden = areas;
  $('step-areas').hidden = !areas;
}

function updateCount() {
  $('count').textContent = `${picked.size} / 8`;
  $('make').disabled = picked.size !== 8;
  document.querySelectorAll('#pool button').forEach(b => {
    const on = picked.has(b.textContent);
    b.setAttribute('aria-pressed', on);
    b.disabled = !on && picked.size === 8;
  });
}

function replaceState(next) {
  if (hasContent() && !confirm('지금 적은 내용과 도장 기록이 모두 바뀌어요. 계속할까요?\n남겨 두려면 먼저 ‘백업 저장’을 눌러 주세요.')) return;
  state = next;
  drawn = [];
  save();
  $('start').close();
  sync();
  select({ type: 'goal' }, 4);
  $('write').scrollIntoView();
}

for (const p of PRESETS) {
  const btn = el('button', { type: 'button' });
  btn.append(el('strong', { textContent: p.name }), el('span', { textContent: p.areas.slice(0, 4).join(', ') + ' 등' }));
  btn.addEventListener('click', () => {
    picked.clear();
    p.areas.forEach(a => picked.add(a));
    $('goal-input').value = p.goal;
    showStep(true);
    updateCount();
  });
  $('presets').append(btn);
}

for (const name of Object.keys(CATEGORIES)) {
  const btn = el('button', { type: 'button', textContent: name });
  btn.addEventListener('click', () => {
    picked.has(name) ? picked.delete(name) : picked.add(name);
    updateCount();
  });
  $('pool').append(btn);
}

$('goal-input').addEventListener('keydown', e => { if (e.key === 'Enter') e.preventDefault(); });
$('back').addEventListener('click', () => showStep(false));
$('blank').addEventListener('click', () => replaceState({ ...emptyState(), name: state.name, font: state.font }));
$('make').addEventListener('click', () => {
  const next = emptyState();
  next.goal = $('goal-input').value.trim();
  next.areas = [...picked];
  next.name = state.name;
  next.font = state.font;
  replaceState(next);
});
function openStart() { showStep(false); $('start').showModal(); }
$('restart').addEventListener('click', openStart);
$('begin').addEventListener('click', () => (hasContent() ? $('write').scrollIntoView() : openStart()));
$('print').addEventListener('click', () => window.print());
addEventListener('beforeprint', () => { document.body.classList.add('printing'); cells.forEach(c => fit(c.input)); });
addEventListener('afterprint', () => { document.body.classList.remove('printing'); cells.forEach(c => fit(c.input)); });
addEventListener('resize', refit);
document.fonts?.ready.then(refit);
document.fonts?.addEventListener('loadingdone', refit);

buildSheet();
layout();
sync();
select({ type: 'goal' }, 4);
showUndo();
showProgress(raw && !saved ? '저장된 내용을 읽지 못해 따로 보관했어요' : '');
if (hasContent()) $('begin').textContent = '이어서 쓰기';
