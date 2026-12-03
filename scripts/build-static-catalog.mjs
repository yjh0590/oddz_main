// 홈(index.html)과 테마 페이지에 들어 있는 '대체용 작품 목록'(.oddz-static-catalog)을 작품 데이터로 다시 만든다.
// JS가 꺼져 있거나 검색엔진이 읽을 때 보이는 목록이라, 작품을 바꾸면 이 스크립트를 한 번 돌린다.
// 사용: node scripts/build-static-catalog.mjs   (저장소 루트에서)
import { readFileSync, writeFileSync } from 'node:fs';

const window = {};
new Function('window', readFileSync('assets/oddz-projects-data.js', 'utf8'))(window);
const data = window.ODDZ_PROJECTS;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (p) => parseInt(p.no.slice(3), 10) || 0;
const STAGES = [['done', '완성'], ['doing', '진행 중'], ['next', '끝나면 할 것'], ['someday', '언젠가 할 것']];

// 테마별 번호 꼬리표 (진열대 JS가 쓰는 모양과 같게)
const TAGS = {
  sparkle: (p) => `<div class="entry-no">${p.no}</div>`,
  machine: (p) => `<div class="part-tag">${p.no}</div>`,
  bubbles: (p) => `<div class="bubble-tag">${p.no}</div>`,
  'game-water': (p) => `<div class="gem-tag"><svg viewBox="0 0 60 60" aria-hidden="true"><polygon points="30,4 50,24 30,56 10,24" fill="#8FE8F2"/></svg><span class="oddz-fallback-num">${String(num(p)).padStart(2, '0')}</span></div>`,
  'game-sunset': (p) => `<div class="rune-tag"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,10 90,50 50,90 10,50" fill="none" stroke="#D8A94A" stroke-width="6"/></svg><span>${String(num(p)).padStart(2, '0')}</span></div>`,
};

// 작품 링크: 소개·개발일지 페이지(사이트 안 주소)를 이 파일 기준 상대 주소로. 소개 페이지는 테마를 이어 준다
const linkOf = (p, prefix, theme) => {
  if (typeof p.url !== 'string' || !p.url.startsWith('/')) return null;
  const href = prefix + p.url.slice(1);
  return p.url.startsWith('/projects/') && !p.url.includes('?') ? `${href}?theme=${theme}` : href;
};
const linkText = (p) => (p.url?.startsWith('/journal/') ? '개발일지' : '프로젝트 보기');

const groups = STAGES.map(([key, label]) => [label, data.filter((p) => p.stage === key).sort((a, b) => num(a) - num(b))]).filter(([, list]) => list.length);

function standard(theme, prefix) {
  const tag = TAGS[theme];
  return groups.map(([label, list]) => `<div class="catalog-phase" role="heading" aria-level="3">${label}</div>\n` + list.map((p) => {
    const href = linkOf(p, prefix, theme);
    const sep = theme === 'sparkle' ? '<span class="dot-sep"></span>' : '';
    return `<article class="entry${p.stage === 'next' || p.stage === 'someday' ? ' pending' : ''}">${tag(p)}<div class="oddz-fallback-main"><div class="entry-meta"><span class="entry-cat">${esc(p.type)}</span>${sep}<span class="entry-status">${label}</span></div><h3>${esc(p.name)}</h3><p class="oddz-fallback-date">${esc(p.date)}</p><p>${esc(p.desc)}</p>${href ? `<a class="project-action" href="${esc(href)}">${linkText(p)} ↗</a>` : ''}</div></article>`;
  }).join('\n')).join('\n') + '\n';
}

function hum(prefix) {
  return groups.map(([label, list]) => `          <section class="stage" aria-label="${label}"><h3>${label}</h3><div class="stage-list">\n` + list.map((p) => {
    const href = linkOf(p, prefix, 'hum');
    return `            <article class="entry" id="${p.id}"><p class="meta">${p.no}, ${esc(p.type)}, ${esc(p.date)}</p><h4>${esc(p.name)}</h4><p>${esc(p.desc)}</p>${href ? `<a href="${esc(href)}">${linkText(p)}</a>` : ''}</article>`;
  }).join('\n') + '\n          </div></section>').join('\n') + '\n        ';
}

// 여는 태그 뒤부터 짝이 맞는 </div> 앞까지를 바꾼다
function replaceCatalog(file, inner) {
  const s = readFileSync(file, 'utf8');
  const open = '<div class="catalog oddz-static-catalog">';
  const start = s.indexOf(open);
  if (start < 0) throw new Error(`${file}: 대체 목록을 찾지 못함`);
  const re = /<div\b|<\/div>/g; re.lastIndex = start + open.length;
  let depth = 1, m;
  while (depth && (m = re.exec(s))) depth += m[0] === '</div>' ? -1 : 1;
  if (depth) throw new Error(`${file}: 목록 끝을 찾지 못함`);
  const nl = s.includes('\r\n') ? '\r\n' : '\n';
  writeFileSync(file, s.slice(0, start + open.length) + '\n' + inner.replace(/\n/g, '\n').replace(/\r?\n/g, nl) + s.slice(m.index));
}

const TARGETS = [['index.html', 'sparkle', ''], ['themes/machine.html', 'machine', '../'], ['themes/bubbles.html', 'bubbles', '../'],
  ['themes/game-water.html', 'game-water', '../'], ['themes/game-sunset.html', 'game-sunset', '../'], ['themes/hum.html', 'hum', '../']];
for (const [file, theme, prefix] of TARGETS) replaceCatalog(file, theme === 'hum' ? hum(prefix) : standard(theme, prefix));
console.log(`대체 목록 ${TARGETS.length}곳을 작품 ${data.length}개로 다시 만듦`);
