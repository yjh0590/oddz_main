const api = window.dandan
const $ = (id) => document.getElementById(id)
const [q, scroll, list, detail, browse] = ['q', 'scroll', 'list', 'detail', 'browse'].map($)

/** 사전 글은 항상 텍스트로만 넣는다. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v)
    else if (k in node && k !== 'role') node[k] = v
    else node.setAttribute(k, v)
  }
  node.append(...children.filter((c) => c != null && c !== '' && c !== false))
  return node
}

/** '관·명'처럼 겹친 품사는 명사, 동사, 형용사, 부사 순으로 색을 고른다. */
function posClass(pos) {
  const has = (short, long) => pos.split('·').some((p) => p === short || (p.endsWith(long) && p !== '대명사'))
  return has('명', '명사') || has('의명', '명사') ? 'noun' : has('동', '동사') ? 'verb' : has('형', '형용사') ? 'adj' : has('부', '부사') ? 'adv' : 'etc'
}

let toastTimer
function toast(text) {
  $('toast').textContent = text
  $('toast').classList.add('on')
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => $('toast').classList.remove('on'), 1400)
}
async function copy(text) {
  try { await api.copy(text) } catch { return toast('복사하지 못했습니다.') } // 앱 안에서 연 브라우저는 막기도 한다
  toast(`복사했습니다: ${text.length > 30 ? text.slice(0, 30) + '…' : text}`)
}

// ── 결과 목록 (보이는 줄만 그린다) ─────────────────────────
const COMMON = 3000, KNOWN = 60000 // 단어 id가 곧 순위: 흔한 말은 글자를 키운다
let rowH = 38
// ponytail: 요소 높이 한계(약 3,300만 px, 배율 포함) 때문에 30만 줄까지만 스크롤. 건수는 전체를 표시한다.
const MAX_LINES = 300000
let view = 'knot'
let ids = new Uint32Array()
let hits = null // 뜻풀이 검색은 맞은 뜻, 용례 검색은 문장 번호
let lines = false // 결과 하나가 문장 하나인지
let active = 0
let breaks = null // 가닥으로 볼 때 줄마다 첫 단어의 차례
let lineTotal = 0
let lengths = new Uint8Array()
let ticket = 0
let cache = new Map()

const wantsDense = () => $('dense').getAttribute('aria-pressed') === 'true'
const isDense = () => wantsDense() && !lines
/** 단어장을 처음 상태로 열면 열 개씩 묶은 단으로 보인다. ponytail: 2,000개까지, 넘으면 목록으로 본다. */
const isSheaf = () => view === 'saved' && isDense() && !searched.trim() && $('kind').value === '0' && $('pos').value === '0' && ids.length > 0 && ids.length <= 2000
const keyOf = (i) => (hits ? hits[i] : ids[i])

let searching
const runSearch = () => (searching = begin().then(searchNow).catch(console.error)) // 웹에서 사전을 받지 못한 때는 web.js가 까닭을 화면에 적는다
async function searchNow() {
  const mine = ++ticket
  pulled = null
  searched = q.value
  const opt = { mode: $('mode').value, kind: +$('kind').value, pos: +$('pos').value }
  const found = await api[view === 'saved' ? 'searchSaved' : 'search'](q.value, opt)
  if (mine !== ticket) return
  if (hits || found.hits) cache = new Map()
  ;({ ids, hits, lines = false } = found)
  $('dense').disabled = lines
  active = 0
  scroll.scrollTop = 0
  $('count').textContent = `${ids.length.toLocaleString()}개${isSheaf() ? `, ${bundles(ids.length)}` : ''}`
  $('empty').hidden = ids.length > 0
  $('empty').textContent = view === 'saved' && !q.value.trim()
    ? '저장한 단어가 없습니다. 사전에서 단어를 고르고 저장을 누르세요.'
    : /^(def|usage)$/.test(opt.mode) && /[ㄱ-ㅎ]/.test(q.value)
      ? '뜻풀이와 용례에서는 초성으로 찾을 수 없습니다. 글자를 끝까지 입력하세요.'
      : '맞는 단어가 없습니다. 글자를 줄이거나 종류와 품사를 모두로 바꿔 보세요.'
  layout().then(() => {
    if (mine !== ticket) return
    if (gathering) gather(list)
    else if (combed !== searched && isDense()) comb(list)
    gathering = false
    combed = searched
  })
  showActive()
}
let gathering = false
let combed = ''

const COUNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉']
function bundles(n) {
  const full = Math.floor(n / SHEAF), rest = n % SHEAF
  return [full && `${COUNT[full] ?? full} 단`, rest && `${COUNT[rest]} 낱`].filter(Boolean).join('과 ')
}

/** 글자 수로 폭을 어림해 줄을 채운다. 41만 개도 몇 ms면 끝난다. */
function breakLines(width) {
  const at = new Uint32Array(ids.length + 1)
  let n = 0, used = Infinity
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i], w = strandWidth(id, lengths[id])
    if (used + w > width) { at[n++] = i; used = 0 }
    used += w
  }
  at[n] = ids.length
  lineTotal = n
  return at
}
/** 한글 한 글자는 글꼴 크기의 0.91배. 띄어쓰기 수는 모르므로 어림하고, 오차는 여백 17px이 받아 준다. */
function strandWidth(id, len) {
  const size = id < COMMON ? 18 : id < KNOWN ? 16 : 15
  return Math.max(44, size * (0.91 * len + (len > 4 ? 0.1 * len : 0)) + 17) + 3
}
const startOf = (line) => (breaks ? breaks[Math.min(line, lineTotal)] : Math.min(line, ids.length))
function lineOf(i) {
  if (!breaks) return i
  let lo = 0, hi = lineTotal
  while (lo < hi - 1) { const mid = (lo + hi) >> 1; breaks[mid] <= i ? (lo = mid) : (hi = mid) }
  return lo
}

function layout() {
  browse.classList.toggle('wide', isDense())
  rowH = lines ? 60 : isDense() ? 31 : 38
  breaks = isDense() && !isSheaf() ? breakLines(list.clientWidth + 3) : null
  if (!breaks) lineTotal = ids.length
  list.className = isSheaf() ? 'sheaves' : isDense() ? 'dense' : ''
  list.style.height = isSheaf() ? '' : `${Math.min(MAX_LINES, lineTotal) * rowH}px`
  return draw()
}

/** 결과 하나. 목록, 가닥, 문장이 모두 같은 방식으로 골라진다. */
function option(i, r, className, style, ...children) {
  return el('div', {
    className, style, id: `r${i}`, role: 'option', 'aria-selected': i === active, 'aria-setsize': ids.length, 'aria-posinset': i + 1,
    title: lines ? r.line : isDense() ? `${r.word} ${r.pos}\n${r.def}`.trim() : r.def,
    onclick: (e) => {
      const from = e.currentTarget.getBoundingClientRect()
      select(i)
      openDetail(ids[i])
      pulled = { from }
      if (lines) copy(r.line)
      else browse.classList.add('open')
    },
  }, ...children)
}
let pulled = null // 직접 고른 말이면 실을 감는다. 글자를 치는 동안에는 감지 않는다.

