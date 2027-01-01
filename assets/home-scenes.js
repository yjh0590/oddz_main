// The theme order matches the artwork and the interactions below.
;(() => {
  'use strict'
  const worlds = [
    {
      key: 'sparkle',
      name: '반딧불이의 밤',
      title: '오늘 밤,\n무슨 빛을 담을까?',
      modes: ['glow', 'jar', 'sky'],
      projects: [46, 30, 19, 43, 27],
      accent: '#b3f897',
      font: 'MaruBuri',
      flip: false,
    },
    {
      key: 'machine',
      name: '톱니 공방',
      title: '오늘도 공장은\n돌아갑니다.',
      modes: ['belt', 'stamp', 'dial'],
      projects: [49, 25, 23, 12, 41],
      accent: '#ffc452',
      font: 'Paperlogy',
      flip: true,
    },
    {
      key: 'game-water',
      name: '폭포 던전',
      title: '폭포 뒤의\n숨겨진 방',
      modes: ['save', 'chest', 'steps'],
      projects: [9, 18, 19, 50, 24],
      accent: '#80f2ec',
      font: 'Galmuri11',
      flip: false,
    },
    {
      key: 'game-sunset',
      name: '노을 길드',
      title: '해 질 무렵,\n의뢰가 왔다.',
      modes: ['poster', 'letter', 'steps'],
      projects: [18, 24, 9, 36, 50],
      accent: '#ffbb64',
      font: 'Galmuri11',
      flip: true,
    },
    {
      key: 'bubbles',
      name: '비눗방울',
      title: '톡, 터뜨리면\n뭐가 나올까?',
      modes: ['pop', 'blow', 'cards'],
      projects: [19, 27, 28, 26, 30],
      accent: '#992e72',
      font: 'Paperlogy',
      flip: false,
    },
    {
      key: 'oz',
      name: '에메랄드 길',
      title: '노란 길 끝에\n무엇이 있을까?',
      modes: ['steps', 'letter', 'stamp'],
      projects: [27, 36, 29, 50, 11],
      accent: '#ffda63',
      font: 'MaruBuri',
      flip: true,
    },
    {
      key: 'hum',
      name: '종이 정원',
      title: '한 장씩 접어\n피운 정원',
      modes: ['letter', 'poster', 'grow'],
      projects: [43, 30, 14, 5, 48],
      accent: '#a43c29',
      font: 'Paperlogy',
      flip: false,
    },
    {
      key: 'olympus',
      name: '올림포스',
      title: '구름 위에 세운\n작은 신전',
      modes: ['oracle', 'sky', 'slab'],
      projects: [29, 48, 28, 27, 14],
      accent: '#265588',
      font: 'MaruBuri',
      flip: true,
    },
    {
      key: 'ripple',
      name: '맑은 물결',
      title: '조약돌 하나,\n번지는 물결',
      modes: ['skip', 'letter', 'pond'],
      projects: [30, 11, 19, 43, 5],
      accent: '#81f4ea',
      font: 'MaruBuri',
      flip: false,
    },
    {
      key: 'ink',
      name: '수묵',
      title: '먹이 번진 자리',
      modes: ['scroll', 'stamp', 'stroke'],
      projects: [14, 5, 43, 29, 30],
      accent: '#9f3026',
      font: 'MaruBuri',
      flip: false,
    },
    {
      key: 'fog',
      name: '비 오는 창',
      title: '빗방울 너머,\n작은 불빛',
      modes: ['wipe', 'windows', 'letter'],
      projects: [11, 30, 5, 43, 14],
      accent: '#ffd196',
      font: 'MaruBuri',
      flip: true,
    },
    {
      key: 'sand',
      name: '모래 언덕',
      title: '모래에 묻힌\n작은 보물들',
      modes: ['dig', 'steps', 'poster'],
      projects: [48, 50, 36, 27, 18],
      accent: '#913c1b',
      font: 'MaruBuri',
      flip: false,
    },
    {
      key: 'magnet',
      name: '자기장',
      title: '자석에 끌려온\n다섯 가지 작품',
      modes: ['poles', 'pull', 'dial'],
      projects: [23, 25, 49, 8, 41],
      accent: '#b12339',
      font: 'Paperlogy',
      flip: true,
    },
    {
      key: 'cloth',
      name: '바람과 깃발',
      title: '바람에 펄럭이는\n다섯 개의 깃발',
      modes: ['line', 'dial', 'stitch'],
      projects: [41, 43, 26, 11, 30],
      accent: '#234784',
      font: 'Paperlogy',
      flip: false,
    },
    {
      key: 'cinema',
      name: '영화관',
      title: '오늘의 작품을\n상영합니다',
      modes: ['film', 'seats', 'ticket'],
      projects: [26, 29, 27, 18, 28],
      accent: '#ffce79',
      font: 'MaruBuri',
      flip: false,
    },
    {
      key: 'amusement',
      name: '놀이공원',
      title: '오늘은\n뭘 타 볼까?',
      modes: ['ride', 'ticket', 'stamp'],
      projects: [24, 9, 50, 19, 48],
      accent: '#ffda79',
      font: 'Paperlogy',
      flip: false,
    },
    {
      key: 'circus',
      name: '서커스',
      title: '막이 오르면,\n곡예가 시작돼요.',
      modes: ['cards', 'juggle', 'ticket'],
      projects: [9, 24, 19, 18, 27],
      accent: '#ffda78',
      font: 'Paperlogy',
      flip: true,
    },
    {
      key: 'elements',
      name: '원소 세계',
      title: '다섯 원소의 지도',
      modes: ['element', 'sky', 'slab'],
      projects: [28, 29, 30, 26, 48],
      accent: '#b0f4ce',
      font: 'MaruBuri',
      flip: false,
    },
  ]
  const $ = (s) => document.querySelector(s)
  const key = document.documentElement.dataset.oddzTheme
  const k = worlds.findIndex((w) => w.key === key)
  const hero = $('main>.hero')
  if (!hero || k < 0 || !Array.isArray(window.ODDZ_PROJECTS)) return
  const w = worlds[k]
  const views = ['explore', 'feature', 'collect']
  const v = Math.max(0, views.indexOf(new URLSearchParams(location.search).get('view')))
  const type = w.modes[v]
  const items = w.projects.map((id) => ODDZ_PROJECTS.find((p) => +p.id.slice(3) === id))
  if (items.some((p) => !p?.app || !p.url)) return
  const display = (p) => p.name.split(' · ')[0]
  const icon = (p) => `<img alt="" src="${p.icon}">`
  const shot = (p) => '/assets/shots/' + p.id + '.jpg'
  function link(path) {
    const url = new URL(path, location.origin)
    if (url.origin === location.origin && /^\/(projects|journal)\//.test(url.pathname))
      url.searchParams.set('theme', key)
    return url.href
  }

  if (v === 0 && new URLSearchParams(location.search).get('view') !== 'explore' && window.oddzMotionHome) {
    window.oddzMotionHome({ worlds, initial: k, hero, link })
    return
  }

  function controls() {
    const area = document.createElement('div')
    area.id = 'play'
    area.className = type
    area.innerHTML = '<div id="toys"></div>'

    document.body.dataset.play = type
    const pad = area.firstElementChild
    const controlLabel = {
      machine: '기어 조절',
      magnet: '자기장 선명도',
      cloth: '바람 세기',
      cinema: '영화표',
      amusement: '입장권',
      circus: '공연 순서',
      ink: '한 획 그리기',
      fog: '창 닦기',
      sand: '발굴하기',
    }[key]
    let current = -1
    function reveal(i) {
      current = (i + 5) % 5
      area.dispatchEvent(new CustomEvent('selectwork', { detail: current }))
      pad.querySelectorAll('[data-work]').forEach((b, j) => {
        b.classList.toggle('picked', j === current)
        b.setAttribute('aria-pressed', j === current)
      })
    }
    function row(label, action = reveal) {
      items.forEach((p, i) => {
        const btn = document.createElement('button')
        btn.type = 'button'
        btn.dataset.work = i
        btn.title = display(p)
        btn.innerHTML = label(p, i)
        btn.setAttribute('aria-label', w.name + ' · ' + display(p))
        btn.style.setProperty('--n', i)
        btn.style.setProperty('--lift', [14, -12, 6, -19, 11][i] + 'px')
        btn.onclick = () => action(i, btn)
        pad.append(btn)
      })
    }
    function single(label, action) {
      const b = document.createElement('button')
      b.textContent = label
      b.onclick = () => action(b)
      pad.append(b)
    }
    function random() {
      return (current + 1 + Math.floor(Math.random() * 4)) % 5
    }

    function collect(i, b) {
      b.classList.add('caught')
      reveal(i)
    }
    switch (type) {
      case 'glow':
      case 'pop':
      case 'pond':
      case 'skip':
      case 'juggle':
      case 'sky':
      case 'jar':
        row((p, i) => ({ glow: '✦', pop: '', pond: '❀', skip: '', juggle: '', sky: '✧', jar: '✴' }[type]), collect)
        break
      case 'grow':
      case 'stitch':
      case 'stamp':
        row(
          (p, i) => (type === 'grow' ? '·' : type === 'stitch' ? '○' : p.no),
          (i, b) => {
            b.textContent =
              type === 'grow'
                ? '✿'
                : type === 'stitch'
                ? '✳'
                : key === 'ink'
                ? '印'
                : key === 'machine'
                ? '출고'
                : '✓'
            collect(i, b)
          }
        )
        break
      case 'dial':
        pad.innerHTML =
          '<input type="range" min="0" max="4" step="1" value="0" aria-label="' +
          controlLabel +
          '"><output></output>'
        pad.firstChild.oninput = () => {
          const i = +pad.firstChild.value
          pad.lastChild.textContent = (i + 1) * 20 + '%'
          document
            .querySelectorAll('.gear-wash svg')
            .forEach((g) => (g.style.animationDuration = 42 - i * 9 + 's'))
          if (key === 'cloth') dispatchEvent(new CustomEvent('oddz:shelf-drag', { detail: { vel: i * 0.65 } }))
          if (key === 'magnet') $('#field').style.opacity = 0.2 + i * 0.2
          reveal(i)
        }
        pad.firstChild.oninput()
        break
      case 'cards':
      case 'letter':
      case 'chest':
        row(
          (p, i) => (type === 'cards' ? ['♠', '♥', '♣', '♦', '★'][i] : type === 'letter' ? '✉' : '▣'),
          (i, b) => {
            if (!b.classList.contains('caught')) b.innerHTML = icon(items[i])
            collect(i, b)
          }
        )
        break
      case 'film':
      case 'poster':
        row((p) => '<img alt="" src="' + shot(p) + '">')
        reveal(0)
        break
      case 'seats':
        row((p, i) => 'A' + (i + 1))
        reveal(0)
        break
      case 'ticket':
        single('✂　' + controlLabel + '　┊　01', (b) => {
          reveal(current + 1)
          b.textContent = '✂　' + controlLabel + '　┊　0' + (current + 1)
        })
        break
      case 'element':
        document.querySelectorAll('.element-scene input').forEach((input, i) => (input.onchange = () => reveal(i)))
        reveal(0)
        break
      case 'ride':
      case 'oracle':
      case 'blow':
        single(
          type === 'ride' ? '◉　한 바퀴 돌리기' : type === 'oracle' ? '✧　신탁 받기' : '◌　방울 불기',
          (b) => {
            reveal(random())
            if (type === 'blow' && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
              const bubble = document.createElement('i')
              pad.append(bubble)
              bubble.animate(
                [{ transform: 'scale(.1)' }, { transform: 'translate(70px,-120px) scale(1.6)', opacity: 0 }],
                1200
              ).onfinish = () => bubble.remove()
            }
          }
        )
        break
      case 'poles':
        row((p) => icon(p))
        single('N ⇄ S  극 바꾸기', (button) => {
          const reversed = pad.classList.toggle('reverse')
          button.textContent = reversed ? 'S ⇄ N  극 바꾸기' : 'N ⇄ S  극 바꾸기'
          dispatchEvent(new CustomEvent('oddz:shelf-drag', { detail: { vel: reversed ? -1 : 1 } }))
          reveal(current + 1)
        })
        break
      case 'pull':
        row(
          (p) => icon(p),
          (i, b) => {
            pad.querySelectorAll('button').forEach((item) => item.style.transform = '')
            b.style.transform = 'translateY(-8px)'
            reveal(i)
          }
        )
        pad.onpointermove = (e) =>
          pad.querySelectorAll('button').forEach((b) => {
            const r = b.getBoundingClientRect()
            b.style.translate = Math.max(-18, Math.min(18, (e.clientX - r.x - r.width / 2) * 0.25)) + 'px 0'
          })
        break
      case 'stroke':
      case 'wipe':
      case 'dig': {
        pad.innerHTML = '<button type="button"><canvas width="600" height="142"></canvas></button>'
        const b = pad.firstChild,
          c = b.firstChild,
          ctx = c.getContext('2d')
        b.setAttribute('aria-label', controlLabel)
        let down = false,
          marks = 0
        function reset() {
          b.style.background = 'center / cover url("' + shot(items[(current + 1) % 5]) + '")'
          ctx.globalCompositeOperation = 'source-over'
          ctx.fillStyle = { wipe: '#8196aa', dig: '#d8ac6f', stroke: '#e8e3d6' }[type]
          ctx.fillRect(0, 0, 600, 142)
          ctx.fillStyle = type === 'wipe' ? 'white' : '#493425'
          ctx.font = 'bold 31px sans-serif'
          ctx.textAlign = 'center'
          ctx.fillText(
            { wipe: '문질러서 창 닦기', dig: '모래를 쓸어내세요', stroke: '손끝으로 한 획 그리기' }[type],
            300,
            82
          )
          marks = 0
        }
        reset()
        area.addEventListener('selectwork', () => {
          if (down) return
          b.style.backgroundImage = 'url("' + shot(items[current]) + '")'
          ctx.clearRect(0, 0, c.width, c.height)
          marks = 8
        })
        b.onpointerdown = (e) => {
          if (marks >= 8) reset()
          down = true
          b.setPointerCapture(e.pointerId)
        }
        b.onpointermove = (e) => {
          if (!down) return
          const r = c.getBoundingClientRect()
          ctx.globalCompositeOperation = 'destination-out'
          ctx.beginPath()
          ctx.arc(
            ((e.clientX - r.left) * 600) / r.width,
            ((e.clientY - r.top) * 142) / r.height,
            48,
            0,
            2 * Math.PI
          )
          ctx.fill()
          if (++marks === 8) reveal(current + 1)
        }
        b.onpointercancel = () => (down = false)
        b.onclick = () => {
          if (!down || marks < 8) {
            if (marks >= 8) reset()
            reveal(current + 1)
            marks = 8
          }
          down = false
          ctx.clearRect(0, 0, 600, 142)
        }
        break
      }
      case 'save':
        row((p, i) => icon(p) + '<span>0' + (i + 1) + '</span>')
        break
      case 'scroll':
      case 'slab':
        row((p) => display(p).slice(0, 6))
        break
      case 'steps':
        row(
          (p, i) => '0' + (i + 1),
          (i, b) => {
            collect(i, b)
            b.textContent = '⚑'
          }
        )
        break
      default:
        row((p) => icon(p), collect)
    }

    area.selectWork = reveal
    area.currentIndex = () => current
    return area
  }

  const play = controls()
  const zone = document.createElement('section')
  const name = views[v]
  zone.id = 'mix'
  zone.className = name + ' ' + ((w.flip && v === 0) || (v === 1 && k % 2 === 0) ? 'flipped' : '')
  zone.dataset.world = key
  zone.style.setProperty('--face', k === 9 ? "'Nanum Brush Script'" : w.font)
  zone.style.setProperty('--tone', 'var(--home-accent,' + w.accent + ')')
  if (k === 15) zone.style.setProperty('--tone', '#6840a1')
  const labels = [
    '반딧불 채집 노트',
    '톱니 공방',
    '폭포 던전 · 저장소',
    '노을 길드 · 의뢰서',
    '비눗방울 극장',
    '에메랄드 여행기',
    '종이 정원',
    '올림포스 신전',
    '물 위의 산책',
    '먹과 화선지',
    '비 오는 밤',
    '사막 탐사 일지',
    '자기장 실험대',
    '바람이 부는 날',
    '오늘의 상영관',
    '별빛 놀이공원',
    '한밤의 서커스',
    '원소 탐험대',
  ]
  const collections = [
    '빛을 모은 병',
    '부품 서랍',
    '전리품 보관함',
    '길드 게시판',
    '방울 수집함',
    '여행자의 짐',
    '나의 압화첩',
    '신전의 보물',
    '조약돌 바구니',
    '낙관 수집첩',
    '창가에 둔 편지',
    '발굴품 도감',
    '자석 보드',
    '내가 모은 깃발',
    '모아 둔 영화표',
    '놀이공원 티켓북',
    '공연 입장권',
    '원소 도감',
  ]
  const text = [
    '불빛을 누르면 작품이 채집됩니다.',
    '벨트 위 제품을 골라 보세요.',
    '지도에서 갈 곳을 누르거나 저장한 모험을 골라 보세요.',
    '마음에 드는 의뢰서를 펼쳐 보세요.',
    '방울 속에 숨은 작품을 만나 보세요.',
    '안경을 쓰고 벽돌길을 따라가 보세요.',
    '접힌 쪽지마다 작품이 한 개씩 들어 있어요.',
    '신탁을 청해 오늘의 작품을 만나세요.',
    '물 위를 톡 눌러 작품을 찾아보세요.',
    '두루마리를 고르거나 그림에 먹을 찍어 보세요.',
    '창에 서린 김을 문질러 보세요.',
    '모래 아래 묻힌 작품을 찾아보세요.',
    '극을 뒤집거나 자석을 골라 보세요.',
    '깃발을 누르거나 그림을 좌우로 쓸어 보세요.',
    '필름을 고르면 스크린에 작품이 걸려요.',
    '관람차를 돌려 오늘 탈 놀이기구를 정하세요.',
    '마술 카드를 한 장 뒤집어 보세요.',
    '원소를 고르면 지도에서 해당 작품을 찾을 수 있어요.',
  ]
  zone.innerHTML = `<div class="composition"><div class="story"><div class="caption">${labels[k]}</div><h1></h1><p class="desc"></p><div class="interact"></div><div class="launch"></div></div><div class="visual"><div class="painting"></div></div></div><div class="selection" aria-live="polite"></div><div class="more"></div>`
  document.title = w.name + ' | oddz'
  hero.before(zone)
  if (v !== 0) {
    const back = document.createElement('a')
    back.className = 'scene-back'
    back.href = location.pathname
    back.textContent = '← ' + w.name + '에서 놀기'
    zone.prepend(back)
  }
  hero.hidden = true
  const visual = $('#mix .visual'),
    painting = $('#mix .painting'),
    title = $('#mix h1'),
    desc = $('#mix .desc'),
    selection = $('#mix .selection'),
    more = $('#mix .more')
  const savedButton = document.createElement('button')
  $('#mix .interact').append(play)
  const actions = (p) =>
    `<a class="primary" target="_blank" rel="noopener" href="${link(p.app)}">${
      p.appLabel
    } ↗</a><a class="details" target="_blank" rel="noopener" href="${link(p.url)}">${
      p.url.startsWith('/journal/') ? '개발일지' : '상세 보기'
    } ↗</a><button class="favorite" type="button"></button>`
  const saved = new Set()
  try {
    for (const id of JSON.parse(sessionStorage.getItem('oddz-selection') || '[]')) saved.add(id)
  } catch {}
  let onlySaved = false
  function syncFavorite() {
    const button = zone.querySelector('.favorite')
    const project = items[Math.max(0, play.currentIndex())]
    const active = saved.has(project.id)
    button.textContent = active ? '★' : '☆'
    button.title = active ? '수집에서 빼기' : '수집에 담기'
    button.setAttribute('aria-label', display(project) + ' ' + button.title)
    button.setAttribute('aria-pressed', active)
    button.onclick = () => toggleSaved(project.id)
  }

  function toggleSaved(id) {
    saved.has(id) ? saved.delete(id) : saved.add(id)
    try {
      sessionStorage.setItem('oddz-selection', JSON.stringify([...saved]))
    } catch {}
    syncFavorite()
    if (v === 2 || more.closest('dialog[open]')) deck()
    if (v === 0) savedButton.textContent = '★ 담은 작품 ' + saved.size
  }

  function deck() {
    const projects = [...new Set([...items, ...ODDZ_PROJECTS.filter((p) => p.app && p.url)])]
    const shown = onlySaved ? projects.filter((p) => saved.has(p.id)) : projects.slice(0, 8)
    more.innerHTML = `<div class="choices"><button aria-pressed="${!onlySaved}">추천 작품</button><button aria-pressed="${onlySaved}">★ 담은 작품 ${
      saved.size
    }</button><a href="#work">전체 ${ODDZ_PROJECTS.length}개 ↓</a></div>
 <div class="shelf">${shown
   .map(
     (p) =>
       `<article><button aria-label="${p.name} 담기" aria-pressed="${saved.has(p.id)}">${
         saved.has(p.id) ? '★' : '☆'
       }</button><a target="_blank" rel="noopener" href="${link(p.url)}"><span>${p.no}</span>${icon(p)}${display(
         p
       )}</a></article>`
   )
   .join('')}</div>${!shown.length ? '<p>추천 작품에서 별을 눌러 담아 보세요.</p>' : ''}`
    more.querySelectorAll('.choices button').forEach(
      (b, i) =>
        (b.onclick = () => {
          onlySaved = !!i
          deck()
          more.querySelectorAll('.choices button')[i].focus({ preventScroll: true })
        })
    )
    more.querySelectorAll('article button').forEach(
      (b, i) =>
        (b.onclick = () => {
          const id = shown[i].id
          toggleSaved(id)
          ;(more.querySelectorAll('article button')[i] || more.querySelector('.choices button')).focus({
            preventScroll: true,
          })
        })
    )
  }
  if (v === 0) {
    const tools = document.createElement('div')
    tools.className = 'work-tools'
    const previewButton = document.createElement('button')
    previewButton.textContent = '화면 미리보기'
    savedButton.textContent = '★ 담은 작품 ' + saved.size
    const dialog = document.createElement('dialog')
    dialog.className = 'work-dialog'
    dialog.innerHTML = '<form method="dialog"><strong></strong><button aria-label="닫기">×</button></form><img alt="">'
    tools.append(previewButton, savedButton)
    selection.after(tools, dialog)
    dialog.append(more)
    const image = dialog.querySelector('img')
    function openDialog(savedView) {
      const project = items[Math.max(0, play.currentIndex())]
      dialog.querySelector('strong').textContent = savedView ? '작품 보관함' : display(project)
      image.hidden = savedView
      more.hidden = !savedView
      if (savedView) {
        onlySaved = true
        deck()
      } else {
        image.src = shot(project)
        image.alt = display(project) + ' 화면'
      }
      dialog.showModal()
    }
    dialog.onclick = (event) => {
      if (event.target.closest('a[href="#work"]')) dialog.close()
    }
    previewButton.onclick = () => openDialog(false)
    savedButton.onclick = () => openDialog(true)
    title.innerText = w.title
    desc.textContent = text[k]
  } else if (v === 1) {
    visual.insertAdjacentHTML(
      'beforeend',
      '<div class="photo"><img class="shot" alt=""><div class="sticker"></div></div>'
    )
    more.className = 'more strip'
    more.innerHTML = items
      .map(
        (p, i) => `<button aria-label="${p.name}"><img src="${shot(p)}" alt=""><span>${display(p)}</span></button>`
      )
      .join('')
    more.querySelectorAll('button').forEach((b, i) => (b.onclick = () => play.selectWork(i)))
  } else {
    title.textContent = collections[k]
    desc.textContent = '별을 눌러 마음에 드는 작품을 모아 보세요.'
    zone.classList.add(
      [
        'orb',
        'steel',
        'steel',
        'stub',
        'orb',
        'paper',
        'paper',
        'arch',
        'orb',
        'paper',
        'arch',
        'paper',
        'steel',
        'paper',
        'stub',
        'stub',
        'stub',
        'orb',
      ][k]
    )
    deck()
  }
  function update(i) {
    const p = items[i]
    if (v === 1) {
      title.textContent = display(p)
      desc.textContent = p.desc
      $('#mix .shot').src = shot(p)
      $('#mix .shot').alt = p.name + ' 화면'
      $('#mix .sticker').innerHTML = icon(p)
      $('#mix .launch').innerHTML = actions(p)
      more.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', i === j))
    } else {
      selection.innerHTML = `${icon(p)}<div><h2>${p.name}</h2>${
        v === 0 ? '<p>' + p.desc + '</p>' : ''
      }</div><div class="go">${actions(p)}</div>`
    }
    syncFavorite()
  }
  play.addEventListener('selectwork', (e) => update(e.detail))
  update(Math.max(0, play.currentIndex()))
  directScene({ k, v, zone, visual, painting, play, items, shot, hero })
  if (v === 0) {
    const secondary = zone.querySelector('.wear, .ride #toys button, .oracle #toys button, .poles #toys button:last-child')
    if (secondary) {
      const nav = zone.querySelector('.scene-nav')
      secondary.classList.add('scene-extra')
      nav.querySelector('span').after(secondary)
      nav.classList.add('with-extra')
      if (!play.querySelector('#toys button')) play.hidden = true
    }
    window.oddzPlayground({ zone, visual, play, items, key, display, worlds })
  }

  function directScene({ k, v, zone, visual, painting, play, items, shot, hero }) {
    const group = [0, 4, 5, 6, 7, 15].includes(k)
      ? 'tales'
      : [8, 10, 11, 12, 13, 14].includes(k)
      ? 'real'
      : k === 1
      ? 'factory'
      : 'games'
    const slot = [0, 5, 0, 1, 1, 2, 3, 4, 0, 4, 1, 2, 3, 4, 5, 5, 3, 2][k]
    const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
    const q = (s) => zone.querySelector(s)
    zone.classList.add(group)
    zone.style.setProperty('--scene', 'url("/assets/home-art/' + group + '.jpg")')
    zone.style.setProperty('--pos', (slot % 2 ? 99.6 : 0.4) + '% ' + [0.25, 50, 99.75][Math.floor(slot / 2)] + '%')
    const choose = (i) => {
      const buttons = play.querySelectorAll('#toys button')
      if (buttons.length >= 5) buttons[i].click()
      else play.selectWork(i)
    }
    play.choose = choose
    let select = choose
    let next = (step) => select((Math.max(0, play.currentIndex()) + step + items.length) % items.length)
    const map = v === 0 && group === 'games' && k !== 9
    if (!map) {
      const nav = document.createElement('div')
      nav.className = 'scene-nav'
      nav.setAttribute('role', 'group')
      nav.setAttribute('aria-label', '작품 넘기기')
      nav.innerHTML = '<button type="button" aria-label="이전 작품" aria-keyshortcuts="ArrowLeft">←</button>' +
        '<span></span><button type="button" aria-label="다음 작품" aria-keyshortcuts="ArrowRight">→</button>'
      q('.interact').after(nav)
      const [prev, forward] = nav.querySelectorAll('button')
      prev.onclick = () => next(-1)
      forward.onclick = () => next(1)
      const units = ['반딧불', '부품', '저장 지점', '의뢰', '방울', '길목', '쪽지', '별자리', '조약돌',
        '두루마리', '창문', '보물', '자석', '깃발', '필름', '관람차', '공연', '원소']
      function position(i) {
        nav.querySelector('span').textContent = units[k] + '  ' + (i + 1) + ' / ' + items.length
        prev.title = '이전 작품 · ' + display(items[(i + items.length - 1) % items.length])
        forward.title = '다음 작품 · ' + display(items[(i + 1) % items.length])
      }
      position(Math.max(0, play.currentIndex()))
      play.addEventListener('selectwork', (e) => position(e.detail))
    }
    document.addEventListener('keydown', (event) => {
      if (zone.querySelector('dialog[open]') || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.target.closest('input, select, textarea, [contenteditable], details, #work, #contact')) return
      const bounds = zone.getBoundingClientRect()
      if (bounds.bottom <= 0 || bounds.top >= innerHeight) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        next(event.key === 'ArrowLeft' ? -1 : 1)
      } else if (map && event.key.toLowerCase() === 'z') {
        q('.pad button:nth-child(2)').click()
      }
    })
    const surface = visual
    surface.classList.add('browse-art')
    surface.title = '눌러서 선택하거나 좌우로 넘겨 보세요'
    const preview = document.createElement('span')
    preview.className = 'art-preview'
    visual.append(preview)
    let hidePreview
    play.addEventListener('selectwork', (event) => {
      if (v === 1) return
      preview.textContent = display(items[event.detail])
      preview.hidden = false
      clearTimeout(hidePreview)
      hidePreview = setTimeout(() => (preview.hidden = true), 1800)
    })
    let start
    let swiped = false
    const composition = q('.composition')
    composition.addEventListener('pointerdown', (event) => {
      swiped = false
      if (event.target.closest('.playground, .play-tools, .mix-reward')) return
      if (!event.isPrimary || event.button || event.target.closest('.pad, input, label, canvas, a, .scene-nav, .speed, .wipe, .stroke, .dig')) return
      start = event
      if (event.target === visual || event.target.matches('.land')) event.target.setPointerCapture(event.pointerId)
    })
    composition.addEventListener('pointercancel', () => (start = null))
    composition.addEventListener('pointerup', (event) => {
      if (event.pointerId !== start?.pointerId) return
      const dx = event.clientX - start.clientX
      const dy = event.clientY - start.clientY
      start = null
      if (Math.abs(dx) < 38 || Math.abs(dx) <= Math.abs(dy)) return
      next(dx < 0 ? 1 : -1)
      swiped = true
    })
    composition.addEventListener('click', (event) => {
      if (swiped && event.detail) event.stopImmediatePropagation()
    }, true)
    surface.addEventListener('click', (event) => {
      if (event.target.closest('.playground, .play-tools, .mix-reward')) return
      if (!event.target.closest('button, input, label')) next(1)
      if (reduced || !event.detail || event.target.closest('.pad')) return
      const bounds = visual.getBoundingClientRect()
      const mark = document.createElement('i')
      mark.className = 'art-mark'
      mark.style.left = event.clientX - bounds.left + 'px'
      mark.style.top = event.clientY - bounds.top + 'px'
      visual.append(mark)
      mark.animate([{ scale: .2 }, { scale: 2.4, opacity: 0 }], 600).onfinish = () => mark.remove()
    })
    if (type === 'dial' && k !== 1) {
      const slider = q('#toys input')
      select = (i) => {
        slider.value = i
        slider.oninput()
      }
    }
    if (k === 1) {
      workshop()
      return
    }
    const picture = document.createElement('div')
    picture.className = 'land'
    painting.replaceWith(picture)
    if (!reduced && v !== 0) animateLandscape(picture)
    const native = v === 0 && hero.querySelector('.scene,.postcard')
    if (native) {
      if (k === 17) q('.interact').prepend(native.querySelector('fieldset'))
      if (k === 5) {
        const glasses = native.querySelector('[data-specs]')
        const wear = document.createElement('button')
        wear.className = 'wear'
        wear.textContent = '안경 쓰기'
        wear.onclick = () => {
          glasses.click()
          picture.classList.toggle('green')
          wear.textContent = picture.classList.contains('green') ? '안경 벗기' : '안경 쓰기'
        }
        q('.interact').append(wear)
      }
    }
    const dream = [0, 4, 7, 15].indexOf(k)
    if (dream >= 0) {
      const chapters = [
        ['밤하늘을 가르는\n빛의 고래', '밤하늘의 반딧불을 눌러 작품을 찾아보세요.'],
        ['비눗방울 속\n달의 계단', '방울을 터뜨리면 달빛 속에 숨은 작품이 열려요.'],
        ['구름 위의\n별빛 신전', '계단 위의 별을 고르거나 신탁을 청해 보세요.'],
        ['자정에 깨어나는\n놀이공원', '불빛을 고르면 안개 속에서 작품이 나타나요.'],
      ]
      zone.classList.add('dream')
      document.body.dataset.dream = zone.dataset.world
      zone.style.setProperty('--scene', 'url("/assets/home-art/dream.jpg")')
      zone.style.setProperty('--pos', (dream % 2 ? 99.7 : 0.3) + '% ' + (dream > 1 ? 99.7 : 0.3) + '%')
      if (v === 0) {
        q('h1').innerText = chapters[dream][0]
        q('.desc').textContent = chapters[dream][1]
        if (k === 15) q('#toys button').textContent = '✧　관람차 돌리기'
      }
      const sparks = document.createElement('div')
      sparks.className = 'motes'
      sparks.setAttribute('aria-hidden', 'true')
      for (let j = 0; j < 24; j++) {
        const s = document.createElement('i')
        s.style.cssText =
          'left:' +
          (3 + ((j * 37) % 94)) +
          '%;top:' +
          (8 + ((j * j * 19) % 84)) +
          '%;--delay:-' +
          j * 0.73 +
          's;--drift:' +
          (j % 2 ? 1 : -1) * (9 + (j % 14)) +
          'px;--size:' +
          (1 + (j % 4)) +
          'px'
        sparks.append(s)
      }
      visual.append(sparks)
      if (!reduced)
        play.addEventListener('selectwork', (e) => {
          const target = picture.querySelectorAll('.light')[e.detail]
          if (!target) return
          for (let j = 0; j < 10; j++) {
            const s = document.createElement('i'),
              a = (j * Math.PI) / 5
            s.className = 'glint'
            s.style.left = target.style.left
            s.style.top = target.style.top
            visual.append(s)
            s.animate(
              [
                { opacity: 1, transform: 'scale(1.3)' },
                {
                  opacity: 0,
                  transform: 'translate(' + Math.cos(a) * 60 + 'px,' + Math.sin(a) * 48 + 'px) scale(.2)',
                },
              ],
              820
            ).onfinish = () => s.remove()
          }
        })
    }
    if (v === 1 || v === 2) return
    if (k === 14) {
      const screen = document.createElement('img')
      screen.className = 'projection'
      screen.alt = ''
      picture.append(screen)
      const project = (i) => (screen.src = shot(items[i]))
      project(0)
      play.addEventListener('selectwork', (e) => project(e.detail))
      return
    }
    if (map) {
      const route = {
        2: [
          [10, 78],
          [27, 86],
          [53, 77],
          [69, 59],
          [85, 47],
        ],
        3: [
          [52, 88],
          [63, 77],
          [50, 66],
          [36, 59],
          [22, 45],
        ],
        16: [
          [14, 77],
          [31, 72],
          [50, 78],
          [68, 72],
          [85, 77],
        ],
        17: [
          [18, 52],
          [33, 52],
          [50, 52],
          [67, 52],
          [83, 52],
        ],
      }[k]
      picture.insertAdjacentHTML('beforeend',
        '<div class="quest"><span></span><meter min="0" max="5"></meter></div><div class="player" aria-hidden="true"></div>')
      const ctrl = document.createElement('div')
      ctrl.className = 'pad'
      ctrl.innerHTML =
        '<button aria-label="이전 지점">◀</button><button>조사하기</button><button aria-label="다음 지점">▶</button>'
      q('.interact').after(ctrl)
      ctrl.children[1].setAttribute('aria-keyshortcuts', 'Z')
      const player = picture.querySelector('.player'),
        visited = new Set()
      let i = 0
      function move(n) {
        i = (n + 5) % 5
        player.style.left = route[i][0] + '%'
        player.style.top = route[i][1] + '%'
        picture.querySelector('span').textContent = '탐색 ' + visited.size + ' / 5'
        picture.querySelector('meter').value = visited.size
        ctrl.children[1].textContent = visited.has(i) ? '미리보기' : '조사하기'
        ctrl.children[1].title = 'Z · ' + ctrl.children[1].textContent
      }
      // The artwork places fire before water and wind before electricity.
      const elements = [1, 0, 2, 4, 3]
      const radios = q('fieldset')?.querySelectorAll('input')
      if (k === 17) {
        for (const index of elements) q('fieldset').append(radios[index].closest('label'))
      }
      function inspect() {
        if (k === 17) {
          const index = elements[i]
          const radio = radios[index]
          if (radio.checked) play.selectWork(index)
          else radio.click()
        } else choose(i)
      }
      play.addEventListener('selectwork', (e) => {
        const j = k === 17 ? elements.indexOf(e.detail) : e.detail
        visited.add(j)
        move(j)
      })
      select = (index) => {
        move(index)
        inspect()
      }
      play.selectPoint = select
      next = (step) => select(i + step)
      picture.addEventListener('click', (event) => {
        if (event.target.closest('.playground')) return
        const bounds = picture.getBoundingClientRect()
        const distances = route.map(([x, y]) =>
          Math.hypot(event.clientX - bounds.left - bounds.width * x / 100,
            event.clientY - bounds.top - bounds.height * y / 100))
        select(distances.indexOf(Math.min(...distances)))
        event.stopPropagation()
      })
      ctrl.children[0].onclick = () => next(-1)
      ctrl.children[1].onclick = () => {
        if (visited.has(i)) q('.work-tools button').click()
        else inspect()
      }
      ctrl.children[2].onclick = () => next(1)
      play.resetMap = () => {
        select(k === 17 ? 1 : 0)
        visited.clear()
        move(k === 17 ? 1 : 0)
      }
      move(k === 17 ? 1 : 0)
      return
    }
    if (k === 9) return
    const sites = {
      0: [
        [54, 41],
        [45, 52],
        [35, 65],
        [43, 75],
        [56, 87],
      ],
      4: [
        [13, 46],
        [42, 42],
        [59, 60],
        [85, 68],
        [90, 21],
      ],
      5: [
        [33, 89],
        [52, 81],
        [61, 67],
        [55, 56],
        [79, 33],
      ],
      6: [
        [18, 67],
        [35, 57],
        [54, 55],
        [69, 77],
        [88, 35],
      ],
      7: [
        [20, 81],
        [53, 65],
        [38, 58],
        [76, 49],
        [71, 24],
      ],
      15: [
        [13, 71],
        [31, 53],
        [52, 63],
        [66, 29],
        [85, 64],
      ],
      8: [
        [15, 72],
        [33, 42],
        [54, 68],
        [69, 34],
        [86, 78],
      ],
      10: [
        [16, 36],
        [33, 77],
        [48, 48],
        [71, 62],
        [83, 26],
      ],
      11: [
        [14, 72],
        [33, 53],
        [48, 72],
        [69, 47],
        [84, 60],
      ],
      12: [
        [14, 64],
        [28, 27],
        [62, 30],
        [71, 56],
        [61, 79],
      ],
      13: [
        [18, 38],
        [34, 58],
        [48, 29],
        [64, 59],
        [79, 47],
      ],
    }[k]
    sites.forEach(([x, y], i) => {
      const b = document.createElement('button')
      b.className = 'light'
      b.setAttribute('aria-label', items[i].name)
      b.style.cssText = 'left:' + x + '%;top:' + y + '%;animation-delay:' + -i * 0.43 + 's'
      b.title = display(items[i])
      b.onclick = () => choose(i)
      picture.append(b)
    })
    play.addEventListener('selectwork', (e) =>
      picture.querySelectorAll('button').forEach((b, i) => b.classList.toggle('lit', i === e.detail))
    )
    if (k === 15)
      play.addEventListener('selectwork', () => {
        if (!reduced)
          picture.animate(
            [{ filter: 'brightness(1)' }, { filter: 'brightness(1.38)' }, { filter: 'brightness(1)' }],
            700
          )
      })
    function animateLandscape(picture) {
      const layer = document.createElement('div')
      layer.className = 'weather'
      layer.setAttribute('aria-hidden', 'true')
      picture.prepend(layer)
      const style = {
        sparkle: 'firefly', 'game-water': 'spray', 'game-sunset': 'ember', bubbles: 'bubble',
        oz: 'petal', hum: 'leaf', olympus: 'star', ripple: 'wave', ink: 'ink',
        fog: 'rain', sand: 'dust', magnet: 'iron', cloth: 'ribbon', cinema: 'grain',
        amusement: 'star', circus: 'confetti', elements: 'ember',
      }[key]
      layer.classList.add(style)
      const randomOffset = (range) => (Math.random() - .5) * range
      const particles = []
      function spawn(x, y, interactive) {
        const dot = document.createElement('i')
        dot.style.left = x + '%'
        dot.style.top = y + '%'
        layer.append(dot)
        let dx = randomOffset(60), dy = -70, spin = 0, scale = 1
        switch (style) {
          case 'wave':
          case 'ink':
            dx = dy = 0
            scale = interactive ? 5 : 3
            break
          case 'rain':
          case 'spray':
            dx = style === 'rain' ? -18 : randomOffset(24)
            dy = 160
            break
          case 'petal':
          case 'leaf':
          case 'ribbon':
          case 'confetti':
            dx = 90
            dy = 55
            spin = 260
            break
          case 'dust':
            dx = 140
            dy = -18
            break
          case 'iron':
            dx = dy = 0
            spin = 180
            break
          case 'star':
          case 'grain':
            dy = -16
            break
        }
        if (interactive && style !== 'wave' && style !== 'ink') {
          dx = randomOffset(126)
          dy = randomOffset(106)
        }
        const duration = interactive ? 850 : (style === 'rain' ? 1100 : 3300) * (.7 + Math.random())
        const animation = dot.animate([
          { opacity: 0, transform: 'scale(.25)' },
          { opacity: interactive ? 1 : .72, offset: .28 },
          { opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + spin + 'deg) scale(' + scale + ')' },
        ], { duration, delay: interactive ? 0 : -duration * Math.random(), iterations: interactive ? 1 : Infinity })
        if (interactive) animation.onfinish = () => dot.remove()
        else particles.push({ dot, animation, x, y })
      }
      const count = style === 'rain' ? 42 : ['wave', 'ink'].includes(style) ? 5 : 19
      for (let i = 0; i < count; i++) {
        const y = style === 'wave' ? 70 + Math.random() * 28 : Math.random() * 100
        spawn(Math.random() * 100, y, false)
      }
      const observer = new IntersectionObserver(([entry]) => {
        for (const { animation } of particles) {
          if (entry.isIntersecting) animation.play()
          else animation.pause()
        }
      })
      observer.observe(picture)
      let lastTrail = 0
      visual.addEventListener('pointermove', (event) => {
        if (event.target.closest('.pad, .playground') || event.timeStamp - lastTrail < 45) return
        lastTrail = event.timeStamp
        const bounds = picture.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width * 100
        const y = (event.clientY - bounds.top) / bounds.height * 100
        if (style === 'iron') {
          for (const particle of particles) {
            const angle = Math.atan2(y - particle.y, x - particle.x)
            particle.dot.style.rotate = angle + 'rad'
            particle.dot.style.translate = Math.cos(angle) * 16 + 'px ' + Math.sin(angle) * 16 + 'px'
          }
        }
        layer.style.setProperty('--spot', x + '% ' + y + '%')
        spawn(x, y, true)
      })
      play.addEventListener('selectwork', (event) => {
        const light = picture.querySelectorAll('.light')[event.detail]
        const x = light ? parseFloat(light.style.left) : 14 + event.detail * 18
        const y = light ? parseFloat(light.style.top) : 62
        layer.style.setProperty('--spot', x + '% ' + y + '%')
        for (let i = 0; i < 8; i++) spawn(x + randomOffset(16), y + randomOffset(12), true)
      })
    }

    function workshop() {
      zone.classList.remove('flipped')
      visual.querySelectorAll('.pin').forEach((e) => e.remove())
      painting.replaceChildren()
      const gears = document.createElement('button')
      gears.type = 'button'
      gears.setAttribute('aria-label', '톱니 가동·정지')
      gears.className = 'drive'
      const gear = (n, r, x, y, gold) => {
        const points = []
        for (let tooth = 0; tooth < n; tooth++)
          for (const [a, offset] of [
            [-0.5, -6],
            [-0.31, -6],
            [-0.16, 5],
            [0.16, 5],
            [0.31, -6],
          ]) {
            const angle = ((tooth + a) * Math.PI * 2) / n
            points.push([(r + offset) * Math.cos(angle), (r + offset) * Math.sin(angle)].join(','))
          }
        const metal = gold ? 'bronze' : 'nickel'
        return `<g transform="translate(${x} ${y})"><g class="rotor">
   <polygon points="${points.join(' ')}" fill="url(#${metal})" stroke="${
          gold ? '#ffc978' : '#bdc0bc'
        }" stroke-width=".9"/>
   <circle r="${r - 13}" fill="#171819" stroke="#382816" stroke-width="3"/>
   ${Array.from(
     { length: 6 },
     (_, i) => `<path d="M-7 0 L-5 ${r - 12} H5 L7 0Z" transform="rotate(${i * 60})" fill="url(#${metal})"/>`
   ).join('')}
   <circle r="${r * 0.35}" fill="url(#${metal})" stroke="#110e0b" stroke-width="2"/>
   <circle r="${r * 0.19}" fill="#1a1815" stroke="#bc9d73"/><circle r="${r * 0.12}" fill="url(#nickel)"/>
   </g></g>`
      }
      gears.innerHTML = `<svg viewBox="0 0 340 205" aria-hidden="true"><defs>
  <linearGradient id="bronze" x2=".8" y2="1"><stop stop-color="#633308"/><stop offset=".27" stop-color="#fce09e"/><stop offset=".4" stop-color="#c0843b"/><stop offset=".64" stop-color="#82451c"/><stop offset=".9" stop-color="#e8a73e"/></linearGradient>
  <linearGradient id="nickel" x2=".2" y2="1"><stop stop-color="#47403b"/><stop offset=".33" stop-color="#d1cdc3"/><stop offset=".61" stop-color="#625d57"/><stop offset="1" stop-color="#353535"/></linearGradient></defs>
  ${gear(32, 88, 107, 101, true)}${gear(20, 55, 250, 101, false)}</svg>`
      if (v === 2) painting.append(gears)
      else q('.caption').prepend(gears)
      const rotors = gears.querySelectorAll('.rotor')
      const wall = document.createElement('div')
      wall.className = 'gear-wall'
      wall.setAttribute('aria-hidden', 'true')
      composition.prepend(wall)
      // Coordinates and tooth pitches in the original 1672 × 941 workshop photograph.
      const wheels = [
        [1209, 446, 302, 62, 1],
        [1141, 111, 60, 14, -62 / 14],
        [1406, 64, 164, 36, -62 / 36],
        [1351, 826, 104, 24, -62 / 24],
      ].map(([x, y, radius, teeth, ratio]) => {
        const housing = document.createElement('div')
        const wheel = document.createElement('div')
        const diameter = radius * 2
        housing.style.left = (x - radius) / 1672 * 100 + '%'
        housing.style.top = (y - radius) / 941 * 100 + '%'
        housing.style.width = diameter / 1672 * 100 + '%'
        wheel.style.backgroundSize = 1672 / diameter * 100 + '% auto'
        wheel.style.backgroundPosition = (x - radius) / (1672 - diameter) * 100 + '% ' +
          (y - radius) / (941 - diameter) * 100 + '%'
        const edge = []
        for (let tooth = 0; tooth < teeth; tooth++) {
          for (const [phase, inset] of [[-.36, 18], [-.18, 1], [.18, 1], [.36, 18]]) {
            const a = (tooth + phase) * 2 * Math.PI / teeth - Math.PI / 2
            const r = 50 * (1 - Math.min(inset, radius * .18) / radius)
            edge.push((50 + r * Math.cos(a)) + '% ' + (50 + r * Math.sin(a)) + '%')
          }
        }
        wheel.style.clipPath = 'polygon(' + edge.join(',') + ')'
        // Continue the rim of the top wheel beyond the photo's top edge.
        if (y < radius) {
          const rim = document.createElement('div')
          rim.className = 'rim'
          wheel.append(rim)
        }
        housing.append(wheel)
        wall.append(housing)
        return { wheel, ratio }
      })
      const backdrop = document.querySelectorAll('.gear-wash svg')
      const desk = document.createElement('div')
      desk.className = 'speed'
      desk.innerHTML =
        '<button type="button"></button><label>회전 속도 <input aria-label="회전 속도" type="range" min="1" max="10" value="4"></label><output></output>'
      play.after(desk)
      const speed = desk.querySelector('input'),
        toggle = desk.querySelector('button')
      let paused = reduced,
        angle = 0,
        last = 0,
        frame = 0
      let dragX = null
      function drawGears() {
        rotors[0].setAttribute('transform', 'rotate(' + angle + ')')
        rotors[1].setAttribute('transform', 'rotate(' + (9 - angle * 1.6) + ')')
        for (const { wheel, ratio } of wheels) wheel.style.rotate = angle * ratio + 'deg'
        backdrop.forEach((svg, i) => {
          svg.style.transform = 'rotate(' + angle * [0.6, -0.9, 1.2][i] + 'deg)'
        })
      }
      visual.addEventListener('pointerdown', (event) => {
        if (event.isPrimary && !event.button) dragX = event.clientX
      })
      visual.addEventListener('pointermove', (event) => {
        if (dragX === null || start?.pointerId !== event.pointerId) return
        angle += (event.clientX - dragX) * 180 / visual.clientWidth
        dragX = event.clientX
        drawGears()
      })
      function release() {
        dragX = null
      }
      window.addEventListener('pointerup', release)
      window.addEventListener('pointercancel', release)
      function tick(now) {
        if (dragX === null && last) angle += Math.min(80, now - last) * Number(speed.value) * 0.006
        last = now
        drawGears()
        if (!paused) frame = requestAnimationFrame(tick)
      }
      function refresh() {
        gears.setAttribute('aria-pressed', String(!paused))
        toggle.textContent = paused ? '▶ 가동' : 'Ⅱ 정지'
        desk.querySelector('output').textContent = (paused ? 0 : speed.value) + ' RPM'
        zone.style.setProperty('--period', 12 / speed.value + 's')
        document.body.classList.toggle('stopped', paused)
        cancelAnimationFrame(frame)
        last = 0
        tick(0)
      }
      speed.oninput = () => {
        paused = false
        refresh()
      }
      gears.title = '톱니 가동·정지'
      gears.onclick = (event) => {
        event.stopPropagation()
        toggle.click()
      }
      toggle.onclick = () => {
        paused = !paused
        refresh()
      }
      if (v === 2) {
        const dial = q('#toys input')
        dial.oninput = () => {
          speed.value = Number(dial.value) * 2 + 2
          speed.oninput()
          play.selectWork(+dial.value)
        }
        select = (i) => {
          dial.value = i
          dial.oninput()
        }
        speed.oninput = () => {
          paused = false
          refresh()
          play.selectWork(Math.max(0, Math.ceil(speed.value / 2) - 1))
        }
      }
      play.resetMachine = () => {
        speed.value = 4
        angle = 0
        paused = reduced
        refresh()
      }
      refresh()
      if (v === 0) {
        q('h1').innerHTML = '톱니바퀴가 만든<br>작은 발명품들'
        q('.desc').textContent = '톱니를 쓸어 작품을 넘기거나 회전 속도를 바꿔 보세요.'
        play.selectWork(0)
        preview.hidden = true
      }
    }
  }
})()
