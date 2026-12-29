const $ = id => document.getElementById(id)
const icons = {
  sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 4q8 8 0 16',
  bookmark:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
  reset:'M4 10a8.5 8.5 0 1 1 1 7 M4 4v6h6',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
  prev:'M5 5v14M19 5 8 12l11 7z',
  next:'M19 5v14M5 5l11 7-11 7z',
  edit:'M4 20l1-5L16 4q1-1 2 0l2 2q1 1 0 2L9 19zM14 6l4 4',
  plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',
  play:'M6 4q0-2 2-1l13 8q2 1 0 2L8 21q-2 1-2-1z',
  pause:'M6 4h4v16H6zM15 4h4v16h-4z',
  check:'M4 12l5 5L20 6',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7'
}
function icon(key,size=21){
  const fill = ['play','pause','prev','next'].includes(key) ? 'currentColor':'none'
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" fill="${fill}"><path d="${icons[key]}"/></svg>`
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const parts = [
  ['턱선','턱선 쓸어올리기','턱 끝에서 귀 아래까지 부드럽게 쓸어 올려요.',30],
  ['볼','볼 쓸어올리기','코 옆에서 귀 쪽으로 부드럽게 쓸어 올려요.',40],
  ['눈썹','눈썹 라인 풀기','눈썹 위를 안쪽에서 바깥쪽으로 쓸어 주세요.',20],
  ['이마','이마 쓸어올리기','눈썹 위에서 헤어라인까지 천천히 올려요.',30],
  ['목','목 옆선 쓸어내리기','귀 아래에서 어깨 방향으로 가볍게 쓸어 내려요.',30],
  ['기타','','',30]
]
const dashu = [
  ['턱선 잡기','턱선 끌어올리기','엄지와 검지로 턱선을 가볍게 잡고 턱 끝에서 귀 아래까지 올려요.',20,'M211 194Q255 180 274 145'],
  ['교근 위','교근 위쪽 풀기','입을 살짝 벌리고 광대 아래에 손마디를 대고 앞뒤로 움직여요.',15,'M241 130L270 124','repeat'],
  ['교근 가운데','교근 가운데 풀기','손마디를 조금 내려 턱 근육 가운데를 앞뒤로 가볍게 풀어요.',15,'M237 148L264 142','repeat'],
  ['교근 아래','교근 아래쪽 풀기','입에 힘을 빼고 턱 근육 아래쪽을 앞뒤로 풀어요.',15,'M232 166L253 160','repeat'],
  ['혀 위치','혀 위치 잡기','이를 악물지 말고 혀를 입천장에 넓게 가볍게 대요.',20,'M208 183L208 147','profile'],
  ['코 옆 누르기','코 옆 지그시 누르기','양쪽 콧방울 옆에 손마디를 대고 가볍게 눌러요.',10,'M220 140','hold'],
  ['코 옆 쓸기','코 옆 위아래로 쓸기','힘을 풀고 손마디로 코 옆을 위아래로 가볍게 쓸어요.',20,'M220 124L220 151','repeat'],
  ['목 앞쪽','턱 밑 늘리기','두 손을 쇄골 아래에 포개고 턱을 살짝 들어요.',10,'M241 191L241 148','chin'],
  ['관자놀이 쓸기','관자놀이 풀기','입을 살짝 벌리고 손마디로 관자놀이를 위아래로 쓸어요.',20,'M274 74L274 112','repeat'],
  ['관자놀이 올리기','관자놀이 당기기','손바닥 아래쪽으로 관자놀이를 살짝 올린 채 입을 열고 닫아요.',20,'M275 106L276 66','open'],
  ['앞광대','앞광대 아래 올리기','앞광대 아래에 손마디를 대고 살짝 누른 뒤 위로 떠올려요.',25,'M238 149Q232 142 238 126'],
  ['뒤통수 바깥','뒤통수 바깥쪽 풀기','뒤통수 뼈 아래 바깥쪽을 손끝으로 좌우로 가볍게 풀어요.',10,'M242 164L271 164','back'],
  ['뒤통수 안쪽','뒤통수 안쪽 풀기','손끝을 안쪽으로 옮겨 좌우로 가볍게 움직여요.',10,'M211 173L232 173','back'],
  ['목 옆 근육','목 옆선 따라가기','목 앞은 피하고 귀 아래에서 쇄골 쪽으로 가볍게 쓸어요.',10,'M252 190Q253 211 266 228'],
  ['오른쪽 보기','오른쪽 목 스트레칭','왼손을 엉덩이 밑에 두고 오른쪽 겨드랑이를 바라봐요.',10,'M142 144Q109 158 94 199','turn'],
  ['왼쪽 보기','왼쪽 목 스트레칭','오른손을 엉덩이 밑에 두고 왼쪽 겨드랑이를 바라봐요.',10,'M142 144Q109 158 94 199','turnLeft']
]
const firstDashuZone=parts.length
parts.push(...dashu)
const videoRoutine={
  title:'다슈 얼굴 운동',
  steps:dashu.map(([,name,guide,seconds],i)=>({name,guide,seconds,zone:firstDashuZone+i}))
}

function exerciseArt(zone,small=false){
  const [,,,,path,mode]=parts[zone]
  const animate=!small&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const mirror='translate(400 0) scale(-1 1)'
  const turn=mode==='turn'||mode==='turnLeft'
  const back=mode==='back'
  const side=mode==='profile'||mode==='chin'
  const repeat=mode==='repeat'||back
  const start=path.split(/[QL]/)[0].slice(1)
  const width=small?12:5
  const ink='#df5039'
  let body='<image href="face.svg" width="400" height="260"/>'
  if(back){
    body=`<path fill="white" d="M83 250Q90 236 143 224Q161 219 159 183C125 160 114 127 114 89C114 -15 286 -15 286 89Q286 151 241 183Q239 219 257 224Q310 236 317 250"/>
      <path d="M114 111Q98 99 112 133L123 143M286 111Q302 99 288 133L277 143M157 144Q200 165 243 144"/>`
  }else if(side){
    body=`<path fill="white" d="M105 250Q169 235 164 185L122 174Q107 171 115 147L116 130L99 126L116 94C104 0 245 -14 275 68Q293 124 240 168Q230 226 301 250"/>
      <path d="M123 92Q137 99 151 92M115 147L145 148M164 185L211 178"/>
      ${mode==='profile'?'<path d="M138 140Q164 125 192 141" stroke-dasharray="5 5"/><path d="M138 146Q173 134 189 149" stroke="#df5039" stroke-width="6"/>':'<path d="M145 234L174 250M255 234L226 250"/>'}`
  }else if(turn){
    body=`<path fill="white" d="M88 250Q97 232 146 226Q164 222 160 166H242Q236 220 255 226Q297 232 312 250"/>
      <g transform="rotate(-23 200 112)">
        <path fill="white" d="M120 112C103 -18 282 -19 278 95Q276 169 186 202Q144 201 120 112Z"/>
        <path d="M133 114q9 9 19 0M180 114q13 10 26 0M164 123l-9 18h9M157 164q12 4 24 0"/>
      </g>`
  }else if(mode==='open'){
    body+='<ellipse cx="200" cy="162" rx="17" ry="8" fill="white">'+(animate?'<animate attributeName="ry" values="2;10;2" dur="2.8s" repeatCount="indefinite"/>':'')+'</ellipse>'
  }
  const motion=animate&&mode!=='hold'&&mode!=='open'&&!side&&!turn
  const dot=`<g transform="translate(${motion?'0 0':start})">
    ${motion?`<animateMotion path="${path}" dur="2.6s" calcMode="linear" keyPoints="0;1;${repeat?0:1}" keyTimes="0;.65;1" repeatCount="indefinite"/>`:''}
    <circle r="${small?11:8}" fill="${ink}" stroke="white" stroke-width="2"/>
    ${animate?`<circle r="12" stroke="${ink}" stroke-width="2"><animate attributeName="r" values="9;18;9" dur="1.6s" repeatCount="indefinite"/></circle>`:''}
  </g>`
  const line=mode==='hold'?'':`<path d="${path}" stroke="${ink}" stroke-width="${width}" ${small?'':`marker-end="url(#head)" ${repeat?'marker-start="url(#head)"':''}`}/>`
  const action=line+dot
  return `<svg viewBox="${small?'65 0 270 260':'0 0 400 260'}" width="100%" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${small?'':`<defs><marker id="head" orient="auto-start-reverse" markerUnits="userSpaceOnUse" markerWidth="21" markerHeight="22" refX="16" refY="11"><path d="M8 3L16 11 8 19" stroke="${ink}" stroke-width="5"/></marker></defs>`}
    <g transform="${mode==='turnLeft'?mirror:''}">
      <g stroke="#161616" stroke-width="${small?5:2.4}">${body}</g>
      ${action}
      ${side||turn?'':`<g transform="${mirror}">${action}</g>`}
    </g></svg>`
}

const strokes = [
  'M210 194Q252 179 272 146',
  'M215 144Q252 138 273 115',
  'M214 88Q245 76 267 91',
  'M226 85L226 34',
  'M252 190Q250 217 295 226'
]
function illustration(zone){
  if(zone>=firstDashuZone){
    $('art').className=''
    $('art').innerHTML=exerciseArt(zone)
    return
  }
  const path=strokes[zone]
  const moving=path&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const position=path?'translate(38 0) rotate(-90) scale(.76)':'rotate(24) scale(1.65)'
  const restingPoint=['272 146','273 115','267 91','226 34','295 226','200 130']
  $('art').className=path?'face':''
  $('art').innerHTML=`<svg viewBox="0 0 400 260" fill="none">
    <defs>
      <linearGradient id="rose" x2="1" y2="1"><stop stop-color="#ffcbc5"/><stop offset=".54" stop-color="#fa9289"/><stop offset="1" stop-color="#eb786e"/></linearGradient>
      <marker id="tip" markerUnits="userSpaceOnUse" markerWidth="26" markerHeight="26" refX="20" refY="13" orient="auto">
        <path d="M9 3L20 13 9 23" stroke="#df5039" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="origin" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="8" refY="8">
        <circle cx="8" cy="8" r="6" fill="#df5039"/>
      </marker>
    </defs>
    <g transform="translate(${moving?'0 0':restingPoint[zone]})">
      ${moving?`<animateMotion path="${path}" dur="2.8s" keyTimes="0;.12;.78;1" keyPoints="0;0;1;1" calcMode="linear" repeatCount="indefinite"/>`:''}
      <g transform="${position}">
        <path d="M-31 -31C-42 -52 -14 -59 -3 -42Q0 -37 4 -42C19 -61 43 -46 34 -26L17 36C14 50 -5 52 -12 37Z" fill="url(#rose)" stroke="#ce675f" stroke-width="2"/>
        <path d="M-24 -30Q-31 -48 -16 -43M-21 -22l2 6M11 -39Q26 -53 29 -35" stroke="#ffe6df" stroke-width="4" stroke-linecap="round"/>
      </g>
    </g>
    ${path?`<g stroke="#df5039" stroke-width="6" stroke-linecap="round" marker-start="url(#origin)" marker-end="url(#tip)">
      <path d="${path}"/><path transform="translate(400) scale(-1 1)" d="${path}"/>
    </g>`:''}</svg>`
}
function thumb(zone){
  if(zone>=firstDashuZone) return `<span class="thumb exercise">${exerciseArt(zone,true)}</span>`
  const path=strokes[zone]
  return `<span class="thumb"><svg width="100%" viewBox="65 0 270 260" fill="none" stroke="#df5039" stroke-width="18" stroke-linecap="round">
    ${path?`<path d="${path}"/><path transform="translate(400) scale(-1 1)" d="${path}"/>`:'<path d="M165 130h70M200 95v70"/>'}</svg></span>`
}
const initial = {title:'세안 괄사 마사지',steps:parts.slice(0,5).map(([,name,guide,seconds],zone)=>({name,guide,seconds,zone}))}
let index=0, remaining=0, running=false, finished=false, deadline, interval, wake, messageTimer
let data = {routines:[initial],selected:0,voice:true}
try {data=JSON.parse(localStorage.getItem('gua-v1')) || data} catch {}
// Import once so saved edits, deletions and later routine selections persist.
if(!data.dashuAdded){
  data.routines.unshift(videoRoutine)
  data.selected=0
  data.dashuAdded=true
  save()
}
let routine=data.routines[data.selected]
function notice(message){
  $('notice').textContent=message
  clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>$('notice').textContent='',4000)
}
function save(){
  try {localStorage.setItem('gua-v1',JSON.stringify(data))}
  catch {notice('저장 공간을 사용할 수 없어 이번 화면에서만 적용돼요.')}
}
const current=()=>routine.steps[index]
function format(seconds){
  return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function drawTime(){
  $('time').textContent=format(Math.ceil(remaining/1000))
  const progress=1-remaining/(current().seconds*1000)
  $('track').children[index].firstChild.style.width=progress*100+'%'
}
function draw(){
  const steps=routine.steps
  const total=steps.reduce((sum,s)=>sum+s.seconds,0)
  $('title').textContent=routine.title
  $('total').textContent='총 '+(total>=60?Math.floor(total/60)+'분 ':'')+(total%60?total%60+'초':'')
  $('count').textContent=steps.length+'개 동작'
  $('voice').setAttribute('aria-pressed',data.voice)
  $('movement').textContent=finished?'루틴 완료':current().name
  $('guide').textContent=finished?'오늘의 루틴을 모두 마쳤어요.':current().guide
  $('stage').textContent=(index+1)+' / '+steps.length
  $('prev').disabled=index===0&&!finished
  $('next').disabled=finished
  $('next').setAttribute('aria-label',index===steps.length-1?'마치기':'다음 동작')
  $('play').innerHTML=running?icon('pause')+'일시정지':finished?icon('reset')+'다시 시작':icon('play')+(remaining===current().seconds*1000?'시작':'계속하기')
  illustration(finished?5:current().zone)
  $('steps').replaceChildren()
  $('track').replaceChildren()
  steps.forEach((step,i)=>{
    const bar=document.createElement('span')
    bar.innerHTML='<b></b>'
    bar.firstChild.style.width=i<index?'100%':'0%'
    $('track').append(bar)
    const button=document.createElement('button')
    button.className='step'
    if(i===index&&!finished){
      button.classList.add('current')
      button.setAttribute('aria-current','step')
    }
    button.innerHTML=`<span class="num">${i<index||finished?icon('check',16):i+1}</span>${thumb(step.zone)}<span class="name"></span><time>${format(step.seconds)}</time>`
    button.querySelector('.name').textContent=step.name
    button.onclick=()=>jump(i)
    $('steps').append(button)
  })
  const queue=$('steps')
  const active=queue.children[index]
  const offset=active.getBoundingClientRect().top-queue.getBoundingClientRect().top
  if(offset<0||offset+active.offsetHeight>queue.clientHeight){
    queue.scrollTop+=offset-(queue.clientHeight-active.offsetHeight)/2
  }
  drawTime()
}
function speak(){
  window.speechSynthesis?.cancel()
  if(!data.voice) return
  if(!window.speechSynthesis) return notice('이 브라우저에서는 음성 안내를 사용할 수 없어요.')
  const msg=new SpeechSynthesisUtterance(finished?'루틴이 끝났어요.':current().name+'. '+current().guide)
  msg.lang='ko-KR'
  msg.onerror=e=>{
    if(!['interrupted','canceled'].includes(e.error)) notice('음성 안내를 재생할 수 없어요. 기기의 한국어 음성을 확인해 주세요.')
  }
  speechSynthesis.speak(msg)
}
async function keepAwake(){
  if(!running||wake||!navigator.wakeLock||document.hidden) return
  try{
    const lock=await navigator.wakeLock.request('screen')
    if(!running||wake) return lock.release()
    wake=lock
    lock.onrelease=()=>{if(wake===lock) wake=null}
  }catch{}
}
document.addEventListener('visibilitychange',keepAwake)
function pause(){
  running=false
  clearInterval(interval)
  window.speechSynthesis?.cancel()
  wake?.release()
  wake=null
}
function jump(position){
  finished=position>=routine.steps.length
  index=finished?routine.steps.length-1:position
  remaining=finished?0:current().seconds*1000
  deadline=Date.now()+remaining
  if(finished) pause()
  draw()
  if(running||finished) speak()
}
function tick(){
  remaining=deadline-Date.now()
  if(remaining>0) return drawTime()
  let position=index+1
  while(position<routine.steps.length && remaining+routine.steps[position].seconds*1000<=0){
    remaining+=routine.steps[position].seconds*1000
    position++
  }
  const overtime=remaining
  jump(position)
  if(!finished){
    remaining+=overtime
    deadline+=overtime
    drawTime()
  }
}
$('play').onclick=()=>{
  if(running){
    tick()
    pause()
  }else{
    if(finished) jump(0)
    running=true
    deadline=Date.now()+remaining
    interval=setInterval(tick,100)
    keepAwake()
    speak()
  }
  draw()
}
$('prev').onclick=()=>jump(finished?index:index-1)
$('next').onclick=()=>jump(index+1)
$('reset').onclick=()=>{pause();jump(0)}
$('voice').onclick=()=>{
  data.voice=!data.voice
  $('voice').setAttribute('aria-pressed',data.voice)
  if(running) speak()
  else window.speechSynthesis?.cancel()
  save()
}
function expand(){
  const large=$('player').classList.toggle('large')
  $('expand').innerHTML=icon(large?'shrink':'expand')
  $('expand').setAttribute('aria-label',large?'작게 보기':'크게 보기')
  $('voice').hidden=large
  $('library').hidden=large
  $('edit').hidden=large
  $('add').hidden=large
  $('steps').inert=large
}
$('expand').onclick=expand
document.onkeydown=e=>{
  if($('modal').open) return
  if(e.key==='Escape'&&$('player').classList.contains('large')) expand()
  if(e.code==='Space'&&!e.repeat&&!e.target.closest('button')){
    e.preventDefault()
    $('play').click()
  }
}
const content=$('content')
const modal=$('modal')
$('close').onclick=()=>modal.close()
function show(title){
  if(running) $('play').click()
  $('dialogTitle').textContent=title
  content.replaceChildren()
}
function button(parent,label,callback,style='',symbol){
  const el=document.createElement('button')
  el.type='button'
  el.className=style
  el.onclick=callback
  if(symbol){
    el.innerHTML=icon(symbol,18)
    el.setAttribute('aria-label',label)
    el.title=label
  }else el.textContent=label
  parent.append(el)
  return el
}
function item(){
  const row=document.createElement('div')
  row.className='item'
  content.append(row)
  return row
}
function commit(draft){
  data.routines[data.selected]=draft
  routine=draft
  save()
  jump(0)
  modal.close()
}
function editor(draft){
  show('루틴 편집')
  content.innerHTML='<label>루틴 이름<input id="routineName" maxlength="30" required></label>'
  $('routineName').value=draft.title
  $('routineName').oninput=e=>draft.title=e.target.value
  const steps=draft.steps
  function move(i,j){
    const [step]=steps.splice(i,1)
    steps.splice(j,0,step)
    editor(draft)
  }
  steps.forEach((step,i)=>{
    const row=item()
    button(row,step.name,()=>stepForm(draft,i),'name')
    const duration=document.createElement('time')
    duration.textContent=format(step.seconds)
    row.append(duration)
    button(row,'위로',()=>move(i,i-1),'','up').disabled=i===0
    button(row,'아래로',()=>move(i,i+1),'','down').disabled=i===steps.length-1
    button(row,'삭제',()=>{steps.splice(i,1);editor(draft)},'','close').disabled=steps.length===1
  })
  button(content,'＋ 동작 추가',()=>stepForm(draft,steps.length),'secondary')
  button(content,'루틴 저장',()=>{
    draft.title=draft.title.trim()
    if(!draft.title) return $('routineName').focus()
    if(draft.creating){
      delete draft.creating
      data.selected=data.routines.length
    }
    commit(draft)
  },'primary').disabled=!steps.length
  modal.showModal()
}
function stepForm(draft,i,direct=false){
  const step=draft.steps[i]||{name:'',guide:'',zone:5,seconds:30}
  show(draft.steps[i]?'동작 편집':'동작 추가')
  content.innerHTML=`<form>
    <label>동작 이름<input name="movement" required maxlength="32" pattern=".*\\S.*" placeholder="예) 관자놀이 풀기"></label>
    <label>시간 (초)<input name="duration" type="number" min="1" max="3600" required></label>
    <label>마사지 부위<select name="zone">${parts.map(([part],z)=>`<option value="${z}">${part}</option>`).join('')}</select></label>
    <label>안내 문구<input name="guide" maxlength="100" placeholder="선택 입력"></label>
    <button class="primary">저장</button></form>`
  const form=content.querySelector('form')
  const fields=form.elements
  fields.movement.value=step.name
  fields.duration.value=step.seconds
  fields.zone.value=step.zone
  fields.guide.value=step.guide
  fields.zone.onchange=()=>{
    const [,name,guide,seconds]=parts[fields.zone.value]
    if(!fields.movement.value||parts.some(p=>p[1]===fields.movement.value)){
      fields.movement.value=name
      fields.guide.value=guide
      fields.duration.value=seconds
    }
  }
  form.onsubmit=e=>{
    e.preventDefault()
    draft.steps[i]={name:fields.movement.value.trim(),guide:fields.guide.value.trim(),seconds:Number(fields.duration.value),zone:Number(fields.zone.value)}
    if(direct) commit(draft)
    else editor(draft)
  }
  if(!direct) button(content,'돌아가기',()=>editor(draft),'secondary')
  modal.showModal()
}
const copy=()=>JSON.parse(JSON.stringify(routine))
$('edit').onclick=()=>editor(copy())
$('add').onclick=()=>stepForm(copy(),routine.steps.length,true)
function library(){
  show('내 루틴')
  data.routines.forEach((entry,i)=>{
    const row=item()
    button(row,(data.selected===i?'✓ ':'')+entry.title,()=>{
      if(data.selected!==i){
        data.selected=i
        commit(entry)
      }else modal.close()
    },'name')
    if(data.routines.length>1) button(row,'삭제',()=>{
      if(!confirm(entry.title+' 루틴을 삭제할까요?')) return
      data.routines.splice(i,1)
      data.selected=Math.max(0,data.routines.indexOf(routine))
      if(entry===routine) commit(data.routines[0])
      else save()
      library()
    })
  })
  button(content,'현재 루틴 복사하기',()=>{
    const draft=copy()
    draft.title=draft.title.slice(0,26)+' 복사본'
    editor({...draft,creating:true})
  },'secondary')
  button(content,'새 루틴 만들기',()=>editor({title:'새 루틴',steps:[],creating:true}),'primary')
  modal.showModal()
}
$('library').onclick=library
jump(0)