async function draw() {
  const source = ids
  const sheaf = isSheaf()
  const top = sheaf ? 0 : firstLine(), from = startOf(top)
  const to = sheaf ? ids.length : startOf(Math.ceil((scroll.scrollTop + scroll.clientHeight) / rowH) + 4)
  const need = [], needHits = hits && []
  for (let i = from; i < to; i++) if (!cache.has(keyOf(i))) { need.push(i); needHits?.push(hits[i]) }
  if (need.length) {
    const rows = await api.rows(need.map((i) => source[i]), needHits, lines)
    if (source !== ids) return
    if (cache.size > 5000) cache = new Map()
    rows.forEach((r, k) => cache.set(keyOf(need[k]), r))
    if (!sheaf && top !== firstLine()) return draw()
  }
  const dense = isDense()
  const nodes = []
  for (let i = from, line = top, end; i < to; i = end, line++) {
    end = sheaf ? i + (i ? SHEAF : firstSheaf()) : startOf(line + 1)
    const items = []
    for (let k = i; k < end; k++) {
      const r = cache.get(keyOf(k))
      if (!r) return draw()
      items.push([k, r])
    }
    if (sheaf) {
      nodes.push(sheafOf(items))
    } else if (dense) {
      nodes.push(el('div', { className: 'strands', role: 'presentation', style: `top:${line * rowH}px` },
        ...items.map(([k, r]) => option(k, r, `row ${posClass(r.pos)}${r.id < COMMON ? ' common' : r.id < KNOWN ? ' known' : ''}`, `flex-basis:${strandWidth(r.id, lengths[r.id]) - 3}px`, el('span', { className: 'w' }, r.word))),
        end === ids.length && el('span', { className: 'gap' })))
    } else {
      const [, r] = items[0]
      nodes.push(option(i, r, lines ? 'row line' : 'row', `top:${i * rowH}px;height:${rowH - 3}px`,
        lines && el('span', { className: 's' }, ...marked(r.line)),
        el('span', { className: `w ${posClass(r.pos)}` }, r.word),
        ...(lines ? [] : [
          r.origin && el('span', { className: 'o' }, r.origin),
          r.pos && el('span', { className: 'p' }, r.pos),
          el('span', { className: 'd' }, r.def)])))
    }
  }
  list.replaceChildren(...nodes)
  if (ids.length) q.setAttribute('aria-activedescendant', `r${active}`)
  else q.removeAttribute('aria-activedescendant')
}
/** 새로 저장한 말은 첫 단에 모인다. 다 찬 단은 단어를 더 저장해도 그대로다. */
const firstSheaf = () => ids.length % SHEAF || SHEAF
function sheafOf(items) {
  return el('div', { className: 'sheaf', role: 'presentation', style: `width:${items.length * SLIP + 14}px` },
    ...items.map(([k, r], n) => {
      const y = [4, 0, 7, 2, 9, 3, 6, 0, 8, 2][n], lean = ((n - (items.length - 1) / 2) * 0.95).toFixed(2)
      return option(k, r, `row slip ${posClass(r.pos)}`, `margin-top:${y}px;height:${[232, 240, 226, 236, 228, 238, 224, 239, 230, 234][n] - y}px;rotate:${lean}deg;transform-origin:50% ${162 - y}px`,
        el('span', { className: 'w', style: `font-size:${Math.max(13, Math.min(17, Math.floor(118 / r.word.length)))}px` }, r.word))
    }), sheafCord(items.length))
}
/** 위아래 줄에서 같은 자리에 있는 단어까지 몇 칸인지. 단에서는 위아래 단의 같은 자리다. */
function vertical(dir) {
  if (!isSheaf()) {
    const line = lineOf(active), to = Math.max(0, Math.min(lineTotal - 1, line + dir))
    if (to === line) return 0
    const place = (active - startOf(line) + 0.5) / (startOf(line + 1) - startOf(line))
    return startOf(to) + Math.floor(place * (startOf(to + 1) - startOf(to))) - active
  }
  dir = Math.sign(dir)
  const first = firstSheaf(), across = Math.max(1, [...list.children].filter((s) => s.offsetTop === list.firstElementChild?.offsetTop).length)
  const at = active < first ? 0 : 1 + Math.floor((active - first) / SHEAF), slot = active < first ? active : (active - first) % SHEAF
  const to = at + dir * across
  if (to < 0 || to >= list.children.length) return 0
  return (to ? first + (to - 1) * SHEAF + slot : Math.min(slot, first - 1)) - active
}

/** 찾은 말을 굵게 표시한다. */
function marked(line) {
  const words = searched.match(/[\p{L}\p{N}]+/gu)
  if (!words) return [line]
  return line.split(new RegExp(`(?<![\\p{L}\\p{N}])(${words.join('|')})`, 'giu')).map((t, i) => (i % 2 ? el('mark', {}, t) : t))
}
const firstLine = () => Math.max(0, Math.floor(scroll.scrollTop / rowH) - 4)

function select(i) {
  if (!ids.length) return
  active = Math.max(0, Math.min(ids.length - 1, i))
  if (isSheaf()) return draw().then(() => $(`r${active}`)?.parentElement.scrollIntoView({ block: 'nearest' }))
  const top = lineOf(active) * rowH
  if (top < scroll.scrollTop) scroll.scrollTop = top
  else if (top + rowH > scroll.scrollTop + scroll.clientHeight) scroll.scrollTop = top + rowH - scroll.clientHeight
  draw()
}

