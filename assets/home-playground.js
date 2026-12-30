'use strict'

// Each illustration uses the same 600 × 400 coordinate system on touch and desktop.
window.oddzPlayground = function ({ zone, visual, play, items, key, display, worlds }) {
  const settings = {
    sparkle: ['고래를 톡 누르거나 불빛을 모아 보세요.', '별비 내리기', '고래의 별빛', '반딧불 무리'],
    machine: ['톱니를 밀어 돌리고 레버로 증기를 뿜어 보세요.', '증기 레버', '증기 분출', '최고 속도'],
    'game-water': ['폭포 뒤를 살펴보고 오른쪽 보물상자를 열어 보세요.', '횃불 켜기', '숨은 동굴', '황금 상자'],
    'game-sunset': ['해를 위아래로 끌어 시간을 바꾸고 의뢰서를 펼쳐 보세요.', '의뢰서 펼치기', '별이 뜬 마을', '길드의 편지'],
    bubbles: ['꾹 눌러 방울을 키우고, 떠 있는 방울을 톡 터뜨려 보세요.', '방울 뿜기', '왕방울', '연쇄 팡팡'],
    oz: ['노란 길을 따라 손가락을 움직여 성까지 가 보세요.', '돌풍 부르기', '성에 도착', '꽃잎 회오리'],
    hum: ['빈 곳에 종이꽃을 심고 물을 줘 보세요.', '물 주기', '첫 꽃', '나비 정원'],
    olympus: ['구름을 쓸어 별을 찾고 번개를 그려 보세요.', '번개 그리기', '구름 너머', '천둥의 신'],
    ripple: ['물 위를 빠르게 그어 물수제비를 뜨거나 물고기를 불러 보세요.', '먹이 주기', '물수제비', '물고기 떼'],
    ink: ['빠르게 그으면 가늘게, 천천히 그으면 굵게 번져요.', '낙관 찍기', '첫 붓질', '붉은 낙관'],
    fog: ['창문에 낙서해 보세요. 잠시 뒤 다시 김이 서려요.', '창문 열기', '맑아진 유리', '창밖의 비'],
    sand: ['모래를 쓸어 묻혀 있는 다섯 보물을 찾아보세요.', '모래바람', '첫 발굴', '사막의 보물'],
    magnet: ['자석을 움직이거나 작품을 잡아 던져 보세요.', '밀어내기', '자석에 찰싹', '반대 방향'],
    cloth: ['좌우로 쓸어 바람을 만들고 깃발을 눌러 보세요.', '바람 뒤집기', '강풍', '깃발 뒷면'],
    cinema: ['커튼을 열고, 좌석을 골라 필름을 바꿔 보세요.', '커튼 열기', '첫 상영', '맨 앞줄'],
    amusement: ['관람차를 돌려 보세요. 객실을 누르면 작품을 볼 수 있어요.', '불꽃놀이', '한 바퀴', '밤하늘의 꽃'],
    circus: ['공을 위로 던지고 떨어지기 전에 다시 쳐 보세요.', '공 추가', '첫 저글링', '공 세 개'],
    elements: ['원소 하나를 다른 원소로 끌어 합쳐 보세요.', '조합 도감', '첫 합성', '열 가지 조합'],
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
    let gather = 0
    function stars(p) {
      burst(p.x, p.y, '#fffa99', 55)
      unlock(0)
    }
    return {
      action: () => stars({ x: 330, y: 120 }),
      move: () => { gather = 2 },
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
    return {
      action() {
        steam = 0
        unlock(0)
      },
      draw(dt) {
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
    let cave = false, chest = false, torch = false
    return {
      action() {
        torch = !torch
        action.textContent = torch ? '횃불 끄기' : '횃불 켜기'
      },
      tap(p) {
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
      draw() {
        if (cave) {
          ctx.fillStyle = '#081331ed'
          ctx.beginPath()
          ctx.arc(245, 235, 42, Math.PI, tau)
          ctx.lineTo(287, 284)
          ctx.lineTo(203, 284)
          ctx.fill()
          badge(2, 245, 243)
        }
        if (chest) badge(4, 510, 161)
        if (torch) {
          const light = ctx.createRadialGradient(cursor.x, cursor.y, 10, cursor.x, cursor.y, 150)
          light.addColorStop(0, '#ffdc7777')
          light.addColorStop(1, '#060d2d88')
          ctx.fillStyle = light
          ctx.fillRect(0, 0, 600, 400)
        }
      },
    }
  }
  modes['game-sunset'] = () => {
    let altitude = 135, letter = false
    function open() {
      letter = !letter
      action.textContent = letter ? '의뢰서 접기' : '의뢰서 펼치기'
      if (letter) unlock(1)
    }
    return {
      action: open,
      move(p) {
        if (!down) return
        altitude = clamp(p.y, 40, 285)
        if (altitude > 230) unlock(0)
      },
      tap(p) {
        if (letter) open()
        else play.selectPoint(clamp(Math.round((340 - p.x) / 52), 0, 4))
      },
      draw() {
        ctx.fillStyle = 'rgba(9,14,59,' + clamp((altitude - 85) / 220, 0, .8) + ')'
        ctx.fillRect(0, 0, 600, 400)
        if (altitude > 185) {
          for (let i = 0; i < 32; i++) circle(i * 77 % 600, i * 31 % 106, 1.6, '#fff6c3')
        }
        circle(444, altitude, 24, altitude > 185 ? '#ffefd2' : '#ffcf68')
        if (letter) {
          ctx.fillStyle = '#ffe4ab'
          ctx.fillRect(94, 100, 412, 180)
          const i = Math.max(0, play.currentIndex())
          label('길드 의뢰서', 300, 140, 23, '#95351f')
          badge(i, 300, 193)
          label(display(items[i]), 300, 246, 21, '#482a1b')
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
          const popped = bubbles.filter((b) => distance(hit, b) < hit.r + b.r + 34)
          bubbles = bubbles.filter((b) => !popped.includes(b))
          popped.forEach((b) => burst(b.x, b.y, '#ffd1f7'))
          if (popped.length > 1) unlock(1)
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
        bubbles = bubbles.filter((b) => b.y > -b.r)
        for (const b of bubbles) {
          if (b === growing) {
            b.r = Math.min(105, b.r + dt * 60)
            if (b.r > 79) unlock(0)
          } else if (!reduced) b.y -= dt * 18
          circle(b.x, b.y, b.r, '#f2f7ff38')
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
    let step = 0
    function walk(p) {
      const target = path.findIndex(([x, y]) => Math.hypot(p.x - x, p.y - y) < 45)
      if (target < 0 || target === step) return
      step = target
      choose(step)
      if (step === 4) unlock(0)
    }
    return {
      action() { burst(300, 200, '#ffd6ba', 75); unlock(1) },
      tap: walk,
      move(p) { if (down) walk(p) },
      draw() {
        step = Math.max(0, play.currentIndex())
        path.forEach(([x, y], i) => {
          circle(x, y, 14, '#ffdb6b')
          label(i + 1, x, y, 16, '#543719')
        })
        badge(step, path[step][0], path[step][1] - 32, 30)
      },
    }
  }
  modes.hum = () => {
    const flowers = []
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
        burst(300, 140, '#9cdffc')
      },
      draw(dt) {
        flowers.forEach((p, i) => {
          p.size = Math.min(34, p.size + dt * 3)
          line(p, { x: p.x, y: p.y + p.size * 2 }, '#416734', 4)
          for (let j = 0; j < 6; j++) {
            const a = j * tau / 6
            circle(p.x + Math.sin(a) * p.size, p.y + Math.cos(a) * p.size, p.size * .65,
              ['#ff8c48', '#fff5de', '#ee7079'][i % 3])
          }
          circle(p.x, p.y, p.size * .55, '#ffce45')
        })
        if (flowers.length >= 3) label('🦋', 300 + Math.sin(time) * 110, 125 + Math.cos(time * 3) * 30, 36)
      },
    }
  }

  // Persistent paint layer for brush strokes and erasable surfaces.
  function paintSurface() {
    const sheet = document.createElement('canvas')
    sheet.width = 600
    sheet.height = 400
    const pen = sheet.getContext('2d')
    const sand = key === 'sand', ink = key === 'ink', sky = key === 'olympus'
    const color = sand ? '#cb8645' : sky ? '#f1f2ff' : '#a3b4c9'
    const treasures = [[82, 268], [197, 192], [299, 273], [420, 157], [498, 249]]
    const found = new Set()
    let alternate = false, last = 0, length = 0
    function fill() {
      pen.globalCompositeOperation = 'source-over'
      pen.globalAlpha = sand ? .28 : .78
      pen.clearRect(0, 0, 600, 400)
      pen.fillStyle = color
      if (sky) {
        for (let i = 0; i < 32; i++) {
          pen.beginPath()
          pen.arc(330 + Math.random() * 220, 65 + Math.random() * 55, Math.random() * 45 + 30, 0, tau)
          pen.fill()
        }
      } else pen.fillRect(0, 0, 600, 400)
      if (sand) {
        pen.globalAlpha = .24
        for (let i = 0; i < 4800; i++) {
          pen.fillStyle = i % 2 ? '#ffe1a4' : '#95582c'
          pen.fillRect(Math.random() * 600, Math.random() * 400, 1.4, 1)
        }
      }
      pen.globalAlpha = 1
    }
    if (!ink) fill()
    function brush(p, old) {
      if (!down || alternate && !sky) return
      const speed = distance(p, old)
      length += speed
      last = time
      pen.globalCompositeOperation = ink || alternate ? 'source-over' : 'destination-out'
      pen.lineWidth = ink ? clamp(22 - speed, 3, 19) : alternate ? 5 : 76
      pen.strokeStyle = ink ? '#151311dc' : '#fff8b3'
      pen.lineCap = 'round'
      pen.beginPath()
      pen.moveTo(old.x, old.y)
      pen.lineTo(p.x + .1, p.y)
      pen.stroke()
      if (ink) {
        pen.globalAlpha = .11
        pen.lineWidth *= 1.7
        pen.stroke()
        pen.globalAlpha = 1
        if (length > 90) unlock(0)
      } else if (sand) {
        treasures.forEach(([x, y], i) => {
          if (!found.has(i) && Math.hypot(p.x - x, p.y - y) < 45) {
            found.add(i)
            choose(i)
            unlock(found.size === 5 ? 1 : 0)
            burst(x, y)
          }
        })
      } else if (sky) {
        if (alternate) unlock(1)
        else if (!discoveries.has(key + 0) && distance(p, { x: 428, y: 82 }) < 52) {
          unlock(0)
          choose(4)
        }
      } else if (length > 320) unlock(0)
    }
    return {
      start(p) {
        if (ink && alternate) {
          pen.fillStyle = '#ad241c'
          pen.fillRect(p.x - 22, p.y - 22, 44, 44)
          pen.fillStyle = '#fff6d2'
          pen.font = 'bold 30px serif'
          pen.fillText('印', p.x - 15, p.y + 10)
          unlock(1)
        } else brush(p, p)
      },
      move: brush,
      end() {
        if (sky && alternate) burst(cursor.x, cursor.y)
      },
      action() {
        if (sand) {
          found.clear()
          fill()
          burst(260, 270, '#ffdd97', 88)
          return
        }
        alternate = !alternate
        action.textContent = !alternate ? actionLabel : ink ? '붓으로 그리기' : sky ? '구름 걷기' : '창문 닫기'
        if (key === 'fog' && alternate) unlock(1)
      },
      draw(dt) {
        if (key === 'fog' && !down && time - last > 3 && time - last < 6) {
          pen.globalCompositeOperation = 'source-over'
          pen.fillStyle = color
          pen.globalAlpha = Math.min(.02, dt * .5)
          pen.fillRect(0, 0, 600, 400)
          pen.globalAlpha = 1
        }
        if (!(key === 'fog' && alternate)) ctx.drawImage(sheet, 0, 0)
        if (sand) treasures.forEach(([x, y], i) => {
          if (found.has(i)) badge(i, x, y)
          else label('✧', x, y, 25, '#ffe29c')
        })
        if (key === 'fog') {
          for (let i = 0; i < 62; i++) {
            const x = i * 137 % 600, y = (i * 83 + time * (30 + i)) % 410
            line({ x, y }, { x: x - 2, y: y + 13 }, '#ebf7ff9c', 1.5)
          }
        }
      },
    }
  }
  for (const theme of ['ink', 'fog', 'sand', 'olympus']) modes[theme] = paintSurface

  modes.ripple = () => {
    const rings = []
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
        for (const ring of rings) {
          ring.age += dt
          if (ring.age <= 0) continue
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
    const balls = items.map((_, i) => ({ x: 105 * i + 90, y: i % 2 ? 140 : 250, vx: 0, vy: 0 }))
    return {
      action() {
        polarity *= -1
        action.textContent = polarity < 0 ? '끌어당기기' : '밀어내기'
        if (polarity < 0) unlock(1)
      },
      start(p) { held = balls.find((b) => distance(p, b) < 38) },
      move(p, old) {
        if (!held) return
        held.x = p.x
        held.y = p.y
        held.vx = (p.x - old.x) * 30
        held.vy = (p.y - old.y) * 30
      },
      end() {
        if (held) choose(balls.indexOf(held))
        held = null
      },
      draw(dt) {
        balls.forEach((b, i) => {
          if (b !== held) {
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
    let wind = 0, direction = 1
    const flipped = new Set()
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
        wind *= Math.exp(-dt * 1.3)
        line({ x: 0, y: 84 }, { x: 600, y: 150 }, '#463925', 3)
        items.forEach((item, i) => {
          const x = 80 + i * 110, y = 84 + x * .11
          ctx.save()
          ctx.translate(x, y)
          ctx.transform(1, .11, wind / 140 + .1 * Math.sin(time * 3 + i), 1, 0, 0)
          ctx.fillStyle = ['#f4c153', '#bb4950', '#386494', '#fdf0c7', '#55887d'][i]
          ctx.beginPath()
          ctx.moveTo(-40, 0)
          ctx.lineTo(40, 0)
          ctx.lineTo(34, 109)
          ctx.lineTo(0, 90)
          ctx.lineTo(-36, 109)
          ctx.fill()
          if (flipped.has(i)) badge(i, 0, 47)
          else label(item.no, 0, 47, 17, '#152138')
          ctx.restore()
        })
      },
    }
  }
  modes.cinema = () => {
    let open = false, width = 1, seat = -1
    function toggle() {
      open = !open
      action.textContent = open ? '커튼 닫기' : '커튼 열기'
      if (open) unlock(0)
    }
    return {
      action: toggle,
      selected(i) {
        seat = i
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
    function fireworks() {
      burst(156, 135, '#ff91c3', 55)
      burst(333, 96, '#ffe6a8', 48)
      burst(390, 245, '#87f8fc', 48)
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
        const i = items.findIndex((_, i) => distance(position(i), p) < 40)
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
        if (travel >= tau) unlock(0)
        ctx.strokeStyle = '#ffdc98'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.arc(center.x, center.y, 116, 0, tau)
        ctx.stroke()
        items.forEach((_, i) => {
          const p = position(i)
          line(center, p, '#ffe79c', 2)
          badge(i, p.x, p.y, 31)
        })
        circle(center.x, center.y, 9, '#fff9bb')
      },
    }
  }
  modes.circus = () => {
    const balls = []
    let held
    function add() {
      if (balls.length === 5) return tell('공을 다시 쳐서 띄워 보세요.')
      balls.push({ x: 170 + balls.length * 64, y: 300, vx: 0, vy: -510 })
      if (balls.length >= 3) unlock(1)
    }
    add()
    return {
      action: add,
      start(p) { held = balls.find((b) => distance(p, b) < 52) },
      move(p, old) {
        if (held) {
          held.x = p.x
          held.y = p.y
          held.vx = clamp((p.x - old.x) * 20, -300, 300)
        }
      },
      end() {
        if (!held) return
        held.vy = -600
        choose(balls.indexOf(held))
        held = null
        unlock(0)
      },
      draw(dt) {
        balls.forEach((ball, i) => {
          if (ball !== held) {
            ball.vy += dt * 720
            ball.y += dt * ball.vy
            ball.x += dt * ball.vx
            if (ball.y > 330) {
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
    let source = 0, result = -1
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
        const target = nearest(p)
        play.selectPoint(target)
        if (source === target) return
        const pair = [source, target].sort((a, b) => a - b).map((i) => elements[i]).join(' + ')
        result = recipes.indexOf(pair)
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
          ctx.fillStyle = '#091b32d9'
          ctx.fillRect(155, 326, 290, 54)
          label(combinations[result], 300, 353, 25, '#fff4b7')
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
    else if (['sparkle', 'game-water', 'cinema'].includes(key) &&
      Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(cursor.y - down.y)) {
      const arrows = zone.querySelectorAll('.scene-nav button, .pad button')
      arrows[dx > 0 ? 0 : arrows.length - 1].click()
    }
    activity.end?.(cursor)
    down = null
  }
  canvas.onpointercancel = () => {
    if (down && ['bubbles', 'magnet', 'circus'].includes(key)) activity.end?.(cursor)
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
  play.addEventListener('selectwork', (event) => activity.selected?.(event.detail))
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
