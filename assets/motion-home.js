'use strict'
// Scope the interactive gallery to its own styles; keep the full project catalog below it.
window.oddzMotionHome = function ({ worlds, initial, hero, link }) {
  const host = document.createElement('div')
  host.id = 'motion-home'
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = /* HTML */ `<link rel="stylesheet" href="/assets/motion-home.css?v=20270101-1" />
    <main id="top">
      <header>
        <strong>odd<em>z</em></strong>
        <nav aria-label="주 메뉴">
          <a href="#work">프로젝트</a><a id="journal">개발일지</a><a id="legacy">기존 놀이</a
          ><a href="#contact">연락</a>
        </nav>
        <div class="tools">
          <select aria-label="테마 고르기"></select
          ><button id="pause" aria-label="모션 정지">Ⅱ</button>
        </div>
      </header>
      <section>
        <div class="copy">
          <div class="chapter"></div>
          <h1></h1>
          <p></p>
          <div class="actions">
            <a class="cta" href="#works">채집함 열기 <span>↓</span></a>
            <div class="pager">
              <button aria-label="이전 테마">‹</button>
              <div class="count"></div>
              <button aria-label="다음 테마">›</button>
            </div>
          </div>
        </div>
        <div class="stage">
          <button class="frame">
            <span class="art"></span><canvas width="900" height="600" aria-hidden="true"></canvas>
          </button>
          <div class="guide"><span id="hint"></span><button id="pick" hidden></button></div>
        </div>
      </section>
      <div class="bar" id="works">
        <h2>오늘의 채집함</h2>
        <button id="random"><span>⤨</span>　무작위로 뽑기</button>
      </div>
      <div class="filters">
        <div id="scopes" role="group" aria-label="작품 범위">
          <button aria-pressed="true">이 테마</button><button aria-pressed="false">전체</button
          ><button aria-pressed="false">★ 보관함</button>
        </div>
        <input type="search" placeholder="작품 검색" aria-label="작품 검색" />
      </div>
      <div class="list"></div>
      <p id="empty" role="status"></p>
      <footer><span id="summary" aria-live="polite"></span><a href="#top">맨 위로 ↑</a></footer>
    </main>
    <dialog aria-labelledby="title">
      <div class="row">
        <button id="save" aria-pressed="false">☆ 보관</button><button id="close">닫기 ✕</button>
      </div>
      <img alt="" />
      <h2 id="title"></h2>
      <p></p>
      <div class="row">
        <div class="pager">
          <button id="prev" aria-label="이전 작품">‹</button><small></small
          ><button id="next" aria-label="다음 작품">›</button>
        </div>
        <div class="links"><a>상세 보기 ↗</a><a id="launch">실행 ↗</a></div>
      </div>
    </dialog> `
  const theme = worlds[initial]
  root.querySelector('#legacy').href = location.pathname + '?view=explore'
  root.querySelector('#journal').href = '/journal/index.html?theme=' + theme.key
  for (const id of ['works', 'top']) {
    root.querySelector('a[href="#' + id + '"]').onclick = (e) => {
      e.preventDefault()
      root.getElementById(id).scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
    }
  }
  let stopScene = () => {},
    restartScene
  function mountScene(id, group, slot, dream, works) {
    stopScene()
    restartScene = () => mountScene(id, group, slot, dream, works)
    const frame = $('.frame'),
      canvas = $('canvas'),
      c = canvas.getContext('2d'),
      pick = $('#pick')
    // Keep scene order aligned with the worlds in home-scenes.js. Coordinates use a 360 × 240 stage.
    const hints = [
      '빛을 모을 곳을 짚어 반딧불이를 불러 보세요',
      '좌우로 밀어 맞물린 톱니를 돌려 보세요',
      '폭포를 눌러 물길 뒤 수정을 찾아보세요',
      '마을을 눌러 길드의 의뢰서를 펼쳐 보세요',
      '떠오르는 비눗방울을 하나씩 터뜨려 보세요',
      '길을 누를 때마다 발자국이 성으로 향해요',
      '빈 곳을 눌러 종이꽃을 피워 보세요',
      '계단을 따라 오른쪽으로 밀어 별을 밝혀 보세요',
      '수면을 톡톡 두드려 물결을 겹쳐 보세요',
      '손끝으로 산수화에 먹선을 그어 보세요',
      '유리창을 문질러 밤거리를 밝혀 보세요',
      '모래를 쓸어 숨은 보석을 발굴해 보세요',
      '자석을 움직여 쇳가루를 끌어당겨 보세요',
      '좌우로 쓸어 바람의 방향을 바꿔 보세요',
      '스크린을 누르면 다음 작품이 상영돼요',
      '관람차를 힘껏 밀고 멈출 때를 기다려 보세요',
      '공이 떨어질 때 눌러 다시 띄워 보세요',
      '다섯 원소 중 하나를 골라 힘을 깨워 보세요',
    ]
    frame.setAttribute('aria-label', hints[id])
    $('#hint').textContent = still ? '모션이 꺼져 있어요' : hints[id]
    pick.hidden = true
    frame.style.touchAction = [9, 10, 11, 12].includes(id) ? 'pinch-zoom' : 'pan-y pinch-zoom'
    frame.style.cursor = [1, 7, 13, 15].includes(id)
      ? 'ew-resize'
      : [4, 14, 17].includes(id)
        ? 'pointer'
        : 'crosshair'
    c.setTransform(2.5, 0, 0, 2.5, 0, 0)
    const clear = () => c.clearRect(0, 0, 360, 240)
    clear()
    if (still) {
      frame.style.touchAction = 'pan-y'
      return
    }
    const { sin, cos, PI, hypot, min, max, abs, exp } = Math,
      T = 2 * PI
    const clamp = (n, m = 1) => max(0, min(m, n)),
      dist = (a, b) => hypot(a.x - b.x, a.y - b.y)
    const layer = () => {
      const el = document.createElement('canvas')
      el.width = 900
      el.height = 600
      const ctx = el.getContext('2d')
      ctx.scale(2.5, 2.5)
      return ctx
    }
    const src = layer(),
      ink = [9, 10, 11].includes(id) ? layer() : null,
      photo = new Image()
    let dead = false,
      raf = 0,
      time = 0,
      last = 0,
      down = false,
      point = { x: 180, y: 120 },
      step = -1,
      start = -10,
      velocity = 0,
      angle = 0,
      level = 0,
      trail = [],
      count = 0
    const age = () => time - start
    const show = (i) => {
      const p = works[(i + 5) % 5]
      pick.hidden = false
      pick.textContent = p.name.split(' · ')[0] + ' ↗'
      pick.onclick = () => {
        scope = 0
        search.value = ''
        refresh()
        details(works.indexOf(p))
      }
    }
    const dot = (x, y, r, color, ry = r) => {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, y, r, ry, 0, 0, T)
      c.fill()
    }
    const line = (points, color, width = 1) => {
      c.beginPath()
      points.forEach(([x, y]) => c.lineTo(x, y))
      c.strokeStyle = color
      c.lineWidth = width
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.stroke()
    }
    const halo = (x, y, r, color = '#fff5ac') => {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, color)
      g.addColorStop(1, color + '00')
      dot(x, y, r, g)
    }
    const label = (s, x, y, size, color = '#fff6ce') => {
      c.font = 'bold ' + size + 'px MaruBuri'
      c.fillStyle = color
      c.textAlign = 'center'
      c.fillText(s, x, y, 260)
    }
    const cut = (x, y, r, a) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.beginPath()
      c.arc(0, 0, r, 0, T)
      c.clip()
      c.drawImage(src.canvas, -x, -y, 360, 240)
      c.restore()
    }
    const programs = []
    // Fireflies steer toward the pointer, then disperse along the river.
    const flies = Array.from({ length: 42 }, (_, i) => ({ x: 50 + i * 6, y: 120 + 60 * sin(i * 9), i }))
    programs.push({
      tap() {
        show(step)
      },
      draw(dt) {
        for (const f of flies) {
          const i = f.i,
            t = time + i,
            near = down || age() < 2.5,
            r = 8 + i * 0.8
          f.x += ((near ? point.x + r * cos(t * 2) : 180 + 108 * sin(t * 0.34)) - f.x) * dt * 3
          f.y += ((near ? point.y + r * sin(t * 2) : 145 + 45 * cos(t * 0.67)) - f.y) * dt * 3
          c.globalAlpha = 0.62 + 0.37 * sin(t * 3)
          halo(f.x, f.y, 6)
          dot(f.x, f.y, 1, '#fffcb4')
        }
      },
    })
    programs.push({
      tap() {
        velocity = 1.6
      },
      move(dx) {
        angle += dx / 65
        velocity = dx * 0.13
      },
      draw(dt) {
        if (!down) {
          angle += velocity * dt
          velocity *= exp(-dt * 1.7)
        }
        for (const [x, y, r, s] of [
          [242, 114, 74, 1],
          [224, 28, 13, -62 / 14],
          [278, 211, 24, -62 / 24],
        ])
          cut(x, y, r, angle * s)
      },
      end() {
        show(Math.floor(abs(angle) * 3) % 5)
      },
    })
    programs.push({
      tap() {
        show(step)
      },
      draw() {
        const f = clamp(age() * 2) * clamp((4 - age()) * 2)
        if (f) {
          c.save()
          c.translate(145, 145)
          c.scale(f, 1)
          const cave = c.createRadialGradient(0, 4, 2, 0, 4, 45)
          cave.addColorStop(0, '#052145')
          cave.addColorStop(0.7, '#043554')
          cave.addColorStop(1, '#0a98a9')
          c.fillStyle = cave
          c.beginPath()
          for (const [x, y] of [
            [-30, 38],
            [-29, 11],
            [-22, 11],
            [-22, -23],
            [-16, -23],
            [-16, -35],
            [-8, -35],
            [-8, -44],
            [9, -44],
            [9, -35],
            [17, -35],
            [17, -23],
            [23, -23],
            [23, 11],
            [30, 11],
            [30, 38],
          ])
            c.lineTo(x, y)
          c.fill()
          halo(0, 6, 30, '#43ffec')
          for (let j = 0; j < 3; j++) {
            c.fillStyle = ['#076aae', '#58fff7', '#e4ffff'][j]
            c.beginPath()
            c.moveTo(0, -16 + j * 4)
            c.lineTo(11 - j * 3, 4)
            c.lineTo(0, 22 - j * 4)
            c.lineTo(-11 + j * 3, 4)
            c.fill()
          }
          c.restore()
        }
        for (let i = 0; i < 46; i++) {
          const y = 39 + ((time * 145 + i * 11) % 145),
            x = 120 + (i % 43) + (i % 43 < 22 ? -1 : 1) * f * 33 * sin(((y - 38) / 155) * PI)
          line(
            [
              [x, y],
              [x, y + 9],
            ],
            '#c6ffff88',
            1.1,
          )
          dot(x, 188 + sin(i + time * 4) * 4, 1.4, '#dfffffaa')
        }
      },
    })
    programs.push({
      tap() {
        show(step)
      },
      draw() {
        if (step < 0) return
        c.translate(180, 122)
        c.rotate(-0.04)
        c.scale(1, clamp(age() * 3))
        c.shadowColor = '#351302'
        c.shadowBlur = 22
        c.fillStyle = '#ffe2a7'
        c.fillRect(-111, -60, 222, 120)
        c.shadowBlur = 0
        c.strokeStyle = '#995821'
        c.strokeRect(-104, -53, 208, 106)
        label('길드 의뢰  ·  ' + pad(step + 1), 0, -29, 11, '#8a4921')
        c.scale(0.72, 0.72)
        label(works[step].name.split(' · ')[0], 0, 5, 21, '#44250e')
        dot(0, 46, 17, '#ac3924')
        label('✧', 0, 51, 15)
      },
    })
    const bubbles = Array.from({ length: 5 }, (_, i) => ({
      x: 55 + 61 * i,
      y: 100,
      r: 17 + (i % 3) * 4,
      pop: -10,
    }))
    programs.push({
      tap(p) {
        const b = bubbles.reduce((a, b) => (dist(p, a) < dist(p, b) ? a : b))
        b.pop = time
        show(bubbles.indexOf(b))
      },
      draw() {
        bubbles.forEach((b, i) => {
          b.y = 123 + 57 * sin(i * 8 + time * 0.8)
          const a = time - b.pop
          if (a < 1.5) {
            for (let j = 0; j < 9; j++)
              dot(
                b.x + cos(j * 7) * (b.r + 25 * a),
                b.y + sin(j * 7) * (b.r + 25 * a) + 55 * a * a,
                max(0, 2 - 4 * a),
                'white',
              )
            return
          }
          const g = c.createLinearGradient(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r)
          ;['#fff', '#89ecff', '#ff92df', '#fff7bf'].forEach((v, j) => g.addColorStop(j / 3, v))
          dot(b.x, b.y, b.r, '#9375f030')
          c.strokeStyle = g
          c.lineWidth = 1.8
          c.stroke()
          dot(b.x - b.r * 0.45, b.y - b.r * 0.55, 3, 'white', 1.8)
        })
      },
    })
    const road = [
      [153, 219],
      [201, 191],
      [171, 160],
      [219, 139],
      [197, 121],
      [241, 111],
    ]
    programs.push({
      tap() {
        show(step)
      },
      draw() {
        if (step < 0) return
        for (let i = 0; i <= step; i++)
          for (let j = 0; j < 4; j++) {
            const u = j / 4
            if (i === step && age() < u * 0.7) break
            const [x, y] = road[i],
              [a, b] = road[i + 1]
            c.save()
            c.translate(x + (a - x) * u + (j % 2 ? 3 : -3), y + (b - y) * u)
            c.rotate(Math.atan2(b - y, a - x) + PI / 2)
            dot(0, -2, 2.3, '#6c390f', 3.7)
            dot(0, 3, 1.9, '#6c390f', 1.4)
            c.restore()
          }
        halo(...road[step + 1], 16)
      },
    })
    programs.push({
      tap(p) {
        trail.push({ ...p, t: time })
        if (trail.length > 8) trail.shift()
        show(step)
      },
      draw() {
        trail.forEach(({ x, y, t }, i) => {
          c.save()
          c.translate(x, y)
          const u = clamp((time - t) * 2)
          for (let j = 0; j < 8; j++) {
            c.rotate(PI / 4)
            c.fillStyle = ['#f97b48', '#fff3c7', '#ffb649'][i % 3]
            c.beginPath()
            c.moveTo(0, 0)
            c.lineTo(-8 * u, -14 * u)
            c.lineTo(0, -25 * u)
            c.lineTo(8 * u, -14 * u)
            c.fill()
            line(
              [
                [0, 0],
                [0, -21 * u],
              ],
              '#aa431766',
            )
          }
          dot(0, 0, 5 * u, '#e49514')
          c.restore()
        })
      },
    })
    const stairs = [
      [68, 202],
      [113, 191],
      [161, 176],
      [125, 145],
      [195, 133],
      [264, 120],
      [209, 102],
      [253, 95],
      [260, 49],
    ]
    programs.push({
      tap() {
        level = level >= 8 ? 1 : level + 1
      },
      move() {
        level = Math.round(clamp(point.x / 310) * 8)
      },
      draw() {
        if (!level) return
        line(stairs.slice(0, level + 1), '#ffe19c', 2)
        halo(...stairs[level], 18 + 4 * sin(time * 4))
        if (level === 8) {
          halo(260, 49, 52)
          for (let j = 0; j < 12; j++)
            line(
              [
                [260, 49],
                [260 + 90 * cos((j * T) / 12), 49 + 90 * sin((j * T) / 12)],
              ],
              '#fff0ad88',
            )
        }
      },
      end() {
        show(Math.floor(level / 2))
      },
    })
    programs.push({
      tap(p) {
        trail.push({ ...p, t: time })
        show(step)
      },
      draw() {
        trail = trail.filter((p) => time - p.t < 2)
        for (const p of trail)
          for (let i = 0; i < 4; i++) {
            const a = time - p.t - i * 0.19
            if (a <= 0) continue
            c.globalAlpha = clamp(1 - a / 1.45)
            c.beginPath()
            c.ellipse(p.x, p.y, 85 * a, 39 * a, 0, 0, T)
            c.strokeStyle = '#ccfff6'
            c.lineWidth = 2 - a
            c.stroke()
            c.strokeStyle = '#073f51'
            c.lineWidth = 0.7
            c.stroke()
          }
      },
    })
    function brush(a, b) {
      ink.lineCap = 'round'
      ink.lineWidth = id === 9 ? max(2, 10 - dist(a, b) * 0.35) : id === 10 ? 43 : 34
      ink.strokeStyle = id === 9 ? '#191a1bea' : 'black'
      ink.globalCompositeOperation = id === 9 ? 'source-over' : 'destination-out'
      ink.beginPath()
      ink.moveTo(a.x, a.y)
      ink.lineTo(b.x + 0.01, b.y)
      ink.stroke()
    }
    for (const n of [9, 10, 11])
      programs.push({
        init() {
          if (n === 10) {
            ink.filter = 'blur(16px)'
            ink.drawImage(src.canvas, -10, -10, 380, 260)
            ink.filter = 'none'
            ink.fillStyle = '#d7f0ff36'
            ink.fillRect(0, 0, 360, 240)
            for (let i = 0; i < 210; i++) {
              ink.fillStyle = '#efffff55'
              ink.beginPath()
              ink.ellipse((i * 113) % 360, (i * i * 17) % 239, 1, 1 + (i % 4), 0, 0, T)
              ink.fill()
            }
          }
          if (n === 11) {
            for (let i = 0; i < 5; i++) {
              const x = 61 + i * 59,
                y = 128 + sin(i * 5) * 35
              ink.beginPath()
              ink.ellipse(x, y, 42, 31, 0, 0, T)
              ink.save()
              ink.clip()
              ink.drawImage(src.canvas, 0, 0, 360, 240)
              for (let j = 0; j < 550; j++) {
                ink.fillStyle = j % 2 ? '#ffcf8480' : '#78361166'
                ink.fillRect(x - 42 + Math.random() * 84, y - 31 + Math.random() * 62, 1, 1)
              }
              ink.restore()
            }
          }
        },
        tap(p) {
          if (n === 9 && step === 0) ink.clearRect(0, 0, 360, 240)
          brush(p, p)
          this.move(0, p)
        },
        move(dx, prev) {
          brush(prev, point)
          if (n === 11)
            for (let i = 0; i < 5; i++)
              if (hypot(point.x - 61 - i * 59, point.y - 128 - sin(i * 5) * 35) < 22) {
                show(i)
                trail[i] = true
              }
        },
        end() {
          if (n !== 11) show(n === 9 ? step : Math.min(4, Math.floor(point.x / 72)))
        },
        draw() {
          if (n === 11)
            for (let i = 0; i < 5; i++) {
              const x = 61 + i * 59,
                y = 128 + sin(i * 5) * 35
              c.save()
              c.translate(x, y)
              c.rotate(PI / 4)
              c.fillStyle = ['#61e8e4', '#fce06d', '#fe999c', '#6de6ac', '#c69aff'][i]
              c.fillRect(-10, -10, 20, 20)
              c.strokeStyle = 'white'
              c.strokeRect(-10, -10, 20, 20)
              c.fillStyle = '#fff9'
              c.fillRect(-7, -7, 7, 7)
              c.restore()
            }
          c.drawImage(ink.canvas, 0, 0, 360, 240)
          if (n === 11)
            for (let i = 0; i < 5; i++)
              if (!trail[i]) halo(61 + i * 59, 128 + sin(i * 5) * 35, 6 + 3 * sin(time * 3 + i))
          if (n === 9 && step >= 0 && !down) {
            c.strokeStyle = '#af3524'
            c.lineWidth = 2
            c.strokeRect(271, 168, 29, 29)
            label('印', 286, 190, 19, '#af3524')
          }
        },
      })
    const filings = Array.from({ length: 270 }, (_, i) => ({
      x: ((i * 83) % 338) + 11,
      y: ((i * 61) % 199) + 20,
    }))
    programs.push({
      tap() {},
      end() {
        show(min(4, Math.floor(point.x / 72)))
      },
      draw(dt) {
        for (const [i, f] of filings.entries()) {
          const a = i * 2.4,
            r = 13 + (i % 49),
            dx = point.x + cos(a) * r - f.x,
            dy = point.y + sin(a) * r * 0.69 - f.y
          f.x += dx * dt * 3
          f.y += dy * dt * 3
          line(
            [
              [f.x, f.y],
              [f.x + 5 * cos(a), f.y + 5 * sin(a)],
            ],
            i % 3 ? '#ded8d0' : '#382b32',
            1.4,
          )
        }
        dot(point.x, point.y, 10, '#bd3c44')
        label('N', point.x, point.y + 4, 11)
      },
    })
    programs.push({
      tap() {
        velocity = point.x > 180 ? 1 : -1
      },
      move(dx) {
        velocity = max(-2, min(2, dx * 0.13))
      },
      end() {
        show(step)
      },
      draw(dt) {
        level += (velocity - level) * dt * 4
        angle += level * dt * 5
        for (let i = 0; i < 10; i++) {
          const x = ((i * 109 + ((angle * 37) % 500) + 500) % 500) - 75,
            y = 52 + i * 16
          line(
            Array.from({ length: 28 }, (_, j) => [x + j * 2, y + level * 5 * sin(j / 7 + i)]),
            '#fffde8aa',
            1.1,
          )
        }
        for (let j = 0; j < 4; j++) {
          const x = 72 + j * 63,
            y = 26 + j * 7,
            wind = level * 16
          c.beginPath()
          c.moveTo(x, y)
          c.lineTo(x + 23, y + 2)
          c.quadraticCurveTo(x + 26 + wind, y + 17, x + 10 + wind * 1.45, y + 34 + 4 * sin(angle + j))
          c.quadraticCurveTo(x + wind, y + 16, x, y)
          c.fillStyle = ['#eeb765', '#d4effc', '#28527d', '#fff2d7'][j]
          c.fill()
          line(
            [
              [x, y],
              [x + 23, y + 2],
            ],
            '#533c32',
            1,
          )
        }
        if (!down) velocity *= exp(-dt * 0.58)
      },
    })
    const film =
      id === 14
        ? works.map((p) => {
            const img = new Image()
            img.src = path(p.shot || p.icon)
            return img
          })
        : []
    programs.push({
      tap() {
        show(step)
      },
      draw() {
        if (step < 0 || !film[step].naturalWidth) return
        const img = film[step],
          h = clamp(age() * 2.4) * 93
        c.beginPath()
        c.rect(134, 88 - h / 2, 149, h)
        c.clip()
        c.fillStyle = '#171318'
        c.fillRect(133, 40, 152, 97)
        const scale = min(149 / img.width, 93 / img.height)
        c.drawImage(
          img,
          208.5 - (img.width * scale) / 2,
          88 - (img.height * scale) / 2,
          img.width * scale,
          img.height * scale,
        )
        c.fillStyle = '#ffcb6822'
        c.fillRect(134, 41, 149, 94)
      },
    })
    programs.push({
      tap() {
        velocity = 3.8
        pick.hidden = true
      },
      move(dx) {
        velocity = max(-8, min(8, dx * 0.28))
        angle += dx * 0.016
      },
      end() {
        if (!velocity) show(Math.round((abs(angle) * 5) / T) % 5)
      },
      draw(dt) {
        if (!down && velocity) {
          angle += velocity * dt
          velocity *= exp(-dt * 1.35)
          if (abs(velocity) < 0.12) {
            velocity = 0
            show(Math.round((abs(angle) * 5) / T) % 5)
          }
        }
        cut(283, 107, 61, angle)
        for (let i = 0; i < 10; i++) {
          const a = (i * T) / 10 + angle
          halo(283 + 57 * cos(a), 107 + 57 * sin(a), 5, '#ffdc82')
        }
      },
    })
    let ballY = 188,
      vy = 0
    programs.push({
      tap() {
        if (ballY > 114) {
          vy = -318
          count++
          show((count - 1) % 5)
        }
      },
      draw(dt) {
        vy += 340 * dt
        ballY += vy * dt
        if (ballY >= 189) {
          ballY = 189
          vy = 0
        }
        for (let i = -1; i <= 1; i++) {
          const x = 180 + i * (31 + 18 * sin(time * 3)),
            y = ballY + i * i * (189 - ballY) * 0.32
          dot(x, 196, 10, '#250e3370', 2)
          dot(x, y, 9, ['#fe6260', '#ffcd54', '#77dfff'][i + 1])
          dot(x - 3, y - 3, 2, '#fff')
        }
        if (count) label(count + '회', 180, 42, 14)
      },
    })
    programs.push({
      tap(p) {
        level = clamp(Math.round((p.x - 67) / 56), 4)
        show(level)
      },
      draw() {
        if (step < 0) return
        const x = 67 + level * 56,
          y = 133,
          t = time * 3
        c.translate(x, y)
        c.globalCompositeOperation = 'lighter'
        halo(0, 0, 37, ['#ff7316', '#288eff', '#439d26', '#7798ab', '#8532ad'][level])
        for (let i = 0; i < 28; i++) {
          const a = t + i * 2.4,
            h = (time * 53 + i * 19) % 96
          if (level === 0) dot(sin(a) * 12 * (1 - h / 96), -h, 2 * (1 - h / 96), '#ffa138', 4)
          if (level === 1) dot(cos(a) * h * 0.42, -sin(a) * h * 0.38 - 28, 1.8, '#46caff')
          if (level === 2)
            line(
              [
                [i - 14, 0],
                [i - 14, -20 - abs(sin(i * 8)) * min(60, age() * 65)],
              ],
              '#609938aa',
              1.7,
            )
          if (level === 3) dot(cos(a) * 24, -h, 2, '#b5eaff', 0.7)
          if (level === 4 && i < 3)
            line(
              Array.from({ length: 11 }, (_, j) => [
                j ? sin(j * 21 + i * 3 + Math.floor(t * 5)) * 12 : 0,
                -j * 10,
              ]),
              '#d880ff',
              1.3,
            )
        }
      },
    })
    const scene = programs[id]
    function position(e) {
      const r = frame.getBoundingClientRect()
      return {
        x: clamp((e.clientX - r.left) / r.width) * 360,
        y: clamp((e.clientY - r.top) / r.height) * 240,
      }
    }
    function begin(p) {
      point = p
      step = (step + 1) % 5
      start = time
      down = true
      scene.tap(p)
    }
    function finish() {
      if (!down) return
      down = false
      scene.end?.()
    }
    frame.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return
      frame.setPointerCapture(e.pointerId)
      begin(position(e))
    }
    frame.onpointermove = (e) => {
      if (!e.isPrimary || (!down && id !== 12)) return
      const prev = point
      point = position(e)
      scene.move?.(point.x - prev.x, prev)
    }
    frame.onpointerup =
      frame.onpointercancel =
      frame.onlostpointercapture =
        (e) => {
          if (e.isPrimary) finish()
        }
    frame.onclick = (e) => {
      if (e.detail) return
      const x = 61 + ((step + 1) % 5) * 59
      begin({ x, y: id === 11 ? 128 + sin(((step + 1) % 5) * 5) * 35 : 120 })
      if ([9, 10].includes(id)) {
        const prev = point
        point = { x: x + 40, y: 75 }
        scene.move(40, prev)
      }
      finish()
    }
    function tick(now) {
      if (dead) return
      if (now - last < 30) {
        raf = requestAnimationFrame(tick)
        return
      }
      const dt = min(0.045, (now - last) / 1000)
      last = now
      if (!modal.open) {
        time += dt
        clear()
        c.save()
        scene.draw(dt)
        c.restore()
      }
      raf = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting && !dead) {
        last = 0
        raf = requestAnimationFrame(tick)
      }
    })
    photo.onload = () => {
      if (dead) return
      const rows = dream >= 0 ? 2 : 3
      const width = photo.width / 2.02,
        height = photo.height / (rows * 1.01)
      if (id === 1)
        src.drawImage(
          photo,
          photo.width - photo.height * 1.5,
          0,
          photo.height * 1.5,
          photo.height,
          0,
          0,
          360,
          240,
        )
      else
        src.drawImage(
          photo,
          (photo.width - width) * (slot % 2 ? 0.996 : 0.004),
          (photo.height - height) *
            (dream >= 0 ? (slot > 1 ? 0.997 : 0.003) : [0.0025, 0.5, 0.9975][Math.floor(slot / 2)]),
          width,
          height,
          0,
          0,
          360,
          240,
        )
      scene.init?.()
      observer.observe(frame)
    }
    photo.src = '/assets/home-art/' + group + '.jpg'
    stopScene = () => {
      dead = true
      observer.disconnect()
      cancelAnimationFrame(raf)
      clear()
      frame.onpointerdown =
        frame.onpointermove =
        frame.onpointerup =
        frame.onpointercancel =
        frame.onlostpointercapture =
        frame.onclick =
          null
    }
  }

  const $ = (s) => root.querySelector(s),
    menu = $('select'),
    art = $('.art'),
    modal = $('dialog')
  let k = 0,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    items
  const palettes = [
    '081527 12374a bcf7bf',
    '1b1614 503622 ffc452',
    '071c2c 144650 80f2ec',
    '281526 69342b ffbb64',
    '382447 865485 ffd6ee',
    '102a24 475630 ffda63',
    '362624 785338 ffc292',
    '101e4e 244b9b ffe4a3',
    '07262d 175253 81f4ea',
    '212426 4c5557 ffb69c',
    '0d1728 354362 ffd196',
    '361c19 834630 ffc78b',
    '201c28 543440 ffa4a7',
    '14273c 355471 b2e8ff',
    '220d19 58191b ffce79',
    '25152e 6d2b56 ffda79',
    '2a1226 701e40 ffda78',
    '101d32 224759 b0f4ce',
  ]
  const intros = [
    { transform: 'translateY(5%) scale(.94)' },
    { transform: 'rotate(-12deg) scale(1.28)' },
    { clipPath: 'inset(0 0 100% 0)' },
    { transform: 'translateX(22%)' },
    { clipPath: 'circle(0% at 50% 50%)' },
    { clipPath: 'polygon(46% 100%,54% 100%,54% 100%,46% 100%)' },
    { transform: 'perspective(900px) rotateY(-65deg)' },
    { transform: 'translateY(19%)' },
    { clipPath: 'ellipse(3% 1% at 50% 66%)' },
    { filter: 'grayscale(1) contrast(4) brightness(2)' },
    { filter: 'blur(22px)' },
    { clipPath: 'polygon(0 90%,100% 40%,100% 100%,0 100%)' },
    { transform: 'scale(.48)' },
    { transform: 'skewX(-14deg) translateX(-10%)' },
    { clipPath: 'inset(48% 0)' },
    { transform: 'rotate(9deg) scale(.86)' },
    { clipPath: 'inset(0 49%)' },
    { transform: 'scale(1.42)' },
  ]
  const pad = (n) => String(n).padStart(2, '0')
  worlds.forEach((w, i) => menu.add(new Option(w.name, i)))
  function play(el, start, end = {}, duration = 680, delay = 0) {
    if (!still)
      el.animate(
        [
          { opacity: 0, ...start },
          { opacity: 1, ...end },
        ],
        { duration, delay, fill: 'backwards', easing: 'cubic-bezier(.19,.8,.25,1)' },
      )
  }
  function render(i) {
    k = (i + 18) % 18
    menu.value = k
    const w = worlds[k],
      d = [0, 4, 7, 15].indexOf(k)
    const group =
      d >= 0
        ? 'dream'
        : k === 1
          ? 'gear'
          : [5, 6].includes(k)
            ? 'tales'
            : [8, 10, 11, 12, 13, 14].includes(k)
              ? 'real'
              : 'games'
    const slot = d >= 0 ? d : [0, 0, 0, 1, 0, 2, 3, 0, 0, 4, 1, 2, 3, 4, 5, 0, 3, 2][k]
    const color = palettes[k].split(' ')
    ;['bg', 'sky', 'a'].forEach((s, n) => host.style.setProperty('--' + s, '#' + color[n]))
    host.style.setProperty('--font', w.font)
    art.style.backgroundImage = 'url(/assets/home-art/' + group + '.jpg)'
    art.style.backgroundSize = k === 1 ? 'cover' : d >= 0 ? '202% 202%' : '202% 303%'
    art.style.backgroundPosition =
      k === 1
        ? 'right center'
        : (slot % 2 ? 99.6 : 0.4) +
          '% ' +
          (d >= 0 ? (slot > 1 ? 99.7 : 0.3) : [0.25, 50, 99.75][Math.floor(slot / 2)]) +
          '%'
    $('.chapter').textContent = w.name
    $('h1').textContent =
      d < 0
        ? w.title
        : [
            '밤하늘을 가르는\n빛의 고래',
            '비눗방울 속\n달의 계단',
            '구름 위의\n별빛 신전',
            '자정에 깨어나는\n놀이공원',
          ][d]
    $('p').textContent = [
      '오늘 밤 고래가 데려온 다섯 작품을 만나보세요.',
      '톱니 사이에서 일손을 덜어 줄 도구를 골라보세요.',
      '물줄기 뒤에 숨겨 둔 게임을 찾아보세요.',
      '길드에 도착한 다섯 가지 의뢰를 살펴보세요.',
      '방울마다 하나씩 담긴 작품을 만나보세요.',
      '길을 따라 모은 다섯 가지 이야기를 펼쳐보세요.',
      '정원에서 한 장씩 모은 작품을 펼쳐보세요.',
      '별빛 아래 모인 다섯 작품을 만나보세요.',
      '물가에서 건져 올린 작은 도구들을 살펴보세요.',
      '먹빛 풍경에 남은 다섯 가지 기록을 읽어보세요.',
      '창 너머 다섯 개의 불빛을 따라가 보세요.',
      '모래 속에서 찾아낸 작품을 꺼내보세요.',
      '책상 위에 모인 다섯 가지 도구를 살펴보세요.',
      '깃발 아래 모인 작품을 하나씩 펼쳐보세요.',
      '오늘의 상영작 다섯 편 중 하나를 골라보세요.',
      '다섯 가지 놀이 중 첫 번째를 골라보세요.',
      '오늘 무대에 오른 다섯 작품을 만나보세요.',
      '원소마다 다른 세계를 탐험해 보세요.',
    ][k]
    $('.count').innerHTML = pad(k + 1) + ' <small>/ 18</small>'

    scope = 0
    search.value = ''
    refresh(370)
    mountScene(k, group, slot, d, items.slice())
    const end = {
      4: 'circle(75% at 50% 50%)',
      5: 'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',
      8: 'ellipse(85% 100% at 50% 66%)',
      11: 'polygon(0 0,100% 0,100% 100%,0 100%)',
    }[k]
    play(art, intros[k], end ? { clipPath: end } : intros[k].clipPath ? { clipPath: 'inset(0%)' } : {}, 950)
    play($('h1'), { transform: 'translateY(10px)' }, {}, 480, 130)
  }
  function path(url) {
    return /^\/(projects|journal)\//.test(url) ? link(url) : url
  }
  const search = $('input'),
    scopes = [...$('#scopes').children],
    all = ODDZ_PROJECTS.filter((p) => p.url).reverse()
  let scope = 0,
    selected,
    stored = new Set()
  try {
    stored = new Set(JSON.parse(localStorage.getItem('oddz-motion-saved') || '[]'))
  } catch {}
  function refresh(delay = 0) {
    scopes.forEach((el, i) => el.setAttribute('aria-pressed', i === scope))
    scopes[2].textContent = '★ 보관함 ' + stored.size
    const term = search.value.trim().toLowerCase()
    const source =
      scope === 0
        ? worlds[k].projects.map((n) => all.find((p) => p.id === 'pj-' + pad(n)))
        : scope === 1
          ? all
          : all.filter((p) => stored.has(p.id))
    items = source.filter((p) => [p.name, p.type, p.desc].join(' ').toLowerCase().includes(term))
    $('#empty').textContent = items.length
      ? ''
      : term
        ? '일치하는 작품이 없어요. 검색어를 바꿔 보세요.'
        : '작품을 열고 ☆ 보관을 누르면 여기에 모여요.'
    $('#random').disabled = !items.length
    $('#summary').textContent = items.length + '개 작품'
    $('.list').replaceChildren(
      ...items.map((p, j) => {
        const a = document.createElement('a')
        a.href = path(p.url)
        a.innerHTML = '<div class="shot"><img alt=""></div><h3></h3><small></small>'
        if (p.shot && p.id !== 'pj-19') a.querySelector('img').src = p.shot
        if (!p.shot || p.id === 'pj-19') {
          const icon = a.querySelector('img')
          icon.src = path(p.icon)
          icon.style.cssText =
            'object-fit:contain;padding:13%;background:linear-gradient(145deg,#e6f6df,#91d7ac)'
        }
        a.querySelector('h3').textContent = p.name.split(' · ')[0]
        a.querySelector('small').textContent = p.type
        a.onpointermove = (e) => {
          if (still) return
          const r = a.firstElementChild.getBoundingClientRect()
          a.style.setProperty('--x', e.clientX - r.left + 'px')
          a.style.setProperty('--y', e.clientY - r.top + 'px')
        }
        a.onclick = (e) => {
          if (!e.ctrlKey && !e.metaKey) {
            e.preventDefault()
            details(j)
          }
        }
        play(a, { transform: 'translateY(16px)' }, {}, 420, delay + Math.min(j, 5) * 55)
        return a
      }),
    )
  }
  scopes.forEach(
    (el, i) =>
      (el.onclick = () => {
        scope = i
        refresh()
      }),
  )
  search.oninput = () => refresh()
  function savedState() {
    const saved = stored.has(selected.id)
    $('#save').setAttribute('aria-pressed', saved)
    $('#save').textContent = saved ? '★ 보관 중' : '☆ 보관'
  }
  function details(j) {
    if (!items.length) return
    const n = (j + items.length) % items.length
    selected = items[n]
    const img = $('dialog img')
    img.src = $('.list').children[n].querySelector('img').src
    img.style.objectFit = !selected.shot || selected.id === 'pj-19' ? 'contain' : 'cover'
    $('#title').textContent = selected.name
    $('dialog p').textContent = selected.desc
    $('dialog a').href = path(selected.url)
    $('#launch').hidden = !selected.app
    if (selected.app) {
      $('#launch').href = path(selected.app)
      $('#launch').textContent = (selected.appLabel || '실행') + ' ↗'
    }
    $('dialog small').textContent = n + 1 + ' / ' + items.length
    $('#prev').disabled = $('#next').disabled = items.length === 1
    savedState()
    if (!modal.open) {
      modal.showModal()
      play(modal, { transform: 'scale(.93)' }, {}, 250)
    } else play(img, { transform: 'translateY(7px)' }, {}, 225)
  }
  $('#save').onclick = () => {
    if (stored.has(selected.id)) stored.delete(selected.id)
    else stored.add(selected.id)
    try {
      localStorage.setItem('oddz-motion-saved', JSON.stringify([...stored]))
    } catch {}
    savedState()
    play($('#save'), { transform: 'scale(.83)' }, {}, 230)
  }
  modal.onclose = () => {
    scopes[2].textContent = '★ 보관함 ' + stored.size
    if (scope !== 2) return
    const index = [...$('.list').children].indexOf(root.activeElement)
    refresh()
    if (index >= 0)
      ($('.list').children[Math.min(index, items.length - 1)] || scopes[2]).focus({ preventScroll: true })
  }
  $('#close').onclick = () => modal.close()
  $('#prev').onclick = () => details(items.indexOf(selected) - 1)
  $('#next').onclick = () => details(items.indexOf(selected) + 1)
  modal.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') $('#prev').click()
    if (e.key === 'ArrowRight') $('#next').click()
  }
  $('#random').onclick = () => details(Math.floor(Math.random() * items.length))
  function changeTheme(i) {
    const next = worlds[(i + worlds.length) % worlds.length]
    const url = next.key === 'sparkle' ? '' : 'themes/' + next.key + '.html'
    try {
      if (url) localStorage.setItem('oddz-theme', url)
      else localStorage.removeItem('oddz-theme')
    } catch {}
    location.assign('/' + url)
  }
  $('.actions .pager button').onclick = () => changeTheme(k - 1)
  $('.actions .pager button:last-child').onclick = () => changeTheme(k + 1)
  menu.onchange = () => changeTheme(+menu.value)
  function sync() {
    $('#pause').textContent = still ? '▷' : 'Ⅱ'
    $('#pause').setAttribute('aria-label', still ? '모션 재생' : '모션 정지')

    host.classList.toggle('still', still)
    $('.frame').disabled = still
  }
  $('#pause').onclick = () => {
    still = !still
    sync()
    try {
      sessionStorage.setItem('oddz-motion-paused', still ? 'yes' : 'no')
    } catch {}
    restartScene()
    if (still) root.getAnimations().forEach((a) => a.cancel())
    else play(art, { transform: 'scale(.96)' }, {}, 500)
  }
  try {
    if (sessionStorage.getItem('oddz-motion-paused') === 'yes') still = true
  } catch {}
  sync()
  render(initial)

  document.title = theme.name + ' | oddz'
  hero.hidden = true
  const header = document.querySelector('body > header')
  if (header) header.style.setProperty('display', 'none', 'important')
  document.querySelector('body > main').before(host)
  window.addEventListener('pageshow', () => {
    menu.value = initial
  })
}