let showTimer
function showActive() {
  stopTimer()
  showTimer = setTimeout(showSelected, 60)
}
function stopTimer() {
  clearTimeout(showTimer)
  showTimer = 0
}
function showSelected() {
  stopTimer()
  if (ids.length) return openDetail(ids[active], true)
  current = null
  detail.replaceChildren()
}
/** 글자를 치거나 옮긴 직후의 단축키가 이전 단어에 걸리지 않도록 상세가 따라올 때까지 기다린다. */
async function settle() {
  await searching
  await (showTimer ? showSelected() : opening)
}

// ── 단어 풀이 ─────────────────────────────────────────────
let current = null
let trail = []

/** '볏-논, 소작-료(小作料)' 목록을 [종류, [{word, origin}]]로 나눈다. */
function parseRelations(text) {
  return text.split('\n').filter(Boolean).map((line) => {
    const at = line.indexOf(' ')
    const items = line.slice(at + 1).replace(/^어휘 /, '').split(/,(?![^(]*\))/).map((s) => {
      const [, raw, origin = ''] = s.trim().match(/^(.*?)(\([^()]*\))?$/)
      const w = raw.replaceAll('^', ' ').trim()
      return { word: (w[0] === '-' ? '-' : '') + w.replaceAll('-', '') + (w.length > 1 && w.endsWith('-') ? '-' : ''), origin }
    })
    return [line.slice(0, at), items]
  })
}

function copyIcon() {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 16 16')
  svg.setAttribute('aria-hidden', 'true')
  const p = document.createElementNS(ns, 'path')
  p.setAttribute('d', 'M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3')
  svg.append(p)
  return svg
}

/** 버튼 묶음은 Tab 한 번으로 지나가고, 안에서는 방향키로 움직인다. */
function roving(box) {
  const buttons = [...box.querySelectorAll('button')]
  buttons.forEach((b, i) => { b.tabIndex = i ? -1 : 0 })
  box.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    const next = step && !e.altKey && buttons[buttons.indexOf(document.activeElement) + step]
    if (step && !e.altKey) e.preventDefault()
    if (!next) return
    document.activeElement.tabIndex = -1
    next.tabIndex = 0
    next.focus()
  })
  return box
}

function relRow(kind, items) {
  return el('div', { className: 'rel' }, el('span', {}, kind), roving(el('div', { className: 'chips', role: 'group', 'aria-label': kind },
    ...items.map(({ word, origin = '' }) => el('span', { className: 'chip' },
      el('button', { className: 'go', onclick: (e) => go(word, e) }, word + origin),
      el('button', { className: 'cp', 'aria-label': `${word} 복사`, title: '복사', onclick: () => copy(word) }, copyIcon()))))))
}

async function go(word, e) {
  const from = e.currentTarget.getBoundingClientRect() // 기다린 뒤에는 currentTarget이 비므로 먼저 잰다
  const id = await api.idOf(word)
  if (id === null) return toast(`사전에 따로 실리지 않은 말입니다: ${word}`)
  if (current) trail.push({ id: current.id, top: detail.scrollTop })
  openDetail(id, false, true)
  pulled = { from }
}

let detailTicket = 0
let opening
const openDetail = (...args) => (opening = loadDetail(...args))
async function loadDetail(id, fromList = false, linked = false, top = 0) {
  const mine = ++detailTicket
  if (!fromList) stopTimer()
  if (!linked) trail = []
  const d = await api.detail(id)
  if (!d || mine !== detailTicket) return
  current = d
  render(d)
  detail.scrollTop = top
  if (pulled) wind(detail.querySelector('.stage'), pulled.from)
  pulled = null
}

async function back() {
  if (trail.length) { const { id, top } = trail.pop(); openDetail(id, false, true, top) }
  else { browse.classList.remove('open'); q.focus() }
}

async function toggleSaved() {
  await settle()
  if (!current) return
  const d = current
  d.saved = await api.toggleSaved(d.word)
  toast(d.saved ? `단어장에 저장했습니다: ${d.word}` : `단어장에서 뺐습니다: ${d.word}`)
  const btn = $('save')
  if (btn && current === d) { btn.setAttribute('aria-pressed', d.saved); btn.textContent = d.saved ? '저장됨' : '저장'; pull(restage(), d.saved) }
  if (view === 'saved') {
    const at = active, own = ids[at] === d.id
    await runSearch()
    select(at)
    if (own) showActive()
    else stopTimer() // 관련어를 따라가 보던 단어는 그대로 둔다
  }
}

