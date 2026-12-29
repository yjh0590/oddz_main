// 청실홍실: 고른 말과 이어진 말을 두 가닥 실로 묶는다. 느슨하면 저장 전, 매듭이 있으면 저장한 말이다.
const TIGHT = 0.88
const calm = matchMedia('(prefers-reduced-motion: reduce)')

const RED = 'class="red"', BLUE = 'class="blue"'
const bow = (x, y, size) => `<g transform="translate(${x} ${y}) scale(${size})"><g class="bow">
  <path ${RED} d="M0 0C7 12 10 22 29 30"/><path ${BLUE} d="M0 0C-5 13-13 21-27 33"/>
  <path ${RED} d="M0 0C-13-15-45-13-43 1C-41 13-15 9 0 0"/><path ${BLUE} d="M0 0C13-15 45-13 43 1C41 13 15 9 0 0"/>
  <path class="red fill" d="M-5-5C0-8 5-7 6-4C7 2 6 5 4 6C0 8-5 7-6 4Z"/><path ${BLUE} d="M-3-6C0-2 0 2-2 7"/></g></g>`

/** 아래에서 시작해 한 바퀴 도는 고리 위의 점들. 실 길이로 고르게 나눈다. */
function ringPoints(cx, cy, rx, ry, n = 200) {
  const soft = (v) => Math.sign(v) * Math.abs(v) ** 0.84
  const fine = Array.from({ length: 1201 }, (_, i) => {
    const a = Math.PI / 2 + (i / 1200) * 2 * Math.PI
    return [cx + rx * soft(Math.cos(a)), cy + ry * soft(Math.sin(a))]
  })
  const far = [0]
  for (let i = 1; i < fine.length; i++) far.push(far[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]))
  let k = 0
  const points = Array.from({ length: n + 1 }, (_, i) => {
    while (k < 1200 && far[k] < (far[1200] * i) / n) k++
    return fine[k]
  })
  return { points, length: far[1200] }
}

/** 두 가닥이 서로 엇갈리며 도는 고리. 묶이면 촘촘하고 풀리면 성기다. */
function ringSvg(width, height, cx, cy, rx, ry, tight) {
  const { points, length } = ringPoints(cx, cy, rx, ry)
  const n = points.length - 1
  const waves = tight ? Math.round(length / 20) : 13, swing = tight ? 2.6 : 3.4
  const strand = (side, tail) => 'M' + points.map(([x, y], i) => {
    const [a, b] = points[(i - 3 + n) % n], [c, d] = points[(i + 3) % n]
    const l = Math.hypot(c - a, d - b) || 1, w = side * swing * Math.sin((i / n) * waves * Math.PI)
    return `${(x + ((d - b) / l) * w).toFixed(1)} ${(y - ((c - a) / l) * w).toFixed(1)}`
  }).join('L') + (tight ? '' : tail)
  return `<svg class="cord" aria-hidden="true" width="${width}" height="${height}"><g class="pull" style="transform-origin:${cx}px ${cy}px">
    <path class="blue loop" pathLength="1" d="${strand(-1, 'c14 2 12 13 5 18s-21 7-35 6')}"/>
    <path class="red loop" pathLength="1" d="${strand(1, 'c12 0 17 7 24 14s19 7 28 10')}"/>${tight ? bow(cx, cy + ry, 0.95) : ''}</g></svg>`
}

/**
 * 단어 풀이 맨 위의 묶음. words는 [{ word, onclick }].
 * 넷 이상이면 단어를 둘러싸고, 셋 이하면 아래에 나란히 놓는다.
 */
