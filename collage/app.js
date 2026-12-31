'use strict';

// 1~2월에는 지난해 결산을 만드는 경우가 많다.
const today = new Date();
const YEAR = today.getMonth() < 2 ? today.getFullYear() - 1 : today.getFullYear();

const CATEGORIES = [
  { label: '음식', title: `${YEAR} 음식 결산`, subtitle: '올해 맛보고 마신 것들', color: '#ea580c',
    about: '맛보거나 마신 것 (외식, 집밥, 카페, 디저트, 술, 간식)' },
  { label: '여정', title: `${YEAR} 여정 기록`, subtitle: '익숙한 동네 밖으로 떠났던 날들', color: '#0284c7',
    about: '평소 생활 반경 밖으로 떠난 모든 이동 (여행, 근교 나들이, MT·LT, 답사, 새로운 동네)' },
  { label: '모먼트', title: '기억에 남는 모먼트', subtitle: '한 줄 썰이 있는 순간들', color: '#7c3aed',
    about: '한 줄 썰(스토리)이 있는 순간 (해프닝, 행사, 축하, 웃긴 컷, 캡처)' },
  { label: '공간·풍경', title: '시선이 머문 공간·풍경', subtitle: '날짜와 장소를 지워도 예쁜 장면들', color: '#059669',
    about: '날짜·장소 지워도 예쁜 정적인 배경·계절감 (하늘, 노을, 동네 스냅, 창밖)' },
  { label: '도전·성취', title: `${YEAR} 도전과 성취 기록`, subtitle: '시간과 노력을 들여 남긴 것들', color: '#dc2626',
    about: '시간과 노력을 들여 남긴 결과물·루틴 (운동, 작업물, 공부, 프로젝트)' },
  { label: '수확·템', title: `${YEAR} 수확템 결산`, subtitle: '올해 내 손에 남은 것들', color: '#b45309',
    about: '올해 사서 손에 남은 것, 내돈내산 (물건, 소품, 굿즈, 옷, 기기)' },
  { label: '취향·수집', title: `${YEAR} 취향 수집`, subtitle: '모으고 꽂혔던 것들', color: '#db2777',
    about: '모으거나 꽂힌 것 (티켓, 포스터, 책, 음료 캔·패키지, 플레이리스트 캡처)' },
  { label: '루틴·작업대', title: `${YEAR} 루틴과 작업대`, subtitle: '반복되는 내 생활의 장면들', color: '#475569',
    about: '성취 인증이 아닌 반복되는 생활 (책상 세팅, 운동 전후, 공부·코딩 화면, 커피 잔)' },
  { label: '비하인드·짤', title: `${YEAR} 비하인드 컷`, subtitle: '모먼트보다 가벼운 웃긴 컷들', color: '#0f766e',
    about: '모먼트보다 가벼운 컷 (망한 요리, 오타·실수 캡처, 웃긴 길거리 발견)' },
  { label: '계절·디테일', title: `${YEAR} 계절의 디테일`, subtitle: '가까이서 본 작은 장면들', color: '#4d7c0f',
    about: '가까이 찍은 클로즈업 (나뭇잎, 그림자, 식기, 조명)' },
  { label: '자유', title: '우리의 순간들', subtitle: '', color: '', about: '분류 배지 없이 자유롭게' } // 분류 배지 없음
];

const MAX_CELLS = 30;
const MAX_SIDE = 2000; // 이보다 큰 사진은 줄여서 보관한다 (휴대폰 메모리).
const WIDTHS = [420, 480, 640, 760, 820, 860]; // 가로 칸 수별 콜라주 너비 (CSS px)
const GRADIENTS = [
  ['#fde68a', '#fca5a5'],
  ['#bfdbfe', '#ddd6fe'],
  ['#bbf7d0', '#a5f3fc'],
  ['#312e81', '#111827']
];
const SOLIDS = ['#f3f4f6', '#ffffff', '#f7f3eb', '#18181b'];
// 스티커는 이모지라서 따로 받는 그림 파일이 없다.
const STICKERS = ['❤️', '✨', '⭐', '🌸', '🍀', '🌈', '☀️', '🌙', '🎉', '🎂', '🎁', '🎈', '📸', '✈️', '🌊', '⛰️', '🍜', '🍰', '☕', '🐶', '🐱', '👍', '💬', '📌'];
const FONTS = {
  sans: '"Pretendard Variable", "Malgun Gothic", sans-serif',
  serif: '"Nanum Myeongjo", "Batang", "AppleMyungjo", serif',
  hand: '"Nanum Pen Script", "Pretendard Variable", cursive'
};
const WEIGHTS = { sans: 800, serif: 700, hand: 400 };

const state = {
  category: 0,
  cols: 3,
  gap: 12,
  padding: 24,
  radius: 12,
  borderWidth: 4,
  borderColor: '#ffffff',
  bg: { colors: ['#f3f4f6', '#f3f4f6'], photo: null },
  slots: Array(12).fill(null), // { img, url, size, fit, back, backColor, zoom, x, y, caption, soft, blur, blurUrl }
  items: [], // { kind, text, x, y, size, rotate, color, font, look, el } x·y는 콜라주 크기에 대한 비율
  item: null,
  selected: null,
  swapping: false,
  uploadTo: null,
  dragFrom: null
};