function usageList(lines) {
  return roving(el('ul', { className: 'usage' }, ...lines.map((u) => el('li', {}, el('button', { title: '눌러서 복사', onclick: () => copy(u) }, u)))))
}

function phrases(title, text) {
  const items = text.replace(/^(?:(?:속담|관용구) )+/, '').split('\n\n').filter(Boolean)
  return el('details', {}, el('summary', {}, `${title} ${items.length}개`), ...items.map((t) => {
    const [head, ...rest] = t.split('\n')
    return el('div', { className: 'phrase' }, el('b', {}, head), rest.join(' '))
  }))
}

function renderSense(s) {
  const usage = s.usage ? s.usage.split('\n').filter(Boolean) : []
  const KINDS = { 8: '방언', 16: '북한어', 32: '옛말' }
  const meta = [s.pos, KINDS[s.kind], s.region, s.field, s.pattern, s.grammar].filter(Boolean).join(', ')
  return el('div', { className: 'sense' },
    meta && el('p', { className: 'meta' }, meta),
    el('p', { className: 'def' }, s.def),
    usage.length ? usageList(usage.slice(0, 3)) : null,
    usage.length > 3 ? el('details', {}, el('summary', {}, `용례 ${usage.length - 3}개 더`), usageList(usage.slice(3))) : null,
    ...parseRelations(s.rel).map(([k, items]) => relRow(k, items)),
    s.hyper && relRow('상의어', [{ word: s.hyper, origin: ' (추정)' }]))
}

/** 묶을 말을 고른다. 풀이에 적힌 관계, 다른 풀이에서 이어진 말, 하의어 순서이고 비슷한말이 가장 앞이다. */
function tiedWords(d) {
  const all = [
    ...d.senses.flatMap((s) => parseRelations(s.rel)).flatMap(([kind, items]) => items.map((i) => ({ kind, word: i.word }))),
    ...Object.values(d.back.byGroup).flat().map((b) => ({ kind: b.kind, word: b.word })),
  ].sort((a, b) => (b.kind === '비슷한말') - (a.kind === '비슷한말'))
  const seen = new Set([d.word])
  return [...all, ...d.hypo.map((h) => ({ kind: '하의어(추정)', word: h.word }))]
    .filter(({ word }) => word.length <= 6 && !/^-|-$/.test(word) && !seen.has(word) && seen.add(word))
    .slice(0, 8).map((w) => ({ ...w, onclick: (e) => go(w.word, e) }))
}
const stageOf = (d) => bundle(d.word, tiedWords(d), d.saved, detail.clientWidth || innerWidth)
function restage() {
  const stage = stageOf(current)
  detail.querySelector('.stage').replaceWith(stage)
  return stage
}

