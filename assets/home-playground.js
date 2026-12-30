'use strict'

// Each illustration uses the same 600 × 400 coordinate system on touch and desktop.
window.oddzPlayground = function ({ zone, visual, play, items, key, display, worlds }) {
  const settings = {
    sparkle: ['고래 위의 별 다섯 개를 손끝으로 이어 보세요.', '별비 내리기', '고래의 별빛', '반딧불 무리'],
    machine: ['톱니를 밀어 돌리고 레버로 증기를 뿜어 보세요.', '증기 레버', '증기 분출', '최고 속도'],
    'game-water': ['횃불을 켜고 숨은 수정 세 개를 찾으세요. 폭포 뒤와 보물상자도 살펴보세요.', '횃불 켜기', '숨은 동굴', '황금 상자'],
    'game-sunset': ['해를 끌어 밤을 만들거나 의뢰서의 도장을 꾹 눌러 수락하세요.', '의뢰서 펼치기', '별이 뜬 마을', '길드의 편지'],
    bubbles: ['꾹 눌러 방울을 키우고, 떠 있는 방울을 톡 터뜨려 보세요.', '방울 뿜기', '왕방울', '연쇄 팡팡'],
    oz: ['노란 길을 따라 손가락을 움직여 성까지 가 보세요.', '돌풍 부르기', '성에 도착', '꽃잎 회오리'],
    hum: ['빈 곳에 종이꽃을 심고 물을 줘 보세요.', '물 주기', '첫 꽃', '나비 정원'],
    olympus: ['구름을 옮겨 별을 찾고, 꾹 눌렀다 놓아 번개를 내리세요.', '천둥 부르기', '구름 너머', '천둥의 신'],
    ripple: ['연잎을 향해 물수제비를 뜨면 꽃이 피어요.', '먹이 주기', '물수제비', '물고기 떼'],
    ink: ['빠르게 그으면 가늘게, 천천히 그으면 굵게 번져요.', '낙관 찍기', '첫 붓질', '붉은 낙관'],
    fog: ['창을 닦거나 빗방울을 끌어 합쳐 보세요. 큰 방울은 아래로 흘러요.', '창문 열기', '맑아진 유리', '창밖의 비'],
    sand: ['탐지기의 고리가 작아지는 곳을 꾹 눌러 유물을 발굴하세요.', '모래바람', '첫 발굴', '사막의 보물'],
    magnet: ['작품을 위쪽 자석 홈에 끼워 보세요. 다시 끌면 빠져요.', '밀어내기', '자석에 찰싹', '반대 방향'],
    cloth: ['좌우로 쓸어 바람개비를 돌리세요. 깃발을 누르면 뒤집혀요.', '바람 뒤집기', '강풍', '깃발 뒷면'],
    cinema: ['커튼을 열고, 좌석을 골라 필름을 바꿔 보세요.', '커튼 열기', '첫 상영', '맨 앞줄'],
    amusement: ['관람차를 돌려 보세요. 객실을 누르면 작품을 볼 수 있어요.', '불꽃놀이', '한 바퀴', '밤하늘의 꽃'],
    circus: ['공을 띄우고 바닥에 닿기 전에 세 번 연속 쳐 보세요.', '공 추가', '첫 저글링', '공 세 개'],
    elements: ['두 원소를 합친 뒤 아래 결과에 원소를 하나 더 끌어 놓으세요.', '조합 도감', '첫 합성', '열 가지 조합'],
  }
  const [hint, actionLabel] = settings[key]
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const land = visual.querySelector('.land') || visual
  const tools = document.createElement('div')
  tools.className = 'play-tools'
  tools.innerHTML = '<button class="play-action"></button><button class="discoveries"></button>' +
    '<button class="sound" aria-pressed="false">소리 끔</button><button title="놀이 초기화" aria-label="놀이 초기화">↺</button>'
  const [action, book, sound, reset] = tools.children
  action.textContent = actionLabel
  zone.querySelector('.desc').textContent = hint
  zone.querySelector('.interact').before(tools)
  const notice = document.createElement('div')
  notice.className = 'play-notice'
  notice.setAttribute('role', 'status')
  visual.append(notice)
  const journal = document.createElement('dialog')
  journal.className = 'work-dialog play-journal'
  journal.innerHTML = '<form method="dialog"><strong>발견 도감</strong><button aria-label="닫기">×</button></form><div></div>'
  zone.append(journal)
  const discoveries = new Set()
  try {
    for (const id of JSON.parse(localStorage.getItem('oddz-discoveries') || '[]')) discoveries.add(id)
  } catch {}
  function updateBook() {
    const count = [0, 1].filter((index) => discoveries.has(key + index)).length
    book.textContent = '발견 ' + count + '/2'
  }
  updateBook()
  const combinations = ['수증기', '모닥불', '불꽃 회오리', '플라스마', '새싹', '소용돌이', '뇌우', '꽃가루', '빛나는 나무', '번개 폭풍']
  const elements = ['불', '물', '풀', '바람', '전기']
  const recipes = []
  elements.forEach((element, i) => {
    elements.slice(i + 1).forEach((other) => recipes.push(element + ' + ' + other))
  })
  function openBook(mixes) {
    journal.querySelector('strong').textContent = mixes ? '원소 조합 도감' : '발견 도감'
    journal.querySelector('div').innerHTML = mixes
      ? recipes.map((pair, i) => '<p>' + pair + ' → ' + (discoveries.has('mix' + i) ? combinations[i] : '?') + '</p>').join('')
      : worlds.map((world) => {
          const entries = settings[world.key].slice(2).map((name, i) =>
            discoveries.has(world.key + i) ? '✦ ' + name : '◇ ?')
          return '<p><b>' + world.name + '</b> ' + entries.join('　') + '</p>'
        }).join('')
    journal.showModal()
  }
  book.onclick = () => openBook(false)
  let audio
  sound.onclick = () => {
    if (!audio) audio = new AudioContext()
    audio.resume()
    const on = sound.getAttribute('aria-pressed') !== 'true'
    sound.setAttribute('aria-pressed', on)
    sound.textContent = on ? '소리 켬' : '소리 끔'
    tone()
  }
  function tone() {
    if (!audio || sound.getAttribute('aria-pressed') !== 'true') return
    const oscillator = audio.createOscillator()
    const volume = audio.createGain()
    const now = audio.currentTime
    const pitch = 220 + worlds.findIndex((world) => world.key === key) * 31
    oscillator.frequency.setValueAtTime(pitch, now)
    oscillator.frequency.exponentialRampToValueAtTime(pitch * .47, now + .14)
    volume.gain.setValueAtTime(.055, now)
    volume.gain.exponentialRampToValueAtTime(.0001, now + .16)
    oscillator.connect(volume).connect(audio.destination)
    oscillator.start()
    oscillator.stop(now + .17)
  }
  let timer
  function tell(message) {
    const preview = visual.querySelector('.art-preview')
    if (preview) preview.hidden = true
    notice.textContent = message
    clearTimeout(timer)
    timer = setTimeout(() => (notice.textContent = ''), 2100)
  }
  function remember(id) {
    discoveries.add(id)
    try { localStorage.setItem('oddz-discoveries', JSON.stringify([...discoveries])) } catch {}
    updateBook()
  }
  function unlock(index) {
    if (discoveries.has(key + index)) return
    remember(key + index)
    tell('✦ ' + settings[key][index + 2] + ' 발견')
  }
  const canvas = document.createElement('canvas')
  canvas.className = 'playground'
  canvas.width = 1200
  canvas.height = 800
  canvas.setAttribute('aria-label', hint)
  land.append(canvas)
  const ctx = canvas.getContext('2d')
  ctx.scale(2, 2)
  const hour = new Date().getHours()
  if (hour < 6 || hour >= 19) land.classList.add('after-dark')
  const icons = items.map((item) => {
    const img = new Image()
    img.src = item.icon
    return img
  })
  const tau = Math.PI * 2
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value))
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  function circle(x, y, r, color) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    ctx.fill()
  }
  function line(a, b, color, width) {
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.strokeStyle = color
    ctx.lineCap = 'round'
    ctx.lineWidth = width
    ctx.stroke()
  }
  function label(text, x, y, size = 24, color = 'white') {
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + size + 'px Paperlogy, sans-serif'
    ctx.fillText(text, x, y)
  }
  function badge(i, x, y, size = 38) {
    circle(x, y, size * .67, '#15172edb')
    const image = icons[i]
    if (image.naturalWidth) ctx.drawImage(image, x - size / 2, y - size / 2, size, size)
  }
  function choose(i) {
    play.choose(i)
    tone()
  }
  let particles = []
  function burst(x, y, color = '#ffdf83', count = 24) {
    if (reduced) return
    for (let i = 0; i < count; i++) {
      const a = i / count * tau
      const speed = 45 + Math.random() * 135
      particles.push({ x, y, dx: Math.cos(a) * speed, dy: Math.sin(a) * speed, age: 0, color })
    }
    particles = particles.slice(-200)
  }
  let cursor = { x: 300, y: 200 }
  let down = null
  let time = 0
  let activity
  const modes = {}

  modes.sparkle = () => {
    const bugs = Array.from({ length: 28 }, () => ({ x: Math.random() * 600, y: Math.random() * 400 }))
    let gather = 0, shower = 0
    const starsOnWhale = [[95, 104], [188, 130], [286, 123], [399, 93], [501, 66]]
    const trail = []
    function connect(p) {
      const i = starsOnWhale.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < 36)
      if (i < 0 || trail.includes(i)) return
      trail.push(i)
      tone()
      if (trail.length === starsOnWhale.length) {
        stars(p)
        tell('고래자리 완성 ✦')
      }
    }
    function stars(p) {
      shower = 2.5
      burst(p.x, p.y, '#fffa99', 12)
      unlock(0)
    }
    return {
      action: () => stars({ x: 330, y: 120 }),
      start(p) {
        if (trail.length === starsOnWhale.length) trail.length = 0
        connect(p)
      },
      move(p) {
        gather = 2
        if (down) connect(p)
      },
      get tracing() { return trail.length > 1 },
      tap(p) {
        if (p.y < 170) {
          stars(p)
          if (!reduced) land.animate([
            { backgroundPosition: '0.3% 0.3%' },
            { backgroundPosition: '1.8% 1.8%' },
            { backgroundPosition: '0.3% 0.3%' },
          ], 1400)
        }
        gather = 3
        choose(Math.min(4, Math.floor(p.x / 120)))
      },
      draw(dt) {
        gather -= dt
        for (let j = 1; j < trail.length; j++) {
          const [x, y] = starsOnWhale[trail[j - 1]]
          const [tx, ty] = starsOnWhale[trail[j]]
          line({ x, y }, { x: tx, y: ty }, '#fff6b8ed', 2)
        }
        starsOnWhale.forEach(([x, y], i) => {
          ctx.shadowColor = '#ffdd6e'
          ctx.shadowBlur = 12
          label('✦', x, y, trail.includes(i) ? 36 : 23, trail.includes(i) ? '#ffec7c' : '#fffefa')
        })
        ctx.shadowBlur = 0
        if (shower > 0) {
          shower -= dt
          for (let i = 0; i < 28; i++) {
            const t = (2.5 - shower - i * .045) / 1.15
            if (t < 0 || t > 1) continue
            const x = i * 133 % 690 - t * 130
            const y = 15 + t * t * 360
            line({ x, y }, { x: x + 12, y: y - 24 * t }, '#f9e58f99', 1.5)
            circle(x, y, 2.6, '#fff7b4')
          }
        }
        let caught = 0
        ctx.shadowColor = '#fff081'
        ctx.shadowBlur = 16
        bugs.forEach((bug, i) => {
          const a = time * .9 + i * 7
          const radius = 18 + i * 2
          if (gather > 0) {
            bug.x += (cursor.x + Math.cos(a) * radius - bug.x) * dt * 3
            bug.y += (cursor.y + Math.sin(a) * radius - bug.y) * dt * 3
            if (distance(cursor, bug) < 78) caught++
          } else if (!reduced) {
            bug.x += Math.sin(a) * dt * 27
            bug.y += Math.cos(a * .8) * dt * 21
          }
          circle(bug.x, bug.y, 2 + Math.sin(a), '#fffdb0')
        })
        if (caught > 21) unlock(1)
      },
    }
  }
  modes.machine = () => {
    let steam = 3
    const speed = zone.querySelector('.speed input')
    return {
      action() {
        steam = 0
        unlock(0)
      },
      draw(dt) {
        const running = !document.body.classList.contains('stopped')
        for (let i = 0; i < 5; i++) {
          const lit = running && i * 2 < Number(speed.value)
          ctx.shadowBlur = lit ? 18 : 0
          ctx.shadowColor = '#ffb331'
          circle(400 + i * 25, 358, 9, '#27201b')
          circle(400 + i * 25, 358, 5, lit ? '#ffd068' : '#604632')
        }
        ctx.shadowBlur = 0
        if (steam > 2.5) return
        steam += dt
        for (let i = 0; i < 18; i++) {
          const age = steam - i * .045
          if (age < 0 || age > 1.7) continue
          const x = 165 + Math.sin(i * 3.5) * 21 * age
          const y = 330 - age * (reduced ? 40 : 145)
          const radius = 14 + 54 * age
          const puff = ctx.createRadialGradient(x, y, 0, x, y, radius)
          puff.addColorStop(0, 'rgba(242,248,255,' + .26 * (1 - age / 1.7) + ')')
          puff.addColorStop(1, 'rgba(242,248,255,0)')
          circle(x, y, radius, puff)
        }
      },
    }
  }
  if (key === 'machine') {
    const speed = zone.querySelector('.speed input')
    speed.addEventListener('input', () => {
      if (speed.value === '10') unlock(1)
    })
  }
  modes['game-water'] = () => {
    let cave = false, chest = false, torch = false, falling = 0
    const gems = [{ x: 87, y: 170 }, { x: 361, y: 121 }, { x: 424, y: 310 }]
    function findGem(p) {
      if (!torch) return
      const gem = gems.find((g) => !g.found && distance(p, g) < 40)
      if (!gem) return
      gem.found = true
      burst(gem.x, gem.y, '#88faff', 15)
      tone()
      const count = gems.filter((g) => g.found).length
      if (count === gems.length) {
        cave = true
        unlock(0)
        play.selectPoint(2)
        tell('수정 세 개로 비밀 통로가 열렸어요!')
      } else tell('수정 ' + count + ' / 3')
    }
    return {
      action() {
        torch = !torch
        action.textContent = torch ? '횃불 끄기' : '횃불 켜기'
      },
      get tracing() { return torch },
      start: findGem,
      move(p) { if (down) findGem(p) },
      tap(p) {
        if (torch && gems.some((g) => distance(p, g) < 40)) return
        if (p.x > 450 && p.y < 260) {
          chest = true
          burst(510, 190)
          unlock(1)
          play.selectPoint(4)
        } else if (Math.abs(p.x - 240) < 70) {
          cave = !cave
          unlock(0)
          play.selectPoint(2)
        } else play.selectPoint(p.x < 140 ? 0 : p.x < 290 ? 1 : 3)
      },
      draw(dt) {
        if (!reduced) falling += dt
        for (let i = 0; i < 40; i++) {
          const x = 199 + i * 23 % 80
          const y = (falling * (170 + i * 4) + 73 * i) % 242 + 50
          ctx.fillStyle = '#adffff99'
          ctx.fillRect(x, y, 3, i % 3 * 5 + 7)
        }
        if (cave) {
          ctx.fillStyle = '#081331ed'
          ctx.beginPath()
          ctx.arc(245, 235, 42, Math.PI, tau)
          ctx.lineTo(287, 284)
          ctx.lineTo(203, 284)
          ctx.fill()
          badge(2, 245, 243)
        }
        if (chest) {
          ctx.fillStyle = '#411527'
          ctx.fillRect(480, 182, 60, 23)
          ctx.strokeStyle = '#ffbf44'
          ctx.lineWidth = 4
          ctx.strokeRect(480, 182, 60, 23)
          for (let i = 0; i < 7; i++) {
            const phase = (falling + i / 7) % 1
            circle(510 + Math.sin(i * 4) * 41 * phase, 195 - 86 * phase * (2 - phase), 4, '#ffde52')
          }
          badge(4, 510, 161)
        }
        if (torch) {
          const light = ctx.createRadialGradient(cursor.x, cursor.y, 10, cursor.x, cursor.y, 150)
          light.addColorStop(0, '#ffdc7777')
          light.addColorStop(1, '#060d2d88')
          ctx.fillStyle = light
          ctx.fillRect(0, 0, 600, 400)
          for (const gem of gems) {
            if (gem.found) continue
            const near = distance(gem, cursor) < 146
            ctx.shadowBlur = 14
            ctx.shadowColor = '#64fcff'
            label(near ? '◆' : '✧', gem.x, gem.y, near ? 36 : 22, '#9dfaff')
          }
          ctx.shadowBlur = 0
          gems.forEach((gem, i) => label(gem.found ? '◆' : '◇', 470 + i * 38, 42, 27, '#9dfaff'))
        }
      },
    }
  }
  modes['game-sunset'] = () => {
    let altitude = 135, letter = false, signing = false, progress = 0
    const accepted = new Set()
    const current = () => Math.max(0, play.currentIndex())
    const seal = { x: 445, y: 244 }
    function open() {
      letter = !letter
      action.textContent = letter ? '의뢰서 접기' : '의뢰서 펼치기'
      if (letter) unlock(1)
    }
    return {
      action: open,
      start(p) {
        signing = letter && distance(p, seal) < 47
        progress = 0
      },
      move(p) {
        if (letter) {
          if (distance(p, seal) > 48) signing = false
          return
        }
        if (!down) return
        altitude = clamp(p.y, 40, 285)
        if (altitude > 230) unlock(0)
      },
      tap(p) {
        if (letter && distance(p, seal) < 47) return
        if (letter) open()
        else play.selectPoint(clamp(Math.round((340 - p.x) / 52), 0, 4))
      },
      draw(dt) {
        if (down && signing && !accepted.has(current())) {
          progress += dt
          if (progress >= .6) {
            accepted.add(current())
            tone()
            tell('의뢰 수락 · ' + accepted.size + ' / 5')
          }
        }
        ctx.fillStyle = 'rgba(9,14,59,' + clamp((altitude - 85) / 220, 0, .8) + ')'
        ctx.fillRect(0, 0, 600, 400)
        if (altitude > 185) {
          for (let i = 0; i < 32; i++) circle(i * 77 % 600, i * 31 % 106, 1.6, '#fff6c3')
        }
        const night = altitude > 185
        circle(444, night ? 320 - altitude : altitude, 24, night ? '#ffefd2' : '#ffcf68')
        if (night) {
          ctx.shadowBlur = 16
          ctx.shadowColor = '#ffb128'
          for (const [x, y] of [[108, 214], [184, 150], [222, 210], [322, 157]]) {
            ctx.fillStyle = '#ffda6f'
            ctx.fillRect(x, y, 10, 14)
          }
          ctx.shadowBlur = 0
        }
        if (letter) {
          ctx.fillStyle = '#ffe4ab'
          ctx.fillRect(94, 100, 412, 180)
          const i = Math.max(0, play.currentIndex())
          label('길드 의뢰서', 300, 140, 23, '#95351f')
          badge(i, 300, 193)
          label(display(items[i]), 266, 246, 20, '#482a1b')
          circle(seal.x, seal.y, 30, accepted.has(i) ? '#326446' : '#a12b23')
          label(accepted.has(i) ? '✓' : '꾹', seal.x, seal.y, 23, '#ffe3a8')
          if (down && signing) {
            ctx.beginPath()
            ctx.arc(seal.x, seal.y, 34, -Math.PI / 2, tau * Math.min(1, progress / .6) - Math.PI / 2)
            ctx.strokeStyle = '#b36b21'
            ctx.lineWidth = 4
            ctx.stroke()
          }
        }
      },
    }
  }
  modes.bubbles = () => {
    let bubbles = []
    function add(x, y, r) {
      bubbles.push({ x, y, r, i: bubbles.length % 5 })
      if (bubbles.length > 24) bubbles.shift()
    }
    function spray() {
      for (let i = 0; i < 7; i++) add(95 + i * 65, 265 + Math.sin(i) * 24, 30)
    }
    spray()
    let growing
    return {
      action: spray,
      start(p) {
        const hit = bubbles.find((b) => distance(b, p) < b.r)
        if (hit) {
          hit.delay = 0
          choose(hit.i)
        } else {
          add(p.x, p.y, 16)
          growing = bubbles.at(-1)
        }
      },
      end() {
        if (!growing) return
        const other = bubbles.find((b) => b !== growing && distance(b, growing) < growing.r + b.r)
        if (other) {
          growing.r = Math.min(115, Math.hypot(growing.r, other.r))
          bubbles.splice(bubbles.indexOf(other), 1)
        }
        growing = null
      },
      draw(dt) {
        bubbles = bubbles.filter((b) => {
          if (b.delay === undefined) return b.y > -b.r
          b.delay -= dt
          if (b.delay > 0) return true
          for (const neighbor of bubbles) {
            if (neighbor.delay !== undefined || neighbor === growing) continue
            if (distance(b, neighbor) < b.r + neighbor.r + 34) {
              neighbor.delay = .16
              unlock(1)
            }
          }
          burst(b.x, b.y, '#ffd1f7', 12)
          return false
        })
        for (const b of bubbles) {
          if (b === growing) {
            b.r = Math.min(105, b.r + dt * 60)
            if (b.r > 79) unlock(0)
          } else if (!reduced) b.y -= dt * 18
          const sheen = ctx.createLinearGradient(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r)
          sheen.addColorStop(0, '#fcf5ffbe')
          sheen.addColorStop(.35, '#a1ffff28')
          sheen.addColorStop(.7, '#ff9bea4d')
          sheen.addColorStop(1, '#ffe8a9ce')
          circle(b.x, b.y, b.r, sheen)
          ctx.strokeStyle = '#fefcff'
          ctx.lineWidth = 2
          ctx.stroke()
          circle(b.x - b.r * .35, b.y - b.r * .52, b.r * .13, '#fff')
        }
      },
    }
  }
  modes.oz = () => {
    const path = [[195, 352], [306, 320], [367, 265], [330, 222], [469, 131]]
    let step = 0, whirlwind = 0
    const traveler = { x: path[0][0], y: path[0][1] }
    function walk(p) {
      const target = path.findIndex(([x, y]) => Math.hypot(p.x - x, p.y - y) < 45)
      if (target < 0 || target === step) return
      step = target
      choose(step)
      if (step === 4) unlock(0)
    }
    return {
      action() {
        whirlwind = 3
        unlock(1)
      },
      tap: walk,
      move(p) { if (down) walk(p) },
      draw(dt) {
        step = Math.max(0, play.currentIndex())
        traveler.x += (path[step][0] - traveler.x) * Math.min(1, dt * 8)
        traveler.y += (path[step][1] - traveler.y) * Math.min(1, dt * 8)
        if (whirlwind > 0) {
          whirlwind -= dt
          for (let i = 0; i < 80; i++) {
            const h = (i / 80 + 3 - whirlwind) % 1
            const a = i * 2.4 + whirlwind * 7
            ctx.fillStyle = ['#ffd590', '#fff1da', '#ff919b'][i % 3]
            ctx.beginPath()
            ctx.ellipse(traveler.x + Math.cos(a) * (24 + h * 140),
              traveler.y - h * 220 + Math.sin(a) * 17, 8, 3, a, 0, tau)
            ctx.fill()
          }
        }
        path.forEach(([x, y], i) => {
          circle(x, y, 14, '#ffdb6b')
          label(i + 1, x, y, 16, '#543719')
        })
        badge(step, traveler.x, traveler.y - 32, 30)
      },
    }
  }
  modes.hum = () => {
    const flowers = []
    let watering = 0
    return {
      tap(p) {
        if (flowers.length === 20) flowers.shift()
        flowers.push({ ...p, size: 4 })
        choose((flowers.length - 1) % 5)
        unlock(0)
      },
      action() {
        if (!flowers.length) return tell('먼저 빈 곳에 꽃을 심어 보세요.')
        flowers.forEach((p) => { p.size = Math.min(34, p.size + 12) })
        if (flowers.length >= 3) unlock(1)
        watering = 1.3
      },
      draw(dt) {
        watering -= dt
        flowers.forEach((p, i) => {
          if (watering > 0) {
            for (let j = 0; j < 6; j++) {
              const t = (1.3 - watering + j / 6) % 1
              const x = p.x + j * 8 - 20
              const y = p.y - 105 + t * t * 105
              line({ x, y }, { x, y: y + 8 }, '#90dfff', 3)
            }
          }
          p.size = Math.min(34, p.size + dt * 3)
          line(p, { x: p.x, y: p.y + p.size * 2 }, '#416734', 4)
          for (let j = 0; j < 6; j++) {
            const a = j * tau / 6
            ctx.save()
            ctx.translate(p.x, p.y)
            ctx.rotate(a)
            ctx.scale(p.size, p.size)
            ctx.fillStyle = ['#ff8c48', '#fff5de', '#ee7079'][i % 3]
            ctx.beginPath()
            ctx.moveTo(0, 0)
            ctx.lineTo(-.63, -1)
            ctx.lineTo(0, -1.8)
            ctx.lineTo(.63, -1)
            ctx.fill()
            ctx.fillStyle = '#863a272f'
            ctx.beginPath()
            ctx.moveTo(0, 0)
            ctx.lineTo(0, -1.8)
            ctx.lineTo(.63, -1)
            ctx.fill()
            ctx.restore()
          }
          circle(p.x, p.y, p.size * .55, '#ffce45')
        })
        if (flowers.length >= 3) label('🦋', 300 + Math.sin(time) * 110, 125 + Math.cos(time * 3) * 30, 36)
      },
    }
  }

  function paper() {
    const sheet = document.createElement('canvas')
    sheet.width = 600
    sheet.height = 400
    return sheet.getContext('2d')
  }

  modes.ink = () => {
    const pen = paper()
    const blooms = []
    let stamp = false, length = 0, last = 0
    function brush(p, old) {
      if (!down || stamp) return
      const now = performance.now()
      const span = distance(p, old)
      const speed = span / Math.max(8, now - last)
      last = now
      length += span
      const size = clamp(17 / (1 + speed * 2), 2, 16)
      pen.lineCap = 'round'
      pen.lineWidth = size
      pen.strokeStyle = '#171715da'
      pen.beginPath()
      pen.moveTo(old.x, old.y)
      pen.lineTo(p.x + .1, p.y)
      pen.stroke()
      blooms.push({ ...p, size, age: 0 })
      if (length > 90) unlock(0)
    }
    return {
      action() {
        stamp = !stamp
        action.textContent = stamp ? '붓으로 그리기' : actionLabel
      },
      start(p) {
        if (!stamp) return brush(p, p)
        pen.save()
        pen.translate(p.x, p.y)
        pen.rotate(-.1)
        pen.strokeStyle = pen.fillStyle = '#9f231dda'
        pen.lineWidth = 3
        pen.strokeRect(-24, -24, 48, 48)
        pen.fillRect(-20, -20, 40, 40)
        pen.fillStyle = '#fff1d5'
        pen.font = 'bold 30px serif'
        pen.fillText('印', -15, 10)
        pen.restore()
        unlock(1)
      },
      move: brush,
      draw(dt) {
        for (const b of blooms) {
          b.age += dt
          pen.fillStyle = '#17171308'
          pen.beginPath()
          pen.arc(b.x, b.y, b.size * (.45 + Math.sqrt(b.age) * .7), 0, tau)
          pen.fill()
        }
        while (blooms.length && blooms[0].age > .8) blooms.shift()
        ctx.drawImage(pen.canvas, 0, 0)
      },
    }
  }

  modes.fog = () => {
    const pane = paper()
    pane.fillStyle = '#a3b4c9a1'
    pane.fillRect(0, 0, 600, 400)
    const drops = Array.from({ length: 46 }, () => ({
      x: Math.random() * 600, y: Math.random() * 400, r: 3 + Math.random() * 6,
    }))
    let open = false, slide = 0, held, idle = 0, wiped = 0
    function wipe(a, b, width) {
      pane.globalCompositeOperation = 'destination-out'
      pane.lineCap = 'round'
      pane.lineWidth = width
      pane.beginPath()
      pane.moveTo(a.x, a.y)
      pane.lineTo(b.x + .1, b.y)
      pane.stroke()
    }
    function rainTop(d) {
      d.x = Math.random() * 600
      d.y = -Math.random() * 120
      d.r = 3 + Math.random() * 5
    }
    return {
      action() {
        open = !open
        action.textContent = open ? '창문 닫기' : actionLabel
        if (open) unlock(1)
      },
      start(p) {
        if (open) return
        held = drops.find((d) => distance(d, p) < d.r + 9)
        if (!held) wipe(p, p, 50)
        idle = 0
      },
      move(p, old) {
        if (!down || open) return
        if (held) {
          held.x = p.x
          held.y = p.y
        }
        wipe(old, p, held ? held.r * 2 : 50)
        wiped += distance(old, p)
        if (wiped > 300) unlock(0)
      },
      end() { held = null },
      draw(dt) {
        slide += ((open ? 1 : 0) - slide) * Math.min(1, dt * 6)
        if (!down) idle += dt
        if (idle > 2 && idle < 7) {
          pane.globalCompositeOperation = 'source-over'
          pane.fillStyle = 'rgba(163,180,201,' + dt * .22 + ')'
          pane.fillRect(0, 0, 600, 400)
        }
        ctx.save()
        ctx.translate(-slide * 586, 0)
        ctx.drawImage(pane.canvas, 0, 0)
        ctx.fillStyle = '#263444'
        ctx.fillRect(586, 0, 14, 400)
        ctx.fillStyle = '#b1bcc4'
        ctx.fillRect(569, 158, 10, 72)
        for (const d of drops) {
          if (d !== held && !reduced) {
            const old = { ...d }
            d.y += dt * (d.r > 10 ? d.r * 11 : d.r)
            if (d.r > 10) wipe(old, d, d.r * 1.65)
            if (d.y > 420) rainTop(d)
          }
          for (const other of drops) {
            if (d === other || other === held || other.y < 0 || distance(d, other) > d.r + other.r) continue
            d.r = Math.min(23, Math.hypot(d.r, other.r))
            rainTop(other)
          }
          circle(d.x, d.y, d.r, '#162a4655')
          ctx.strokeStyle = '#eefaffb0'
          ctx.lineWidth = 1
          ctx.stroke()
          circle(d.x - d.r * .3, d.y - d.r * .4, d.r * .25, '#fcffff')
        }
        ctx.restore()
        if (open) {
          for (let i = 0; i < 55; i++) {
            const x = (i * 179 - time * 130 % 650 + 650) % 650
            const y = (i * 97 + time * 380) % 430
            line({ x, y }, { x: x - 12, y: y + 31 }, '#e0efff99', 1.5)
          }
        }
      },
    }
  }

  modes.sand = () => {
    const relics = [[89, 273], [185, 173], [300, 290], [414, 155], [495, 260]]
      .map(([x, y]) => ({ x: x + Math.random() * 40 - 20, y, depth: 1 }))
    let wind = 0
    return {
      action() {
        wind = 2
        for (const relic of relics) {
          if (relic.depth > 0) relic.depth = 1
        }
      },
      draw(dt) {
        const ranges = relics.map((r) => r.depth ? distance(r, cursor) : Infinity)
        const range = Math.min(...ranges)
        const nearest = ranges.indexOf(range)
        if (range < Infinity) {
          const target = relics[nearest]
          const close = range < 48
          const radius = clamp(range * .6, 23, 86)
          if (close && down) {
            target.depth = Math.max(0, target.depth - dt * 1.5)
            if (!target.depth) {
              choose(nearest)
              unlock(relics.every((r) => !r.depth) ? 1 : 0)
            }
          }
          ctx.strokeStyle = close ? '#e1ff98' : '#ffedbc'
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.arc(cursor.x, cursor.y, radius, 0, tau)
          ctx.stroke()
          if (close) {
            ctx.beginPath()
            ctx.arc(cursor.x, cursor.y, radius + 6, -Math.PI / 2, tau * (1 - target.depth) - Math.PI / 2)
            ctx.lineWidth = 5
            ctx.stroke()
          }
          const bearing = Math.atan2(target.y - cursor.y, target.x - cursor.x)
          circle(cursor.x + Math.cos(bearing) * radius, cursor.y + Math.sin(bearing) * radius, 6, '#fff09f')
        }
        relics.forEach((r, i) => {
          if (r.depth === 0) badge(i, r.x, r.y)
          else {
            label('✦', r.x, r.y, 13 + 5 * Math.sin(time * 3 + i), '#ffefbc')
            if (r.depth < 1) {
              ctx.fillStyle = '#5624109e'
              ctx.beginPath()
              ctx.ellipse(r.x, r.y, 25 * (1 - r.depth), 15 * (1 - r.depth), 0, 0, tau)
              ctx.fill()
            }
          }
        })
        if (wind > 0) {
          wind -= dt
          ctx.globalAlpha = Math.max(0, Math.sin(wind * Math.PI / 2))
          for (let i = 0; i < 190; i++) {
            const x = (i * 137 + (2 - wind) * 630) % 690
            const y = 126 + i * 53 % 270 + 20 * Math.sin(x / 80 + i)
            line({ x, y }, { x: x - 60, y: y + 10 }, '#ffdf9b99', 1 + i % 4)
          }
        }
      },
    }
  }

  modes.olympus = () => {
    const cloud = { x: 426, y: 96 }
    let charge = 0, flash = 0, bolt = []
    function strike() {
      const index = clamp(Math.floor(cloud.x / 120), 0, 4)
      bolt = [{ x: cloud.x, y: cloud.y }]
      for (let i = 1; i < 10; i++) {
        bolt.push({ x: cloud.x + Math.random() * 52 - 26, y: cloud.y + i * 22 })
      }
      flash = .65
      choose(index)
      unlock(1)
    }
    return {
      action: strike,
      start(p) {
        cloud.x = p.x
        charge = 0
        if (Math.abs(cloud.x - 426) > 110) unlock(0)
      },
      move(p) {
        if (!down) return
        cloud.x = p.x
        cloud.y = clamp(p.y, 64, 158)
        if (Math.abs(p.x - 426) > 110) unlock(0)
      },
      end() {
        if (charge >= .55) strike()
        charge = 0
      },
      draw(dt) {
        if (down) charge += dt
        const storm = charge > .5 || flash > 0
        if (storm) {
          ctx.fillStyle = '#07174155'
          ctx.fillRect(0, 0, 600, 400)
        }
        for (let i = 0; i < 9; i++) {
          const x = cloud.x + (i - 4) * 21
          const y = cloud.y + Math.sin(i * 2.1) * 10
          const gradient = ctx.createLinearGradient(x, y - 38, x, y + 35)
          gradient.addColorStop(0, storm ? '#969fc3' : '#fff9e9')
          gradient.addColorStop(1, storm ? '#34416b' : '#aebee5')
          circle(x, y, 25 + 15 * Math.sin(i * .38), gradient)
        }
        if (down) label(storm ? '⚡' : Math.floor(charge / .55 * 100) + '%', cloud.x, cloud.y, 23, '#23325e')
        if (flash > 0) {
          ctx.globalAlpha = Math.min(1, flash * 3)
          ctx.shadowBlur = 20
          ctx.shadowColor = '#ffea80'
          for (let i = 1; i < bolt.length; i++) line(bolt[i - 1], bolt[i], '#fffcdc', 5)
          flash -= dt
        }
      },
    }
  }

  modes.ripple = () => {
    const rings = []
    const pads = [{ x: 103, y: 125 }, { x: 283, y: 250 }, { x: 488, y: 148 }]
    let feed = 0
    const fish = Array.from({ length: 6 }, (_, i) => ({ x: i * 96, y: 220 + (i % 3) * 40 }))
    function skip(p) {
      const dx = p.x - down.x, dy = p.y - down.y
      const count = Math.min(6, Math.floor(Math.hypot(dx, dy) / 55) + 1)
      for (let i = 0; i < count; i++) {
        const t = count === 1 ? 1 : i / (count - 1)
        rings.push({ x: down.x + dx * t, y: down.y + dy * t, age: -i * .14 })
      }
      if (count >= 3) unlock(0)
      choose((count - 1) % 5)
    }
    return {
      action() { feed = 4; unlock(1) },
      end: skip,
      draw(dt) {
        feed -= dt
        if (feed > 0) {
          for (let j = 0; j < 18; j++) {
            circle(300 + Math.sin(j * 5) * j * 3, 200 + Math.cos(j * 5) * j * 2, feed * .95, '#f0b35a')
          }
        }
        fish.forEach((f, i) => {
          const x = feed > 0 ? 300 : cursor.x
          const y = feed > 0 ? 200 : cursor.y
          const a = Math.atan2(y + Math.cos(i + time) * 60 - f.y, x + Math.sin(i + time) * 80 - f.x)
          f.x += Math.cos(a) * dt * (feed > 0 ? 155 : 45)
          f.y += Math.sin(a) * dt * (feed > 0 ? 155 : 45)
          ctx.save()
          ctx.translate(f.x, f.y)
          ctx.rotate(a)
          ctx.fillStyle = i % 2 ? '#f17d34cc' : '#fae0b1ce'
          ctx.beginPath()
          ctx.ellipse(0, 0, 17, 6, 0, 0, tau)
          ctx.moveTo(-12, 0)
          ctx.lineTo(-24, -7)
          ctx.lineTo(-24, 7)
          ctx.fill()
          ctx.restore()
        })
        for (const pad of pads) {
          ctx.beginPath()
          ctx.ellipse(pad.x, pad.y, 42, 21, -.18, .18, tau - .28)
          ctx.lineTo(pad.x, pad.y)
          ctx.fillStyle = '#598959'
          ctx.fill()
          ctx.strokeStyle = '#bad886'
          ctx.lineWidth = 2
          ctx.stroke()
          if (pad.flower) {
            pad.flower = Math.min(1, pad.flower + dt * 2.5)
            for (let i = 0; i < 7; i++) {
              const a = i * tau / 7
              ctx.beginPath()
              ctx.ellipse(pad.x + Math.cos(a) * 10, pad.y - 9 + Math.sin(a) * 8,
                15 * pad.flower, 7 * pad.flower, a, 0, tau)
              ctx.fillStyle = i % 2 ? '#ffb5c7' : '#fff1f1'
              ctx.fill()
            }
            circle(pad.x, pad.y - 9, 6 * pad.flower, '#ffe285')
          }
        }
        for (const [index, ring] of rings.entries()) {
          ring.age += dt
          if (ring.age <= 0) continue
          if (!ring.landed) {
            ring.landed = true
            const hit = pads.find((pad) => !pad.flower && distance(pad, ring) < 48)
            if (hit) {
              hit.flower = .01
              tone()
              if (pads.every((pad) => pad.flower)) tell('연꽃 세 송이가 모두 피었어요.')
            }
          }
          const next = rings[index + 1]
          if (next && ring.age < .14 && next.age < 0) {
            const t = ring.age / .14
            const x = ring.x + (next.x - ring.x) * t
            const y = ring.y + (next.y - ring.y) * t - 23 * Math.sin(t * Math.PI)
            circle(x, y, 6, '#535552')
          }
          ctx.beginPath()
          ctx.ellipse(ring.x, ring.y, 88 * ring.age, 34 * ring.age, 0, 0, tau)
          ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, 1 - ring.age) + ')'
          ctx.lineWidth = 3
          ctx.stroke()
        }
        while (rings.length && rings[0].age > 1) rings.shift()
      },
    }
  }
  modes.magnet = () => {
    let polarity = 1, held
    const sockets = items.map((_, i) => ({ x: 84 + i * 108, y: 55, ball: null }))
    const balls = items.map((_, i) => ({ x: 105 * i + 90, y: i % 2 ? 140 : 250, vx: 0, vy: 0 }))
    return {
      action() {
        polarity *= -1
        action.textContent = polarity < 0 ? '끌어당기기' : '밀어내기'
        if (polarity < 0) unlock(1)
      },
      start(p) {
        held = balls.find((b) => distance(p, b) < 38)
        if (held?.socket) {
          held.socket.ball = null
          held.socket = null
        }
      },
      move(p, old) {
        if (!held) return
        held.x = p.x
        held.y = p.y
        held.vx = (p.x - old.x) * 30
        held.vy = (p.y - old.y) * 30
      },
      end(p) {
        if (!held) return
        choose(balls.indexOf(held))
        const socket = sockets.find((slot) => !slot.ball && distance(p, slot) < 50)
        if (socket && distance(down, p) > 8) {
          socket.ball = held
          Object.assign(held, { x: socket.x, y: socket.y, vx: 0, vy: 0, socket })
          if (sockets.every((item) => item.ball)) tell('다섯 작품을 모두 고정했어요.')
        }
        held = null
      },
      cancel() { held = null },
      draw(dt) {
        for (const socket of sockets) {
          const active = held && !socket.ball && distance(held, socket) < 50
          circle(socket.x, socket.y, 33, active ? '#94eac3' : '#141d29cc')
          ctx.strokeStyle = socket.ball ? '#96ffd3' : '#e4ebfa99'
          ctx.lineWidth = 3
          ctx.stroke()
          if (!socket.ball) label('+', socket.x, socket.y, 26, '#f7fbff')
        }
        ctx.strokeStyle = polarity > 0 ? '#ffc1ab83' : '#a2dcff91'
        ctx.lineWidth = 1.5
        ctx.setLineDash([6, 7])
        ctx.lineDashOffset = -time * 32 * polarity
        for (const ball of balls) {
          if (ball.socket) continue
          ctx.beginPath()
          ctx.moveTo(ball.x, ball.y)
          ctx.quadraticCurveTo(cursor.x, ball.y, cursor.x, cursor.y)
          ctx.stroke()
        }
        ctx.setLineDash([])
        balls.forEach((b, i) => {
          if (b !== held && !b.socket) {
            const d = Math.max(28, distance(cursor, b))
            if (d < 41 && polarity > 0) unlock(0)
            const force = polarity * Math.min(1200, 9000000 / d ** 2)
            b.vx += (cursor.x - b.x) / d * force * dt
            b.vy += (cursor.y - b.y) / d * force * dt
            for (const other of balls) {
              const gap = distance(other, b)
              if (gap > 0 && gap < 55) {
                const impulse = (55 - gap) * dt * 120 / gap
                b.vx += (b.x - other.x) * impulse
                b.vy += (b.y - other.y) * impulse
              }
            }
            b.vx *= Math.exp(-1.7 * dt)
            b.vy *= Math.exp(-1.7 * dt)
            b.x += b.vx * dt
            b.y += b.vy * dt
            if (b.x < 28 || b.x > 572) b.vx *= -.85
            if (b.y < 28 || b.y > 372) b.vy *= -.85
            b.x = clamp(b.x, 28, 572)
            b.y = clamp(b.y, 28, 372)
          }
          badge(i, b.x, b.y)
        })
        circle(cursor.x, cursor.y, 16, polarity > 0 ? '#bc2834' : '#2062ae')
        label(polarity > 0 ? '+' : '−', cursor.x, cursor.y)
      },
    }
  }

  modes.cloth = () => {
    let wind = 0, direction = 1, rotation = 0, momentum = 0, turns = 0
    const flipped = new Set()
    const folds = items.map(() => ({ offset: 0, velocity: 0, face: 1 }))
    return {
      action() { direction *= -1; wind = direction * 60 },
      move(p, old) {
        wind = clamp(wind + (p.x - old.x) * .65, -92, 92)
        if (Math.abs(wind) > 65) unlock(0)
      },
      tap(p) {
        const i = clamp(Math.round((p.x - 80) / 110), 0, 4)
        if (flipped.has(i)) flipped.delete(i)
        else flipped.add(i)
        choose(i)
        unlock(1)
      },
      draw(dt) {
        momentum += (wind * .24 - momentum) * Math.min(1, dt * 3.2)
        rotation += momentum * dt
        turns += Math.abs(momentum * dt) / tau
        line({ x: 306, y: 310 }, { x: 306, y: 405 }, '#563b2b', 7)
        ctx.save()
        ctx.translate(306, 310)
        ctx.rotate(rotation)
        for (const color of ['#c85445', '#ffc960', '#34678b', '#f6f3d1']) {
          ctx.rotate(Math.PI / 2)
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.lineTo(-42, -49)
          ctx.lineTo(10, -54)
          ctx.lineTo(17, -25)
          ctx.fillStyle = color
          ctx.fill()
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.lineTo(10, -54)
          ctx.lineTo(17, -25)
          ctx.fillStyle = '#21171347'
          ctx.fill()
        }
        circle(0, 0, 8, '#ffe49f')
        ctx.restore()
        if (turns >= 1) {
          ctx.fillStyle = '#12223cdd'
          ctx.fillRect(358, 291, 102, 38)
          label(Math.floor(turns) + '바퀴', 409, 310, 19)
        }
        wind *= Math.exp(-dt * 1.3)
        line({ x: 0, y: 84 }, { x: 600, y: 150 }, '#463925', 3)
        items.forEach((item, i) => {
          const x = 80 + i * 110, y = 84 + x * .11
          ctx.save()
          ctx.translate(x, y)
          const fold = folds[i]
          fold.velocity += (wind * .75 - fold.offset) * dt * 44
          fold.velocity *= Math.exp(-dt * 5)
          fold.offset += fold.velocity * dt
          fold.face += ((flipped.has(i) ? -1 : 1) - fold.face) * Math.min(1, dt * 9)
          ctx.transform(Math.max(.04, Math.abs(fold.face)), .11,
            fold.offset / 128 + .1 * Math.sin(time * 3 + i), 1, 0, 0)
          ctx.fillStyle = ['#f4c153', '#bb4950', '#386494', '#fdf0c7', '#55887d'][i]
          ctx.beginPath()
          ctx.moveTo(-40, 0)
          ctx.lineTo(40, 0)
          const flutter = Math.sin(time * 4 + i) * (5 + Math.abs(fold.offset) * .16)
          ctx.quadraticCurveTo(32 - flutter, 57, 34 + flutter, 109)
          ctx.lineTo(flutter, 90)
          ctx.lineTo(-36 + flutter, 109)
          ctx.quadraticCurveTo(-42 - flutter, 57, -40, 0)
          ctx.fill()
          if (fold.face < 0) badge(i, 0, 47)
          else label(item.no, 0, 47, 17, '#152138')
          ctx.restore()
        })
      },
    }
  }
  modes.cinema = () => {
    let open = false, width = 1, seat = -1, reel = 0
    function toggle() {
      open = !open
      if (open) reel = .9
      action.textContent = open ? '커튼 닫기' : '커튼 열기'
      if (open) unlock(0)
    }
    return {
      action: toggle,
      selected(i) {
        seat = i
        reel = .9
        if (!open) toggle()
      },
      tap(p) {
        if (p.y < 268 || !open) toggle()
        else {
          seat = clamp(Math.floor(p.x / 120), 0, 4)
          choose(seat)
          if (p.y < 320) unlock(1)
        }
      },
      draw(dt) {
        width += ((open ? .04 : 1) - width) * Math.min(1, dt * 7)
        if (open) {
          ctx.fillStyle = '#09031766'
          ctx.fillRect(0, 0, 600, 68)
          ctx.fillRect(0, 68, 223, 158)
          ctx.fillRect(468, 68, 132, 158)
          ctx.fillRect(0, 226, 600, 174)
          const beam = ctx.createLinearGradient(0, 160, 470, 135)
          beam.addColorStop(0, '#ffe8b846')
          beam.addColorStop(1, '#fffdde08')
          ctx.fillStyle = beam
          ctx.beginPath()
          ctx.moveTo(0, 142)
          ctx.lineTo(463, 70)
          ctx.lineTo(463, 220)
          ctx.fill()
          if (reel > 0) {
            reel -= dt
            ctx.fillStyle = '#e7d6ae'
            ctx.fillRect(223, 74, 245, 150)
            ctx.strokeStyle = '#443d35'
            ctx.beginPath()
            ctx.arc(346, 149, 60, 0, tau)
            ctx.stroke()
            line({ x: 346, y: 149 }, { x: 346 + 60 * Math.sin(reel * 7), y: 149 - 60 * Math.cos(reel * 7) }, '#705443', 2)
            label(Math.max(1, Math.ceil(reel * 3)), 346, 149, 67, '#372e29')
          }
        }
        const gradient = ctx.createLinearGradient(0, 0, 600, 0)
        for (let i = 0; i <= 32; i++) gradient.addColorStop(i / 32, i % 2 ? '#4a0918' : '#ac2434')
        ctx.fillStyle = gradient
        ctx.fillRect(190, 55, 155 * width, 186)
        ctx.fillRect(500 - 155 * width, 55, 155 * width, 186)
        if (open) items.forEach((_, i) => {
          const x = i * 120 + 60
          circle(x, 300, 19, seat === i ? '#fbc65c' : '#170e1cde')
          label('A' + (i + 1), x, 300, 17, seat === i ? '#211421' : '#ffeacc')
        })
      },
    }
  }
  modes.amusement = () => {
    let angle = 0, velocity = 0, travel = 0, previous = 0
    const center = { x: 466, y: 181 }
    function position(i) {
      const a = angle + Math.PI / 2 + i * tau / 5
      return { x: center.x + Math.cos(a) * 116, y: center.y + Math.sin(a) * 116 }
    }
    const rockets = []
    function fireworks() {
      rockets.length = 0
      for (let i = 0; i < 5; i++) {
        rockets.push({ x: 90 + (i * 127) % 335, y: 72 + i * 49 % 150, age: -i * .37,
          color: ['#ff91c3', '#ffe6a8', '#87f8fc'][i % 3] })
      }
      unlock(1)
    }
    return {
      action: fireworks,
      selected(i) {
        if (previous === i) return
        velocity = 0
        previous = i
        angle += Math.atan2(Math.sin(-i * tau / 5 - angle), Math.cos(-i * tau / 5 - angle))
      },
      start() { velocity = 0 },
      move(p, old) {
        if (!down) return
        const delta = Math.atan2(p.y - center.y, p.x - center.x) - Math.atan2(old.y - center.y, old.x - center.x)
        const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
        angle += turn
        travel += Math.abs(turn)
        velocity = clamp(turn * 36, -8, 8)
      },
      tap(p) {
        const i = items.findIndex((_, i) => {
          const anchor = position(i)
          return Math.hypot(anchor.x + velocity * 1.9 - p.x, anchor.y + 19 - p.y) < 40
        })
        if (i >= 0) {
          angle = -i * tau / 5
          previous = i
          choose(i)
        } else velocity = 4
      },
      draw(dt) {
        if (!down) {
          angle += velocity * dt
          travel += Math.abs(velocity * dt)
          velocity *= Math.exp(-1.35 * dt)
          if (Math.abs(velocity) < .3) {
            const step = Math.round(-angle * 5 / tau)
            angle += (-step * tau / 5 - angle) * Math.min(1, dt * 7)
            const i = (step % 5 + 5) % 5
            if (previous !== i) {
              previous = i
              choose(i)
            }
          }
        }
        for (const rocket of rockets) {
          if (rocket.age >= .75) continue
          rocket.age += dt
          if (rocket.age < 0) continue
          const t = Math.min(1, rocket.age / .75)
          const y = 358 - (358 - rocket.y) * t * (2 - t)
          line({ x: rocket.x, y: y + 29 * (1 - t) }, { x: rocket.x, y }, rocket.color, 3)
          if (t === 1) burst(rocket.x, rocket.y, rocket.color, 46)
        }
        if (travel >= tau) unlock(0)
        ctx.strokeStyle = '#ffdc98'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(center.x, center.y, 116, 0, tau)
        ctx.stroke()
        items.forEach((_, i) => {
          const p = position(i)
          line(center, p, '#ffe79c', 2)
          const swing = velocity * 1.9
          line(p, { x: p.x + swing, y: p.y + 19 }, '#ffeab0', 3)
          badge(i, p.x + swing, p.y + 19, 31)
          circle(p.x, p.y, 4, '#fff4bf')
        })
        circle(center.x, center.y, 9, '#fff9bb')
      },
    }
  }
  modes.circus = () => {
    const balls = []
    let held, streak = 0, applause = 0
    function add() {
      if (balls.length === 5) return tell('공을 다시 쳐서 띄워 보세요.')
      balls.push({ x: 170 + balls.length * 64, y: 300, vx: 0, vy: -510 })
      if (balls.length >= 3) unlock(1)
    }
    add()
    return {
      action: add,
      start(p) {
        held = balls.find((b) => distance(p, b) < 52)
      },
      move(p, old) {
        if (held) {
          held.x = p.x
          held.y = p.y
          held.vx = clamp((p.x - old.x) * 20, -300, 300)
        }
      },
      end() {
        if (!held) return
        streak = held.y < 305 ? streak + 1 : 1
        if (streak % 3 === 0) {
          applause = 2
          tell('연속 ' + streak + '회! 브라보!')
        }
        held.vy = -600
        choose(balls.indexOf(held))
        held = null
        unlock(0)
      },
      draw(dt) {
        if (applause > 0) {
          applause -= dt
          for (let i = 0; i < 60; i++) {
            ctx.fillStyle = ['#ffca5c', '#ee5188', '#74f6fa'][i % 3]
            ctx.fillRect((i * 73 + 28 * Math.sin(i + applause * 5)) % 600,
              (2 - applause) * 290 - i * 3, 8, Math.cos(i + applause * 6) * 14)
          }
        }
        if (streak) label('× ' + streak, 524, 44, 28, '#ffe596')
        balls.forEach((ball, i) => {
          if (ball !== held) {
            ball.vy += dt * 720
            ball.y += dt * ball.vy
            ball.x += dt * ball.vx
            if (ball.y > 330) {
              if (ball.vy > 200) streak = 0
              ball.y = 330
              ball.vy *= -.7
            }
            if (ball.y < 27) { ball.y = 27; ball.vy = Math.abs(ball.vy) }
            if (ball.x < 32 || ball.x > 568) ball.vx *= -1
            ball.x = clamp(ball.x, 32, 568)
          }
          circle(ball.x, ball.y, 29, ['#e24340', '#367ce5', '#ffc341', '#40b880', '#975edd'][i])
          circle(ball.x - 10, ball.y - 11, 7, '#ffffff99')
        })
      },
    }
  }
  modes.elements = () => {
    const positions = [106, 194, 299, 412, 487]
    const colors = ['#ff8954', '#65caff', '#aff663', '#bcfff9', '#d59aff']
    const nearest = (p) => positions.reduce((a, x, i) =>
      Math.abs(x - p.x) < Math.abs(positions[a] - p.x) ? i : a, 0)
    let source = 0, result = -1, fusion = ''
    const thirdStage = ['태양 불꽃', '무지개', '꽃의 숲', '별바람', '오로라']
    const effects = ['#e1faff', '#ff843c', '#ffbe63', '#ff89f5', '#94eb77', '#a7f3ff', '#b395ff', '#ffe273', '#9bff9d', '#9fb7ff']
    const bonus = window.ODDZ_PROJECTS.find((item) => item.id === 'pj-30')
    const reward = document.createElement('a')
    reward.className = 'mix-reward'
    reward.hidden = true
    reward.textContent = '✦ 숨은 작품 · ' + display(bonus) + ' ↗'
    reward.href = bonus.app
    reward.target = '_blank'
    reward.rel = 'noopener'
    tools.after(reward)
    return {
      action: () => openBook(true),
      start(p) { source = nearest(p) },
      end(p) {
        if (result >= 0 && down.y < 315 && p.y >= 315 && p.x > 120 && p.x < 480) {
          fusion = thirdStage[source]
          play.selectPoint(source)
          tell(combinations[result] + ' + ' + elements[source] + ' → ' + fusion)
          tone()
          return
        }
        const target = nearest(p)
        play.selectPoint(target)
        if (source === target) return
        const pair = [source, target].sort((a, b) => a - b).map((i) => elements[i]).join(' + ')
        result = recipes.indexOf(pair)
        fusion = ''
        remember('mix' + result)
        reward.hidden = result !== 4
        unlock(0)
        if (recipes.every((_, i) => discoveries.has('mix' + i))) unlock(1)
        tell(pair + ' → ' + combinations[result])
        burst(p.x, p.y, colors[source], 50)
        burst(p.x, p.y, colors[target], 50)
        tone()
      },
      draw() {
        if (down) {
          line({ x: positions[source], y: 224 }, cursor, colors[source], 6)
          circle(cursor.x, cursor.y, 22, colors[source])
        }
        if (result >= 0) {
          const hue = effects[result]
          if ([2, 5, 7].includes(result)) {
            ctx.strokeStyle = hue
            ctx.lineWidth = 2
            for (let i = 0; i < 18; i++) {
              ctx.beginPath()
              ctx.ellipse(300 + Math.sin(time * 2 + i * .25) * 25, 306 - i * 12,
                26 + i * 6, 10, -.12, time * 4 + i, time * 4 + i + Math.PI)
              ctx.stroke()
            }
          }
          const aura = ctx.createLinearGradient(0, 0, 0, 400)
          aura.addColorStop(0, hue + '10')
          aura.addColorStop(1, hue + '80')
          ctx.fillStyle = aura
          ctx.fillRect(0, 0, 600, 400)
          for (let i = 0; i < 24; i++) {
            const phase = (time * .35 + i * .173) % 1
            const x = (i * 137) % 600 + Math.sin(phase * 6 + i) * 25
            const y = 360 - phase * 340
            if (result === 6 || result === 9) {
              line({ x, y: 380 - y }, { x: x - 6, y: 405 - y }, hue, 2)
            } else if (result === 4 || result === 8) {
              line({ x, y: 345 }, { x, y: 345 - 4 * i }, '#6bb45e', 3)
              circle(x, 345 - 4 * i, 6 + phase * 4, hue)
            } else {
              ctx.globalAlpha = Math.sin(phase * Math.PI) * .55
              circle(x, y, result === 0 ? 25 * phase : 3 + phase * 6, hue)
              ctx.globalAlpha = 1
            }
          }
          if (fusion) {
            const stage = thirdStage.indexOf(fusion)
            if (stage === 1) {
              for (let i = 0; i < 6; i++) {
                ctx.beginPath()
                ctx.arc(300, 296, 235 - i * 10, Math.PI, tau)
                ctx.lineWidth = 9
                ctx.strokeStyle = 'hsla(' + i * 47 + ',92%,72%,.75)'
                ctx.stroke()
              }
            } else if (stage === 4) {
              for (let i = 0; i < 100; i++) {
                const x = i * 6
                const y = 70 + Math.sin(i / 12 + time) * 25
                const gradient = ctx.createLinearGradient(x, y, x, y + 160)
                gradient.addColorStop(0, 'hsla(' + (150 + i) + ',90%,65%,.77)')
                gradient.addColorStop(1, 'transparent')
                ctx.fillStyle = gradient
                ctx.fillRect(x, y, 6, 160)
              }
            } else {
              for (let i = 0; i < 30; i++) {
                const a = time + i * tau / 30
                if (stage === 0) {
                  const r = 97 + Math.sin(time * 6 + i) * 29
                  line({ x: 300, y: 179 }, { x: 300 + r * Math.cos(a), y: 179 + r * Math.sin(a) }, '#ffbd48', 5)
                } else if (stage === 2) {
                  label('✿', i * 73 % 600, 290 + Math.sin(i * 3 + time) * 32, 28, i % 2 ? '#fff3ee' : '#ffb6ce')
                } else {
                  label('✦', (i * 183 + time * 95) % 600, 145 + 90 * Math.sin(a), 20, '#fff9d5')
                }
              }
            }
          }
          ctx.fillStyle = '#091b32d9'
          ctx.fillRect(155, 326, 290, 54)
          label(fusion || combinations[result], 300, 353, 25, '#fff4b7')
        }
      },
    }
  }

  function point(e) {
    const box = canvas.getBoundingClientRect()
    return { x: clamp((e.clientX - box.left) * 600 / box.width, 0, 600),
      y: clamp((e.clientY - box.top) * 400 / box.height, 0, 400) }
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button) return
    canvas.setPointerCapture(e.pointerId)
    down = cursor = point(e)
    activity.start?.(cursor)
  }
  canvas.onpointermove = (e) => {
    if (!e.isPrimary) return
    const old = cursor
    cursor = point(e)
    activity.move?.(cursor, old)
  }
  canvas.onpointerup = (e) => {
    if (!e.isPrimary || !down) return
    cursor = point(e)
    const dx = cursor.x - down.x
    if (distance(down, cursor) < 12) activity.tap?.(cursor)
    else if (!activity.tracing && ['sparkle', 'game-water', 'cinema'].includes(key) &&
      Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(cursor.y - down.y)) {
      const arrows = zone.querySelectorAll('.scene-nav button, .pad button')
      arrows[dx > 0 ? 0 : arrows.length - 1].click()
    }
    activity.end?.(cursor)
    down = null
  }
  canvas.onpointercancel = () => {
    activity.cancel?.()
    if (down && ['bubbles', 'circus', 'fog'].includes(key)) activity.end?.(cursor)
    down = null
  }
  canvas.onclick = (e) => e.stopPropagation()
  function restart() {
    particles = []
    down = null
    action.textContent = actionLabel
    zone.querySelector('.mix-reward')?.remove()
    activity = modes[key]()
  }
  restart()
  play.addEventListener('selectwork', (event) => {
    activity.selected?.(event.detail)
    if (notice.textContent) visual.querySelector('.art-preview').hidden = true
  })
  action.onclick = () => {
    activity.action()
    tone()
  }
  reset.onclick = () => {
    if (key === 'machine') play.resetMachine()
    if (play.resetMap) play.resetMap()
    if (key === 'oz' && land.classList.contains('green')) zone.querySelector('.wear').click()
    play.querySelectorAll('.caught').forEach((button) => button.classList.remove('caught'))
    if (!play.resetMap) play.selectWork(0)
    restart()
    tell('놀이를 처음으로 되돌렸어요.')
  }
  let last = 0, frame
  function draw(now) {
    if (last && now - last < 30) {
      frame = requestAnimationFrame(draw)
      return
    }
    const dt = last ? Math.min(.06, (now - last) / 1000) : 0
    last = now
    if (!reduced || down) time += dt
    ctx.clearRect(0, 0, 600, 400)
    ctx.save()
    activity.draw(dt)
    ctx.restore()
    particles = particles.filter((p) => {
      p.age += dt
      p.x += p.dx * dt
      p.y += p.dy * dt
      p.dy += dt * 140
      ctx.globalAlpha = Math.max(0, 1 - p.age)
      circle(p.x, p.y, 3, p.color)
      return p.age < 1
    })
    ctx.globalAlpha = 1
    frame = requestAnimationFrame(draw)
  }
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) {
      last = 0
      frame = requestAnimationFrame(draw)
    }
  }).observe(land)
}
