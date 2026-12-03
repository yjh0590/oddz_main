document.addEventListener('DOMContentLoaded', () => {
  const theme = document.documentElement.dataset.theme || 'sparkle';
  for (const link of document.querySelectorAll('[data-journal-detail], [data-journal-index]')) {
    const url = new URL(link.getAttribute('href'), location.href);
    url.searchParams.set('theme', theme);
    link.href = url.href;
  }
  // 개발일지 목록: 최신 순(기본) / 오래된 순. 연도 묶음 안에서 날짜로 줄 세운다
  const logs = document.getElementById('project-logs');
  if (!logs) return;
  const lists = [...document.querySelectorAll('.journal-group .journal-list')].filter((l) => l.querySelector(':scope > .journal-card'));
  const box = document.createElement('label');
  box.className = 'journal-sort';
  const sel = document.createElement('select');
  sel.setAttribute('aria-label', '개발일지 정렬');
  for (const [v, t] of [['new', '최신 순'], ['old', '오래된 순']]) { const o = document.createElement('option'); o.value = v; o.textContent = t; sel.append(o); }
  box.append('정렬', sel);
  logs.before(box);
  const when = (card) => card.querySelector('time')?.getAttribute('datetime') || '';
  sel.addEventListener('change', () => {
    const dir = sel.value === 'new' ? -1 : 1;
    for (const list of lists) list.append(...[...list.children].sort((a, b) => (when(a) < when(b) ? -dir : when(a) > when(b) ? dir : 0)));
  });
});