const $ = id => document.getElementById(id);
const rgb = hex => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const toHex = parts => `#${parts.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const isDark = hex => {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
};
const lighten = (hex, amount) => toHex(rgb(hex).map(v => v + (255 - v) * amount));
const gradientCss = ([a, b]) => `linear-gradient(${a}, ${b})`;
const isPhoto = file => file.type.startsWith('image/');
const photoCount = () => state.slots.filter(Boolean).length;

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
}

/* ---------- 사진 ---------- */

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

async function decode(url) {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

// 파일을 읽고, 너무 크면 줄인다. 투명한 형식은 PNG로 남겨 배경이 비치게 한다.
async function readImage(file) {
  let url = URL.createObjectURL(file);
  try {
    let img = await decode(url);
    const ratio = MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight);
    if (ratio < 1) {
      const canvas = makeCanvas(img.naturalWidth * ratio, img.naturalHeight * ratio);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png';
      const blob = await new Promise(resolve => canvas.toBlob(resolve, type, 0.92));
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(blob);
      img = await decode(url);
    }
    return { img, url };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

// 사진에서 평균색과 흐린 배경을 만든다. 흐림은 작게 줄였다 늘려서 만든다(ctx.filter는 브라우저를 탄다).
function analyze(img) {
  const shape = img.naturalHeight / img.naturalWidth;
  // 한 번에 크게 줄이면 Safari에서 점무늬가 생겨 절반씩 줄인다.
  let source = img;
  let width = img.naturalWidth;
  do {
    width = Math.max(20, width / 2);
    const half = makeCanvas(width, width * shape);
    const ctx = half.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, half.width, half.height);
    ctx.drawImage(source, 0, 0, half.width, half.height);
    source = half;
  } while (width > 20);
  const tiny = source;

  const { data } = tiny.getContext('2d').getImageData(0, 0, tiny.width, tiny.height);
  const sum = [0, 0, 0];
  data.forEach((value, i) => { if (i % 4 < 3) sum[i % 4] += value; });
  const soft = toHex(sum.map(value => value / (data.length / 4)));

  const blur = makeCanvas(320, 320 * shape);
  const ctx = blur.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = soft;
  ctx.fillRect(0, 0, blur.width, blur.height);
  ctx.drawImage(tiny, 0, 0, blur.width, blur.height);
  return { soft, blur, blurUrl: blur.toDataURL('image/jpeg', 0.85) };
}

async function loadPhoto(file) {
  const { img, url } = await readImage(file);
  return { img, url, size: '1x1', fit: 'fill', back: 'auto', backColor: '#ffffff', zoom: 100, x: 50, y: 50, caption: '', ...analyze(img) };
}

function setSlot(index, photo) {
  const old = state.slots[index];
  if (old) {
    URL.revokeObjectURL(old.url);
    // 사진을 바꿔도 칸에 해 둔 꾸밈은 남긴다.
    if (photo) {
      for (const key of ['size', 'fit', 'back', 'backColor', 'zoom', 'caption']) photo[key] = old[key];
    }
  }
  state.slots[index] = photo;
}

// 빈 칸부터 채우고, 모자라면 칸을 늘린다. 이미 올린 사진은 덮어쓰지 않는다.
async function addPhotos(fileList) {
  const files = Array.from(fileList).filter(isPhoto);
  if (!files.length) return toast('사진 파일만 올릴 수 있어요.');
  let added = 0, failed = 0, left = 0;
  for (const file of files) {
    if (photoCount() >= MAX_CELLS) { left++; continue; }
    try {
      const photo = await loadPhoto(file);
      let index = state.slots.indexOf(null);
      if (index < 0 && state.slots.length < MAX_CELLS) index = state.slots.push(null) - 1;
      if (index < 0) { URL.revokeObjectURL(photo.url); left++; continue; }
      setSlot(index, photo);
      added++;
      render();
    } catch {
      failed++;
    }
  }
  toast([
    `${added}장을 올렸어요.`,
    left ? `최대 ${MAX_CELLS}칸이라 ${left}장은 빠졌어요.` : '',
    failed ? `${failed}장은 열 수 없는 형식이에요(HEIC 등).` : ''
  ].filter(Boolean).join(' '));
}

async function putPhoto(file, index) {
  if (!file || !isPhoto(file)) return;
  try {
    setSlot(index, await loadPhoto(file));
    render();
  } catch {
    toast('이 사진은 열 수 없는 형식이에요(HEIC 등).');
  }
}

function pickPhoto(index) {
  state.uploadTo = index;
  $('singleInput').value = '';
  $('singleInput').click();
}

function swap(a, b) {
  [state.slots[a], state.slots[b]] = [state.slots[b], state.slots[a]];
  state.selected = null;
  state.swapping = false;
  render();
  toast('두 칸을 바꿨어요.');
}

// 누르면 그 칸을 편집한다. 자리는 "자리 바꾸기"를 누른 뒤에만 옮긴다.
function tapCell(index) {
  state.item = null;
  if (state.swapping && state.selected !== index) return swap(state.selected, index);
  state.swapping = false;
  if (!state.slots[index]) {
    state.selected = null;
    render();
    return pickPhoto(index);
  }
  state.selected = state.selected === index ? null : index;
  render();
  if (state.selected !== null) cells[index].cell.scrollIntoView({ block: 'nearest' });
}

/* ---------- 스티커 · 글자 ---------- */

const itemFont = (item, size) => `${WEIGHTS[item.font]} ${size}px ${FONTS[item.font]}`;
// 상자 모양은 고른 색을 배경으로 쓰고 글자는 잘 보이는 색으로 둔다.
const inkOf = item => item.look === 'box' ? (isDark(item.color) ? '#ffffff' : '#18181b') : item.color;
const edgeOf = item => isDark(item.color) ? '#ffffff' : '#18181b';

function selectItem(item) {
  state.item = item;
  state.selected = null;
  state.swapping = false;
  render();
}

function addItem(props) {
  const step = state.items.length % 5;
  const item = { kind: 'sticker', text: '', x: 0.5 + step * 0.04, y: 0.4 + step * 0.04, size: 64, rotate: 0, color: '#18181b', font: 'sans', look: 'plain', ...props };
  delete item.el;
  state.items.push(item);
  selectItem(item);
  item.el.scrollIntoView({ block: 'nearest' });
}

function removeItem() {
  state.items = state.items.filter(item => item !== state.item);
  state.item = null;
  render();
}

function makeItem(item) {
  const el = document.createElement('div');
  el.tabIndex = 0;
  el.addEventListener('pointerdown', e => {
    e.preventDefault();
    el.focus({ preventScroll: true });
    el.setPointerCapture(e.pointerId);
    const frame = $('frame').getBoundingClientRect();
    const from = { x: e.clientX, y: e.clientY, itemX: item.x, itemY: item.y };
    const clamp = value => Math.min(1, Math.max(0, value));
    el.onpointermove = move => {
      item.x = clamp(from.itemX + (move.clientX - from.x) / frame.width);
      item.y = clamp(from.itemY + (move.clientY - from.y) / frame.height);
      placeItem(item);
    };
    el.onpointerup = el.onpointercancel = () => { el.onpointermove = null; };
    selectItem(item);
  });
  el.addEventListener('keydown', e => {
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (move) {
      item.x = Math.min(1, Math.max(0, item.x + move[0] * 0.01));
      item.y = Math.min(1, Math.max(0, item.y + move[1] * 0.01));
      selectItem(item);
    } else if (e.key === 'Enter') {
      selectItem(item);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      state.item = item;
      removeItem();
    } else {
      return;
    }
    e.preventDefault();
  });
  return el;
}

function placeItem(item) {
  Object.assign(item.el.style, {
    left: `${item.x * 100}%`,
    top: `${item.y * 100}%`,
    transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`
  });
}

