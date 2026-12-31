'use strict';

// 1~2월에는 지난해 결산을 만드는 경우가 많다.
const today = new Date();
const YEAR = today.getMonth() < 2 ? today.getFullYear() - 1 : today.getFullYear();

const CATEGORIES = [
  { label: '음식', title: `${YEAR} 음식 결산 12컷`, subtitle: '1월부터 12월까지 가장 맛있었던 순간들', color: '#ea580c' },
  { label: '여행', title: `${YEAR} 여행 기록 12컷`, subtitle: '한 해 동안 다녀온 도시와 풍경 아카이브', color: '#0284c7' },
  { label: '모먼트', title: '기억에 남는 모먼트 12', subtitle: '올해 가장 오래 기억하고 싶은 12가지 장면', color: '#7c3aed' },
  { label: '공간·풍경', title: '시선이 머문 공간·풍경', subtitle: '계절의 색과 빛이 담긴 1월~12월 스냅', color: '#059669' },
  { label: '도전·성취', title: `${YEAR} 도전과 성취 기록`, subtitle: '매달 한 걸음씩 쌓아 올린 나의 로그', color: '#dc2626' }
];

const LAYOUTS = {
  '3x4': { cols: 3, aspect: '1 / 1', width: 640 },
  '4x3': { cols: 4, aspect: '1 / 1', width: 760 },
  '2x6': { cols: 2, aspect: '4 / 3', width: 480 },
  '6x2': { cols: 6, aspect: '3 / 4', width: 860 }
};

const state = {
  category: 0,
  layout: '3x4',
  gap: 12,
  padding: 24,
  radius: 12,
  borderWidth: 4,
  borderColor: '#ffffff',
  bgColor: '#f3f4f6',
  slots: Array(12).fill(null), // { img, url, x, y }
  selected: null,
  uploadTo: null,
  dragFrom: null
};

const $ = id => document.getElementById(id);
const isDark = hex => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 < 0.5;
};
const isPhoto = file => file.type.startsWith('image/');

let toastTimer;
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2600);
}

/* ---------- 사진 ---------- */

async function loadPhoto(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
  return { img, url, x: 50, y: 50 };
}

function setSlot(index, photo) {
  if (state.slots[index]) URL.revokeObjectURL(state.slots[index].url);
  state.slots[index] = photo;
}