function render(d) {
  const groups = Map.groupBy(d.senses, (s) => s.grp)
  const backRows = (list, seen = new Set()) => [...Map.groupBy(list.filter((b) => !seen.has(b.word)), (b) => b.kind)]
    .map(([k, items]) => relRow(k, items.map((b) => ({ word: b.word, origin: b.source_origin && `(${b.source_origin})` }))))

  const top = stageOf(d)
  const kinds = [...new Set(top.shown.map((w) => w.kind))]
  const parts = [top, el('div', { className: 'head' },
    el('button', { className: `btn back ${trail.length ? 'can' : ''}`, onclick: back }, trail.length ? '이전 단어' : '목록'),
    el('p', { className: 'meta' }, kinds.length ? `함께 묶인 말: ${kinds.join(', ')}` : d.pos),
    knot.has(d.word) && el('button', { className: 'btn', onclick: () => { knot.open(knot.has(d.word)); setView('knot') } }, '유의어'),
    el('button', { className: 'btn', onclick: () => copy(d.word) }, '복사'),
    el('button', { className: 'btn save', id: 'save', 'aria-pressed': d.saved, onclick: toggleSaved }, d.saved ? '저장됨' : '저장'))]

  for (const [grp, senses] of groups) {
    const seen = new Set(senses.flatMap((s) => parseRelations(s.rel).flatMap(([, items]) => items.map((i) => i.word))))
    const linked = backRows(d.back.byGroup[grp] ?? [], seen)
    const uniq = (key) => senses.map((s) => s[key]).find(Boolean) ?? ''
    const [pron, conj, etym, history, norm] = ['pron', 'conj', 'etym', 'history', 'norm'].map(uniq)
    const proverbs = uniq('proverb'), idioms = uniq('idiom')
    parts.push(el('section', { className: 'group' },
      senses[0].origin && el('h3', {}, senses[0].origin),
      pron && el('p', { className: 'meta' }, `발음 ${pron}`),
      conj && el('p', { className: 'meta' }, `활용 ${conj}`),
      ...senses.map(renderSense),
      linked.length ? el('div', {}, el('p', { className: 'meta' }, '다른 단어의 풀이에서 이어진 말'), ...linked) : null,
      idioms && phrases('관용구', idioms),
      proverbs && phrases('속담', proverbs),
      norm && el('details', {}, el('summary', {}, '규범 정보'), el('p', { className: 'pre' }, norm)),
      (history || etym) && el('details', {}, el('summary', {}, '어원과 역사'), etym && el('p', { className: 'pre' }, etym), history && el('p', { className: 'pre' }, history))))
  }

  if (d.back.unsure.length) {
    parts.push(el('details', { className: 'group' }, el('summary', {}, `어느 뜻인지 확실하지 않은 관계 ${d.back.unsure.length}개`), ...backRows(d.back.unsure)))
  }
  if (d.hypoCount) {
    parts.push(el('details', { className: 'group', open: !d.hypoUnsure }, el('summary', {}, `하의어 ${d.hypoCount.toLocaleString()}개`),
      el('p', { className: 'meta' }, ['뜻풀이에서 추정', d.hypoUnsure && '어느 뜻의 하의어인지 구분하지 못함', d.hypoCount > d.hypo.length && `${d.hypo.length}개만 표시`].filter(Boolean).join(', ')),
      relRow('하의어', d.hypo.map((h) => ({ word: h.word, origin: h.origin && `(${h.origin})` })))))
  }
  for (const l of d.legacy) {
    parts.push(el('section', { className: 'group' }, el('h3', {}, '예전 단단에서 정리한 관계'), ...l.meanings.map((m) =>
      el('div', { className: 'sense' }, el('p', { className: 'meta' }, m.tag), el('p', { className: 'def' }, m.definition),
        ...[['유의어', m.synonyms], ['반의어', m.antonyms], ['상의어', m.hypernyms], ['하의어', m.hyponyms]]
          .filter(([, w]) => w?.length).map(([k, w]) => relRow(k, w.map((word) => ({ word }))))))))
  }
  parts.push(el('section', { className: 'group more' },
    d.endsWith > 0 ? el('button', { className: 'btn', onclick: () => find(d.word, 'end') }, `이 말로 끝나는 단어 ${d.endsWith.toLocaleString()}개`) : null,
    !api.wordsOnly && el('button', { className: 'btn', onclick: () => find(d.word, 'def') }, '뜻풀이에 이 말이 나오는 단어'),
    !api.wordsOnly && el('button', { className: 'btn', onclick: () => find(d.word, 'usage') }, '이 말이 쓰인 문장')))
  detail.replaceChildren(...parts)
}

function find(word, mode) {
  q.value = word
  $('mode').value = mode
  $('kind').value = $('pos').value = '0'
  browse.classList.remove('open')
  setView('dict')
}