function renderItems() {
  const layer = $('layer');
  state.items.forEach((item, i) => {
    item.el ||= makeItem(item);
    // 끌고 있는 요소를 다시 끼우면 끌기가 끊기므로 순서가 다를 때만 옮긴다.
    if (layer.children[i] !== item.el) layer.insertBefore(item.el, layer.children[i] || null);
    item.el.className = `item ${item.look === 'box' ? 'box' : ''}`;
    item.el.classList.toggle('selected', state.item === item);
    item.el.textContent = item.text || ' ';
    Object.assign(item.el.style, {
      font: itemFont(item, item.size),
      lineHeight: '1.25',
      color: inkOf(item),
      background: item.look === 'box' ? item.color : 'none',
      webkitTextStroke: item.look === 'outline' ? `${item.size / 6}px ${edgeOf(item)}` : '0',
      paintOrder: 'stroke fill'
    });
    placeItem(item);
  });
  while (layer.children.length > state.items.length) layer.lastChild.remove();

  const item = state.item;
  $('itemEditor').hidden = !item;
  if (!item) return;
  const isText = item.kind === 'text';
  $('itemName').textContent = isText ? '글자' : '스티커';
  $('textFields').hidden = !isText;
  if ($('itemText').value !== item.text) $('itemText').value = item.text;
  $('itemFont').value = item.font;
  $('itemLook').value = item.look;
  $('itemColor').value = item.color;
  $('itemSize').value = item.size;
  $('itemRotate').value = item.rotate;
}

function drawItems(ctx, width, height, scale) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const item of state.items) {
    if (!item.text.trim()) continue;
    const size = item.size * scale;
    const lines = item.text.split('\n');
    const line = size * 1.25;
    ctx.save();
    ctx.translate(item.x * width, item.y * height);
    ctx.rotate(item.rotate * Math.PI / 180);
    ctx.font = itemFont(item, size);
    if (item.look === 'box') {
      const w = Math.max(...lines.map(t => ctx.measureText(t).width)) + size * 0.9;
      const h = line * lines.length + size * 0.3;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, size * 0.35);
      ctx.fillStyle = item.color;
      ctx.fill();
    }
    lines.forEach((text, i) => {
      const y = (i - (lines.length - 1) / 2) * line;
      if (item.look === 'outline') {
        ctx.strokeStyle = edgeOf(item);
        ctx.lineWidth = size / 6;
        ctx.strokeText(text, 0, y);
      }
      ctx.fillStyle = inkOf(item);
      ctx.fillText(text, 0, y);
    });
    ctx.restore();
  }
}

