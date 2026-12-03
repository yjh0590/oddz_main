/* oddz 프로젝트 카탈로그 공통 렌더러 — 6개 테마, 1개 데이터 파일 */
(()=>{
  'use strict';
  const source=window.ODDZ_PROJECTS;
  const work=document.querySelector('#work');
  if(!work||!Array.isArray(source)||source.length===0){
    console.warn('[oddz] 데이터 또는 #work 섹션이 없어 기존 표시를 유지합니다.');return;
  }
  const path=window.location.pathname;
  const selectedTheme=document.querySelector('.theme-picker [aria-current="page"]')?.dataset.themePath||'';
  const oz=!!work.querySelector('.catalog-group')&&!!document.querySelector('.postcard');
  const known=['ripple','olympus','hum','machine','game-water','game-sunset','bubbles','ink','fog','sand','magnet','cloth','cinema','amusement','circus','elements'];
  let theme=oz?'oz':(known.find(k=>path.includes('/'+k+'.html')||selectedTheme.endsWith('/'+k+'.html'))||'sparkle');
  document.documentElement.setAttribute('data-oddz-theme',theme);
  const isSubpath=theme!=='sparkle';
  // 목차: 실제로 만든 것(완성·만드는 중·작업)을 먼저, 아직 시작하지 않은 아이디어(구상)를 맨 끝에
  // 테마 단어(데이터 파일의 ODDZ_STAGE_WORDS). 없으면 기본 단어
  const words=(window.ODDZ_STAGE_WORDS||{})[theme]||{};
  const stageDefs=[
    {key:'done',title:words.done||'완성',english:'COMPLETED',note:'만들어 공개했거나 실행할 수 있는 형태로 완성한 프로젝트'},
    {key:'doing',title:words.doing||'만드는 중',english:'IN PROGRESS',note:'프로토타입을 제작하거나 기능을 개선하는 프로젝트'},
    {key:'craft',title:words.craft||'작업',english:'BEYOND THE WEB',note:'공모전·영상·게임처럼 웹 밖에서 한 작업'},
    {key:'plan',title:words.plan||'구상',english:'IDEAS',note:'다음 차례로 만들 것과 언젠가 해 볼 아이디어'}
  ];
  // 카드 안 상태 글자 (구상 안에서도 다음 차례와 언젠가를 구분)
  const statusLabel={done:words.done||'완성',doing:words.doing||'만드는 중',next:'다음 차례',someday:'언젠가'};
  // 테마별 말투: 단계 제목(완성 등)은 필터와 맞춰 그대로 두고, 영문 표시와 설명만 바꾼다. [영문, 설명]
  const stageVoice={
    sparkle:{done:['IN THE JAR','불이 켜진 채로 병에 담아 둔 것'],doing:['GLOWING','지금 손바닥 위에서 깜박이는 것'],next:['NEXT FIELD','다음에 잡으러 갈 자리'],someday:['SOMEDAY','언젠가 들판에서 찾아볼 것']},
    machine:{done:['SHIPPED','검수를 마치고 출고한 제품'],doing:['ON THE LINE','지금 라인 위에서 조립 중인 것'],next:['QUEUED','다음 작업 지시서'],someday:['BLUEPRINT','설계 도면만 보관 중인 것']},
    'game-water':{done:['CLEAR','보스를 쓰러뜨리고 클리어한 퀘스트'],doing:['NOW PLAYING','지금 공략 중인 층'],next:['NEXT STAGE','다음에 들어갈 던전'],someday:['LOCKED','아직 잠겨 있는 숨겨진 스테이지']},
    'game-sunset':{done:['COMPLETED','완수 도장을 찍은 의뢰'],doing:['ON THE ROAD','지금 길 위에 있는 의뢰'],next:['POSTED','다음에 받을 의뢰'],someday:['OLD NOTICE','게시판 구석에 오래 붙어 있는 의뢰']},
    bubbles:{done:['ON STAGE','무대에 올라 박수를 받은 공연'],doing:['REHEARSAL','지금 리허설 중인 무대'],next:['COMING UP','다음 공연 예정작'],someday:['DREAM STAGE','언젠가 올릴 꿈의 무대']},
    ink:{done:['落款','낙관까지 찍은 그림'],doing:['墨','먹이 아직 마르지 않은 그림'],next:['草','밑그림만 그려 둔 것'],someday:['白','빈 화선지로 남겨 둔 것']},
    fog:{done:['written','또렷하게 적어 둔 것'],doing:['wet','아직 물기가 남은 글씨'],next:['fogging','곧 쓸 자리에 김이 서리는 중'],someday:['blurred','김 속에 흐릿하게 남은 것']},
    sand:{done:['unearthed','바람에 깎여도 남은 것'],doing:['piling','지금 한 줌씩 쌓는 중'],next:['buried','모래 아래 묻혀 있는 다음 것'],someday:['mirage','신기루처럼 멀리 보이는 것']},
    magnet:{done:['LOCKED','완전히 달라붙은 것'],doing:['PULLING','지금 끌려오는 중'],next:['IN RANGE','자기장 안에 들어온 것'],someday:['FAR FIELD','아직 먼 곳에 있는 것']},
    cloth:{done:['dried','바람에 바싹 마른 것'],doing:['stitching','지금 한 땀씩 꿰매는 중'],next:['cut','재단해 둔 천'],someday:['fabric','언젠가 쓸 천 뭉치']},
    ripple:{done:['surfaced','수면 위로 떠오른 것'],doing:['rippling','지금 물결이 번지는 중인 것'],next:['falling','곧 떨어질 물방울'],someday:['in the deep','깊은 곳에 가라앉아 있는 것']},
    olympus:{done:['PERFECTVM','올림포스에 오른 것'],doing:['IN OPERE','지금 대장간에서 빚는 중인 것'],next:['PROXIMVM','다음에 빚을 것'],someday:['ALIQVANDO','신탁으로만 전해지는 것']}
  };
  const accent={sparkle:'#8fe3d0',machine:'#F5B921','game-water':'#8FE8F2','game-sunset':'#F0C97A',bubbles:'#F5A9C9',oz:'#63a995',hum:'#2f6fd0',olympus:'#24578a',ripple:'#9ff3ff',ink:'#b3261e',fog:'#ffc46b',sand:'#b4532a',magnet:'#e0483b',cloth:'#2c3e6b'}[theme];
  // 올림포스: PJ 번호를 로마 숫자로 (PJ 23 → XIX)
  const roman=(n)=>{let out='';for(const [v,s] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]){while(n>=v){out+=s;n-=v;}}return out;};
  const sceneSamples=[...work.querySelectorAll('.entry[data-mood]')].map(n=>({mood:n.dataset.mood,html:n.querySelector('.entry-scene')?.innerHTML||''}));
  const mk=(tag,cls,content)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(content!==undefined&&content!==null)n.textContent=String(content);return n};
  const urlFor=(str)=>{
    // Public project paths only; no external redirect or dynamic script URLs.
    if(typeof str!=='string'||!/^\/(projects|journal)\//.test(str))return null;
    const pathOnly=str.split('?')[0];
    if(!/^\/(projects|journal)\/[a-z0-9-]+\.html$/i.test(pathOnly))return null;
    const url=new URL(pathOnly, document.baseURI);
    url.searchParams.set('theme',theme==='oz'?'oz':theme);
    return url.href;
  };
  // 바로가기(app): 이 사이트 안 경로나 https 주소만. 내려받는 파일이면 download, 바깥 사이트면 새 탭
  const appFor=(item)=>{
    if(typeof item.app!=='string')return null;
    const local=/^\/[a-z0-9._/-]+$/i.test(item.app);
    if(!local&&!/^https:\/\//.test(item.app))return null;
    const url=new URL(item.app,location.origin);
    const file=/\.(zip|exe|msi|dmg)$/i.test(url.pathname);
    return {href:url.href,file,external:url.origin!==location.origin&&!file};
  };
  const iconFor=(item)=>{
    // Local project icons only (assets/icons/*.png).
    if(typeof item.icon!=='string'||!/^\/assets\/icons\/[a-z0-9-]+\.png$/.test(item.icon))return null;
    const img=mk('img','oddz-project-icon');
    img.src=new URL(item.icon,document.baseURI).href;img.alt='';img.width=64;img.height=64;
    img.loading='lazy';img.decoding='async';
    return img;
  };
  function badge(item){
    const digits=item.no.replace('PJ ','');
    if(theme==='oz')return mk('div','number',item.no);
    if(theme==='olympus'){const e=mk('div','roman-tag','PJ · '+roman(parseInt(digits,10)||0));e.title=item.no;return e;}
    if(['sparkle','hum','ripple','ink','fog','sand','magnet','cloth','cinema','amusement','circus','elements'].includes(theme))return mk('div','entry-no',item.no);
    if(theme==='machine')return mk('div','part-tag',item.no);
    if(theme==='bubbles')return mk('div','bubble-tag',item.no);
    if(theme==='game-water'){
      const e=mk('div','gem-tag');
      e.innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true"><polygon points="30,4 50,24 30,56 10,24" fill="#8FE8F2"/></svg>';
      const label=mk('span','oddz-gem-number',digits);e.append(label);return e;
    }
    const e=mk('div','rune-tag');e.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,10 90,50 50,90 10,50" fill="none" stroke="#D8A94A" stroke-width="6"/></svg>';
    e.append(mk('span','',digits));return e;
  }
  const groupOf=(item)=>item.kind==='craft'?'craft':(item.stage==='next'||item.stage==='someday')?'plan':item.stage;
  function makeItem(item,index){
    const card=mk('article','entry oddz-project-card'+(item.stage==='next'||item.stage==='someday'?' pending':''));
    // data-stage는 원래 단계(테마 배지가 씀), data-group은 목차 묶음(필터가 씀)
    card.id=item.id;card.dataset.stage=item.stage;card.dataset.group=groupOf(item);
    card.dataset.search=[item.no,item.name,item.desc,item.type,...(item.tags||[])].join(' ').toLocaleLowerCase('ko-KR');
    if(oz){
      const sample=sceneSamples[index%Math.max(1,sceneSamples.length)];
      card.dataset.mood=sample?.mood||'journey';
    }
    card.append(badge(item));
    const main=mk('div',oz?'entry-main':'oddz-project-main');
    const meta=mk('div','entry-meta');
    meta.append(mk('span','entry-cat',item.type));
    if(theme==='sparkle')meta.append(mk('span','dot-sep'));
    meta.append(mk('span','entry-status',statusLabel[item.stage]||item.stage));
    const title=mk('h3','',item.name);
    const when=mk('p','oddz-project-date',item.date||'기록 날짜 미확인');
    const description=mk('p','oddz-project-desc',item.desc);
    main.append(meta,title,when,description);
    const lower=mk('div','oddz-project-lower');
    // The card has exactly one accessible full-surface action. A separately
    // stacked <details> control remains interactive above that surface.
    // 사이트·다운로드가 있으면 카드 전체가 그리로 가고, 상세·개발일지는 '자세히' 링크로 따로 둔다
    const app=appFor(item);
    const detail=item.url?urlFor(item.url):null;
    const href=app?app.href:detail;
    if(href){
      const action=mk('span',oz?'entry-link':'project-action',app?(item.appLabel||'열기'):(item.link||'프로젝트 보기'));
      action.append(mk('span','oddz-outbound',app&&app.file?'↓':'↗'));
      action.setAttribute('aria-hidden','true');
      lower.append(action);
    }
    const details=mk('details','oddz-project-details');
    const summary=mk('summary','', '계획과 진행 내용');
    const dl=mk('dl','oddz-project-facts');
    for(const [label,value] of [['주요 기능',item.feat],['현재 단계',item.current],['다음 단계',item.next]]){
      if(!value)continue;
      const row=mk('div','oddz-project-fact');row.append(mk('dt','',label),mk('dd','',value));dl.append(row);
    }
    details.append(summary,dl);
    if(app&&detail){
      const more=mk('a','oddz-project-more',item.url.startsWith('/journal/')?'개발일지':'자세히');
      more.href=detail;lower.append(more);
    }
    lower.append(details);main.append(lower);
    card.append(main);
    const surface=mk(href?'a':'button','oddz-card-surface');
    const verb=app?(item.appLabel||'열기'):'상세 페이지 열기';
    surface.setAttribute('aria-label',href?item.name+' '+verb:item.name+' 계획과 진행 내용 펼치기');
    surface.setAttribute('title',href?verb:'계획과 진행 내용 펼치기');
    if(href){
      surface.href=href;
      if(app&&app.external){surface.target='_blank';surface.rel='noopener noreferrer';}
      if(app&&app.file&&app.href.startsWith(location.origin))surface.download='';
    }else{
      surface.type='button';
      surface.setAttribute('aria-expanded','false');
      surface.setAttribute('aria-controls',item.id+'-details');
      details.id=item.id+'-details';
      surface.addEventListener('click',()=>{details.open=!details.open;});
      details.addEventListener('toggle',()=>{
        surface.setAttribute('aria-expanded',String(details.open));
        surface.setAttribute('aria-label',item.name+(details.open?' 계획과 진행 내용 접기':' 계획과 진행 내용 펼치기'));
      });
    }
    const icon=iconFor(item);
    if(oz){
      const scene=mk('div','entry-scene');
      const sample=sceneSamples[index%Math.max(1,sceneSamples.length)];
      if(icon)scene.append(icon);
      else if(sample?.html)scene.innerHTML=sample.html;
      else scene.innerHTML='<div class="motif" aria-hidden="true"><svg viewBox="0 0 80 80"><path d="M12 60Q40 15 68 60" fill="none" stroke="currentColor" stroke-width="3"/></svg></div>';
      card.append(scene);
    }else if(icon){
      card.classList.add('has-icon');card.append(icon);
    }
    // Added last for stacking, but the existing details sit above it.
    card.append(surface);
    return card;
  }
  const container=mk('div','catalog oddz-catalog');
  container.setAttribute('aria-label','프로젝트 목록');
  const controls=mk('div','oddz-catalog-controls');
  const picker=mk('div','oddz-status-tabs');picker.setAttribute('role','group');picker.setAttribute('aria-label','프로젝트 진행 단계 필터');
  [['all','전체'],...stageDefs.map(s=>[s.key,s.title])].forEach(([k,name])=>{
    const b=mk('button','oddz-filter',name);b.type='button';b.dataset.filter=k;b.setAttribute('aria-pressed',k==='all'?'true':'false');picker.append(b);
  });
  const find=mk('label','oddz-search');
  const findText=mk('span','oddz-search-label','프로젝트 검색');
  const input=mk('input','');input.type='search';input.placeholder='프로젝트 이름이나 PJ 번호 검색';input.autocomplete='off';input.setAttribute('aria-label','프로젝트 검색');
  const counter=mk('span','oddz-visible-count','20개 프로젝트');
  // 정렬: 번호 순(기본) / 최신 순 / 오래된 순. 각 단계 칸 안에서 작품 날짜(date)로 다시 줄 세운다
  const sortBox=mk('label','oddz-sort');
  const sortSel=mk('select','');sortSel.setAttribute('aria-label','프로젝트 정렬');
  [['number','번호 순'],['new','최신 순'],['old','오래된 순']].forEach(([v,t])=>{const o=mk('option','',t);o.value=v;sortSel.append(o)});
  sortBox.append(mk('span','oddz-search-label','정렬'),sortSel);
  find.append(findText,input);controls.append(picker,find,sortBox,counter);container.append(controls);
  // '2026.11.27' → 20261127, '2026.07' → 20260700, 날짜 없음 → 0 (맨 뒤)
  const dateKey=(d)=>{const m=String(d||'').match(/(\d{4})(?:\.(\d{1,2}))?(?:\.(\d{1,2}))?/);return m?(+m[1])*10000+(+(m[2]||0))*100+(+(m[3]||0)):0};
  const groups=mk('div','oddz-project-groups');const rendered=[];
  stageDefs.forEach(st=>{
    const group=mk('section','oddz-project-stage');group.dataset.stage=st.key;
    const head=mk('div','oddz-stage-head');
    const title=mk('h3','',st.title);
    const voice=(stageVoice[theme]||{})[st.key==='plan'?'next':st.key];
    const sub=mk('span','oddz-stage-en',voice?voice[0]:st.english);
    const count=mk('span','oddz-stage-count','');
    head.append(title,sub,count);group.append(head);
    group.append(mk('p','oddz-stage-intro',voice?voice[1]:st.note));
    const list=mk('div','oddz-stage-list');
    source.filter(x=>groupOf(x)===st.key).sort((a,b)=>(a.stage==='someday')-(b.stage==='someday')||parseInt(a.no.slice(3))-parseInt(b.no.slice(3))).forEach((x,i)=>{
      const index=source.findIndex(y=>y.id===x.id);
      const c=makeItem(x,index);c.dataset.when=dateKey(x.date);c.dataset.num=parseInt(x.no.slice(3))||0;c.dataset.order=list.children.length;list.append(c);rendered.push(c);
    });
    count.textContent=list.children.length+'개';group.append(list);groups.append(group);
  });
  container.append(groups);
  const noMatches=mk('p','oddz-no-matches','검색 결과가 없어. 다른 키워드나 PJ 번호를 입력해 줘.');noMatches.hidden=true;container.append(noMatches);
  const oldCatalog=work.querySelector(':scope > .catalog');
  if(oldCatalog)oldCatalog.replaceWith(container);
  else{
    [...work.querySelectorAll(':scope > .catalog-group')].forEach(n=>n.remove());
    work.append(container);
  }
  // Existing art direction, hero and theme selector are untouched.
  let filter='all';
  const tabs=[...container.querySelectorAll('.oddz-filter')];
  function update(){
    const q=input.value.trim().toLocaleLowerCase('ko-KR').replace(/\s+/g,' ');
    let n=0;
    rendered.forEach(card=>{
      const searchBlob=card.dataset.search;
      const show=(filter==='all'||card.dataset.group===filter)&&(!q||searchBlob.includes(q));
      card.hidden=!show;if(show)n++;
    });
    [...groups.children].forEach(group=>{
      const count=group.querySelectorAll('.oddz-project-card:not([hidden])').length;
      group.hidden=count===0;group.querySelector('.oddz-stage-count').textContent=count+'개';
    });
    tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab.dataset.filter===filter)));
    counter.textContent=n+' / '+source.length+'개';noMatches.hidden=n!==0;
  }
  picker.addEventListener('click',e=>{const tab=e.target.closest('button[data-filter]');if(!tab)return;filter=tab.dataset.filter;update()});
  input.addEventListener('input',update);update();
  sortSel.addEventListener('change',()=>{
    const by=sortSel.value;
    groups.querySelectorAll('.oddz-stage-list').forEach(list=>{
      const cards=[...list.children].sort((a,b)=>{
        if(by==='number')return a.dataset.order-b.dataset.order;
        // 날짜 없는 작품은 어느 쪽이든 맨 뒤, 같은 날은 번호 순
        if(!+a.dataset.when!==!+b.dataset.when)return +a.dataset.when?-1:1;
        return (b.dataset.when-a.dataset.when)*(by==='new'?1:-1)||a.dataset.num-b.dataset.num;
      });
      list.append(...cards);
    });
  });
  work.dataset.catalogVersion='shared-v2-card-surface';
})();
