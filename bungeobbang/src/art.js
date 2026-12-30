// Blender로 렌더한 그림(tools/render.py)을 불러와 익힘/반죽 양에 맞는 것을 고른다.
(function () {
  'use strict';
  const DONE = [0, 0.35, 0.55, 0.75, 0.9, 1.05, 1.2, 1.4, 1.65, 1.9];
  const POUR = [0.14, 0.28, 0.42, 0.6, 1.1];
  const cache = {};
  const src = (name) => `assets/${name}.webp`;
  function img(name) {
    if (!cache[name]) {
      cache[name] = new Image();
      cache[name].src = src(name);
    }
    return cache[name];
  }
  const near = (list, v) => list.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(list[best] - v) ? i : best), 0);
  const names = ['plate', 'lid', 'fill-pat', 'fill-cream']
    .concat(POUR.map((_, i) => 'batter-' + i), DONE.flatMap((_, i) => ['fish-' + i, 'fishw-' + i]));
  // 그림이 늦게 오면 그때 다시 그린다
  const ready = Promise.all(names.map((n) => img(n).decode().catch(() => {})));

  window.Art = {
    W: 720, H: 500, ready, src,
    fish: (done, flash) => img((flash ? 'fishw-' : 'fish-') + near(DONE, done)),
    batter: (level) => img('batter-' + near(POUR, level)),
    filling: (kind) => img('fill-' + kind),
    plate: () => img('plate'),
    lid: () => img('lid'),
  };
})();