/* ---------- 화면 ---------- */

let cells = [];

function makeCell(i) {
  const cell = document.createElement('div');
  cell.className = 'cell';
  cell.tabIndex = 0;
  cell.setAttribute('role', 'button');

  const img = document.createElement('img');
  img.alt = '';
  const empty = document.createElement('div');
  empty.className = 'empty';
  empty.textContent = '+ 사진';
  const label = document.createElement('div');
  cell.append(img, empty, label);

  // 선택한 사진은 끌어서 위치를 옮긴다. 끌고 난 뒤의 클릭은 선택 해제로 보지 않는다.
  let panned = false;
  cell.addEventListener('pointerdown', e => {
    panned = false;
    if (!cell.classList.contains('pan') || !e.isPrimary || e.button !== 0) return;
    const photo = state.slots[i];
    const [width, height] = innerSize(photo);
    const [, , w, h] = placePhoto(photo, width, height);
    const zoom = Number($('frame').style.zoom) || 1;
    const from = { x: e.clientX, y: e.clientY, photoX: photo.x, photoY: photo.y };
    // 사진과 칸의 폭(높이)이 같으면 그 방향은 그대로 둔다.
    const moved = (start, delta, room) => Math.abs(room) < 1 ? start : Math.min(100, Math.max(0, start + delta / zoom / room * 100));
    cell.setPointerCapture(e.pointerId);
    cell.onpointermove = move => {
      const dx = move.clientX - from.x;
      const dy = move.clientY - from.y;
      if (!panned && Math.hypot(dx, dy) < 4) return;
      panned = true;
      photo.x = moved(from.photoX, dx, width - w);
      photo.y = moved(from.photoY, dy, height - h);
      renderCell(cells[i], i);
      renderEditor();
    };
    cell.onpointerup = cell.onpointercancel = () => { cell.onpointermove = null; };
  });
  cell.addEventListener('click', () => { if (!panned) tapCell(i); panned = false; });
  cell.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapCell(i); }
  });
  cell.addEventListener('dragstart', e => {
    if (!state.slots[i]) return e.preventDefault();
    state.dragFrom = i;
    e.dataTransfer.setData('text/plain', String(i));
  });
  cell.addEventListener('dragend', () => { state.dragFrom = null; });
  cell.addEventListener('dragover', e => { e.preventDefault(); cell.classList.add('over'); });
  cell.addEventListener('dragleave', () => cell.classList.remove('over'));
  cell.addEventListener('drop', e => {
    e.preventDefault();
    e.stopPropagation();
    cell.classList.remove('over');
    const files = e.dataTransfer.files;
    if (state.dragFrom !== null) {
      if (state.dragFrom !== i) swap(state.dragFrom, i);
      state.dragFrom = null;
    } else if (files.length > 1) {
      addPhotos(files);
    } else {
      putPhoto(files[0], i);
    }
  });

  return { cell, img, empty, label };
}

function syncCells() {
  while (cells.length < state.slots.length) {
    const made = makeCell(cells.length);
    cells.push(made);
    $('grid').append(made.cell);
  }
  while (cells.length > state.slots.length) cells.pop().cell.remove();
}

const span = photo => {
  const [w, h] = (photo ? photo.size : '1x1').split('x').map(Number);
  return [Math.min(w, state.cols), h];
};

// 테두리를 뺀 칸 안쪽 크기
function innerSize(photo) {
  const [sw, sh] = span(photo);
  const column = (WIDTHS[state.cols - 1] - state.padding * 2 - state.gap * (state.cols - 1)) / state.cols;
  const row = column / Number($('ratio').value);
  const border = $('borderOn').checked ? state.borderWidth : 0;
  return [column * sw + state.gap * (sw - 1) - border * 2, row * sh + state.gap * (sh - 1) - border * 2];
}

// 칸 안에서 사진이 놓이는 사각형. 미리보기, 저장, 슬라이더 판단이 모두 이 계산을 쓴다.
function placePhoto(photo, width, height) {
  const { naturalWidth: nw, naturalHeight: nh } = photo.img;
  const pick = photo.fit === 'fill' ? Math.max : Math.min;
  const scale = pick(width / nw, height / nh) * photo.zoom / 100;
  const w = nw * scale;
  const h = nh * scale;
  return [(width - w) * photo.x / 100, (height - h) * photo.y / 100, w, h];
}

function backgroundOf(photo) {
  if (photo.back === 'auto') return { color: lighten(photo.soft, 0.55) };
  if (photo.back === 'color') return { color: photo.backColor };
  if (photo.back === 'blur') return { blur: true };
  return { colors: GRADIENTS[Number(photo.back)] };
}