// 여러 장은 빈 칸에만 채운다. 이미 올린 사진은 덮어쓰지 않는다.
async function addPhotos(fileList) {
  const files = Array.from(fileList).filter(isPhoto);
  if (!files.length) return toast('사진 파일만 올릴 수 있어요.');
  let added = 0, failed = 0, left = 0;
  for (const file of files) {
    if (!state.slots.includes(null)) { left++; continue; }
    try {
      const photo = await loadPhoto(file);
      const index = state.slots.indexOf(null);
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
    left ? `빈 칸이 없어 ${left}장은 빠졌어요.` : '',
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
  render();
  toast(`${a + 1}월과 ${b + 1}월 사진을 바꿨어요.`);
}

// 사진이 있는 칸을 누르면 선택, 선택한 상태에서 다른 칸을 누르면 자리 바꾸기 (휴대폰용).
function tapCell(index) {
  if (state.selected !== null && state.selected !== index) return swap(state.selected, index);
  if (!state.slots[index]) return pickPhoto(index);
  state.selected = state.selected === index ? null : index;
  render();
}

/* ---------- 화면 ---------- */

const cells = Array.from({ length: 12 }, (_, i) => {
  const cell = document.createElement('div');
  cell.className = 'cell';
  cell.tabIndex = 0;
  cell.setAttribute('role', 'button');

  const img = document.createElement('img');
  img.alt = '';
  const empty = document.createElement('div');
  empty.className = 'empty';
  empty.textContent = '+ 사진';
  const month = document.createElement('div');
  month.textContent = `${i + 1}월`;
  cell.append(img, empty, month);

  cell.addEventListener('click', () => tapCell(i));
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

  $('grid').append(cell);
  return { cell, img, empty, month };
});

function fitFrame() {
  const width = LAYOUTS[state.layout].width;
  $('frame').style.width = `${width}px`;
  $('frame').style.zoom = Math.min(1, $('stage').clientWidth / width);
}

function render() {
  const layout = LAYOUTS[state.layout];
  const category = CATEGORIES[state.category];
  const dark = isDark(state.bgColor);
  const border = $('borderOn').checked ? state.borderWidth : 0;

  $('count').textContent = `${state.slots.filter(Boolean).length} / 12장`;
  Object.assign($('frame').style, { background: state.bgColor, padding: `${state.padding}px` });
  $('badge').textContent = category.label;
  $('badge').style.background = category.color;
  $('titleText').textContent = $('title').value;
  $('titleText').style.color = dark ? '#f4f4f5' : '#18181b';
  $('subtitleText').textContent = $('subtitle').value;
  $('subtitleText').style.color = dark ? '#a1a1aa' : '#71717a';
  $('grid').style.gridTemplateColumns = `repeat(${layout.cols}, 1fr)`;
  $('grid').style.gap = `${state.gap}px`;

  cells.forEach(({ cell, img, empty, month }, i) => {
    const photo = state.slots[i];
    Object.assign(cell.style, {
      aspectRatio: layout.aspect,
      borderRadius: `${state.radius}px`,
      border: border ? `${border}px solid ${state.borderColor}` : 'none',
      background: dark ? '#27272a' : '#e4e4e7'
    });
    cell.draggable = Boolean(photo);
    cell.classList.toggle('selected', state.selected === i);
    cell.setAttribute('aria-label', `${i + 1}월 ${photo ? '사진 선택' : '사진 추가'}`);
    img.hidden = !photo;
    empty.hidden = Boolean(photo);
    if (photo) {
      if (img.src !== photo.url) img.src = photo.url;
      img.style.objectPosition = `${photo.x}% ${photo.y}%`;
    } else {
      img.removeAttribute('src');
    }
    month.hidden = !$('labelsOn').checked;
    month.className = `month ${$('labelStyle').value}`;
  });

  const photo = state.selected === null ? null : state.slots[state.selected];
  $('editor').hidden = !photo;
  if (photo) {
    $('editorName').textContent = `${state.selected + 1}월`;
    $('posX').value = photo.x;
    $('posY').value = photo.y;
    // cover로 넘치는 방향만 움직일 수 있다.
    const { cell } = cells[state.selected];
    const extra = photo.img.naturalWidth / photo.img.naturalHeight - cell.clientWidth / cell.clientHeight;
    $('posX').disabled = extra < 0.01;
    $('posY').disabled = extra > -0.01;
  }
  $('hint').textContent = photo
    ? '다른 칸을 누르면 자리를 바꿔요'
    : '빈 칸을 눌러 사진 추가 · 사진을 누르면 위치 조정, 자리 바꾸기';

  document.querySelectorAll('[data-layout]').forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === state.layout));
  [...$('categories').children].forEach((b, i) => b.setAttribute('aria-pressed', i === state.category));
  document.querySelectorAll('.swatches').forEach(group => {
    const color = state[group.dataset.key];
    group.querySelector('input').value = color;
    group.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.color === color));
  });
  fitFrame();
}

/* ---------- 저장 ---------- */

