import { finishes, materials, renderPreview } from './preview.js';
import { setupBench } from './bench.js';
import { patterns } from './engravings.js';

const storageKey = 'ongi-ring-design-v1';
const maxInscriptionLength = 14;
const ringNames = { first: '내 반지', second: '상대 반지' };
const defaults = {
  first: { material: 'gold', width: 3, finish: 'polished', pattern: 'none', inscription: '' },
  second: { material: 'rose', width: 4, finish: 'polished', pattern: 'none', inscription: '' },
};
const samples = [
  { pattern: 'orbit', details: '초승달 · 궤도 · 작은 별', metals: ['silver', 'silver'], widths: [4, 3], finish: 'polished' },
  { pattern: 'garden', details: '잎사귀 · 꽃 · 점 장식', metals: ['gold', 'gold'], widths: [3, 3], finish: 'satin' },
  { pattern: 'coast', details: '겹친 파도 · 떠오르는 해', metals: ['silver', 'silver'], widths: [4, 3], finish: 'satin' },
  { pattern: 'initials', details: 'A + M · 하트 · M + A', metals: ['rose', 'rose'], widths: [4, 4], finish: 'polished' },
  { pattern: 'trail', details: '산등성이 · 나침반 · 산등성이', metals: ['silver', 'gold'], widths: [4, 3], finish: 'polished' },
  { pattern: 'forever', details: '별 · FOREVER · 겹매듭', metals: ['gold', 'silver'], widths: [4, 4], finish: 'polished' },
  { pattern: 'calendar', details: '마름모 · XIV · IX · 마름모', metals: ['silver', 'silver'], widths: [3, 4], finish: 'satin' },
  { pattern: 'dusk', details: '마름모 · 해 · 초승달 · 별', metals: ['rose', 'gold'], widths: [3, 3], finish: 'satin' },
  { pattern: 'starline', details: '작은 별들이 잇는 두 별자리', metals: ['silver', 'rose'], widths: [4, 4], finish: 'polished' },
  { pattern: 'deco', details: '마름모 · 선 · 네 방향 별', metals: ['gold', 'gold'], widths: [4, 3], finish: 'polished' },
  { pattern: 'promise', details: '양쪽 하트 · ALWAYS', metals: ['rose', 'rose'], widths: [3, 3], finish: 'polished' },
  { pattern: 'love', details: '두 송이 꽃 · TOI + MOI', metals: ['silver', 'silver'], widths: [4, 4], finish: 'satin' },
];

const canvas = document.querySelector('#ring-preview');
const resetAngle = document.querySelector('#reset-angle');
const summary = document.querySelector('#ring-summary');
const inscription = document.querySelector('#inscription');
const characterCount = document.querySelector('#character-count');
const saveStatus = document.querySelector('#save-status');
const resetDialog = document.querySelector('#reset-dialog');
const ringButtons = [...document.querySelectorAll('[data-ring]')];
const viewButtons = [...document.querySelectorAll('[data-view]')];
const materialInputs = [...document.querySelectorAll('[name="material"]')];
const widthInputs = [...document.querySelectorAll('[name="width"]')];
const finishInputs = [...document.querySelectorAll('[name="finish"]')];
const patternInput = document.querySelector('#outer-pattern');
const sampleStatus = document.querySelector('#sample-status');
const labels = {
  first: document.querySelector('#first-label'),
  second: document.querySelector('#second-label'),
};

let rings = loadDesign();
let activeRing = 'first';
let view = 'pair';
let previewFrame;
let orbit = { tilt: 0, yaw: 0 };
let drag;

function paintPreview() {
  cancelAnimationFrame(previewFrame);
  previewFrame = requestAnimationFrame(() => renderPreview(canvas, rings, view, undefined, orbit));
}

function setOrbit(tilt, yaw) {
  orbit = {
    tilt: Math.max(-.43, Math.min(.39, tilt)),
    yaw: Math.max(-.84, Math.min(.84, yaw)),
  };
  resetAngle.hidden = !orbit.tilt && !orbit.yaw;
  paintPreview();
}