function fitFrame() {
  const width = WIDTHS[state.cols - 1];
  $('frame').style.width = `${width}px`;
  $('frame').style.zoom = Math.min(1, $('stage').clientWidth / width);
}

function labelText(photo, i) {
  if (photo?.caption) return photo.caption;
  const mode = $('labelMode').value;
  if (mode === 'month') return `${i % 12 + 1}월`;
  return mode === 'number' ? String(i + 1) : '';
}

function renderCell({ cell, img, empty, label }, i, dark) {
  const photo = state.slots[i];
  const [sw, sh] = span(photo);
  const [width, height] = innerSize(photo);
  const border = $('borderOn').checked ? state.borderWidth : 0;
  const back = photo ? backgroundOf(photo) : { color: dark ? '#27272a' : '#e4e4e7' };

  Object.assign(cell.style, {
    gridColumn: `span ${sw}`,
    gridRow: `span ${sh}`,
    borderRadius: `${state.radius}px`,
    border: border ? `${border}px solid ${state.borderColor}` : 'none',
    backgroundColor: back.color || '',
    backgroundImage: back.blur ? `url("${photo.blurUrl}")` : back.colors ? gradientCss(back.colors) : 'none',
    backgroundOrigin: 'padding-box'
  });
  const pan = Boolean(photo) && state.selected === i && !state.swapping;
  cell.draggable = Boolean(photo) && !pan;
  cell.classList.toggle('pan', pan);
  cell.classList.toggle('selected', state.selected === i);
  cell.setAttribute('aria-label', `${i + 1}번 칸 ${photo ? '편집' : '사진 추가'}`);

  img.hidden = !photo;
  empty.hidden = Boolean(photo);
  if (photo) {
    if (img.getAttribute('src') !== photo.url) img.src = photo.url;
    const [x, y, w, h] = placePhoto(photo, width, height);
    Object.assign(img.style, {
      left: `${x / width * 100}%`,
      top: `${y / height * 100}%`,
      width: `${w / width * 100}%`,
      height: `${h / height * 100}%`
    });
  } else {
    img.removeAttribute('src');
  }

  const text = labelText(photo, i);
  label.textContent = text;
  label.hidden = !text;
  label.className = `month ${$('labelStyle').value}`;
}

function renderEditor() {
  const photo = state.selected === null ? null : state.slots[state.selected];
  $('editor').hidden = !photo;
  document.body.classList.toggle('editing', Boolean(photo || state.item));
  $('hint').textContent = state.swapping
    ? '바꿀 칸을 눌러 주세요'
    : photo ? '사진을 끌어서 위치를 옮길 수 있어요 · 안 움직이면 확대를 올려 주세요'
    : '빈 칸을 누르면 사진 추가 · 사진을 누르면 위치·확대 조정';
  if (!photo) return;

  $('editorName').textContent = `${state.selected + 1}번 칸`;
  $('swapButton').setAttribute('aria-pressed', state.swapping);
  $('size').value = photo.size;
  $('fit').value = photo.fit;
  $('back').value = photo.fit === 'fill' ? 'none' : photo.back;
  $('backColor').value = photo.backColor;
  Object.assign($('zoom'), { min: photo.fit === 'fill' ? 100 : 40, max: 250 });
  $('zoom').value = photo.zoom;
  $('posX').value = photo.x;
  $('posY').value = photo.y;
  if ($('caption').value !== photo.caption) $('caption').value = photo.caption;

  // 사진과 칸의 폭(높이)이 같으면 그 방향으로는 움직일 곳이 없다.
  const [width, height] = innerSize(photo);
  const [, , w, h] = placePhoto(photo, width, height);
  $('posX').disabled = Math.abs(width - w) < 1;
  $('posY').disabled = Math.abs(height - h) < 1;
}

function render() {
  syncCells();
  fitFrame();
  const { colors, photo: backdrop } = state.bg;
  const dark = isDark(backdrop ? backdrop.soft : colors[0]);
  const category = CATEGORIES[state.category];

  $('count').textContent = `${photoCount()}장`;
  $('about').textContent = category.about;
  $('cellCount').textContent = state.slots.length;
  Object.assign($('frame').style, {
    padding: `${state.padding}px`,
    backgroundColor: colors[0],
    backgroundImage: backdrop ? `url("${backdrop.url}")` : gradientCss(colors),
    backgroundSize: 'cover',
    backgroundPosition: 'center'
  });

  $('head').hidden = !$('headOn').checked;
  $('badge').hidden = !category.color;
  $('badge').textContent = category.label;
  $('badge').style.background = category.color;
  $('titleText').textContent = $('title').value;
  $('titleText').style.color = dark ? '#f4f4f5' : '#18181b';
  $('subtitleText').textContent = $('subtitle').value;
  $('subtitleText').style.color = dark ? '#d4d4d8' : '#52525b';

  const column = (WIDTHS[state.cols - 1] - state.padding * 2 - state.gap * (state.cols - 1)) / state.cols;
  Object.assign($('grid').style, {
    gridTemplateColumns: `repeat(${state.cols}, 1fr)`,
    gridAutoRows: `${column / Number($('ratio').value)}px`,
    gap: `${state.gap}px`
  });
  cells.forEach((cell, i) => renderCell(cell, i, dark));
  renderEditor();
  renderItems();

  $('bgColor').value = colors[0];
  document.querySelector('.swatches[data-key] input').value = state.borderColor;
  [...$('cols').children].forEach((b, i) => b.setAttribute('aria-pressed', i + 1 === state.cols));
  [...$('categories').children].forEach((b, i) => b.setAttribute('aria-pressed', i === state.category));
  [...$('backgrounds').children].forEach(b => b.setAttribute('aria-pressed', !backdrop && b.dataset.colors === colors.join()));
  document.querySelectorAll('.swatches[data-key] button').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.color === state.borderColor);
  });
}

