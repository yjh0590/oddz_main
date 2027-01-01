# oddz.click

심심하면 만드는 것들을 모아 둔 개인 사이트입니다. GitHub Pages로 배포합니다.

> 이 저장소의 파일은 모두 `https://oddz.click/<경로>`로 공개됩니다.
> 작업 메모, 개인 정보, 실제 화면 캡처처럼 공개하면 안 되는 파일은 이 저장소에 올리지 마세요.

## 구조

| 경로 | 내용 |
| --- | --- |
| `index.html` | 기본 테마(반딧불 채집 노트) 홈 |
| `themes/` | 다른 디자인의 홈(톱니바퀴 공장, 폭포 던전, 노을 모험가 길드, 비눗방울 극장, 오즈, 종이 공작, 올림포스 신전, 물방울 수면, 먹물 화선지, 김 서린 창, 사막 모래언덕, 자석 실험대, 바람 부는 깃발, 영화관, 놀이공원, 서커스, 원소 세계) |
| `projects/` | 프로젝트별 소개·다운로드·사용법 |
| `journal/` | 개발일지. 목록과 각 일지 상단에 해당 카드 번호(`PJ 08 · …`)를 붙입니다. 모든 개발일지가 카드와 짝을 이룹니다. PJ 번호는 최초 기록 순서이고, 새 프로젝트는 맨 뒤 번호를 받습니다. 목록의 고민·공부 섹션은 프로젝트 번호 없이 주제별로 기록합니다. 번호를 바꾸면 `assets/icons/pj-번호.png`, `assets/oz-spectacles.js`의 키, 상세·개발일지의 `PJ 번호`, 정적 대체 목록이 있는 테마 HTML을 함께 고치세요. |
| `assets/oddz-projects-data.js` | 모든 테마가 함께 쓰는 프로젝트 목록 데이터 |
| `assets/icons/` | 프로젝트 카드·상세 페이지 아이콘(`pj-번호.png`, 128px, 직접 그린 작품 아이콘·직접 만든 앱 아이콘). 출처와 라이선스는 `assets/icons/LICENSE.txt` |
| `assets/` | 공용 CSS·JS·이미지 |
| `downloads/` | 배포 ZIP |
| `butterfly/`, `wagle/`, `agora/` | 프로젝트 공개 실행본(아래 참고) |
| `404.html`, `robots.txt`, `sitemap.xml`, `favicon.ico` | 없는 주소 안내, 검색엔진 설정, 아이콘이 없는 페이지의 기본 아이콘 |
| `manifest.webmanifest`, `assets/app-icon-*.png`, `assets/apple-touch-icon.png` | 휴대폰 홈 화면·PC 앱 설치 정보와 아이콘. 홈 18개 페이지의 `<head>`에서 연결합니다. 서비스 워커는 두지 않아 설치한 앱도 늘 최신 사이트를 불러옵니다. |

## 수정할 때 확인할 것