canvas.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ...orbit };
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (drag?.id !== event.pointerId) return;
  setOrbit(drag.tilt - (event.clientY - drag.y) * .006, drag.yaw + (event.clientX - drag.x) * .006);
});

canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
canvas.addEventListener('keydown', (event) => {
  const directions = { ArrowUp: [.1, 0], ArrowDown: [-.1, 0], ArrowLeft: [0, -.12], ArrowRight: [0, .12] };
  const direction = directions[event.key];
  if (!direction) return;
  event.preventDefault();
  setOrbit(orbit.tilt + direction[0], orbit.yaw + direction[1]);
});

resetAngle.addEventListener('click', () => {
  setOrbit(0, 0);
  canvas.focus({ preventScroll: true });
});

function loadDesign() {
  const design = structuredClone(defaults);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    for (const key of Object.keys(design)) {
      const entry = saved?.[key];
      if (Object.hasOwn(materials, entry?.material)) design[key].material = entry.material;
      if ([2, 3, 4].includes(entry?.width)) design[key].width = entry.width;
      if (Object.hasOwn(finishes, entry?.finish)) design[key].finish = entry.finish;
      if (Object.hasOwn(patterns, entry?.pattern)) design[key].pattern = entry.pattern;
      if (typeof entry?.inscription === 'string') {
        design[key].inscription = entry.inscription.slice(0, maxInscriptionLength);
      }
    }
  } catch {
    // The workshop remains usable when browser storage is unavailable.
  }
  return design;
}

function updatePreview() {
  const visible = view === 'pair' ? ['first', 'second'] : [view];
  summary.textContent = visible.map((key) => {
    const { material, width, finish, pattern, inscription: text } = rings[key];
    const details = `${ringNames[key]} · ${materials[material].label} · ${width} mm${finish === 'satin' ? ` · ${finishes[finish]}` : ''}`;
    const engraved = pattern !== 'none' ? `${details} · 겉면 각인 ${patterns[pattern].label}` : details;
    return text.trim() ? `${engraved} · 각인 ${text}` : engraved;
  }).join('. ');

  for (const key of Object.keys(labels)) {
    labels[key].hidden = !visible.includes(key);
    labels[key].textContent = `${ringNames[key]} · ${materials[rings[key].material].label}`;
  }

  paintPreview();
}

function syncControls() {
  const ring = rings[activeRing];
  for (const button of ringButtons) button.setAttribute('aria-pressed', button.dataset.ring === activeRing);
  for (const button of viewButtons) button.setAttribute('aria-pressed', button.dataset.view === view);
  for (const input of materialInputs) input.checked = input.value === ring.material;
  for (const input of widthInputs) input.checked = Number(input.value) === ring.width;
  for (const input of finishInputs) input.checked = input.value === ring.finish;
  patternInput.value = ring.pattern;
  inscription.value = ring.inscription;
  characterCount.textContent = `${ring.inscription.length} / ${maxInscriptionLength}`;
}

function designChanged(sampleMessage = '') {
  saveStatus.textContent = '';
  sampleStatus.textContent = sampleMessage;
  syncSampleSelection();
  syncBenchEntry();
  updatePreview();
}

