import { finishes, materials, renderPreview } from './preview.js';
import { drawBench } from './bench-art.js';
import { patterns } from './engravings.js';

const key = 'ongi-bench-v1';
const names = { first: '내 반지', second: '상대 반지' };
const diameters = [14, 14.5, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20, 20.5, 21];
const steps = [
  { tool: '링 게이지 · 캘리퍼스', title: '치수 재고 표시하기', description: '링 게이지에서 안지름을 고르고, 캘리퍼스를 금속 띠에 대서 자를 위치를 표시하세요.', action: '캘리퍼스 대기', points: [[.68, .48]] },
  { tool: '세공톱 · 벤치핀', title: '금속 띠 자르기', description: '금속 띠를 벤치핀에 받치고, 표시선을 따라 세공톱을 위아래로 움직여 보세요.', action: '톱질 한 번 하기', points: [[.68, .36], [.68, .59], [.68, .36], [.68, .59], [.68, .36], [.68, .59]] },
  { tool: '평줄', title: '절단면 다듬기', description: '절단면을 평줄로 밀어 다듬으세요. 두 끝이 빈틈 없이 맞닿아야 이음새를 붙일 수 있어요.', action: '줄질 한 번 하기', points: [[.31, .51], [.68, .51], [.31, .51], [.68, .51]] },
  { tool: '링 맨드릴 · 반원 플라이어', title: '금속 띠 구부리기', description: '맨드릴에 띠를 감아 곡선을 만들고, 플라이어로 양 끝이 만나도록 오므리세요. 체험에서는 부드럽게 풀림 처리된 띠를 사용해요.', action: '금속 띠 한 번 구부리기', points: [[.35, .45], [.52, .68], [.66, .52], [.51, .35]] },
  { tool: '플럭스 붓 · 땜 조각', title: '땜 준비하기', description: '내열 블록 위에서 이음새에 플럭스를 바르고 작은 땜 조각을 올리세요.', action: '땜 준비하기', points: [[.47, .36], [.54, .36]] },
  { tool: '세공 토치 · 내열 블록', title: '이음새 붙이기', description: '가상 불꽃을 반지 둘레로 움직여 고르게 데우세요. 땜이 흘러 양 끝이 이어지는 모습을 볼 수 있어요.', action: '둘레 한 구간 데우기', points: [[.33, .49], [.49, .67], [.66, .49], [.50, .35]] },
  { tool: '집게 · 물 · 산세 용기', title: '식히고 산화막 제거하기', description: '집게로 반지를 집어 물에서 식힌 뒤 산세 용기에 옮겨 산화막을 제거하고, 깨끗한 물로 헹구세요.', action: '집게로 반지 옮기기', points: [[.30, .51], [.70, .51], [.30, .51]] },
  { tool: '링 맨드릴 · 나일론 망치', title: '둥글게 잡고 호수 맞추기', description: '맨드릴 위에서 반지를 돌려가며 망치로 두드려 보세요. 고른 원형을 만들고 치수를 맞추는 단계예요.', action: '망치로 한 번 두드리기', points: [[.38, .41], [.58, .43], [.62, .63], [.42, .60]] },
  { tool: '반원줄 · 사포', title: '이음새와 표면 정리하기', description: '반원줄로 이음새를 정리하고, 사포를 움직여 안팎의 자국과 거친 모서리를 매끈하게 다듬으세요.', action: '표면 한 구간 다듬기', points: [[.43, .35], [.51, .38], [.66, .52], [.50, .66], [.33, .52]] },
  { tool: '각인기', title: '안쪽에 문구 새기기', description: '각인기로 디자인할 때 정한 문구를 반지 안쪽에 새겨 보세요.', action: '각인하기', points: [[.50, .57]] },
  { tool: '광택 휠', title: '광택 내기', description: '광택 휠을 사용해 반지 둘레를 고르게 닦고, 금속이 반짝이는 모습을 확인하세요.', action: '한 구간 광택 내기', points: [[.64, .49], [.51, .66], [.36, .53], [.49, .35]] },
];
const satinStep = {
  ...steps.at(-1),
  tool: '새틴 마감 패드',
  title: '새틴 무광 마감하기',
  description: '마감 패드를 같은 방향으로 움직여 반지 표면에 고른 결을 내 보세요.',
  action: '표면에 한 구간 결 내기',
};

function ringStep(ring) {
  const step = steps[ring.step];
  if (step?.action === '각인하기' && ring.pattern && ring.pattern !== 'none') {
    const points = [[.39, .63], [.50, .69], [.61, .63]];
    if (ring.inscription.trim()) points.push(step.points[0]);
    return {
      ...step,
      title: '겉면에 문양 새기기',
      description: `각인기로 겉면에 ‘${patterns[ring.pattern].label}’ 문양을 차례로 새겨 보세요.${points.length > 3 ? ' 마지막 표시에서는 안쪽에 문구를 새겨요.' : ''}`,
      points,
    };
  }
  return ring.step === steps.length - 1 && ring.finish === 'satin' ? satinStep : step;
}

function readSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (!Object.hasOwn(names, saved?.active)) return null;
    const valid = Object.keys(names).every((name) => {
      const ring = saved.rings?.[name];
      return Object.hasOwn(materials, ring?.material) && [2, 3, 4].includes(ring.width)
        && typeof ring.inscription === 'string' && ring.inscription.length <= 14
        && (ring.finish === undefined || Object.hasOwn(finishes, ring.finish))
        && (ring.pattern === undefined || Object.hasOwn(patterns, ring.pattern))
        && diameters.includes(ring.diameter) && Number.isInteger(ring.step)
        && ring.step >= 0 && ring.step <= steps.length && Number.isInteger(ring.work)
        && ring.work >= 0 && ring.work <= (ringStep(ring)?.points.length ?? 0);
    });
    return valid ? saved : null;
  } catch {
    return null;
  }
}

export function setupBench(getDesign) {
  const element = (id) => document.getElementById(id);
  const design = element('design-workspace');
  const bench = element('bench-workspace');
  const open = element('open-bench');
  const restart = element('restart-bench');
  const restartDialog = element('restart-dialog');
  const stage = element('bench-stage');
  const canvas = element('bench-canvas');
  const finished = element('finished-canvas');
  const markers = element('bench-markers');
  const diameter = element('ring-diameter');
  const useTool = element('use-tool');
  const next = element('next-step');
  const progress = element('tool-progress');
  const heading = element('step-heading');
  const feedback = element('bench-feedback');
  const ringButtons = [...document.querySelectorAll('[data-bench-ring]')];
  const checklist = element('bench-steps');
  const stepItems = steps.map((step) => {
    const item = document.createElement('li');
    item.textContent = step.title;
    checklist.append(item);
    return item;
  });

  for (const size of diameters) diameter.add(new Option(`${size} mm`, size));
  let session = readSession();
  let pointer = null;
  let toolPoint = null;
  updateEntry();

  function persist() {
    try {
      if (session) localStorage.setItem(key, JSON.stringify(session));
      else localStorage.removeItem(key);
    } catch {
      // Keep the current project available for the rest of this visit.
    }
  }

  function updateEntry() {
    open.firstChild.textContent = session
      ? (isComplete() ? '완성한 커플링 보기 ' : '작업 이어서 하기 ')
      : '작업대에서 만들어 보기 ';
    const design = getDesign();
    restart.hidden = !session || Object.entries(design).every(([key, ring]) => {
      const previous = session.rings[key];
      return ring.material === previous.material && ring.width === previous.width
        && ring.inscription === previous.inscription && ring.finish === (previous.finish ?? 'polished')
        && ring.pattern === (previous.pattern ?? 'none');
    });
  }

  function isComplete() {
    return Object.values(session.rings).every((ring) => ring.step === steps.length);
  }

  function currentRing() {
    return session.rings[session.active];
  }

  function otherRing() {
    return session.active === 'first' ? 'second' : 'first';
  }

  function changeView(showBench) {
    design.hidden = showBench;
    bench.hidden = !showBench;
    updateEntry();
    if (showBench) {
      render();
      element('bench-heading').focus();
    } else {
      open.focus();
    }
    window.scrollTo(0, 0);
  }

  function description(ring) {
    return `${materials[ring.material].label} · ${finishes[ring.finish ?? 'polished']} · 폭 ${ring.width} mm · 안지름 ${ring.diameter} mm`;
  }

  function render(announcement = '') {
    const ring = currentRing();
    const step = ringStep(ring);
    const allDone = isComplete();
    const stageDone = step && ring.work === step.points.length;
    const skippingEngraving = step?.action === '각인하기' && !ring.inscription.trim() && step.points.length === 1;
    element('bench-ring-selector').hidden = allDone;
    for (const button of ringButtons) button.setAttribute('aria-pressed', button.dataset.benchRing === session.active);
    element('bench-spec').textContent = allDone ? '두 사람의 커플링' : `${names[session.active]} · ${description(ring)}`;
    element('bench-hand').textContent = step?.tool ?? '';
    element('bench-guide').hidden = !step || Boolean(stageDone) || skippingEngraving;
    element('step-count').textContent = allDone ? '제작 완료' : step ? `${ring.step + 1} / ${steps.length} 단계` : `${names[session.active]} 완성`;
    heading.textContent = allDone ? '우리의 커플링이 완성됐어요' : step?.title ?? '반지 한 개를 완성했어요';
    element('step-description').textContent = allDone ? '직접 재고, 자르고, 다듬은 두 반지예요.' : step?.description ?? '이제 다른 반지를 이어서 만들어 보세요.';
    if (skippingEngraving) element('step-description').textContent = '이 반지에는 각인을 선택하지 않았어요. 바로 표면 마감 단계로 넘어갈 수 있어요.';
    element('size-select').hidden = ring.step !== 0;
    diameter.value = ring.diameter;
    diameter.disabled = Boolean(stageDone);
    element('bench-actions').hidden = allDone;
    useTool.hidden = !step || stageDone || skippingEngraving;
    useTool.textContent = step?.action ?? '';
    progress.hidden = !step || skippingEngraving;
    progress.max = step?.points.length ?? 1;
    progress.value = ring.work;
    next.hidden = allDone || Boolean(step && !stageDone && !skippingEngraving);
    next.textContent = !step ? `${names[otherRing()]} 만들기 →`
      : ring.step === steps.length - 1 ? '이 반지 완성하기 →' : '다음 단계 →';
    element('bench-result').hidden = !allDone;
    if (allDone) {
      const list = element('finished-details');
      list.replaceChildren(...Object.entries(session.rings).map(([name, result]) => {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = names[name];
        const pattern = patterns[result.pattern ?? 'none'];
        const outer = pattern.cuts.length ? ` · 겉면 ${pattern.label}` : '';
        item.append(title, document.createTextNode(`${description(result)}${result.inscription.trim() ? ` · “${result.inscription}”` : ''}${outer}`));
        return item;
      }));
    }

    stepItems.forEach((item, index) => {
      item.textContent = ringStep({ ...ring, step: index }).title;
      item.classList.toggle('step-done', index < ring.step);
      if (index === ring.step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    canvas.hidden = !step;
    finished.hidden = Boolean(step);
    stage.classList.toggle('bench-finished', !step);
    markers.replaceChildren();
    if (step && !stageDone && !skippingEngraving) {
      const [x, y] = step.points[ring.work];
      const marker = document.createElement('span');
      marker.style.left = `${x * 100}%`;
      marker.style.top = `${y * 100}%`;
      markers.append(marker);
    }
    feedback.textContent = announcement || (stageDone ? '이 단계의 작업을 마쳤어요.' : '');
    repaint();
  }

  function repaint() {
    if (bench.hidden || !session) return;
    const ring = currentRing();
    if (ring.step === steps.length) {
      renderPreview(finished, session.rings, isComplete() ? 'pair' : session.active);
      finished.setAttribute('aria-label', isComplete() ? '제작이 끝난 커플링' : `${names[session.active]} 완성 모습`);
    } else {
      drawBench(canvas, ring, ringStep(ring).points, toolPoint);
    }
  }

  function work() {
    const ring = currentRing();
    const step = ringStep(ring);
    if (!step || ring.work >= step.points.length || useTool.hidden) return;
    ring.work += 1;
    persist();
    const done = ring.work === step.points.length;
    const hadFocus = document.activeElement === useTool;
    render(done ? '이 단계의 작업을 마쳤어요.' : `${ring.work} / ${step.points.length} 동작 완료`);
    if (done && hadFocus) next.focus();
  }

  function track(event) {
    const rect = stage.getBoundingClientRect();
    toolPoint = [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
    const ring = currentRing();
    const target = ringStep(ring)?.points[ring.work];
    if (target && Math.abs(target[0] - toolPoint[0]) < .08 && Math.abs(target[1] - toolPoint[1]) < .09) work();
    else repaint();
  }

  stage.addEventListener('pointerdown', (event) => {
    if (useTool.hidden || !event.isPrimary || event.button !== 0) return;
    pointer = event.pointerId;
    stage.setPointerCapture(pointer);
    track(event);
  });
  stage.addEventListener('pointermove', (event) => {
    if (pointer === event.pointerId) track(event);
  });
  stage.addEventListener('lostpointercapture', () => {
    pointer = null;
    toolPoint = null;
    repaint();
  });

  function startProject() {
    const rings = getDesign();
    session = { active: 'first', rings };
    for (const [name, ring] of Object.entries(rings)) {
      Object.assign(ring, { diameter: name === 'first' ? 16 : 17.5, step: 0, work: 0 });
    }
    persist();
  }

  open.addEventListener('click', () => {
    if (!session) startProject();
    changeView(true);
  });
  restart.addEventListener('click', () => {
    restartDialog.returnValue = '';
    restartDialog.showModal();
  });
  restartDialog.addEventListener('close', () => {
    if (restartDialog.returnValue !== 'reset') return;
    startProject();
    changeView(true);
  });

  element('close-bench').addEventListener('click', () => changeView(false));
  element('new-project').addEventListener('click', () => {
    session = null;
    persist();
    changeView(false);
  });
  for (const button of ringButtons) {
    button.addEventListener('click', () => {
      session.active = button.dataset.benchRing;
      persist();
      render();
    });
  }
  diameter.addEventListener('change', () => {
    currentRing().diameter = Number(diameter.value);
    persist();
    render();
  });
  useTool.addEventListener('click', work);
  next.addEventListener('click', () => {
    const ring = currentRing();
    if (ring.step === steps.length) session.active = otherRing();
    else {
      ring.step += 1;
      ring.work = 0;
    }
    persist();
    render();
    heading.focus();
  });
  new ResizeObserver(repaint).observe(stage);
  return updateEntry;
}