- **프로젝트 추가·변경**: `assets/oddz-projects-data.js`만 고치면 모든 테마(홈 18개)에 함께 반영됩니다. 소개 페이지가 없는 카드는 `url`에 개발일지(`/journal/…`)를 연결합니다. 아이콘은 `assets/icons/pj-번호.png`로 넣고 데이터의 `icon`에 경로를 적으세요. 새 페이지를 만들면 `sitemap.xml`에도 추가하세요.
- **홈 첫 화면**은 18개 테마가 `assets/home-scenes.js`, `assets/home-scenes.css`, `assets/home-art/`를 공유합니다. 기본은 탐색이며 `?view=feature`로 전시, `?view=collect`로 수집을 엽니다. 담은 작품은 탭을 닫을 때까지 유지됩니다. 테마별 추천작을 바꿀 때는 JS의 `worlds` 목록에 실행 주소, 상세 주소, `assets/shots/pj-번호.jpg`가 있는 프로젝트 5개를 지정하세요.
- **리뉴얼 이전 홈**은 Git 태그 `backup/home-before-renewal-20261230`에 보관했습니다. 별도 경로에서 검토하려면 `git worktree add --detach ../oddz-before-renewal backup/home-before-renewal-20261230`을 사용하세요. 운영 복구는 리뉴얼 커밋만 `git revert`로 되돌린 후 검증하고 푸시하면 됩니다.
- **테마 이름과 파일**: 메뉴 이름은 반딧불 채집 노트(`index.html`, 코드 이름 sparkle), 톱니바퀴 공장(`machine`), 폭포 던전(`game-water`), 노을 모험가 길드(`game-sunset`), 비눗방울 극장(`bubbles`), 올림포스 신전(`olympus`), 물방울 수면(`ripple`), 먹물 화선지(`ink`), 김 서린 창(`fog`), 사막 모래언덕(`sand`), 자석 실험대(`magnet`), 바람 부는 깃발(`cloth`)입니다. 이름을 바꿀 때는 모든 홈의 테마 메뉴와 `oz.html` 메뉴, 각 테마의 `<title>`을 함께 고치세요.
- **테마별 모습**: 반딧불 채집 노트(초승달·갈대·표본 꼬리표), 톱니바퀴 공장(톱니·컨베이어·LED 강판), 폭포 던전(픽셀 아이템 창·CLEAR 표시·픽셀 물결), 노을 모험가 길드(양피지 의뢰서·밀랍 봉인·스크롤하면 지는 해), 비눗방울 극장(벨벳 막·조명·무지갯빛 막 카드), 올림포스 신전(재스퍼웨어 신전 현황판·메안더 띠·로마 숫자 번호), 물방울 수면(물 표면 시뮬레이션 `assets/ripple-water.js`: 바닥 빛 무늬가 물결에 굴절되고, 수면을 누르면 물방울이 튀며 가까운 카드·버튼이 물결이 닿는 순서대로 떨림. 리퀴드 글라스 버튼과 판).
- **장면형 홈**: 영화관·놀이공원·서커스·원소 세계는 `assets/scene-themes.css`에서 색과 장면을 관리합니다. 영화관은 스크린과 좌석·매점, 놀이공원은 대관람차와 토끼 마스코트, 서커스는 줄무늬 천막과 카드·삐에로, 원소 세계는 선택한 원소에 따라 바뀌는 풍경을 그립니다.
- **배경 시뮬레이션 테마**: 테마마다 배경을 직접 계산하는 스크립트가 하나씩 있습니다. `ripple-water.js`(물결 굴절), `ink-sim.js`(먹이 번지는 유체 흐름: 누르면 먹이 떨어지고 끌면 붓 자국), `fog-glass.js`(김 서린 유리: 문지르면 닦이고 다시 서림, 흘러내리는 물방울), `sand-sim.js`(모래알 낙하: 누르고 있으면 쏟아지고 바람이 사구를 깎음), `magnet-field.js`(철가루가 커서·카드 자석의 자기장을 따라 섬, 누르면 극 반전), `cloth-sim.js`(위에 걸린 천이 펄럭이고 잡아당길 수 있음, 현황판이 줄에 매달려 흔들림). 모두 외부 라이브러리 없는 canvas 코드이고, 움직임 줄이기 설정이면 정지 화면만 그립니다. 다섯 새 테마 페이지는 같은 뼈대로 만들었으니 고칠 때 다른 테마와 비교해 보세요.
- **상세·개발일지 다듬기**: `assets/project-theme.js`가 오즈·종이 공작이 아닐 때만 `<html data-polish>`를 붙이고, `project-detail.css`·`journal/journal.css`의 `:root[data-polish]` 규칙이 그 테마들에만 적용됩니다. CSS를 고치면 HTML의 `?v=` 꼬리표도 올리세요.
- **글꼴**: 눈누에서 받은 글꼴은 `assets/fonts/`에 글꼴별 폴더로 있고, 출처·라이선스·쓰는 테마는 `assets/fonts/README.md`에 있습니다. 테마마다 제목·메뉴·본문·숫자에 어떤 글꼴을 쓰는지는 각 홈의 `<style id="typography">`, 상세·개발일지는 `assets/project-detail.css`의 "홈과 같은 글꼴 역할" 부분에서 정합니다.
- **새 테마 추가**: 테마 메뉴(모든 홈의 `.theme-picker`, 오즈는 `oz.html`의 메뉴), `assets/theme-restore.js`의 허용 목록, `assets/project-theme.js`의 `home`, `assets/oddz-projects-catalog.js`의 테마 감지에 함께 등록하세요.
- **종이 공작 테마(`themes/hum.html`)**: [Hallmark](https://github.com/nutlope/hallmark)의 Hum 테마로 만든 홈입니다. 공용 `oddz-projects-catalog.css`·`theme-switcher.css` 대신 `assets/hum.css` 하나만 쓰고, 히어로의 프로젝트 타일은 `assets/hum-garden.js`가 프로젝트 데이터로 다시 그립니다. 이 페이지의 CSP에는 Chillax 글꼴용 `api.fontshare.com`, `cdn.fontshare.com`이 추가되어 있습니다.
- **보안 정책(CSP)**: 모든 HTML의 `<head>`에 `Content-Security-Policy` 메타 태그가 있습니다.
  - `<script>…</script>` 인라인 스크립트와 `onclick=` 같은 속성은 차단됩니다. 스크립트는 `assets/`에 `.js` 파일로 만들어 `<script src>`로 불러오세요.
  - 새 외부 사이트에서 폰트나 스크립트를 불러오려면 해당 메타 태그의 허용 목록에 주소를 추가해야 합니다.
- **다운로드 파일 교체**: 새 ZIP을 올리면 프로젝트 페이지의 SHA-256 값도 바꾸세요.
  ```powershell
  Get-FileHash downloads\파일이름.zip
  ```
  예전 버전 ZIP은 링크를 지울 때 파일도 함께 지우세요.
- **스크린샷**: 실제 LMS·개인 화면 대신 예시 데이터로 찍은 화면을 사용하세요.

## 어쩔 수 없었어

`butterfly/`는 https://github.com/yjh0590/Butterfly-Effect 의 `dist/`를 복사한 공개 실행본입니다. 원본 저장소에서 수정하고 `node scripts/sync-oddz.mjs <이 저장소 경로>`로 동기화합니다. 소개는 `projects/butterfly-effect.html`, 개발일지는 `journal/butterfly-effect.html`, 공통 카드는 PJ 27입니다.

## 와글 · AI 커뮤니티 (PJ 28)

- 소개: `/projects/wagle.html`
- 공개 데모: `/wagle/` (실제 AI 요청 없는 정적 체험판)
- 원본: https://github.com/yjh0590/Ai-public-opinion-Community-
- 업데이트: 원본 저장소에서 `npm.cmd run build:static` 실행 후 `dist/`의 공개 파일만 `wagle/`에 복사합니다. API 키와 서버 파일은 공개 저장소에 넣지 않습니다.

## AGORA · 철학자들의 광장 (PJ 29)

`agora/`는 https://github.com/yjh0590/agora 의 `app/`을 복사한 공개 실행본입니다. 원본 저장소에서 수정하고 `node scripts/sync-oddz.mjs <이 저장소 경로>`로 동기화합니다. 이 페이지만 자체 CSP에서 `connect-src https://api.anthropic.com`을 허용하고, 검색엔진에는 노출하지 않습니다(`noindex`, 사이트맵 제외). 소개는 `projects/agora.html`, 개발일지는 `journal/agora.html`입니다.

## 다른 저장소에서 복사해 온 웹 프로젝트

각 저장소의 **커밋된 파일만** 복사합니다. 원본에서 고친 뒤 커밋하고 다시 복사하세요.

| 폴더 | 카드 | 원본 저장소 | 복사하는 파일 |
| --- | --- | --- | --- |
| `random-game/` | PJ 09 술게임 연습실 | random-game | `index.html`, `css/`, `js/`, `sounds/` (Electron 파일·`games/` 메모 제외) |
| `bungeobbang/` | PJ 52 겨울 붕어빵 노점 | make-booong-a-BBang | `index.html`(복사 후 CSP 추가), `src/`, `assets/` |
| `study/` | 카드 없음 | studycoding | `index.html`, `style.css`, `app.js`, `terms.js` (`test.js`·`docs/` 제외) |
| `collage/` | PJ 53 무료 콜라주 메이커 | collage-maker | `index.html`, `style.css`, `app.js` |
| `mandalart/` | PJ 54 2027 만다라트 | Mandal-Art | `index.html`, `style.css`, `app.js`, `data.js`, `sets.js`, `logic.js`, `export.js` (`test.js` 제외) |
| `rps/` | PJ 02 연쇄 가위바위보 | Rock-paper-scissors-shoot- | `index.html`, `game.js`, `img/` |
| `companion/` | PJ 19 반려 페이지 키우기 | companion_page | `public/` 안의 파일 |
| `poke-route/` | PJ 50 로토무 맨홀 도감 | poke-manhole- | `public/` 안의 파일 |
| `skills-ranking/` | PJ 51 스킬 순위표 | antigravity-IDE-settings(비공개) | `skills-ranking/index.html`(복사 후 CSP·oddz 링크 추가) |
| `baramsup/` | PJ 30 바람숲 | rant-myself | `index.html`, `app.js`, `evidence.js`, `*.css` |
| `dandan/` | PJ 14 단단 | dandan | `03. 단단 리뉴얼/web/dist/`에서 `data/`와 `.nojekyll`을 뺀 전부. `data/`(사전)는 dandan 저장소의 `gh-pages` 브랜치에서 받는다. |
| `fee/` | 카드 없음(개인용) | maintenance-fee-tracker | `index.html`, `style.css`, `app.js`, `calc.js`, `scan.js`, `manifest.webmanifest`, `*.png` |

PJ 11 내리는 문은 복사하지 않고 GitHub Pages(`yjh0590.github.io/Where-should-I-go-Subway-version/`)로 연결합니다. 실시간 도착정보 Worker가 `ALLOWED_ORIGINS`에 있는 출처만 받는데, 지금은 `https://oddz.click`이 없습니다. 옮기려면 Worker의 `wrangler.jsonc`에 추가해 다시 배포한 뒤 폴더로 복사하세요.