// ── 화면 전환과 입력 ───────────────────────────────────────
/** 사전은 처음 열 때 준비한다. 웹에서는 이때 색인을 받는다. */
let ready
const begin = () => (ready ??= Promise.all([api.getDense(), api.lengths()]).then(([on, table]) => {
  lengths = table
  $('dense').setAttribute('aria-pressed', on)
}).catch((e) => { ready = null; throw e })) // 다음에 다시 받는다
function setView(name) {
  view = document.body.dataset.view = name
  $('knot').hidden = name !== 'knot'
  browse.hidden = name === 'knot'
  for (const b of document.querySelectorAll('[data-view]:not(body)')) {
    if (b.dataset.view === name) b.setAttribute('aria-current', 'page')
    else b.removeAttribute('aria-current')
  }
  browse.classList.remove('open')
  if (name === 'knot') return knot.show()
  gathering = name === 'saved'
  runSearch()
  q.focus()
}
/** 유의어 화면에서 고른 말을 사전에서 찾는다. 이미 있는 말(exact)이면 풀이까지 연다. */
async function lookUp(word, exact) {
  q.value = word
  $('mode').value = 'contain'
  $('kind').value = $('pos').value = '0'
  setView('dict')
  if (!exact) return
  browse.classList.add('open')
  const id = await api.idOf(word)
  if (id !== null && view === 'dict' && q.value === word) { await searching; openDetail(id) }
}
for (const b of document.querySelectorAll('[data-view]:not(body)')) {
  b.addEventListener('click', () => { q.value = ''; setView(b.dataset.view) })
}

let searched = ''
q.addEventListener('input', () => {
  if (q.value === searched) return // 조합이 끝나며 같은 글자로 한 번 더 오는 input
  searched = q.value
  runSearch()
})
list.addEventListener('mousedown', (e) => e.preventDefault()) // 눌러도 입력칸에 초점을 남겨 방향키가 이어진다
for (const id of ['mode', 'kind', 'pos']) $(id).addEventListener('change', runSearch)
$('dense').addEventListener('click', () => {
  $('dense').setAttribute('aria-pressed', !wantsDense())
  api.setDense(wantsDense())
  layout()
  select(active)
})
scroll.addEventListener('scroll', () => requestAnimationFrame(draw))
new ResizeObserver(layout).observe(scroll)
let detailWidth = 0
new ResizeObserver(() => {
  if (detail.clientWidth === detailWidth) return
  detailWidth = detail.clientWidth
  if (current && detailWidth) restage()
}).observe(detail)

async function copyActive() {
  await searching
  if (!ids.length) return
  const [r] = await api.rows([ids[active]], hits && [hits[active]], lines)
  copy(lines ? r.line : r.word)
}

let imeKey = ''
q.addEventListener('keyup', () => { imeKey = '' })
q.addEventListener('keydown', (e) => {
  // 한글 조합 중에 누른 키는 조합용 이벤트와 진짜 이벤트로 두 번 올 수 있어 한 번만 처리한다.
  if (!e.isComposing && imeKey === e.code) { imeKey = ''; return e.preventDefault() }
  const key = e.isComposing ? e.code : e.key
  const page = Math.floor(scroll.clientHeight / rowH)
  const step = { ArrowDown: vertical(1), ArrowUp: vertical(-1), PageDown: vertical(page), PageUp: vertical(-page), ...(isDense() && !e.altKey && { ArrowRight: 1, ArrowLeft: -1 }) }[key]
  if (e.isComposing && (step || key === 'Enter' || e.ctrlKey)) imeKey = e.code
  if (step) { e.preventDefault(); select(active + step); showActive(); pulled = {} }
  else if (key === 'Enter') copyActive()
  else if (e.key === 'Escape') { q.value = ''; runSearch() }
})
addEventListener('keydown', (e) => {
  if (e.defaultPrevented) return
  if (view === 'knot') return knot.key(e)
  // 한글 조합 중에는 key가 'Process'라서 code로 본다.
  if (e.ctrlKey && e.code === 'KeyF') { e.preventDefault(); browse.classList.remove('open'); q.focus(); q.select() }
  else if (e.ctrlKey && e.code === 'KeyD') { e.preventDefault(); if (!e.repeat) toggleSaved() }
  else if (e.altKey && e.code === 'ArrowLeft') { e.preventDefault(); back() }
  else if (e.key === 'Escape' && browse.classList.contains('open')) { browse.classList.remove('open'); q.focus() }
})

const pins = document.querySelectorAll('.pin'), showPin = (on) => pins.forEach((b) => b.setAttribute('aria-pressed', on))
pins.forEach((b) => b.addEventListener('click', async () => {
  const on = b.getAttribute('aria-pressed') !== 'true'
  await api.setPin(on)
  showPin(on)
}))
api.getPin().then(showPin)
document.body.dataset.view = view
knot.start()