function bundle(title, words, saved, room) {
  const W = Math.min(room, 480), max = W / 2 - 14, cx = W / 2
  const wide = (w) => w.length * 14 + 24
  const around = words.length >= 4 && title.length <= 8
  const node = el('div', { className: 'stage' })
  const shrink = saved ? TIGHT : 1
  let rx = max, ry = 108, cy, size, headY
  const place = []
  if (around) {
    const count = words.length >= 8 && W >= 440 ? 8 : words.length >= 6 ? 6 : 4
    size = Math.min(40, Math.floor(144 / title.length))
    headY = cy = ry + 12
    words.slice(0, count).forEach((w, i) => {
      const a = ((i + (count === 6 ? 0 : 0.5)) / count) * 2 * Math.PI - Math.PI / 2
      place.push([w, cx + (max * shrink - 48) * Math.cos(a), cy + (ry * shrink - 29) * Math.sin(a), a])
    })
  } else {
    const line = max * 2 * TIGHT - 44
    size = Math.max(20, Math.min(40, Math.floor(line / (title.length * 0.93))))
    const rows = Math.ceil((title.length * size * 0.93) / line)
    const row = []
    let used = -6
    for (const w of words.slice(0, 3)) if (used + 6 + wide(w.word) <= line) { row.push(w); used += 6 + wide(w.word) }
    const text = (rows * size * 1.2) / 2
    ry = (text + (row.length ? 42 : 24)) / TIGHT
    rx = Math.min(max, (Math.max(rows > 1 ? line : title.length * size * 0.93, used) / 2 + 30) / TIGHT)
    cy = ry + 10
    headY = row.length ? cy - 17 : cy
    let x = cx - used / 2
    for (const w of row) { place.push([w, x + wide(w.word) / 2, headY + text + 20, Math.PI / 2]); x += wide(w.word) + 6 }
  }
  const H = Math.ceil(cy + ry + 32)
  node.style.cssText = `width:${W}px;height:${H}px`
  node.innerHTML = ringSvg(W, H, cx, cy, rx * shrink, ry * shrink, saved) // 숫자로만 만든 그림이라 사전 글이 섞이지 않는다
  node.append(
    el('h2', { style: `left:${cx}px;top:${headY}px;font-size:${size}px;max-width:${around ? 160 : rx * 2 * TIGHT - 36}px` }, title),
    ...place.map(([w, x, y, a]) => {
      const b = el('button', { className: 'tied-word', style: `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px`, onclick: w.onclick }, w.word)
      b.angle = a
      return b
    }))
  node.knot = [cx, cy + ry * shrink]
  node.shown = place.map(([w]) => w)
  return node
}

// ── 움직임: 무언가 했을 때만 짧게 ─────────────────────────────
let running = []
let lastWind = 0
function play(node, frames, opt) {
  if (node) running.push(node.animate(frames, { fill: 'backwards', easing: 'ease-out', ...opt }))
}
function stopMotion() {
  for (const a of running) a.cancel()
  running = []
}
const drawIn = (node, duration, delay) => play(node, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], { duration, delay, easing: 'cubic-bezier(.4,.1,.3,1)' })
const popBow = (node, delay) => play(node, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.22)', opacity: 1, offset: 0.55 }, { transform: 'scale(1)', opacity: 1 }], { duration: 320, delay })
const drift = (b, x, y) => `${(Math.cos(b.angle) * x).toFixed(1)}px ${(Math.sin(b.angle) * y).toFixed(1)}px`

/** 고른 말(from)에서 실이 풀려 나와 묶음을 한 바퀴 감는다. 잇달아 고르면 생략한다. */
function wind(stage, from) {
  const now = performance.now(), quick = now - lastWind < 400
  lastWind = now
  stopMotion()
  if (quick || calm.matches) return
  let land = 0
  if (from) {
    land = 200
    const box = stage.getBoundingClientRect(), X = box.left + stage.knot[0], Y = box.top + stage.knot[1]
    const x = from.left + from.width / 2, y = from.top + from.height / 2, dx = X - x
    document.querySelectorAll('#fly path').forEach((p, i) => {
      p.setAttribute('d', `M${x} ${y}C${x + dx * 0.35} ${y + (i ? 90 : 30)} ${X - dx * 0.3} ${Y + (i ? 10 : 40)} ${X} ${Y}`)
      play(p, [{ opacity: 1, strokeDasharray: '.6 2', strokeDashoffset: 0.6 }, { opacity: 1, strokeDasharray: '.6 2', strokeDashoffset: -1 }], { duration: 360, delay: i * 40, easing: 'cubic-bezier(.4,0,.5,1)', fill: 'none' })
    })
  }
  stage.querySelectorAll('.loop').forEach((p, i) => drawIn(p, 520, land + i * 40))
  for (const b of stage.querySelectorAll('button')) {
    const turn = (((b.angle - Math.PI / 2) / (2 * Math.PI)) % 1 + 1) % 1
    play(b, [{ translate: drift(b, 12, 9) }, { translate: drift(b, -4, -3), offset: 0.6 }, { translate: '0px 0px' }], { duration: 240, delay: land + turn * 360 })
  }
  popBow(stage.querySelector('.bow'), land + 460)
}