/* ---------- 저장 ---------- */

function drawCover(ctx, source, x, y, w, h) {
  const sw = source.naturalWidth || source.width;
  const sh = source.naturalHeight || source.height;
  const scale = Math.max(w / sw, h / sh);
  ctx.drawImage(source, x + (w - sw * scale) / 2, y + (h - sh * scale) / 2, sw * scale, sh * scale);
}

function verticalGradient(ctx, [a, b], y, h) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + h);
  gradient.addColorStop(0, a);
  gradient.addColorStop(1, b);
  return gradient;
}

// 미리보기에 그려진 위치를 그대로 캔버스에 옮긴다. 배치 계산을 두 번 하지 않는다.
async function drawCollage() {
  // 손글씨 글꼴은 쓰는 글자만 나눠 받으므로 그 글자로 먼저 불러온다.
  await Promise.all(state.items.map(item => document.fonts.load(itemFont(item, 40), item.text).catch(() => {})));
  await document.fonts.ready;
  const frame = $('frame').getBoundingClientRect();
  const shape = frame.height / frame.width;
  // 휴대폰 브라우저의 캔버스 한계(약 1600만 화소)를 넘지 않게 줄인다.
  const WIDTH = Math.floor(Math.min(2400, Math.sqrt(16e6 / shape), 30000 / shape));
  const scale = WIDTH / WIDTHS[state.cols - 1]; // CSS px -> 캔버스 px
  const k = WIDTH / frame.width; // 화면 좌표(zoom 반영) -> 캔버스 px
  const box = el => {
    const r = el.getBoundingClientRect();
    return [(r.left - frame.left) * k, (r.top - frame.top) * k, r.width * k, r.height * k];
  };

  const canvas = makeCanvas(WIDTH, frame.height * k);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const font = (weight, size) => `${weight} ${size * scale}px "Pretendard Variable", "Malgun Gothic", sans-serif`;
  const rounded = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.max(0, r));
  };
  const fit = (text, max) => {
    if (ctx.measureText(text).width <= max + 1) return text;
    const chars = [...text];
    while (chars.length && ctx.measureText(`${chars.join('')}…`).width > max) chars.pop();
    return `${chars.join('')}…`;
  };
  const write = (el, weight, size) => {
    const [x, y, w, h] = box(el);
    ctx.font = font(weight, size);
    ctx.fillStyle = el.style.color;
    ctx.fillText(fit(el.textContent, w), x, y + h / 2);
  };

  const { colors, photo: backdrop } = state.bg;
  ctx.fillStyle = verticalGradient(ctx, colors, 0, canvas.height);
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (backdrop) drawCover(ctx, backdrop.img, 0, 0, canvas.width, canvas.height);

  ctx.textBaseline = 'middle';
  if ($('headOn').checked) {
    if (!$('badge').hidden) {
      const [bx, by, bw, bh] = box($('badge'));
      rounded(bx, by, bw, bh, bh / 2);
      ctx.fillStyle = CATEGORIES[state.category].color;
      ctx.fill();
      ctx.font = font(700, 11);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText($('badge').textContent, bx + bw / 2, by + bh / 2);
    }
    ctx.textAlign = 'left';
    write($('titleText'), 800, 20);
    write($('subtitleText'), 500, 12);
  }

  const radius = state.radius * scale;
  const border = ($('borderOn').checked ? state.borderWidth : 0) * scale;
  cells.forEach(({ cell, label }, i) => {
    const [x, y, w, h] = box(cell);
    ctx.save();
    rounded(x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = border ? state.borderColor : cell.style.backgroundColor || '#ffffff';
    ctx.fillRect(x, y, w, h);

    const ix = x + border, iy = y + border, iw = w - border * 2, ih = h - border * 2;
    rounded(ix, iy, iw, ih, radius - border);
    ctx.clip();
    const photo = state.slots[i];
    const back = photo ? backgroundOf(photo) : { color: cell.style.backgroundColor };
    if (back.blur) {
      drawCover(ctx, photo.blur, ix, iy, iw, ih);
    } else {
      ctx.fillStyle = back.colors ? verticalGradient(ctx, back.colors, iy, ih) : back.color;
      ctx.fillRect(ix, iy, iw, ih);
    }
    if (photo) {
      const [px, py, pw, ph] = placePhoto(photo, iw, ih);
      ctx.drawImage(photo.img, ix + px, iy + py, pw, ph);
    }
    ctx.restore();

    if (label.hidden) return;
    const style = $('labelStyle').value;
    const [lx, ly, lw, lh] = box(label);
    ctx.save();
    ctx.textAlign = 'center';
    if (style === 'minimal') {
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 4 * scale;
      ctx.shadowOffsetY = scale;
    } else {
      rounded(lx, ly, lw, lh, lh / 2);
      ctx.fillStyle = style === 'dark' ? 'rgba(0,0,0,0.72)' : 'rgba(255,255,255,0.92)';
      ctx.fill();
    }
    ctx.font = style === 'minimal' ? font(800, 14) : font(700, 13);
    ctx.fillStyle = style === 'white' ? '#18181b' : '#ffffff';
    ctx.fillText(fit(label.textContent, lw - (style === 'minimal' ? 6 : 18) * scale), lx + lw / 2, ly + lh / 2);
    ctx.restore();
  });
  drawItems(ctx, canvas.width, canvas.height, scale);
  return canvas;
}

