// 웹 버전의 window.dandan. PC 앱에서는 preload.js와 main.js가 같은 함수를 준다.
window.dandan = (() => {
  // oddz.click에는 화면만 두고, 큰 사전은 단단 저장소의 GitHub Pages에서 받는다.
  const DATA = `${location.hostname === 'oddz.click' ? 'https://yjh0590.github.io/dandan/' : ''}data/${META.version}/`
  const BODY = Object.fromEntries(['origin', 'pos', 'etym', 'pron', 'conj', 'region', 'pattern', 'grammar', 'usage', 'field', 'rel', 'hyper', 'proverb', 'idiom', 'history', 'norm'].map((k) => [k, '']))
  const POS_NAMES = [[1, '명사'], [2, '동사'], [4, '형용사'], [8, '부사']]

  async function get(name, onProgress) {
    const res = await fetch(DATA + name)
    if (!res.ok) throw new Error(`${name}: ${res.status}`)
    const count = new TransformStream({ transform(part, out) { onProgress?.(part.length); out.enqueue(part) } })
    return new Response(res.body.pipeThrough(count).pipeThrough(new DecompressionStream('gzip')))
  }
  const text = async (name, onProgress) => (await get(name, onProgress)).text()
  const bytes = async (name, onProgress) => (await get(name, onProgress)).arrayBuffer()

  let index, lookup, words, wordStarts, sensePos, forms, origins
  const wordAt = (id) => words.slice(wordStarts[id], wordStarts[id + 1] - 1)
  function idOf(word) {
    const at = word.includes('\n') ? -1 : words.indexOf(`\n${word}\n`)
    if (at < 0) return null
    let lo = 0, hi = META.words
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; wordStarts[mid] <= at + 1 ? (lo = mid) : (hi = mid) }
    return lo
  }
  function formIds(form, stem) {
    let lo = 0, hi = forms.length - 1
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, line = forms[mid], at = line.indexOf(' '), key = line.slice(0, at)
      if (key === form) return line.slice(at + 1).split('|')[stem].split(',').filter(Boolean).map((s) => parseInt(s, 36))
      if (key < form) lo = mid + 1
      else hi = mid - 1
    }
    return []
  }

  async function open() {
    const note = document.getElementById('empty')
    let got = 0, failed = false
    const progress = (n) => { got += n; if (!failed) note.textContent = `사전을 펴고 있습니다. ${(got / 1048576).toFixed(1)}MB` }
    note.hidden = false
    progress(0)
    try {
      const [list, tags, formText] = await Promise.all([text('words.bin', progress), bytes('tags.bin', progress), text('forms.bin', progress)])
      forms = formText.split('\n')
      const n = META.words, m = META.senses, counts = new Uint16Array(tags, 0, n)
      const slice = (at, len) => new Uint8Array(tags, at, len)
      const kinds = slice(2 * n, n), poses = slice(3 * n, n), senseKind = slice(4 * n, m)
      sensePos = slice(4 * n + m, m)
      words = `\n${list}\n`
      wordStarts = new Uint32Array(n + 1)
      for (let i = 0, p = 0; i <= n; i++) { wordStarts[i] = p + 1; p = words.indexOf('\n', p + 1) }
      const senseWord = new Uint32Array(m)
      for (let id = 0, s = 0; id < n; id++) for (let k = counts[id]; k > 0; k--) senseWord[s++] = id
      const keys = list.split('\n').map(SEARCH.normalize).join('\n')
      index = SEARCH.createIndex({ keys, cho: SEARCH.choOf(keys), kinds, poses })
      lookup = LOOKUP.createLookup({ index, senseWord, senseKind, sensePos, formIds, idOf, eomi: new Set(META.eomi), josa: new Set(META.josa), origins: () => origins })
    } catch (e) {
      console.error(e)
      failed = true
      note.textContent = '사전을 받지 못했습니다. 인터넷 연결을 확인하고 위의 사전을 다시 누르세요.'
      throw e
    }
  }
  let opening
  const ready = () => (opening ??= open().catch((e) => { opening = null; throw e })) // 7MB라서 사전을 처음 쓸 때 받는다

  let originsComing // 한자·로마자는 처음 찾을 때 받는다
  const needOrigins = () => (originsComing ??= Promise.all([text('origins.bin'), bytes('origin_sense.bin')])
    .then(([keys, sense]) => { origins = { keys, sense: new Uint32Array(sense) } })
    .catch((e) => { originsComing = null; throw e }))

  /** 풀이 묶음. 최근에 본 것만 기억한다. */
  const packs = new Map()
  function pack(id) {
    let lo = 0, hi = META.starts.length
    while (lo < hi - 1) { const mid = (lo + hi) >> 1; META.starts[mid] <= id ? (lo = mid) : (hi = mid) }
    const first = META.starts[lo]
    const got = packs.get(first) ?? text(`e/${first}.bin`).then((t) => t.split('\n'))
    packs.delete(first)
    packs.set(first, got)
    got.catch(() => packs.delete(first))
    if (packs.size > 40) packs.delete(packs.keys().next().value)
    return got.then((lines) => JSON.parse(lines[id - first]))
  }

  // 단어장은 이 브라우저에만 남는다. 최근에 저장한 말이 앞이다.
  const KEY = 'dandan:saved'
  const saved = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] } }

  const api = {
    wordsOnly: true, // 뜻풀이·용례 검색과 뜻이 보이는 목록은 PC 앱에만 있다
    async search(query, opt) {
      await ready()
      if (LOOKUP.hasOrigin(query)) await needOrigins().catch(() => { origins = null; toast('한자·영어 색인을 받지 못했습니다. 표제어에서만 찾습니다.') })
      return LOOKUP.hasOrigin(query) && !origins ? { ids: index.search(query, opt), hits: null } : lookup.search(query, opt)
    },
    async searchSaved(query, opt) {
      const found = await api.search(query, opt)
      const mine = saved().map(idOf).filter((id) => id !== null)
      if (!query.trim()) {
        const all = new Set(found.ids)
        return { ids: Uint32Array.from(mine.filter((id) => all.has(id))), hits: null }
      }
      const own = new Set(mine), keep = (_, i) => own.has(found.ids[i])
      return { ids: found.ids.filter(keep), hits: found.hits?.filter(keep) ?? null }
    },
    lengths: async () => { await ready(); return index.lengths() },
    rows: async (ids, hits) => ids.map((id, i) => ({
      id, word: wordAt(id), origin: '', def: '', pos: POS_NAMES.find(([bit]) => sensePos[hits ? hits[i] : lookup.firstSense[id]] & bit)?.[1] ?? '',
    })),
    async detail(id) {
      try {
        await ready()
        const d = await pack(id), word = wordAt(id)
        return { ...d, id, word, senses: d.senses.map((s) => ({ ...BODY, ...s })), saved: saved().includes(word), endsWith: index.search(word, { mode: 'end' }).length - 1 }
      } catch (e) {
        console.error(e)
        toast('풀이를 받지 못했습니다. 인터넷 연결을 확인하세요.')
        return null
      }
    },
    idOf: async (word) => { await ready(); return idOf(word) },
    copy: (t) => navigator.clipboard.writeText(t),
    async toggleSaved(word) {
      const now = saved(), had = now.includes(word)
      localStorage.setItem(KEY, JSON.stringify(had ? now.filter((w) => w !== word) : [word, ...now]))
      return !had
    },
    isSaved: async (word) => saved().includes(word),
    getDense: async () => true,
    setDense: async () => {},
    getPin: async () => false,
    setPin: async () => {},
  }
  return api
})()

// 뒤로 가기를 누르면 앞서 보던 화면과 낱말로 돌아간다.
addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('knot'), narrow = matchMedia('(max-width: 759px)')
  const here = () => ({ view, word: view === 'knot' ? root.dataset.word : '', open: narrow.matches && view !== 'knot' && browse.classList.contains('open') })
  const same = (a, b) => a.view === b.view && a.word === b.word && a.open === b.open
  function mark() {
    const to = here(), from = history.state
    if (same(to, from)) return
    if (from.open && !to.open && from.view === to.view) return from.listed ? history.back() : history.replaceState(to, '')
    history.pushState({ ...to, listed: to.open && from.view === to.view }, '')
  }
  history.replaceState(here(), '')
  const watch = new MutationObserver(mark)
  for (const node of [document.body, root, browse]) watch.observe(node, { attributeFilter: ['data-view', 'data-word', 'class'] })
  narrow.addEventListener('change', mark)
  addEventListener('popstate', ({ state }) => {
    if (!state) return
    if (state.word && state.word !== root.dataset.word) knot.open(state.word)
    if (state.view !== view) setView(state.view)
    browse.classList.toggle('open', state.open)
  })
})
