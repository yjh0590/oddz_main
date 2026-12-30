// 첫 화면: 가운데 낱말에서 홍실은 비슷한말로, 청실은 반대말로 이어진다.
const knot = (() => {
  const root = document.getElementById('knot'), KEY = 'dandan:trail'
  const [find, hits, mid, head, near, far, cords, path] = ['find', 'hits', 'mid', 'word', 'near', 'far', 'cords', 'trail'].map((id) => document.getElementById(id))
  const narrow = matchMedia('(max-width: 879px)')
  const bare = (w) => w.replace(/\d$/, '')
  let now, trail = [], saved = false

  // 가까운 말일수록 가운데에, 크게 놓는다. 좁은 화면에서는 위에서부터다.
  const fromMiddle = (list) => list.reduce((out, x, i) => (i % 2 ? [x, ...out] : [...out, x]), [])
  function fill(box, title, list, none) {
    const shown = narrow.matches ? list : fromMiddle(list), center = (shown.length - 1) / 2
    box.replaceChildren(el('h2', {}, title), ...shown.map((item, i) => {
      const [w, known] = item
      const b = el('button', { className: 'tie', onclick: () => open(w) }, el('b', {}, bare(w)), el('span', {}, WORDS[w].note))
      b.word = w
      b.known = known
      if (known) b.title = '우리말샘에도 있는 관계'
      b.style.setProperty('--size', `${[34, 29, 27, 25, 24, 23][list.indexOf(item)]}px`)
      const curve = shown.length > 2 ? ((i - center) / center) ** 2 * 34 : 0 // 고리를 감싸듯 휜다
      b.style.transform = `translateX(${box === near ? curve : -curve}px)`
      return b
    }), list.length ? '' : el('p', {}, none))
  }

  function ring(cx, cy, rx, ry, swing) {
    return 'M' + Array.from({ length: 241 }, (_, i) => {
      const a = (i / 240) * 2 * Math.PI, w = swing * Math.sin(17 * a)
      return `${(cx + (rx + w) * Math.cos(a)).toFixed(1)} ${(cy + (ry + w) * Math.sin(a)).toFixed(1)}`
    }).join('L') + 'Z'
  }
  /** 낱말 자리를 재서 실을 긋는다. 숫자로만 만든 그림이라 글이 섞이지 않는다. */
  function draw() {
    if (root.hidden || !now) return
    const s = cords.getBoundingClientRect(), m = mid.getBoundingClientRect()
    const cx = m.left - s.left + m.width / 2, cy = m.top - s.top + m.height / 2, rx = m.width / 2 - 6, ry = m.height / 2 - 6
    let out = ''
    for (const [box, color, dir] of [[near, 'red', -1], [far, 'blue', 1]]) {
      box.querySelectorAll('.tie').forEach((b, i) => {
        const r = b.getBoundingClientRect(), t = b.firstChild.getBoundingClientRect(), y = t.top - s.top + t.height / 2
        const gap = narrow.matches ? 6 : 2, x = (dir < 0 ? r.right + gap : r.left - gap) - s.left
        let d
        if (narrow.matches) {
          const x0 = cx + dir * 5
          d = `M${x0} ${cy + ry}V${y - 22}C${x0} ${y - 4} ${x0 + dir * 4} ${y} ${x} ${y}`
        } else {
          const a = Math.max(-1, Math.min(1, (y - cy) / (ry * 1.7))) * 1.15, bend = i % 2 ? 1 : -1
          const x0 = cx + dir * rx * Math.cos(a), y0 = cy + ry * Math.sin(a), g = (x - x0) * 0.55
          d = `M${x0} ${y0}C${x0 + g} ${y0 + (y - y0) * 0.1 + bend * 9} ${x - g} ${y - bend * 7} ${x} ${y}`
        }
        out += `<path class="${color} run" pathLength="1" d="${d}"/>`
        if (b.known) out += `<circle class="${color} dot" cx="${x}" cy="${y}" r="6"/>`
      })
    }
    cords.innerHTML = `${out}<path class="card" d="${ring(cx, cy, rx, ry, 0)}"/><path class="blue loop" pathLength="1" d="${ring(cx, cy, rx, ry, -3)}"/>
      <path class="red loop" pathLength="1" d="${ring(cx, cy, rx, ry, 3)}"/>${saved ? bow(cx, cy + ry, 1.1) : ''}`
  }

  /** 누른 말은 가운데로 오고, 가운데 있던 말은 제자리로 건너간다. */
  function places() {
    const at = new Map([[now, head.getBoundingClientRect()]])
    for (const b of root.querySelectorAll('.tie')) at.set(b.word, b.firstChild.getBoundingClientRect())
    return at
  }
  function move(node, from) {
    const to = node.getBoundingClientRect()
    if (from.height && to.height) play(node, [{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.height / to.height})` }, { transform: 'none' }], { duration: 540, easing: 'cubic-bezier(.3,.9,.3,1)' })
  }
  function animate(was) {
    if (was.has(now)) move(head, was.get(now))
    root.querySelectorAll('.tie').forEach((b, i) => {
      if (was.has(b.word)) move(b.firstChild, was.get(b.word))
      else play(b.firstChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 180 + i * 25 })
      play(b.lastChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 320 })
    })
    cords.querySelectorAll('.run').forEach((p, i) => drawIn(p, 460, 160 + i * 30))
    cords.querySelectorAll('.loop').forEach((p) => drawIn(p, 520, 0))
  }

  async function open(word) {
    const was = now && !root.hidden ? places() : null, held = root.contains(document.activeElement) && document.activeElement !== find
    const w = WORDS[word], name = bare(word)
    now = word
    saved = false
    root.dataset.word = word
    head.textContent = name
    mid.style.setProperty('--size', `${Math.min(56, Math.floor((narrow.matches ? 230 : 290) / name.length))}px`)
    $('note').textContent = w.note
    $('example').textContent = w.example
    $('senses').replaceChildren(...Object.keys(SENSES).filter((x) => bare(x) === name).map((x) => el('button', { 'aria-pressed': x === word, onclick: () => open(x) }, SENSES[x])))
    fill(near, '비슷한말', w.near, '아직 이은 말이 없습니다.')
    fill(far, '반대말', w.far, '딱 맞는 반대말이 없습니다.')
    const at = trail.indexOf(word)
    trail = at >= 0 ? trail.slice(0, at + 1) : [...trail, word].slice(-12)
    path.replaceChildren(...trail.map((x, i) => {
      const b = el('button', { onclick: () => open(x) }, bare(x)), before = WORDS[trail[i - 1]]
      if (before) b.dataset.by = ['near', 'far'].find((k) => before[k].some(([y]) => y === x)) ?? ''
      if (x === word) b.setAttribute('aria-current', 'true')
      return b
    }))
    path.scrollLeft = path.scrollWidth
    try { localStorage.setItem(KEY, JSON.stringify(trail)) } catch {}
    if (was && narrow.matches) root.scrollTop = 0
    stopMotion()
    draw()
    if (held) head.focus({ preventScroll: true })
    if (was && !calm.matches) animate(was)
    showSaved(await api.isSaved(name), word)
  }
  function showSaved(on, word) {
    if (word !== now) return
    if (saved !== on) { saved = on; const bows = cords.querySelector('.bow')?.parentNode; if (on) draw(); else bows?.remove() }
    $('keep').setAttribute('aria-pressed', on)
    $('keep').textContent = on ? '저장됨' : '저장'
  }
  async function keep() {
    const word = now, on = await api.toggleSaved(bare(word))
    toast(on ? `단어장에 저장했습니다: ${bare(word)}` : `단어장에서 뺐습니다: ${bare(word)}`)
    showSaved(on, word)
    if (on && word === now && !calm.matches) popBow(cords.querySelector('.bow'), 0)
  }

  // ── 찾기 ──────────────────────────────────────────────
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
  const choOf = (s) => [...s].map((c) => CHO[Math.floor((c.charCodeAt(0) - 0xac00) / 588)] ?? c).join('')
  function match(text) {
    const key = /^[ㄱ-ㅎ]+$/.test(text) ? (x) => choOf(bare(x)) : bare
    return Object.keys(WORDS).filter((x) => key(x).includes(text)).sort((a, b) => key(a).indexOf(text) - key(b).indexOf(text) || a.length - b.length).slice(0, 7) // 끝은 끝내다보다 앞
  }
  let shown = ''
  function clear() { find.value = shown = ''; hits.replaceChildren() }
  function go(word) { clear(); open(word) }
  function suggest() {
    const text = find.value.trim()
    if (text === shown) return // 방향키로 목록에 들어갈 때 한글 조합이 끝나며 한 번 더 온다
    shown = text
    if (!text) return hits.replaceChildren()
    const found = match(text)
    hits.replaceChildren(
      ...found.map((x) => el('button', { type: 'button', onclick: () => go(x) }, bare(x) + (SENSES[x] ? ` (${SENSES[x]})` : ''))),
      found.length ? '' : el('p', {}, '아직 잇지 않은 말입니다.'),
      el('button', { type: 'button', className: 'wide', onclick: () => { clear(); lookUp(text) } }, `사전에서 찾기: ${text}`))
  }
  /** 활용형(기뻤다)이면 사전이 찾은 원형으로 잇고, 자료에 없는 말이면 사전을 연다. */
  async function submit() {
    const text = find.value.trim()
    if (!text) return
    const [first] = match(text)
    if (first && (/^[ㄱ-ㅎ]+$/.test(text) || first.startsWith(text))) return go(first) // 물을 드물다로 잇지 않는다
    hits.replaceChildren(el('p', {}, '사전에서 찾고 있습니다.'))
    let known
    try { // 걸었다는 걸다와 걷다 둘 다 된다. 이어 둔 쪽을 고른다.
      const { ids, hits: exact } = await api.search(text, { mode: 'contain', kind: 0, pos: 0 })
      const top = (await api.rows([...ids.slice(0, 3)], exact && [...exact.slice(0, 3)])).map((r) => r.word)
      if (top[0] !== text) known = top.map(has).find(Boolean)
    } catch { /* 사전 화면이 까닭을 알린다 */ }
    if (find.value.trim() !== text) return // 기다리는 동안 고쳐 쳤다
    clear()
    if (known) open(known)
    else lookUp(text)
  }
  /** 바로 칠 수 있게 한다. 휴대폰에서는 자판이 화면을 가리므로 두지 않는다. */
  const ready = () => { if (matchMedia('(hover: hover)').matches) find.focus() }
  /** 자료에 있는 낱말의 이름. 뜻이 나뉜 말은 첫째 뜻이다. */
  const has = (word) => (word in WORDS ? word : `${word}1` in WORDS ? `${word}1` : null)

  find.addEventListener('input', suggest)
  find.form.addEventListener('submit', (e) => { e.preventDefault(); submit() })
  find.addEventListener('focus', () => { if (!hits.childElementCount) { shown = ''; suggest() } })
  document.addEventListener('click', (e) => { if (!find.form.contains(e.target)) hits.replaceChildren() })
  let imeKey = '' // 한글 조합 중에 누른 방향키는 두 번 올 수 있다. app.js의 사전 입력칸과 같다.
  find.form.addEventListener('keyup', () => { imeKey = '' })
  find.form.addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.code], stops = [find, ...hits.querySelectorAll('button')]
    if (!step || stops.length < 2) return
    e.preventDefault()
    if (!e.isComposing && imeKey === e.code) { imeKey = ''; return }
    if (e.isComposing) imeKey = e.code
    stops.at((stops.indexOf(document.activeElement) + step) % stops.length).focus()
  })
  document.getElementById('take').addEventListener('click', () => copy(bare(now)))
  document.getElementById('keep').addEventListener('click', keep)
  document.getElementById('more').addEventListener('click', () => lookUp(bare(now), true))
  narrow.addEventListener('change', () => now && open(now))
  new ResizeObserver(draw).observe(document.getElementById('web'))

  return {
    open, has, draw,
    start() {
      let old = []
      try { old = JSON.parse(localStorage.getItem(KEY)) ?? [] } catch {}
      old = Array.isArray(old) ? old.filter((w) => Object.hasOwn(WORDS, w)) : []
      trail = old.slice(0, -1)
      open(old.at(-1) ?? '기쁘다')
      document.fonts.ready.then(draw)
      ready()
    },
    show() { // 다른 화면에서 저장을 바꾸고 돌아왔을 수 있다
      draw()
      const word = now
      api.isSaved(bare(word)).then((on) => showSaved(on, word))
      ready()
    },
    key(e) {
      if (e.ctrlKey && e.code === 'KeyF') { e.preventDefault(); find.focus(); find.select() }
      else if (e.ctrlKey && e.code === 'KeyD') { e.preventDefault(); if (!e.repeat) keep() }
      else if (e.altKey && e.code === 'ArrowLeft') { e.preventDefault(); if (trail.length > 1) open(trail.at(-2)) }
      else if (e.key === 'Escape' && (find.value || hits.childElementCount)) { clear(); find.focus() }
    },
  }
})()