// 미리보기에 그려진 위치를 그대로 2400px 캔버스에 옮긴다. 배치 계산을 두 번 하지 않는다.
async function drawCollage() {
  await document.fonts.ready;
  const WIDTH = 2400;
  const scale = WIDTH / LAYOUTS[state.layout].width; // CSS px -> 캔버스 px
  const frame = $('frame').getBoundingClientRect();
  const k = WIDTH / frame.width; // 화면 좌표(zoom 반영) -> 캔버스 px
  const box = el => {
    const r = el.getBoundingClientRect();
    return [(r.left - frame.left) * k, (r.top - frame.top) * k, r.width * k, r.height * k];
  };

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = Math.round(frame.height * k);
  const ctx = canvas.getContext('2d');
  const font = (weight, size) => `${weight} ${size * scale}px "Pretendard Variable", "Malgun Gothic", sans-serif`;
  const rounded = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, Math.max(0, r));
  };
  const fit = (text, max) => {
    if (ctx.measureText(text).width <= max) return text;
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

  ctx.fillStyle = state.bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textBaseline = 'middle';
  const [bx, by, bw, bh] = box($('badge'));
  rounded(bx, by, bw, bh, bh / 2);
  ctx.fillStyle = CATEGORIES[state.category].color;
  ctx.fill();
  ctx.font = font(700, 11);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText($('badge').textContent, bx + bw / 2, by + bh / 2);
  ctx.textAlign = 'left';
  write($('titleText'), 800, 20);
  write($('subtitleText'), 500, 12);

  const radius = state.radius * scale;
  const border = ($('borderOn').checked ? state.borderWidth : 0) * scale;
  cells.forEach(({ cell, month }, i) => {
    const [x, y, w, h] = box(cell);
    ctx.save();
    rounded(x, y, w, h, radius);
    ctx.clip();
    ctx.fillStyle = border ? state.borderColor : cell.style.backgroundColor;
    ctx.fillRect(x, y, w, h);

    // 테두리 안쪽에 사진 (object-fit: cover + object-position과 같은 계산)
    const ix = x + border, iy = y + border, iw = w - border * 2, ih = h - border * 2;
    rounded(ix, iy, iw, ih, radius - border);
    ctx.clip();
    ctx.fillStyle = cell.style.backgroundColor;
    ctx.fillRect(ix, iy, iw, ih);
    const photo = state.slots[i];
    if (photo) {
      const { naturalWidth: nw, naturalHeight: nh } = photo.img;
      const cover = Math.max(iw / nw, ih / nh);
      ctx.drawImage(photo.img, ix + (iw - nw * cover) * photo.x / 100, iy + (ih - nh * cover) * photo.y / 100, nw * cover, nh * cover);
    }
    ctx.restore();

    if (month.hidden) return;
    const style = $('labelStyle').value;
    const [mx, my, mw, mh] = box(month);
    ctx.save();
    ctx.textAlign = 'center';
    if (style === 'minimal') {
      ctx.shadowColor = 'rgba(0,0,0,0.9)';
      ctx.shadowBlur = 4 * scale;
      ctx.shadowOffsetY = scale;
    } else {
      rounded(mx, my, mw, mh, mh / 2);
      ctx.fillStyle = style === 'dark' ? 'rgba(0,0,0,0.72)' : 'rgba(255,255,255,0.92)';
      ctx.fill();
    }
    ctx.font = style === 'minimal' ? font(800, 14) : font(700, 13);
    ctx.fillStyle = style === 'white' ? '#18181b' : '#ffffff';
    ctx.fillText(month.textContent, mx + mw / 2, my + mh / 2);
    ctx.restore();
  });
  return canvas;
}

async function download() {
  const canvas = await drawCollage();
  canvas.toBlob(blob => {
    if (!blob) return toast('이미지를 만들지 못했어요.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${($('title').value.trim() || 'collage-12').replace(/[\\/:*?"<>|]/g, '_')}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    toast('PNG로 저장했어요.');
  }, 'image/png');
}

/* ---------- 연결 ---------- */

CATEGORIES.forEach((category, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = category.label;
  button.addEventListener('click', () => {
    // 직접 쓴 제목은 지키고, 기본 문구일 때만 바꾼다.
    for (const key of ['title', 'subtitle']) {
      const value = $(key).value;
      if (!value || CATEGORIES.some(c => c[key] === value)) $(key).value = category[key];
    }
    state.category = i;
    render();
  });
  $('categories').append(button);
});
$('title').value = CATEGORIES[0].title;
$('subtitle').value = CATEGORIES[0].subtitle;

for (const id of ['title', 'subtitle', 'borderOn', 'labelsOn', 'labelStyle']) $(id).addEventListener('input', render);

document.querySelectorAll('[data-layout]').forEach(button => button.addEventListener('click', () => {
  state.layout = button.dataset.layout;
  render();
}));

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

document.querySelectorAll('.swatches').forEach(group => {
  const set = color => { state[group.dataset.key] = color; render(); };
  group.querySelectorAll('button').forEach(button => {
    button.style.background = button.dataset.color;
    button.addEventListener('click', () => set(button.dataset.color));
  });
  group.querySelector('input').addEventListener('input', e => set(e.target.value));
});

$('bulk').addEventListener('click', () => { $('bulkInput').value = ''; $('bulkInput').click(); });
$('bulkInput').addEventListener('change', e => addPhotos(e.target.files));
$('singleInput').addEventListener('change', e => putPhoto(e.target.files[0], state.uploadTo));

for (const [id, key] of [['posX', 'x'], ['posY', 'y']]) {
  $(id).addEventListener('input', e => {
    state.slots[state.selected][key] = Number(e.target.value);
    render();
  });
}
$('replace').addEventListener('click', () => pickPhoto(state.selected));
$('remove').addEventListener('click', () => {
  setSlot(state.selected, null);
  state.selected = null;
  render();
});
$('done').addEventListener('click', () => { state.selected = null; render(); });

$('reset').addEventListener('click', () => {
  if (!state.slots.some(Boolean) || !confirm('올린 사진을 모두 지울까요?')) return;
  state.slots.forEach((_, i) => setSlot(i, null));
  state.selected = null;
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
  if (state.slots.some(Boolean)) e.preventDefault();
});
window.addEventListener('resize', fitFrame);

render();