async function download() {
  const canvas = await drawCollage();
  canvas.toBlob(blob => {
    if (!blob) return toast('이미지를 만들지 못했어요.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${($('title').value.trim() || 'collage').replace(/[\\/:*?"<>|]/g, '_')}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    toast('PNG로 저장했어요.');
  }, 'image/png');
}

/* ---------- 연결 ---------- */

function chip(parent, text, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  button.addEventListener('click', onClick);
  parent.append(button);
  return button;
}

CATEGORIES.forEach((category, i) => chip($('categories'), category.label, () => {
  // 직접 쓴 제목은 지키고, 기본 문구일 때만 바꾼다.
  for (const key of ['title', 'subtitle']) {
    const value = $(key).value;
    if (!value || CATEGORIES.some(c => c[key] === value)) $(key).value = category[key];
  }
  state.category = i;
  render();
}));
$('title').value = CATEGORIES[0].title;
$('subtitle').value = CATEGORIES[0].subtitle;

for (let n = 1; n <= WIDTHS.length; n++) chip($('cols'), n, () => { state.cols = n; render(); });

[...SOLIDS.map(c => [c, c]), ...GRADIENTS].forEach((colors, i) => {
  const button = chip($('backgrounds'), '', () => {
    state.bg = { colors, photo: null };
    $('bgColor').value = colors[0];
    render();
  });
  button.dataset.colors = colors.join();
  button.style.background = gradientCss(colors);
  button.setAttribute('aria-label', `배경 ${i + 1}`);
});
$('bgColor').addEventListener('input', e => {
  state.bg = { colors: [e.target.value, e.target.value], photo: null };
  render();
});
$('bgMatch').addEventListener('click', () => {
  const photos = state.slots.filter(Boolean);
  if (!photos.length) return toast('사진을 먼저 올려 주세요.');
  const average = toHex([0, 1, 2].map(c => photos.reduce((sum, p) => sum + rgb(p.soft)[c], 0) / photos.length));
  state.bg = { colors: [lighten(average, 0.8), lighten(average, 0.45)], photo: null };
  render();
});
$('bgPhoto').addEventListener('click', () => { $('bgInput').value = ''; $('bgInput').click(); });
$('bgInput').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file || !isPhoto(file)) return;
  try {
    const { img, url } = await readImage(file);
    if (state.bg.photo) URL.revokeObjectURL(state.bg.photo.url);
    state.bg = { colors: state.bg.colors, photo: { img, url, soft: analyze(img).soft } };
    render();
  } catch {
    toast('이 사진은 열 수 없는 형식이에요(HEIC 등).');
  }
});

for (const id of ['title', 'subtitle', 'headOn', 'borderOn', 'ratio', 'labelMode', 'labelStyle']) $(id).addEventListener('input', render);

document.querySelectorAll('input[type="range"][data-key]').forEach(input => {
  const show = () => { input.parentElement.querySelector('output').textContent = `${input.value}px`; };
  input.value = state[input.dataset.key];
  show();
  input.addEventListener('input', () => {
    state[input.dataset.key] = Number(input.value);
    show();
    render();
  });
});

document.querySelectorAll('.swatches[data-key]').forEach(group => {
  const set = color => { state.borderColor = color; render(); };
  group.querySelectorAll('button').forEach(button => {
    button.style.background = button.dataset.color;
    button.addEventListener('click', () => set(button.dataset.color));
  });
  group.querySelector('input').addEventListener('input', e => set(e.target.value));
});

$('more').addEventListener('click', () => {
  if (state.slots.length >= MAX_CELLS) return toast(`최대 ${MAX_CELLS}칸까지예요.`);
  state.slots.push(null);
  render();
});
$('fewer').addEventListener('click', () => {
  const index = state.slots.lastIndexOf(null);
  if (state.slots.length <= 1) return;
  if (index < 0) return toast('빈 칸이 없어요. 줄이려면 사진을 먼저 삭제해 주세요.');
  state.slots.splice(index, 1);
  state.selected = null;
  state.swapping = false;
  render();
});
$('trim').addEventListener('click', () => {
  if (!photoCount()) return toast('사진을 먼저 올려 주세요.');
  state.slots = state.slots.filter(Boolean);
  state.selected = null;
  state.swapping = false;
  render();
});