/** 저장하면 조이고 매듭을 짓고, 빼면 푼다. */
function pull(stage, saved) {
  stopMotion()
  if (calm.matches) return
  const from = saved ? 1 / TIGHT : TIGHT
  const opt = { duration: saved ? 460 : 340, easing: 'cubic-bezier(.4,0,.2,1)' }
  const over = (frames, mid) => (saved ? [frames[0], { ...mid, offset: 0.6 }, frames[1]] : frames)
  play(stage.querySelector('.pull'), over([{ transform: `scale(${from})` }, { transform: 'scale(1)' }], { transform: 'scale(.95)' }), opt)
  const out = saved ? 18 : -18
  for (const b of stage.querySelectorAll('button')) play(b, over([{ translate: drift(b, out, out * 0.7) }, { translate: '0px 0px' }], { translate: drift(b, -6, -5) }), opt)
  if (saved) play(stage.querySelector('h2'), [{ scale: '1' }, { scale: '.94', offset: 0.6 }, { scale: '1' }], opt)
  popBow(stage.querySelector('.bow'), 240)
}

/** 검색어가 바뀌면 가닥을 추리듯 줄을 맞춘다. 말은 처음부터 보인다. */
let lastComb = 0
function comb(list) {
  const now = performance.now(), quick = now - lastComb < 250
  lastComb = now
  if (quick || calm.matches) return
  ;[...list.children].slice(0, 24).forEach((line, i) => line.animate([{ translate: `${i % 2 ? 9 : -9}px 0` }, { translate: '0px 0px' }], { duration: 200, easing: 'cubic-bezier(.2,1.2,.4,1)' }))
}

// ── 단어장의 단 ─────────────────────────────────────────────
const SHEAF = 10
const SLIP = 29 // 가닥 하나의 폭과 틈
/** 가닥 열 개를 가로지르는 실. 열이 차면 매듭을 짓고, 모자라면 끝을 풀어 둔다. */
function sheafCord(n) {
  const w = n * SLIP, end = w + 10, full = n === SHEAF
  const across = (y, sag, tail) => `M4 ${y}C${4 + w * 0.3} ${y + sag} ${4 + w * 0.7} ${y + sag} ${end} ${y - 1}${full ? '' : tail}`
  const svg = el('div', { className: 'across' })
  svg.innerHTML = `<svg class="cord" aria-hidden="true" width="${end + 40}" height="80"><path class="red loop" pathLength="1" d="${across(12, 7, 'c16-2 14 18 30 16')}"/>
    <path class="blue loop" pathLength="1" d="${across(19, 7, 'c10 0 8 22 20 30')}"/><path class="red loop" pathLength="1" d="${across(27, 6, '')}"/>${full ? bow(w / 2 + 6, 23, 0.82) : ''}</svg>`
  return svg
}
/** 낱낱의 가닥이 모이고 실이 감긴다. */
function gather(list) {
  stopMotion()
  if (calm.matches) return
  ;[...list.children].slice(0, 8).forEach((sheaf, k) => {
    sheaf.querySelectorAll('.slip').forEach((s, i) => play(s, [{ translate: `${(i - 4.5) * 7}px ${i % 2 ? -16 : 12}px` }, { translate: '0px 0px' }], { duration: 340, delay: k * 50, easing: 'cubic-bezier(.4,0,.2,1)' }))
    sheaf.querySelectorAll('.loop').forEach((p) => drawIn(p, 320, 200 + k * 50))
    popBow(sheaf.querySelector('.bow'), 420 + k * 50)
  })
}