function buildSamples() {
  const gallery = document.querySelector('#ring-samples');
  const scenes = new Map();
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const { pair, pose } = scenes.get(target);
      renderPreview(target, pair, 'detail', pose);
    }
  });

  const angles = [
    { tilt: 1.17, roll: -.12 }, { tilt: 1.24, roll: .095 },
    { tilt: 1.12, roll: -.03 }, { tilt: 1.21, roll: .13 },
  ];
  return samples.map((sample, index) => {
    const pair = Object.fromEntries(Object.keys(ringNames).map((key, index) => [key, {
      material: sample.metals[index], width: sample.widths[index], finish: sample.finish, pattern: sample.pattern, inscription: '',
    }]));
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sample-card';
    button.setAttribute('aria-pressed', 'false');
    const scene = document.createElement('span');
    scene.className = 'sample-scene';
    scene.dataset.metal = sample.metals[0];
    const preview = document.createElement('canvas');
    preview.setAttribute('aria-hidden', 'true');
    scene.append(preview);
    const caption = document.createElement('span');
    caption.className = 'sample-caption';
    const title = document.createElement('strong');
    const sampleName = patterns[sample.pattern].label;
    title.textContent = sampleName;
    const details = document.createElement('small');
    details.textContent = sample.details;
    const specification = document.createElement('small');
    specification.className = 'sample-spec';
    const metals = [...new Set(sample.metals)].map((metal) => materials[metal].label).join(' / ');
    specification.textContent = `${metals} · ${finishes[sample.finish]}`;
    caption.append(title, details, specification);
    const arrow = document.createElement('span');
    arrow.className = 'sample-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    button.append(scene, caption, arrow);
    gallery.append(button);
    scenes.set(preview, { pair, pose: angles[(index + Math.floor(index / 4)) % angles.length] });
    observer.observe(preview);
    button.addEventListener('click', () => {
      for (const [key, ring] of Object.entries(pair)) {
        rings[key] = { ...ring, inscription: rings[key].inscription };
      }
      activeRing = 'first';
      view = 'pair';
      syncControls();
      designChanged(`${sampleName} 적용됨`);
      setOrbit(0, 0);
      document.querySelector('#settings-title').focus({ preventScroll: true });
      document.querySelector('#customize').scrollIntoView();
    });
    return { button, pair };
  });
}

function syncSampleSelection() {
  for (const { button, pair } of sampleCards) {
    const matches = Object.entries(pair).every(([key, sample]) => (
      rings[key].material === sample.material && rings[key].width === sample.width
        && rings[key].finish === sample.finish && rings[key].pattern === sample.pattern
    ));
    button.setAttribute('aria-pressed', matches);
  }
}

for (const button of ringButtons) {
  button.addEventListener('click', () => {
    activeRing = button.dataset.ring;
    if (view !== 'pair') view = activeRing;
    syncControls();
    updatePreview();
  });
}

for (const button of viewButtons) {
  button.addEventListener('click', () => {
    view = button.dataset.view;
    if (view !== 'pair') activeRing = view;
    syncControls();
    updatePreview();
  });
}

for (const input of materialInputs) {
  input.addEventListener('change', () => {
    rings[activeRing].material = input.value;
    designChanged();
  });
}

for (const input of widthInputs) {
  input.addEventListener('change', () => {
    rings[activeRing].width = Number(input.value);
    designChanged();
  });
}

for (const input of finishInputs) {
  input.addEventListener('change', () => {
    rings[activeRing].finish = input.value;
    designChanged();
  });
}

for (const [value, { label }] of Object.entries(patterns)) patternInput.add(new Option(label, value));
patternInput.addEventListener('change', () => {
  rings[activeRing].pattern = patternInput.value;
  designChanged();
});

inscription.addEventListener('input', () => {
  rings[activeRing].inscription = inscription.value;
  characterCount.textContent = `${inscription.value.length} / ${maxInscriptionLength}`;
  designChanged();
});

document.querySelector('#save').addEventListener('click', () => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(rings));
    saveStatus.textContent = '이 브라우저에 두 반지의 디자인을 저장했어요.';
  } catch {
    saveStatus.textContent = '디자인을 저장할 수 없어요. 브라우저 저장소 설정을 확인해 주세요.';
  }
});

document.querySelector('#reset').addEventListener('click', () => {
  resetDialog.returnValue = '';
  resetDialog.showModal();
});

resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue !== 'reset') return;
  rings = structuredClone(defaults);
  activeRing = 'first';
  view = 'pair';
  setOrbit(0, 0);
  syncControls();
  designChanged();
  saveStatus.textContent = '기본 디자인으로 돌아왔어요.';
});

syncControls();
updatePreview();
new ResizeObserver(updatePreview).observe(canvas.parentElement);
const sampleCards = buildSamples();
syncSampleSelection();
const syncBenchEntry = setupBench(() => structuredClone(rings));