$('bulk').addEventListener('click', () => { $('bulkInput').value = ''; $('bulkInput').click(); });
$('bulkInput').addEventListener('change', e => addPhotos(e.target.files));
$('singleInput').addEventListener('change', e => putPhoto(e.target.files[0], state.uploadTo));

for (const [value, text] of [['none', '없음'], ['auto', '사진 색'], ['blur', '흐린 사진'], ['color', '직접 고른 색'], ['0', '노을'], ['1', '하늘'], ['2', '숲'], ['3', '밤']]) {
  $('back').add(new Option(text, value));
}

function edit(change) {
  const photo = state.slots[state.selected];
  if (!photo) return;
  change(photo);
  render();
}
$('size').addEventListener('input', e => edit(p => { p.size = e.target.value; }));
function setFit(p, fit) {
  p.fit = fit;
  p.zoom = fit === 'fill' ? 100 : 90; // 전체 보이기는 배경이 살짝 보이게 시작한다.
  p.x = p.y = 50;
}
$('fit').addEventListener('input', e => edit(p => setFit(p, e.target.value)));
// 배경을 고르면 배경이 보이도록 "전체 보이기"로 바꿔 준다.
const showBack = p => { if (p.fit === 'fill') setFit(p, 'whole'); };
$('back').addEventListener('input', e => edit(p => {
  if (e.target.value === 'none') return setFit(p, 'fill');
  p.back = e.target.value;
  showBack(p);
}));
$('backColor').addEventListener('input', e => edit(p => { p.backColor = e.target.value; p.back = 'color'; showBack(p); }));
for (const [id, key] of [['zoom', 'zoom'], ['posX', 'x'], ['posY', 'y']]) {
  $(id).addEventListener('input', e => edit(p => { p[key] = Number(e.target.value); }));
}
$('caption').addEventListener('input', e => edit(p => { p.caption = e.target.value; }));
$('applyAll').addEventListener('click', () => edit(source => {
  for (const p of state.slots.filter(Boolean)) {
    for (const key of ['fit', 'back', 'backColor', 'zoom']) p[key] = source[key];
  }
  toast('모든 사진에 적용했어요.');
}));
$('swapButton').addEventListener('click', () => { state.swapping = !state.swapping; render(); });
$('replace').addEventListener('click', () => pickPhoto(state.selected));
$('remove').addEventListener('click', () => {
  setSlot(state.selected, null);
  state.selected = null;
  state.swapping = false;
  render();
});
$('done').addEventListener('click', () => { state.selected = null; state.swapping = false; render(); });

for (const emoji of STICKERS) chip($('stickers'), emoji, () => addItem({ text: emoji }));
$('addText').addEventListener('click', () => {
  addItem({ kind: 'text', text: '글자를 입력하세요', size: 40 });
  $('itemText').select();
});
function editItem(change) {
  if (!state.item) return;
  change(state.item);
  render();
}
$('itemText').addEventListener('input', e => editItem(item => { item.text = e.target.value; }));
for (const [id, key] of [['itemFont', 'font'], ['itemLook', 'look'], ['itemColor', 'color']]) {
  $(id).addEventListener('input', e => editItem(item => { item[key] = e.target.value; }));
}
for (const [id, key] of [['itemSize', 'size'], ['itemRotate', 'rotate']]) {
  $(id).addEventListener('input', e => editItem(item => { item[key] = Number(e.target.value); }));
}
$('itemFront').addEventListener('click', () => editItem(item => {
  state.items = [...state.items.filter(other => other !== item), item];
}));
$('itemCopy').addEventListener('click', () => state.item && addItem({ ...state.item, x: Math.min(1, state.item.x + 0.05), y: Math.min(1, state.item.y + 0.05) }));
$('itemRemove').addEventListener('click', removeItem);
$('itemDone').addEventListener('click', () => { state.item = null; render(); });
// 웹 글꼴이 늦게 도착하면 다시 그린다.
document.fonts.addEventListener('loadingdone', () => render());

$('reset').addEventListener('click', () => {
  if (!(photoCount() || state.items.length) || !confirm('올린 사진과 스티커·글자를 모두 지울까요?')) return;
  state.items = [];
  state.item = null;
  state.slots.forEach((_, i) => setSlot(i, null));
  state.selected = null;
  state.swapping = false;
  render();
});

$('download').addEventListener('click', download);

// 칸 밖에 파일을 놓아도 페이지가 그 사진으로 넘어가지 않게 한다.
window.addEventListener('dragover', e => e.preventDefault());
window.addEventListener('drop', e => {
  e.preventDefault();
  if (e.dataTransfer.files.length) addPhotos(e.dataTransfer.files);
});
window.addEventListener('beforeunload', e => {
  if (photoCount() || state.items.length) e.preventDefault();
});
window.addEventListener('resize', fitFrame);

render();
