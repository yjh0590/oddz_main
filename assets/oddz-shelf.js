// 홈 진열대: 왼쪽 큰 배너 + 오른쪽 세로 목록. 목록 위 탭으로 '완성 / 만드는 중 / 작업'을 고르고, 목록 가운데에 온 작품이 배너에 뜬다.
// 색·재질·모서리는 각 테마의 --board-*, --card-*, --home-* 토큰을 따르고, 테마별 모양·장식·모션은 oddz-shelf.css에 있다.
// oddz-projects-catalog.js 다음에 defer로 불러야 테마 이름(data-oddz-theme)이 정해져 있다.
(() => {
  'use strict';
  const data = window.ODDZ_PROJECTS;
  const hero = document.querySelector('main > .hero');
  if (!hero || !Array.isArray(data)) return;

  const theme = document.documentElement.dataset.oddzTheme || 'sparkle';
  // 테마 단어(데이터 파일의 ODDZ_STAGE_WORDS): 완성·만드는 중·작업을 테마 세계관에 맞춘다
  const words = { done: '완성', doing: '만드는 중', craft: '작업', ...(window.ODDZ_STAGE_WORDS || {})[theme] };
    const copy = {
    sparkle: '최근 채집한 것',
    machine: '출고 완료',
    'game-water': '클리어한 퀘스트',
    'game-sunset': '완수한 의뢰',
    bubbles: '오늘의 공연',
    ink: '낙관 찍은 그림',
    fog: '창에 적어 둔 것',
    sand: '발굴한 유물',
    magnet: '붙어 있는 것',
    cloth: '다 마른 빨래',
    ripple: '떠오른 것',
    olympus: '올림포스에 오른 것'
  }[theme] || '완성한 것';

  // 웹 밖의 작업(공모전·영상·게임 등, kind: 'craft')은 완성/만드는 중이 아니라 '작업' 탭에 따로 모은다
  // PJ 번호 오름차순(작은 번호가 위). 작품 목록 전체 보기 화면과 같은 순서
  const byNumber = (a, b) => parseInt(a.no.slice(3), 10) - parseInt(b.no.slice(3), 10);
  const isCraft = (p) => p.kind === 'craft';
  const byStage = (key) => data.filter((p) => p.stage === key && !isCraft(p)).sort(byNumber);
  const sets = { done: byStage('done'), doing: byStage('doing'), craft: data.filter(isCraft).sort(byNumber) };
  if (!sets.done.length) return;
  let shown = sets.done;

  // 데이터의 경로는 사이트 루트 기준('/projects/x.html'), 상세 페이지에는 지금 테마를 넘긴다
  const link = (p) => {
    if (typeof p.url !== 'string' || !p.url.startsWith('/')) return '#work';
    const url = new URL(p.url, location.origin);
    if (url.pathname.startsWith('/projects/')) url.searchParams.set('theme', theme);
    return url.href;
  };
  // 바로가기(app): 이 사이트 안 경로나 https 주소만. 내려받는 파일이면 download, 바깥 사이트면 새 탭
  const appOf = (p) => {
    if (typeof p.app !== 'string') return null;
    const local = /^\/[a-z0-9._/-]+$/i.test(p.app);
    if (!local && !/^https:\/\//.test(p.app)) return null;
    const url = new URL(p.app, location.origin);
    const file = /\.(zip|exe|msi|dmg)$/i.test(url.pathname);
    return { href: url.href, file, external: url.origin !== location.origin && !file };
  };
  // 사진·아이콘 주소 뒤에 붙이는 버전 (데이터 파일의 ODDZ_ASSET_VERSION). 사진을 바꿔도 브라우저가 옛 사진을 쓰지 않게
  const V = typeof window.ODDZ_ASSET_VERSION === 'string' && /^[\w.-]+$/.test(window.ODDZ_ASSET_VERSION) ? `?v=${window.ODDZ_ASSET_VERSION}` : '';
  const icon = (p) => (typeof p.icon === 'string' && /^\/assets\/icons\/[a-z0-9-]+\.png$/.test(p.icon) ? new URL(p.icon, location.origin).href + V : '');
  const mk = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = String(text);
    return n;
  };

  // 아이콘 PNG에는 네모 타일이 그려져 있어서, 타일 테두리 안쪽 원만 잘라 테마 모양 틀(CSS --emblem)에 담는다
  const emblem = (p, cls) => {
    const outer = mk('span', 'oddz-shelf__emblem' + (cls ? ' ' + cls : ''));
    const inner = mk('span');
    const img = mk('img');
    img.src = icon(p); img.alt = ''; img.decoding = 'async';
    // 틀 여백은 아이콘 타일의 바탕색으로 채운다 (CSS가 이 그림을 크게 확대해 타일 안쪽 한 점을 비춘다)
    if (img.src) inner.style.setProperty('--icon', `url("${img.src}")`);
    inner.append(img);
    outer.append(inner);
    return outer;
  };

  const splitName = (n) => { const [main, ...rest] = String(n || '').split(' · '); return [main, rest.join(' · ')]; };

  const shelf = mk('section', 'oddz-shelf');
  shelf.setAttribute('aria-label', copy);
  const stage = mk('div', 'oddz-shelf__stage');
  const banner = mk('article', 'oddz-shelf__banner');
  banner.setAttribute('aria-live', 'polite');
  const side = mk('div', 'oddz-shelf__side');
  const up = mk('button', 'oddz-shelf__arrow', '▲');
  const down = mk('button', 'oddz-shelf__arrow', '▼');
  up.type = down.type = 'button';
  up.setAttribute('aria-label', '이전 작품');
  down.setAttribute('aria-label', '다음 작품');
  const list = mk('ol', 'oddz-shelf__list');
  list.setAttribute('aria-label', copy);
  const count = mk('span', 'oddz-shelf__count');

  // 단계 탭: 완성 / 만드는 중
  const tabs = mk('div', 'oddz-shelf__tabs');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', '보여 줄 단계');
  for (const [key, label] of [['done', words.done], ['doing', words.doing], ['craft', words.craft]]) {
    if (!sets[key].length) continue;
    const t = mk('button', '', label);
    t.type = 'button';
    t.dataset.stage = key;
    t.setAttribute('aria-pressed', String(key === 'done'));
    t.append(mk('span', '', sets[key].length));
    tabs.append(t);
  }

  let items = [];
  const fillList = () => {
    items = shown.map((p, i) => {
      const li = mk('li');
      const b = mk('button');
      b.type = 'button';
      b.dataset.i = i;
      const text = mk('span');
      const [main, sub] = splitName(p.name);
      text.append(mk('strong', '', main), mk('small', '', sub || p.type));
      b.append(emblem(p), text);
      li.append(b);
      return b;
    });
    list.replaceChildren(...items.map((b) => b.parentElement));
  };
  fillList();
  side.append(tabs, up, list, down, count);
  // 액자: 배너 바깥으로 나오는 테마 장식(마개, 족자 막대, 깃대 등)을 붙이는 자리
  const frame = mk('div', 'oddz-shelf__frame');
  frame.append(banner);
  stage.append(frame, side);

  const more = mk('div', 'oddz-shelf__more');
  more.append(mk('span', '', `${words.done} ${sets.done.length} · ${words.doing} ${sets.doing.length} · ${words.craft} ${sets.craft.length} · 전체 ${data.length}개`));
  const all = mk('a', '', '작품 목록 전체 보기 →');
  all.href = '#work';
  more.append(all);

  shelf.append(stage, more);
  hero.classList.add('has-shelf');
  hero.after(shelf);

  // '본 이름 · 부제' → [본 이름, 부제]. 제목은 본 이름만 크게, 부제는 아랫줄에 작게
  // 배너에는 소개의 첫 문장만 (나머지는 상세 페이지에)
  const firstSentence = (t) => String(t || '').split(/(?<=[.!?])\s/)[0];

  let current = -1;
  let shotObserver = null; // 지금 작품 사진 창의 크기 감시 (작품을 바꾸면 끊는다)
  const show = (i) => {
    if (i === current) return;
    current = i;
    shotObserver?.disconnect();
    shotObserver = null;
    const p = shown[i];
    const head = mk('div', 'oddz-shelf__head');
    const [main, sub] = splitName(p.name);
    const title = mk('h2', '', main);
    if (sub) title.append(mk('span', 'oddz-shelf__sub', sub));
    head.append(mk('span', 'oddz-shelf__tag', p.stage === 'doing' ? `${p.no} · ${words.doing}` : p.no), title);
    const actions = mk('div', 'oddz-shelf__actions');
    // 버튼 줄: 정보 칸 밑, 같은 너비. 큰 버튼은 작품 문구 그대로(사이트 ↗ · 파일 ↓), 링크가 없으면 '개발일지 보기' / '소개 보기'
    // 개발일지·소개 페이지가 따로 있으면 큰 버튼 오른쪽에 작은 버튼으로
    const app = appOf(p);
    const pageWord = typeof p.url === 'string' && p.url.startsWith('/journal/') ? '개발일지' : '소개';
    const go = mk('a', 'oddz-shelf__btn', app ? `${p.appLabel || (app.file ? '내려받기' : '열기')} ${app.file ? '↓' : '↗'}` : `${pageWord} 보기 ↗`);
    go.href = app ? app.href : link(p);
    go.setAttribute('aria-label', `${main} ${app ? (p.appLabel || (app.file ? '내려받기' : '열기')) : pageWord}`);
    if (app?.external) { go.target = '_blank'; go.rel = 'noopener noreferrer'; }
    if (app?.file && app.href.startsWith(location.origin)) go.download = '';
    actions.append(go);
    if (app && p.url) {
      const more = mk('a', 'oddz-shelf__detail', pageWord);
      more.href = link(p);
      actions.append(more);
    }
    // 소개는 첫 문장만 두 줄로. 잘리거나 뒷문장이 있으면 글 밑 '더보기'로 전체를 펼친다 (펼치면 그림은 잠시 숨김)
    const full = String(p.desc || ''), short = firstSentence(full);
    const desc = mk('p', 'oddz-shelf__desc', short);
    const more = mk('button', 'oddz-shelf__expand', '더보기');
    more.type = 'button';
    more.setAttribute('aria-expanded', 'false');
    more.addEventListener('click', () => {
      const open = banner.classList.toggle('is-open');
      desc.textContent = open ? full : short;
      more.textContent = open ? '접기' : '더보기';
      more.setAttribute('aria-expanded', String(open));
    });
    banner.classList.remove('is-open');
    // 모양이 곧 창: 흐린 바탕(glow)이 모양 전체를 그 작품 화면 색으로 채우고, 그 위에 가장자리를 녹인 실제 화면(shot), 맨 아래 이름표(info)
    // 흐린 바탕은 shots/blur/의 아주 작은 그림을 늘려 쓴다 (CSS blur 필터보다 훨씬 가볍다)
    const glow = mk('span', 'oddz-shelf__glow');
    const valid = (s) => typeof s === 'string' && /^\/assets\/shots\/[a-z0-9-]+\.(png|jpe?g|webp)$/.test(s);
    const hasShot = valid(p.shot);
    // 화면이 없는 작품은 아이콘을 늘려 깔지 않는다 (흐릿해 보임). 바탕은 CSS가 테마 판 색으로 채운다
    // 화면이 있는 작품은 사진 둘레를 그 화면 가장자리 색 한 가지로 채운다: 작은 그림(shots/blur/)의 테두리 픽셀 평균
    if (hasShot) {
      const tiny = new Image();
      tiny.onload = () => {
        const c = document.createElement('canvas');
        c.width = tiny.naturalWidth; c.height = tiny.naturalHeight;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(tiny, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let y = 0; y < c.height; y++) for (let k = 0; k < c.width; k++) {
          if (y && k && y < c.height - 1 && k < c.width - 1) continue; // 테두리만
          const o = (y * c.width + k) * 4; r += d[o]; g += d[o + 1]; b += d[o + 2]; n++;
        }
        if (n) glow.style.setProperty('--glow-color', `rgb(${Math.round(r / n)} ${Math.round(g / n)} ${Math.round(b / n)})`);
      };
      tiny.src = new URL(p.shot.replace('/shots/', '/shots/blur/'), location.origin).href + V;
    }
    // 넘겨 보기: 첫 장은 아이콘(''), 옆으로 넘기면 실제 화면들 (shot, 그다음 shots 배열)
    const slides = ['', ...(hasShot ? [p.shot, ...(Array.isArray(p.shots) ? p.shots.filter(valid) : [])] : [])];
    const shot = mk('div', 'oddz-shelf__shot');
    const pic = mk('img');
    pic.decoding = 'async';
    pic.draggable = false;
    // 창의 실제 비율에 가장 가깝게 찍어 둔 화면을 고른다 (shots/r089 ~ r172).
    // 창 크기가 바뀌면(창 늘리기·휴대폰 돌리기) 다시 골라 끼운다.
    let ar = 1, picked = '', src = '', slide = 0;
    // 비율별 화면이 없으면 기본 화면, 큰 아이콘(icons/hd)이 없으면 작은 아이콘
    pic.onerror = () => { const original = src ? new URL(src, location.origin).href + V : icon(p); if (original && pic.src !== original) pic.src = original; };
    // 창보다 훨씬 넓은 화면(PC 캡처 등)은 자르지 않고 통째로 담고, 남는 자리는 같은 화면을 흐리게 깐다
    const fitWide = () => {
      const wide = !!src && pic.naturalWidth / pic.naturalHeight > ar * 1.08;
      shot.classList.toggle('is-wide', wide);
      if (wide) shot.style.setProperty('--shot', `url("${pic.src}")`);
      else shot.style.removeProperty('--shot');
    };
    pic.onload = fitWide;
    const loadShot = () => {
      if (!src) return;
      const box = shot.getBoundingClientRect();
      if (!box.width || !box.height) return;
      ar = box.width / box.height;
      const fit = [['r089', 0.89], ['r100', 1], ['r114', 1.14], ['r124', 1.24], ['r135', 1.35], ['r155', 1.55], ['r172', 1.72]].reduce((a, b) => (Math.abs(b[1] - ar) < Math.abs(a[1] - ar) ? b : a))[0];
      if (fit === picked) { if (pic.complete && pic.naturalWidth) fitWide(); return; }
      picked = fit;
      pic.src = new URL(src.replace('/shots/', `/shots/${fit}/`), location.origin).href + V;
    };
    const dots = mk('div', 'oddz-shelf__dots');
    // 좌우 화살표: 더 넘길 장이 없으면 흐리게(disabled). 끝에서 처음으로 돌아가지 않는다
    const prev = mk('button', 'oddz-shelf__turn oddz-shelf__turn--prev', '‹');
    const next = mk('button', 'oddz-shelf__turn oddz-shelf__turn--next', '›');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', '이전 화면');
    next.setAttribute('aria-label', '다음 화면');
    const turn = (k) => {
      slide = Math.max(0, Math.min(slides.length - 1, k));
      prev.disabled = slide === 0;
      next.disabled = slide === slides.length - 1;
      src = slides[slide];
      picked = '';
      shot.classList.toggle('is-art', !src);
      shot.classList.remove('is-wide');
      shot.style.removeProperty('--shot');
      shot.style.removeProperty('--art');
      if (src) {
        pic.alt = `${main} 화면 ${slide} / ${slides.length - 1}`;
        shot.replaceChildren(pic);
        loadShot();
      } else {
        // 첫 장: 모양 전체를 아이콘 바탕색(tile 두 색 그라데이션)으로 칠하고, 그 가운데에 배경 없는 큰 그림(icons/hd, 768px)만 얹는다.
        // 바탕과 그림이 따로라 이음매 없이 어떤 모양에도 자연스럽게 맞는다
        const small = icon(p);
        const hex = (c) => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c);
        const tile = Array.isArray(p.tile) && p.tile.length && p.tile.every(hex) ? p.tile : null;
        pic.src = small && tile ? small.replace('/icons/', '/icons/hd/') : small;
        if (tile) shot.style.setProperty('--art', `linear-gradient(135deg,${tile[0]},${tile[1] || tile[0]})`);
        pic.alt = `${main} 아이콘`;
        shot.replaceChildren(pic);
      }
      dots.querySelectorAll('button').forEach((d, j) => d.setAttribute('aria-current', String(j === slide)));
    };
    if (slides.length > 1) {
      dots.setAttribute('role', 'group');
      dots.setAttribute('aria-label', `${main} 화면 넘기기`);
      slides.forEach((s, j) => {
        const d = mk('button');
        d.type = 'button';
        d.setAttribute('aria-label', j ? `화면 ${j}` : '아이콘');
        d.addEventListener('click', () => turn(j));
        dots.append(d);
      });
      prev.addEventListener('click', () => turn(slide - 1));
      next.addEventListener('click', () => turn(slide + 1));
    }
    // 배너를 옆으로 밀면(손가락·마우스) 다음/이전 장. 세로 밀기는 페이지 스크롤로 둔다 (CSS touch-action:pan-y)
    let x0 = null;
    banner.onpointerdown = (e) => { x0 = e.clientX; };
    banner.onpointercancel = () => { x0 = null; };
    banner.onpointerup = (e) => {
      if (x0 !== null && slides.length > 1 && Math.abs(e.clientX - x0) > 40) turn(slide + (e.clientX < x0 ? 1 : -1));
      x0 = null;
    };
    turn(0);
    const text = mk('div', 'oddz-shelf__text');
    text.append(head, desc, more);
    const info = mk('div', 'oddz-shelf__info');
    // 아이콘은 모양 안 첫 장과 목록에 이미 있으니 소개란에는 넣지 않는다
    info.append(text);
    // 모양(배너) 안에는 사진만. 소개란과 버튼 줄은 모양 밖, 액자 안 아래쪽에 차례로 둔다
    banner.replaceChildren(glow, shot, ...(slides.length > 1 ? [prev, next, dots] : []));
    frame.querySelectorAll(':scope > .oddz-shelf__info, :scope > .oddz-shelf__actions').forEach((n) => n.remove());
    frame.append(info, actions);
    shotObserver = new ResizeObserver(loadShot);
    shotObserver.observe(shot);
    more.hidden = full === short && desc.scrollHeight <= desc.clientHeight + 1;
    items.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    count.textContent = `${i + 1} / ${shown.length}`;
  };

  // 목록 가운데(가로 목록이면 왼쪽 끝)에 가장 가까운 칸
  const nearest = () => {
    const vertical = getComputedStyle(list).flexDirection !== 'row';
    const box = list.getBoundingClientRect();
    const mid = vertical ? box.top + box.height / 2 : box.left + 38;
    let best = 0, dist = Infinity;
    items.forEach((b, k) => {
      const r = b.getBoundingClientRect();
      const d = Math.abs((vertical ? r.top + r.height / 2 : r.left + r.width / 2) - mid);
      if (d < dist) { dist = d; best = k; }
    });
    return best;
  };
  // 화살표·클릭으로 옮길 때는 목적지에 닿을 때까지 지나가는 칸으로 배너를 바꾸지 않는다 (깜박임 방지)
  let raf = 0, target = -1;
  list.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const i = nearest();
      if (target >= 0) { if (i !== target) return; target = -1; }
      show(i);
    });
  }, { passive: true });
  list.addEventListener('scrollend', () => { target = -1; });

  // 드래그 모션: 목록을 넘긴 양(--spin, 누적 각도)과 속도(--vel, -1~1, 손을 떼면 0으로 잦아듦)를 진열대에 넘긴다.
  // 테마 CSS가 이 값으로 톱니를 돌리고, 깃발을 펄럭이고, 열기구를 띄운다.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let lastPos = 0, spin = 0, vel = 0, loop = 0;
    const pos = () => (getComputedStyle(list).flexDirection === 'row' ? list.scrollLeft : list.scrollTop);
    const paint = () => {
      shelf.style.setProperty('--vel', Math.abs(vel) > 0.005 ? vel.toFixed(3) : '0');
      shelf.style.setProperty('--spin', `${spin.toFixed(1)}deg`);
      shelf.style.setProperty('--drift', `${spin.toFixed(1)}px`);
    };
    // 배경 효과(먹·물결·모래·김·자기장·깃발)에 드래그를 알린다: 목록 옆 한 점, 속도, 한 칸 넘어갔는지
    let lastSignal = 0, lastIndex = -1;
    const signal = () => {
      const now = performance.now();
      if (now - lastSignal < 45) return;
      lastSignal = now;
      const r = list.getBoundingClientRect();
      const row = getComputedStyle(list).flexDirection === 'row';
      const x = row ? r.left + r.width / 2 - vel * r.width * 0.35 : r.left - 24;
      const y = row ? r.top - 16 : r.top + r.height / 2 - vel * r.height * 0.35;
      const step = current !== lastIndex && lastIndex !== -1;
      lastIndex = current;
      dispatchEvent(new CustomEvent('oddz:shelf-drag', { detail: { x, y, vel, step } }));
    };
    const tick = () => {
      vel *= 0.9;
      paint();
      loop = Math.abs(vel) > 0.005 ? requestAnimationFrame(tick) : 0;
    };
    lastPos = pos();
    list.addEventListener('scroll', () => {
      const p = pos(), d = p - lastPos;
      lastPos = p;
      spin += d * 0.5;
      vel = Math.max(-1, Math.min(1, vel * 0.6 + d / 40));
      paint();
      signal();
      if (!loop) loop = requestAnimationFrame(tick);
    }, { passive: true });
  }

  const go = (i) => {
    i = Math.max(0, Math.min(shown.length - 1, i));
    const vertical = getComputedStyle(list).flexDirection !== 'row';
    const b = items[i];
    const smooth = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    // scrollIntoView는 페이지까지 굴리므로 목록 안에서만 움직인다
    if (vertical) list.scrollTo({ top: b.offsetTop - list.clientHeight / 2 + b.offsetHeight / 2, behavior: smooth });
    else list.scrollTo({ left: b.parentElement.offsetLeft, behavior: smooth });
    target = i;
    // scrollend가 없는 브라우저(iOS Safari 등)에서도 목적지가 풀리도록 시간이 지나면 놓아 준다
    clearTimeout(release);
    release = setTimeout(() => { target = -1; }, 700);
    show(i);
  };
  let release = 0;
  // 손가락·마우스로 목록을 직접 잡으면 그 즉시 사용자가 고른 칸을 따라간다
  list.addEventListener('pointerdown', () => { target = -1; }, { passive: true });
  list.addEventListener('touchstart', () => { target = -1; }, { passive: true });
  list.addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) go(+b.dataset.i); });
  up.addEventListener('click', () => go(current - 1));
  down.addEventListener('click', () => go(current + 1));
  list.addEventListener('keydown', (e) => {
    const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    if (d) { e.preventDefault(); go(current + d); items[current].focus({ preventScroll: true }); }
  });  // 휠·트랙패드: 굴린 양이 40px 쌓이면 한 칸, 계속 굴리면 0.18초마다 한 칸씩 이어서 넘긴다.
  // 휠 한 칸(보통 100px)은 정확히 한 칸, 길게 밀면 가볍게 여러 칸.
  let wheelSum = 0, lastStep = 0, lastWheel = 0;
  list.addEventListener('wheel', (e) => {
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (!d || e.ctrlKey) return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 250 || Math.sign(d) !== Math.sign(wheelSum)) wheelSum = 0;
    lastWheel = now;
    wheelSum += e.deltaMode === 1 ? d * 40 : d;
    if (Math.abs(wheelSum) >= 40 && now - lastStep >= 180) {
      lastStep = now;
      go(current + Math.sign(wheelSum));
      wheelSum = 0;
    }
  }, { passive: false });

  banner.addEventListener('pointermove', (e) => {
    const r = banner.getBoundingClientRect();
    banner.style.setProperty('--mx', `${e.clientX - r.left}px`);
    banner.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  // 첫 칸과 끝 칸도 목록 가운데까지 올 수 있게 위아래 여백을 목록 높이로 맞춘다 (CSS %는 폭 기준이라 못 씀)
  const pad = () => {
    const vertical = getComputedStyle(list).flexDirection !== 'row';
    list.style.paddingBlock = vertical ? `${Math.max(0, (list.clientHeight - items[0].parentElement.offsetHeight) / 2)}px` : '';
    // 가로 목록(휴대폰): 끝 칸도 왼쪽 끝(현재 칸 자리)까지 넘길 수 있게 오른쪽 여백을 둔다
    list.style.paddingInlineEnd = vertical ? '' : `${Math.max(0, list.clientWidth - items[0].parentElement.offsetWidth)}px`;
    list.scrollTop = 0;
    list.scrollLeft = 0;
  };
  new ResizeObserver(pad).observe(list);

  // 탭을 누르면 그 단계 작품으로 목록을 다시 채우고 첫 작품을 배너에 띄운다
  tabs.addEventListener('click', (e) => {
    const t = e.target.closest('button[data-stage]');
    if (!t || t.getAttribute('aria-pressed') === 'true') return;
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === t)));
    shown = sets[t.dataset.stage];
    shelf.dataset.stage = t.dataset.stage;
    fillList();
    current = -1;
    target = -1;
    pad();
    show(0);
  });
  // 화면 전환: 평소엔 진열대만, #work(또는 그 안의 앵커)로 오면 작품 목록만 보여 준다
  const work = document.getElementById('work');
  if (work) {
    const back = mk('a', 'oddz-shelf__back', '← 처음 화면');
    back.href = '#';
    work.prepend(back);
    const root = document.documentElement;
    root.classList.add('oddz-has-shelf');
    const sync = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const target = id && document.getElementById(id);
      // 바닥글(연락처)은 진열대 화면에서 숨기므로, '연락'을 누르면 작품 목록 화면의 바닥글로 보낸다
      const showWork = !!target && (work.contains(target) || target.id === 'contact');
      if (showWork !== root.classList.contains('oddz-view-work')) {
        root.classList.toggle('oddz-view-work', showWork);
        // 화면을 바꾼 직후라 부드러운 스크롤 대신 바로 이동한다
        if (target === work || !showWork) scrollTo({ top: 0, behavior: 'instant' });
        else target.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    };
    addEventListener('hashchange', sync);
    sync();
    // #work로 바로 들어오면 브라우저가 불러온 뒤 다시 그 위치로 굴리므로 머리글이 보이게 맨 위로
    addEventListener('load', () => { if (location.hash === '#work') scrollTo(0, 0); });
  }

  show(0);
})();
