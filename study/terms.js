// 용어 데이터. 새 용어는 아래 TERMS 배열에 한 덩어리를 붙이면 됩니다.
// part는 아무 이름이나 쓸 수 있고, 새 이름을 쓰면 탭이 자동으로 생깁니다(처음 나온 순서대로).
// { id, part, term, en, definition, analogy, diagram?, diagramLabel?, related? }
// diagram은 SVG 문자열입니다. 아래 그림 도구(box, arrow, table, dot, ln, txt)로 그리면 짧게 쓸 수 있어요.

(function () {
  const C = {
    ink: "#1d1d1f", muted: "#6b6a66", line: "#9a988f", box: "#fff", head: "#eceae3", gray: "#f1f0ec",
    accent: "#2f6fdb", soft: "#cfe0fb", hi: "#ffe08a", ok: "#2e9d6a", okSoft: "#d6f0e2", no: "#d9534f", noSoft: "#f8dcdb",
  };
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  function svg(w, h, body) {
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-size="12" fill="${C.ink}">${body}</svg>`;
  }
  // 줄바꿈(\n)이 있으면 여러 줄로, (x, y)를 가운데로 둡니다.
  function txt(x, y, s, o = {}) {
    const lines = String(s).split("\n"), size = o.size || 12;
    const y0 = y - (lines.length - 1) * size * 0.6;
    const spans = lines.map((l, i) => `<tspan x="${x}" dy="${i ? size * 1.2 : 0}">${esc(l)}</tspan>`).join("");
    return `<text x="${x}" y="${y0}" text-anchor="${o.anchor || "middle"}" dominant-baseline="middle" font-size="${size}" fill="${o.color || C.ink}"${o.bold ? ' font-weight="700"' : ""}>${spans}</text>`;
  }
  function box(x, y, w, h, label, o = {}) {
    const rect = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 8}" fill="${o.fill || C.box}" stroke="${o.stroke || C.line}"${o.dash ? ' stroke-dasharray="4 3"' : ""}/>`;
    return rect + (label ? txt(x + w / 2, y + h / 2, label, o) : "");
  }
  function ln(x1, y1, x2, y2, color = C.line) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2"/>`;
  }
  function arrow(x1, y1, x2, y2, o = {}) {
    const c = o.color || C.accent, a = Math.atan2(y2 - y1, x2 - x1), s = 8;
    const p = r => `${x2 - s * Math.cos(a + r)},${y2 - s * Math.sin(a + r)}`;
    let out = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="1.8"${o.dash ? ' stroke-dasharray="5 4"' : ""}/>` +
      `<polygon points="${x2},${y2} ${p(0.45)} ${p(-0.45)}" fill="${c}"/>`;
    if (o.label) out += txt((x1 + x2) / 2 + (o.dx || 0), (y1 + y2) / 2 + (o.dy ?? -9), o.label, { color: c, size: 11, bold: true });
    return out;
  }
  // 커밋 같은 점. inner는 점 안 글자.
  function dot(cx, cy, inner, o = {}) {
    return `<circle cx="${cx}" cy="${cy}" r="${o.r || 12}" fill="${o.fill || C.accent}" stroke="${o.stroke || "none"}"${o.dash ? ' stroke-dasharray="3 3"' : ""}/>` +
      (inner ? txt(cx, cy + 1, inner, { color: o.color || "#fff", size: 11, bold: true }) : "");
  }
  // cols: 머리줄, rows: 데이터 줄들. o.w: 칸 너비(숫자 또는 배열), o.cellFill(행번호, 열번호) → 색
  function table(x, y, cols, rows, o = {}) {
    const h = 22, widths = cols.map((_, i) => Array.isArray(o.w) ? o.w[i] : (o.w || 60));
    const xs = widths.map((_, i) => x + widths.slice(0, i).reduce((a, b) => a + b, 0));
    let out = o.title ? txt(x, y - 11, o.title, { anchor: "start", bold: true }) : "";
    [cols, ...rows].forEach((r, ri) => r.forEach((v, ci) => {
      const fill = ri === 0 ? C.head : (o.cellFill && o.cellFill(ri - 1, ci)) || C.box;
      out += box(xs[ci], y + ri * h, widths[ci], h, v, { fill, rx: 0, size: 11, bold: ri === 0 });
    }));
    return out;
  }

  window.TERMS = [
    // ───────── 웹 기초 ─────────
    {
      id: "client-server", part: "웹 기초", term: "클라이언트와 서버", en: "Client / Server",
      definition: "클라이언트는 부탁하는 쪽(브라우저, 휴대폰 앱)이고, 서버는 부탁을 받아 처리해 주는 쪽(데이터를 가진 컴퓨터)입니다.\n클라이언트가 요청(request)을 보내면 서버가 처리해서 응답(response)을 돌려줘요. 웹에서 일어나는 거의 모든 일이 이 주고받기예요.\nSupabase를 쓰면 내 앱(클라이언트)이 Supabase(서버)에 요청을 보내는 구조예요.",
      analogy: "식당 손님과 주방이에요. 손님(클라이언트)은 주문만 하고, 요리는 주방(서버)이 해서 내보내요. 손님은 주방 안이 어떻게 생겼는지 몰라도 돼요.",
      diagramLabel: "클라이언트가 서버에 요청을 보내고 서버가 응답을 돌려주는 그림",
      diagram: svg(360, 165,
        box(10, 50, 110, 60, "클라이언트\n(브라우저·앱)", { fill: C.hi, size: 11, bold: true }) +
        box(240, 50, 110, 60, "서버\n(Supabase 등)", { fill: C.soft, size: 11, bold: true }) +
        arrow(122, 68, 238, 68, { label: "요청: 할 일 줘" }) +
        arrow(238, 94, 122, 94, { color: C.ok, label: "응답: 목록", dy: 14 }) +
        txt(180, 150, "부탁하는 쪽 ↔ 처리해 주는 쪽", { size: 11, color: C.muted })),
      related: ["api", "http-methods", "frontend-backend"],
    },
    {
      id: "api", part: "웹 기초", term: "API", en: "Application Programming Interface",
      definition: "프로그램끼리 대화하는 정해진 창구와 규칙입니다. \"이 주소로, 이런 형식으로 요청하면, 이런 형식으로 답해 줄게\"라는 약속이에요.\n상대 프로그램 내부를 몰라도 약속대로만 요청하면 결과를 받을 수 있어요.\nSupabase는 테이블을 만들면 그 테이블용 API를 자동으로 만들어 줘요. supabase.from('todos').select()도 결국 이 API로 요청을 보내는 코드예요.",
      analogy: "식당 메뉴판과 주문 창구예요. 메뉴판(API 문서)에 적힌 이름으로 주문하면 음식이 나오지만, 메뉴에 없는 걸 주방에 직접 들어가서 만들 수는 없어요.",
      diagramLabel: "내 앱이 정해진 창구인 API를 거쳐 DB와 서버에 요청하고 응답을 받는 그림",
      diagram: svg(360, 165,
        box(10, 55, 90, 50, "내 앱", { fill: C.hi, bold: true }) +
        box(135, 40, 90, 80, "API\n(정해진 창구)\nGET /todos", { fill: C.soft, size: 11 }) +
        box(260, 55, 90, 50, "DB·서버", { bold: true }) +
        arrow(100, 70, 133, 70) + arrow(133, 92, 100, 92, { color: C.ok }) +
        arrow(225, 70, 258, 70) + arrow(258, 92, 225, 92, { color: C.ok }) +
        txt(180, 150, "테이블마다 API가 자동으로 생겨요 (Supabase)", { size: 11, color: C.muted })),
      related: ["client-server", "http-methods", "json"],
    },
    {
      id: "http-methods", part: "웹 기초", term: "HTTP 메서드", en: "GET · POST · PATCH · DELETE",
      definition: "요청을 보낼 때 \"무엇을 하고 싶은지\"를 나타내는 동사입니다.\n• GET: 읽기 (데이터 달라)\n• POST: 만들기 (새로 넣어 줘)\n• PATCH / PUT: 고치기 (PATCH는 일부만, PUT은 통째로)\n• DELETE: 지우기\nDB 쿼리의 SELECT·INSERT·UPDATE·DELETE와 거의 짝이 맞아요.",
      analogy: "도서관 창구에 내는 신청서 종류예요. \"열람 신청\"(GET), \"새 책 등록\"(POST), \"정보 수정\"(PATCH), \"폐기 신청\"(DELETE). 같은 책이라도 어떤 신청서를 내느냐에 따라 하는 일이 달라요.",
      diagramLabel: "HTTP 메서드 네 가지 GET, POST, PATCH, DELETE와 짝이 되는 SQL",
      diagram: svg(360, 150,
        box(10, 15, 165, 56, "GET\n읽기 (≈ SELECT)", { fill: C.soft, size: 11 }) +
        box(185, 15, 165, 56, "POST\n만들기 (≈ INSERT)", { fill: C.okSoft, size: 11 }) +
        box(10, 80, 165, 56, "PATCH\n고치기 (≈ UPDATE)", { fill: C.hi, size: 11 }) +
        box(185, 80, 165, 56, "DELETE\n지우기 (≈ DELETE)", { fill: C.noSoft, size: 11 })),
      related: ["query", "status-code"],
    },
    {
      id: "status-code", part: "웹 기초", term: "상태 코드", en: "HTTP Status Code",
      definition: "서버가 응답에 붙여 주는 세 자리 숫자로, 요청이 어떻게 됐는지 알려 줘요. 맨 앞자리만 봐도 대충 알 수 있어요.\n• 2xx 성공 (200 OK, 201 만들어짐)\n• 3xx 다른 곳으로 가라\n• 4xx 요청한 쪽 문제 (400 요청이 이상함, 401 로그인 필요, 403 권한 없음, 404 없음)\n• 5xx 서버 쪽 문제 (500 서버 오류)\nSupabase 팁: RLS에 막힌 SELECT는 오류 없이 빈 목록([])으로 와요. 데이터가 안 보이면 정책부터 의심해 보세요.",
      analogy: "택배 조회 결과예요. \"배송 완료\"(2xx), \"주소 이전됨\"(3xx), \"주소가 잘못됐어요\"(4xx, 보낸 사람 탓), \"택배사 사정으로 지연\"(5xx, 택배사 탓).",
      diagramLabel: "상태 코드 2xx 성공, 3xx 이동, 4xx 요청 문제, 5xx 서버 문제를 나눈 그림",
      diagram: svg(360, 160,
        box(10, 10, 165, 68, "2xx 성공\n200 OK\n201 만들어짐", { fill: C.okSoft, size: 11 }) +
        box(185, 10, 165, 68, "3xx 이동\n다른 주소로 가세요", { fill: C.gray, size: 11 }) +
        box(10, 86, 165, 68, "4xx 내 요청 문제\n401 로그인 필요\n403 권한 없음 · 404 없음", { fill: C.hi, size: 11 }) +
        box(185, 86, 165, 68, "5xx 서버 문제\n500 서버 오류", { fill: C.noSoft, size: 11 })),
      related: ["http-methods", "rls"],
    },
    {
      id: "json", part: "웹 기초", term: "JSON", en: "JavaScript Object Notation",
      definition: "데이터를 글자로 주고받기 위한 형식입니다. \"이름\": 값 짝을 중괄호 { }로 묶고, 목록은 대괄호 [ ]로 써요.\n글자는 꼭 큰따옴표(\"\")로 감싸고, 숫자·true/false·null은 그대로 써요.\nAPI 요청과 응답은 대부분 JSON이에요. Supabase에서 select()로 받은 결과도 JSON 목록으로 와요.",
      analogy: "이름표를 붙인 서류 봉투예요. 봉투마다 \"이름\", \"나이\" 같은 이름표가 붙어 있어서, 받는 사람이 무엇이 어디 있는지 바로 알 수 있어요.",
      diagramLabel: "이름, 나이, 태그 목록이 들어 있는 JSON 예시와 각 부분 설명",
      diagram: svg(360, 160,
        box(10, 15, 190, 125, "", { fill: C.box }) +
        ["{", "\u00a0\u00a0\"name\": \"민지\",", "\u00a0\u00a0\"age\": 20,", "\u00a0\u00a0\"tags\": [\"DB\", \"Git\"]", "}"].map((l, i) =>
          txt(24, 37 + i * 21, l, { anchor: "start", size: 12 })).join("") +
        txt(215, 58, "◀ 이름: 값", { anchor: "start", size: 11, color: C.accent, bold: true }) +
        txt(215, 79, "◀ 숫자는 따옴표 없이", { anchor: "start", size: 11, color: C.muted }) +
        txt(215, 100, "◀ 목록은 [ ]", { anchor: "start", size: 11, color: C.muted }) +
        txt(180, 153, "글자는 꼭 큰따옴표로 감싸요", { size: 11, color: C.muted })),
      related: ["api"],
    },
    {
      id: "frontend-backend", part: "웹 기초", term: "프론트엔드와 백엔드", en: "Frontend / Backend",
      definition: "프론트엔드는 사용자가 보고 누르는 화면 쪽이에요. HTML(뼈대), CSS(꾸밈), JavaScript(동작)로 만들고 브라우저에서 실행돼요.\n백엔드는 화면 뒤에서 데이터를 저장하고, 로그인을 확인하고, 계산하는 쪽이에요. 서버와 DB가 여기에 속해요.\nSupabase는 DB, 인증, 파일 저장 같은 백엔드를 빌려 쓰게 해 주는 서비스(BaaS)라서, 프론트엔드만 만들어도 앱이 돌아가요.",
      analogy: "식당의 홀과 주방이에요. 홀(프론트엔드)은 손님이 앉아서 메뉴를 보고 주문하는 곳이고, 주방(백엔드)은 손님 눈에 안 보이지만 재료를 보관하고 요리하는 곳이에요.",
      diagramLabel: "화면을 맡는 프론트엔드와 DB·인증·파일을 맡는 백엔드가 주고받는 그림",
      diagram: svg(360, 170,
        box(10, 12, 150, 135, "", { fill: C.hi }) + txt(85, 30, "프론트엔드", { bold: true }) + txt(85, 48, "보이는 화면", { size: 10, color: C.muted }) +
        box(25, 60, 120, 23, "HTML 뼈대", { size: 10 }) + box(25, 88, 120, 23, "CSS 꾸밈", { size: 10 }) + box(25, 116, 120, 23, "JS 동작", { size: 10 }) +
        box(200, 12, 150, 135, "", { fill: C.soft }) + txt(275, 30, "백엔드", { bold: true }) + txt(275, 48, "보이지 않는 뒤쪽", { size: 10, color: C.muted }) +
        box(215, 60, 120, 23, "DB", { size: 10 }) + box(215, 88, 120, 23, "로그인·인증", { size: 10 }) + box(215, 116, 120, 23, "파일 저장", { size: 10 }) +
        arrow(160, 72, 198, 72) + arrow(198, 100, 160, 100, { color: C.ok }) +
        txt(180, 162, "Supabase = 백엔드를 빌려 쓰는 서비스", { size: 11, color: C.muted })),
      related: ["client-server", "api"],
    },
    {
      id: "dns", part: "웹 기초", term: "도메인과 DNS", en: "Domain / DNS",
      definition: "도메인은 oddz.click처럼 사람이 외우기 쉬운 사이트 이름이에요. 컴퓨터는 실제로는 숫자 주소(IP 주소)로 서로를 찾아요.\nDNS는 도메인을 IP 주소로 바꿔 주는 인터넷의 전화번호부예요. 주소창에 도메인을 치면 브라우저가 DNS에 먼저 물어봐요.\n• A 레코드: 이름 → IP 주소\n• CNAME 레코드: 이름 → 다른 이름(별명). GitHub Pages에 내 도메인을 연결할 때 써요.\nDNS를 바꾸면 전 세계에 퍼지는 데 몇 분에서 몇 시간이 걸릴 수 있어요.",
      analogy: "휴대폰 연락처예요. \"엄마\"라고 저장된 이름(도메인)을 누르면, 폰이 연락처(DNS)에서 실제 전화번호(IP 주소)를 찾아 전화를 걸어요.",
      diagramLabel: "도메인 이름을 DNS가 서버의 IP 주소로 바꿔 주는 그림과 A, CNAME 레코드 설명",
      diagram: svg(360, 155,
        box(10, 20, 100, 44, "oddz.click\n(도메인)", { fill: C.hi, size: 11, bold: true }) + arrow(110, 42, 133, 42) +
        box(135, 15, 90, 54, "DNS\n(전화번호부)", { fill: C.soft, bold: true, size: 11 }) + arrow(225, 42, 248, 42, { color: C.ok }) +
        box(250, 20, 100, 44, "185.199.…\n(서버 IP 주소)", { size: 11 }) +
        box(10, 95, 165, 44, "A 레코드\n이름 → IP 주소", { size: 11 }) +
        box(185, 95, 165, 44, "CNAME 레코드\n이름 → 다른 이름", { size: 11 })),
      related: ["deploy", "client-server"],
    },
    {
      id: "deploy", part: "웹 기초", term: "배포와 호스팅", en: "Deploy / Hosting",
      definition: "배포는 내 컴퓨터에서만 돌던 코드를 다른 사람도 쓸 수 있는 곳에 올리는 일이에요. 호스팅은 그 코드를 24시간 켜 둔 컴퓨터에 맡아 주는 서비스예요.\n• 정적 호스팅: HTML·CSS·JS 파일을 그대로 보여 줘요. GitHub Pages, Netlify, Vercel 등. oddz.click도 GitHub Pages예요.\n• 서버 호스팅: 서버 코드가 계속 돌아가야 할 때 써요.\nGitHub Pages는 푸시하면 자동으로 배포돼서, 1분쯤 뒤에 사이트에 반영돼요.",
      analogy: "집에서 만든 빵(코드)을 가게 진열대(호스팅)에 올려놓는 거예요. 집에만 두면 나만 먹지만, 진열대에 올리면(배포) 손님 누구나 사 갈 수 있어요.",
      diagramLabel: "내 컴퓨터의 코드를 GitHub에 푸시하면 호스팅으로 배포되어 누구나 접속하는 그림",
      diagram: svg(360, 165,
        box(10, 55, 80, 50, "내 컴퓨터\n(코드)", { fill: C.hi, size: 11 }) + arrow(90, 80, 113, 80) +
        box(115, 55, 80, 50, "GitHub", { fill: C.soft, bold: true }) + arrow(195, 80, 218, 80, { color: C.ok }) +
        box(220, 55, 130, 50, "호스팅\n(GitHub Pages)", { fill: C.okSoft, size: 11, bold: true }) +
        txt(102, 42, "push", { size: 10, bold: true, color: C.accent }) + txt(207, 42, "배포", { size: 10, bold: true, color: C.ok }) +
        txt(285, 122, "▶ 누구나 주소로 접속", { size: 10, color: C.ok }) +
        txt(180, 152, "배포 = 남들이 쓸 수 있는 곳에 올리기", { size: 11, color: C.muted })),
      related: ["push", "dns"],
    },
    {
      id: "cors", part: "웹 기초", term: "CORS", en: "Cross-Origin Resource Sharing",
      definition: "브라우저 보안 규칙이에요. 내 페이지(예: oddz.click)의 JavaScript가 다른 주소(출처)의 서버에 요청하면, 그 서버가 응답에 \"이 출처는 읽어도 돼\"라는 허락 표시(Access-Control-Allow-Origin 헤더)를 붙여 줘야만 브라우저가 결과를 읽게 해 줘요.\n출처(origin) = 프로토콜 + 도메인 + 포트. http://localhost:5173과 https://oddz.click은 다른 출처예요.\nCORS 오류는 내 코드보다 서버 설정 문제인 경우가 많아요. Supabase의 기본 API는 알아서 허락해 주지만, Edge Function은 허락 헤더와 OPTIONS 요청 처리를 직접 넣어야 해요.",
      analogy: "다른 반 교실에 심부름 가는 거예요. 그 반 선생님(서버)이 \"너희 반 학생은 들어와도 돼\"라고 문에 붙여 둬야, 복도 지킴이(브라우저)가 들여보내 줘요.",
      diagramLabel: "내 페이지가 다른 서버에 요청했을 때, 응답에 허락 표시가 있으면 읽게 해 주고 없으면 브라우저가 막는 그림",
      diagram: svg(360, 185,
        box(10, 20, 110, 50, "내 페이지\noddz.click", { fill: C.hi, size: 11 }) +
        box(240, 20, 110, 50, "다른 서버\napi.example.com", { fill: C.soft, size: 10 }) +
        arrow(120, 37, 238, 37, { label: "요청" }) + arrow(238, 55, 120, 55, { color: C.ok }) +
        box(10, 95, 165, 50, "응답에 허락 표시 있음\n→ 브라우저가 읽게 해 줌", { fill: C.okSoft, size: 10 }) +
        box(185, 95, 165, 50, "허락 표시 없음\n→ 브라우저가 막음 (CORS 오류)", { fill: C.noSoft, size: 10 }) +
        txt(180, 168, "허락 표시 = Access-Control-Allow-Origin 헤더", { size: 10, color: C.muted })),
      related: ["client-server", "edge-function", "status-code"],
    },
    {
      id: "url", part: "웹 기초", term: "URL 구조", en: "URL (인터넷 주소)",
      definition: "인터넷 주소는 여러 조각으로 이루어져 있어요.\n• 프로토콜(https://): 어떤 방식으로 통신할지\n• 도메인(oddz.click): 어느 서버인지\n• 경로(/study/): 서버 안의 어느 페이지·파일인지\n• 쿼리(?q=rls): 페이지에 넘기는 추가 값. 여러 개면 &로 이어요.\n• 해시(#foreign-key): 페이지 안의 위치. 서버로는 보내지지 않고 브라우저만 써요.\n이 공부집도 해시를 써서 #rls처럼 카드로 바로 이동해요.",
      analogy: "편지 주소예요. 나라(프로토콜) → 건물(도메인) → 호수(경로)로 찾아가고, 봉투 겉에 \"빠른 처리\" 같은 메모(쿼리)를 붙이고, 편지지 안의 \"3쪽 참고\"(해시)는 받는 사람만 봐요.",
      diagramLabel: "주소를 프로토콜, 도메인, 경로, 쿼리, 해시 다섯 조각으로 나눈 그림",
      diagram: svg(360, 120,
        [["https://", 62, C.gray, "프로토콜"], ["oddz.click", 78, C.hi, "도메인"], ["/study/", 58, C.soft, "경로"], ["?q=rls", 56, C.okSoft, "쿼리"], ["#foreign-key", 84, C.noSoft, "해시"]].reduce((acc, [s, w, f, l]) => {
          acc.out += box(acc.x, 30, w, 32, s, { fill: f, size: 11, rx: 0 }) + txt(acc.x + w / 2, 80, l, { size: 11, bold: true });
          acc.x += w; return acc;
        }, { x: 11, out: "" }).out +
        txt(180, 106, "해시(#)는 서버로 안 보내고 브라우저만 써요", { size: 10, color: C.muted })),
      related: ["dns", "http-methods"],
    },
    {
      id: "https", part: "웹 기초", term: "HTTPS", en: "HTTP Secure",
      definition: "브라우저와 서버가 주고받는 내용을 암호화하는 HTTP예요. 중간에서 누가 가로채도 내용을 읽거나 바꿀 수 없어요.\n주소창의 자물쇠 표시가 HTTPS라는 뜻이고, 서버가 인증서로 \"내가 진짜 그 사이트\"임을 증명해요.\n요즘은 거의 모든 사이트가 HTTPS를 쓰고, 로그인·키를 다루는 페이지는 반드시 HTTPS여야 해요. GitHub Pages와 Supabase는 기본으로 HTTPS예요.",
      analogy: "HTTP는 엽서, HTTPS는 잠긴 금고 상자예요. 엽서는 배달하는 사람 누구나 읽을 수 있지만, 금고 상자는 열쇠를 가진 받는 사람만 열 수 있어요.",
      diagramLabel: "HTTP는 중간에서 내용이 그대로 보이고, HTTPS는 암호화되어 읽을 수 없는 비교 그림",
      diagram: svg(360, 150,
        box(10, 15, 80, 40, "브라우저", { fill: C.hi, size: 11 }) + box(270, 15, 80, 40, "서버", { fill: C.soft, size: 11 }) +
        arrow(90, 35, 268, 35, { color: C.no, label: "HTTP: pw=1234" }) + txt(180, 60, "👀 중간에서 그대로 보여요", { size: 10, color: C.no }) +
        box(10, 85, 80, 40, "브라우저", { fill: C.hi, size: 11 }) + box(270, 85, 80, 40, "서버", { fill: C.soft, size: 11 }) +
        arrow(90, 105, 268, 105, { color: C.ok, label: "HTTPS: 🔒 x8#@k!…" }) + txt(180, 132, "암호화돼서 못 읽어요", { size: 10, color: C.ok })),
      related: ["url", "client-server"],
    },
    {
      id: "cookie-storage", part: "웹 기초", term: "쿠키와 localStorage", en: "Cookie / localStorage",
      definition: "둘 다 브라우저에 작은 데이터를 저장하는 곳이에요.\n• 쿠키: 같은 사이트에 요청할 때마다 브라우저가 자동으로 서버에 같이 보내요. 만료 날짜를 정할 수 있고, 로그인 유지에 많이 써요.\n• localStorage: 브라우저 안에만 보관되고 서버로 자동으로 가지 않아요. JavaScript로 읽고 써요(약 5MB). 창을 닫아도 남아요.\n(sessionStorage는 탭을 닫으면 지워져요.)\nsupabase-js는 브라우저에서 로그인 세션을 기본으로 localStorage에 저장해요.",
      analogy: "쿠키는 가게에 갈 때마다 자동으로 내미는 멤버십 카드예요. localStorage는 내 가방 속 메모장이라, 내가 꺼내 보기 전엔 아무에게도 안 보여요.",
      diagramLabel: "쿠키는 요청마다 서버로 자동으로 같이 가고, localStorage는 브라우저에만 보관되는 그림",
      diagram: svg(360, 160,
        box(10, 12, 200, 135, "", { fill: C.box }) + txt(110, 30, "브라우저", { bold: true }) +
        box(25, 45, 170, 42, "쿠키 🍪\n요청마다 자동으로 같이 감", { fill: C.hi, size: 10 }) +
        box(25, 97, 170, 42, "localStorage\n브라우저에만 보관", { fill: C.soft, size: 10 }) +
        box(260, 45, 90, 42, "서버", { bold: true }) + arrow(195, 66, 258, 66) +
        txt(220, 118, "◀ supabase-js 세션\n   기본 저장소", { anchor: "start", size: 10, color: C.muted })),
      related: ["auth", "jwt"],
    },
    {
      id: "jwt", part: "웹 기초", term: "JWT", en: "JSON Web Token",
      definition: "로그인한 사람이 누구인지 담은 출입증 문자열이에요. 점(.)으로 나뉜 세 부분으로 되어 있어요.\n• 헤더: 어떤 방식으로 서명했는지\n• 내용(payload): 사용자 id, 역할, 만료 시각(exp) 등\n• 서명: 서버만 아는 비밀로 만든 값. 내용을 한 글자라도 고치면 서명이 안 맞아서 가짜인 게 들통나요.\n주의: 내용은 암호화가 아니라 단순 인코딩이라 누구나 풀어 볼 수 있어요. 비밀번호 같은 비밀은 넣으면 안 돼요.\nSupabase의 access token과 anon 키가 모두 JWT예요.",
      analogy: "도장이 찍힌 출입증이에요. 이름과 유효기간은 누구나 읽을 수 있지만, 위조 방지 도장(서명) 때문에 내용을 몰래 고치면 경비원이 바로 알아채요.",
      diagramLabel: "JWT를 헤더, 내용, 서명 세 부분으로 나누고 내용은 누구나 읽을 수 있다는 그림",
      diagram: svg(360, 150,
        box(10, 30, 104, 30, "eyJhbGci…", { fill: C.noSoft, size: 11, rx: 0 }) + txt(120, 45, ".", { bold: true, size: 16 }) +
        box(127, 30, 104, 30, "eyJzdWIi…", { fill: C.soft, size: 11, rx: 0 }) + txt(237, 45, ".", { bold: true, size: 16 }) +
        box(244, 30, 104, 30, "SflKxwRJ…", { fill: C.okSoft, size: 11, rx: 0 }) +
        txt(62, 82, "헤더\n서명 방식", { size: 10 }) + txt(179, 82, "내용\nid · 역할 · 만료", { size: 10 }) + txt(296, 82, "서명\n위조 방지", { size: 10 }) +
        txt(180, 130, "내용은 누구나 읽을 수 있어요 (비밀은 넣지 않기)", { size: 11, color: C.no })),
      related: ["auth-uid", "auth", "api-keys"],
    },
    {
      id: "cache", part: "웹 기초", term: "캐시", en: "Cache",
      definition: "한 번 받은 파일이나 결과를 가까운 곳에 저장해 두고, 다음에는 다시 받지 않고 바로 쓰는 것이에요. 사이트가 빨라지고 서버 부담이 줄어요.\n대신 서버의 파일이 바뀌어도 브라우저가 옛 파일을 계속 쓰는 일이 생겨요. 그럴 땐 Ctrl+F5(강력 새로고침)로 새로 받아요.\n사이트를 만드는 쪽에서는 파일 주소 뒤에 ?v=2처럼 꼬리표를 바꿔서 \"새 파일\"로 인식하게 해요. oddz.click도 이 방법을 써요.",
      analogy: "자주 쓰는 양념을 찬장 대신 조리대 위에 꺼내 두는 거예요. 매번 찬장을 열 필요가 없어 빠르지만, 새 양념을 사 왔는데 조리대의 옛 양념을 계속 쓰는 실수가 생길 수 있어요.",
      diagramLabel: "처음 한 번 서버에서 받은 파일을 브라우저 캐시에 저장하고 다음부터는 캐시에서 빠르게 쓰는 그림",
      diagram: svg(360, 150,
        box(10, 50, 85, 50, "서버", { fill: C.soft, bold: true }) + arrow(95, 75, 133, 75) +
        box(135, 40, 90, 70, "브라우저 캐시\nstyle.css\nlogo.png", { fill: C.hi, size: 10 }) + arrow(225, 75, 263, 75, { color: C.ok }) +
        box(265, 50, 85, 50, "화면\n(빠르게)", { fill: C.okSoft, size: 11 }) +
        txt(114, 32, "처음 한 번", { size: 10, color: C.muted }) + txt(244, 32, "다음부터", { size: 10, color: C.ok }) +
        txt(180, 136, "새 버전이 안 보이면 Ctrl+F5, 또는 주소에 ?v=2", { size: 11, color: C.muted })),
      related: ["deploy", "url"],
    },
    {
      id: "webhook", part: "웹 기초", term: "웹훅", en: "Webhook",
      definition: "어떤 일이 생기면 상대 서비스가 내가 정해 둔 주소로 먼저 요청(보통 POST)을 보내 알려 주는 방식이에요.\n\"결제 끝났어?\"를 계속 묻는(폴링) 대신, 결제 서비스가 결제가 끝나는 순간 내 주소로 결과를 보내 줘요.\n받는 쪽은 항상 켜져 있는 서버 주소여야 해서, Supabase에서는 보통 Edge Function 주소를 웹훅으로 등록해요. 아무나 가짜 알림을 보낼 수 있으니 서명 확인이 필요해요.",
      analogy: "택배 도착 문자예요. 내가 현관문을 몇 분마다 열어 볼 필요 없이, 택배가 도착하면 기사님이 먼저 문자를 보내 줘요.",
      diagramLabel: "결제 서비스가 결제가 끝나면 내 주소로 먼저 알림을 보내는 웹훅 그림",
      diagram: svg(360, 145,
        txt(180, 22, "✖ \"끝났어?\" 하고 계속 묻지 않아도", { size: 10, color: C.muted }) +
        box(10, 50, 100, 50, "결제 서비스", { fill: C.soft, size: 11, bold: true }) +
        arrow(110, 75, 238, 75, { color: C.ok, label: "결제 완료! (POST)" }) +
        box(240, 50, 110, 50, "내 주소\n(Edge Function)", { fill: C.hi, size: 10 }) +
        txt(180, 128, "일이 생기면 상대가 먼저 알려 줘요", { size: 11, color: C.muted })),
      related: ["edge-function", "http-methods"],
    },

    // ───────── DB 기초 ─────────
    {
      id: "database", part: "DB 기초", term: "데이터베이스", en: "Database (DB)",
      definition: "앱이 쓰는 데이터를 정해진 형태로 저장해 두고, 필요할 때 빠르게 찾고 고칠 수 있게 해 주는 저장소입니다.\n보통 여러 개의 테이블(표)로 이루어져 있어요.",
      analogy: "가게 창고예요. 물건(데이터)을 아무렇게나 쌓지 않고 칸마다 이름을 붙여 정리해 두니까, \"민지 회원 정보 줘\" 하면 바로 꺼내 올 수 있어요.",
      diagramLabel: "데이터베이스 안에 회원, 주문, 상품 테이블이 있고 앱이 저장하고 꺼내는 그림",
      diagram: svg(360, 190,
        box(10, 15, 230, 160, "", { fill: C.soft }) + txt(125, 35, "데이터베이스", { bold: true }) +
        box(25, 60, 60, 44, "회원") + box(95, 60, 60, 44, "주문") + box(165, 60, 60, 44, "상품") +
        txt(125, 140, "테이블(표)들을 모아 둔 곳", { size: 11, color: C.muted }) +
        box(275, 70, 75, 54, "내 앱", { fill: C.hi, bold: true }) +
        arrow(273, 84, 242, 84, { label: "저장" }) + arrow(242, 110, 273, 110, { label: "꺼내기", dy: 14 })),
      related: ["table", "sql"],
    },
    {
      id: "table", part: "DB 기초", term: "테이블", en: "Table",
      definition: "같은 종류의 데이터를 행과 열로 정리한 표입니다. 회원은 members 테이블, 주문은 orders 테이블처럼 주제마다 하나씩 만들어요.\n열의 이름과 종류(숫자, 글자, 날짜 등)는 미리 정해 둡니다.",
      analogy: "엑셀 시트 한 장이에요. 맨 위 줄에 \"이름, 이메일\" 같은 항목을 적고, 아래로 한 줄씩 채워 나가요. 다만 엑셀과 달리 각 칸에 들어갈 값의 종류가 정해져 있어요.",
      diagramLabel: "id, name, email 열이 있는 members 테이블",
      diagram: svg(360, 150,
        table(20, 40, ["id", "name", "email"], [["1", "민지", "mj@a.com"], ["2", "준호", "jh@b.com"], ["3", "서연", "sy@c.com"]], { w: [40, 70, 110], title: "members 테이블" }) +
        txt(252, 51, "◀ 머리줄: 항목 이름", { anchor: "start", size: 11, color: C.muted }) +
        txt(252, 95, "◀ 한 줄에\n   회원 한 명", { anchor: "start", size: 11, color: C.muted })),
      related: ["row-column", "primary-key", "schema"],
    },
    {
      id: "row-column", part: "DB 기초", term: "행과 열", en: "Row / Column",
      definition: "행(row)은 테이블의 가로 한 줄로, 데이터 하나(회원 한 명, 주문 한 건)를 뜻해요. 레코드라고도 불러요.\n열(column)은 세로 한 줄로, 모든 행이 공통으로 가지는 항목(이름, 이메일)을 뜻해요.",
      analogy: "출석부에서 학생 한 명의 줄이 행이고, \"이름\", \"전화번호\"처럼 위에 적힌 항목 칸이 열이에요.",
      diagramLabel: "테이블에서 가로 한 줄은 행, 세로 한 줄은 열로 강조한 그림",
      diagram: svg(360, 160,
        txt(185, 25, "열(column) = 이메일 항목 ▼", { size: 11, color: C.accent, bold: true }) +
        table(20, 40, ["id", "name", "email"], [["1", "민지", "mj@a.com"], ["2", "준호", "jh@b.com"], ["3", "서연", "sy@c.com"]],
          { w: [40, 70, 110], cellFill: (r, c) => r === 1 ? C.hi : c === 2 ? C.soft : null }) +
        txt(250, 95, "◀ 행(row)\n   = 회원 한 명", { anchor: "start", size: 11, bold: true })),
      related: ["table"],
    },
    {
      id: "primary-key", part: "DB 기초", term: "기본키", en: "Primary Key (PK)",
      definition: "테이블에서 행 하나를 딱 하나로 가리키는 열입니다. 값이 겹치면 안 되고, 비어 있어도 안 돼요.\n보통 id 열을 기본키로 두고, 번호나 UUID를 자동으로 붙여요.",
      analogy: "학번이에요. 같은 반에 김민지가 두 명 있어도 학번은 다르니까, 학번만 대면 누구인지 정확히 알 수 있어요.",
      diagramLabel: "이름이 같은 두 회원을 id 열로 구분하는 그림",
      diagram: svg(360, 150,
        table(20, 40, ["id 🔑", "name"], [["1", "김민지"], ["2", "김민지"], ["3", "이준호"]], { w: [60, 90], title: "members", cellFill: (r, c) => c === 0 ? C.hi : null }) +
        txt(190, 84, "이름은 같아도\nid는 1과 2로 달라요", { anchor: "start" }) +
        txt(190, 125, "겹치지 않고, 비어 있을 수 없음", { anchor: "start", size: 11, color: C.muted })),
      related: ["foreign-key", "table"],
    },
    {
      id: "foreign-key", part: "DB 기초", term: "외래키", en: "Foreign Key (FK)",
      definition: "다른 테이블의 기본키를 가리키는 열입니다. 예를 들어 orders 테이블의 member_id는 members 테이블의 id를 가리켜요.\nDB는 외래키에 들어가는 값이 실제로 있는 행인지 확인하고, 없는 값이면 저장을 거절해요. 그래서 \"주인 없는 주문\" 같은 엉터리 데이터가 생기지 않아요.\n가리키던 행이 지워질 때 어떻게 할지(같이 지우기, 막기 등)도 정할 수 있어요(ON DELETE).",
      analogy: "주문서에 적는 회원번호예요. 주문서에 이름을 다 적는 대신 회원번호만 적어 두고, 자세한 정보는 회원 명부에서 찾아요. 그리고 명부에 없는 번호는 적을 수 없어요.",
      diagramLabel: "orders 테이블의 member_id가 members 테이블의 id를 가리키고, 없는 회원 번호 9는 거절되는 그림",
      diagram: svg(360, 190,
        table(15, 40, ["id", "item", "member_id"], [["10", "책", "1"], ["11", "펜", "1"], ["12", "컵", "2"]], { w: [35, 45, 75], title: "orders", cellFill: (r, c) => c === 2 ? C.soft : null }) +
        table(240, 40, ["id 🔑", "name"], [["1", "민지"], ["2", "준호"]], { w: [45, 60], title: "members", cellFill: (r, c) => c === 0 ? C.hi : null }) +
        arrow(172, 73, 237, 73) + arrow(172, 95, 237, 77) + arrow(172, 117, 237, 95) +
        box(15, 150, 165, 26, "member_id 9 → 없는 회원, 거절", { fill: C.noSoft, stroke: C.no, color: C.no, size: 11 }) +
        txt(292, 140, "외래키는\n기본키를 가리켜요", { size: 11, color: C.muted })),
      related: ["primary-key", "relation", "join", "rls-vs-fk"],
    },
    {
      id: "relation", part: "DB 기초", term: "관계 (1:N)", en: "Relationship (One-to-Many)",
      definition: "테이블끼리 외래키로 이어진 연결을 관계라고 해요. 가장 흔한 건 1:N(일대다)으로, 회원 한 명이 주문 여러 개를 가지는 경우예요.\n이때 외래키는 \"여러 개\" 쪽(orders)에 둡니다. 그 밖에 1:1, N:M(다대다, 중간 테이블이 필요)도 있어요.",
      analogy: "엄마 한 명과 아이 여러 명이에요. 아이마다 \"우리 엄마는 누구\"를 적어 두는 게 쉽지, 엄마 한 칸에 아이 이름을 전부 적기는 어렵잖아요.",
      diagramLabel: "회원 한 명에서 주문 세 개로 화살표가 이어지는 1대 N 관계 그림",
      diagram: svg(360, 175,
        box(20, 65, 90, 44, "회원 민지", { fill: C.hi, bold: true }) +
        box(230, 15, 110, 34, "주문: 책") + box(230, 70, 110, 34, "주문: 펜") + box(230, 125, 110, 34, "주문: 컵") +
        arrow(110, 87, 228, 32) + arrow(110, 87, 228, 87) + arrow(110, 87, 228, 142) +
        txt(65, 128, "1명", { bold: true, color: C.accent }) + txt(285, 168, "N개", { bold: true, color: C.accent })),
      related: ["foreign-key", "many-to-many"],
    },
    {
      id: "sql", part: "DB 기초", term: "SQL", en: "Structured Query Language",
      definition: "데이터베이스에 말을 거는 언어입니다. \"어떤 테이블에서, 어떤 조건으로, 무엇을\" 할지 문장으로 적어 보내면 DB가 그대로 처리해서 결과를 돌려줘요.\nSupabase는 PostgreSQL이라는 DB를 쓰고, 그 안에서도 SQL을 씁니다.",
      analogy: "식당 주문서 양식이에요. \"2번 테이블, 김치찌개, 맵기 덜\"처럼 정해진 형식으로 적으면 주방(DB)이 알아듣고 음식(결과)을 내줘요.",
      diagramLabel: "SQL 문장을 DB에 보내면 결과 표가 돌아오는 그림",
      diagram: svg(360, 165,
        box(10, 20, 170, 64, "SELECT name\nFROM members\nWHERE id = 1;", { size: 11 }) +
        arrow(180, 52, 223, 52, { label: "보내기" }) +
        box(225, 27, 60, 50, "DB", { fill: C.soft, bold: true }) +
        arrow(255, 77, 255, 106) +
        table(205, 110, ["name"], [["민지"]], { w: [100], cellFill: () => C.okSoft }) +
        txt(115, 132, "결과로 돌아온 표 ▶", { size: 11, color: C.muted })),
      related: ["query", "database"],
    },
    {
      id: "query", part: "DB 기초", term: "쿼리", en: "Query",
      definition: "DB에 보내는 요청 한 건입니다. SQL로 쓴 문장 하나가 쿼리 하나예요.\n크게 네 가지가 있어요: 읽기(SELECT), 추가(INSERT), 수정(UPDATE), 삭제(DELETE). 줄여서 CRUD라고도 불러요.",
      analogy: "도서관 사서에게 하는 부탁 한 번이에요. \"이 책 찾아 주세요\"(읽기), \"이 책 새로 들여 주세요\"(추가), \"제목이 잘못 적혔어요\"(수정), \"이 책은 폐기해 주세요\"(삭제).",
      diagramLabel: "쿼리의 네 종류 SELECT, INSERT, UPDATE, DELETE",
      diagram: svg(360, 150,
        box(10, 15, 165, 56, "SELECT\n읽기: 회원 목록 보기", { fill: C.soft, size: 11 }) +
        box(185, 15, 165, 56, "INSERT\n추가: 새 회원 넣기", { fill: C.okSoft, size: 11 }) +
        box(10, 80, 165, 56, "UPDATE\n수정: 이메일 바꾸기", { fill: C.hi, size: 11 }) +
        box(185, 80, 165, 56, "DELETE\n삭제: 탈퇴 회원 지우기", { fill: C.noSoft, size: 11 })),
      related: ["sql", "join", "http-methods"],
    },
    {
      id: "schema", part: "DB 기초", term: "스키마", en: "Schema",
      definition: "테이블에 어떤 열이 있고, 각 열에 어떤 종류의 값(글자, 숫자, 날짜 등)이 들어가며, 어떤 규칙(비어 있으면 안 됨, 겹치면 안 됨)을 지켜야 하는지 정한 설계도입니다.\nDB는 스키마와 맞지 않는 값을 거절해요. 예를 들어 날짜 열에 \"안녕\"은 들어가지 않아요.\n(Supabase에서는 테이블을 묶어 두는 폴더 같은 것도 스키마라고 불러요. public, auth 같은 이름이 그거예요.)",
      analogy: "회원가입 신청서 양식이에요. \"이름(필수), 생년월일(날짜만), 이메일(중복 불가)\"처럼 칸과 규칙이 미리 인쇄되어 있어서, 양식에 안 맞게 쓰면 접수가 안 돼요.",
      diagramLabel: "열 이름과 종류, 규칙을 적은 스키마 설계도대로 실제 데이터가 채워지는 그림",
      diagram: svg(360, 170,
        box(10, 15, 170, 125, "", { fill: C.box }) + txt(95, 33, "스키마 (설계도)", { bold: true }) +
        [["id", "uuid", "기본키"], ["name", "text", "필수"], ["email", "text", "중복 불가"], ["birth", "date", ""]].map((r, i) =>
          txt(22, 60 + i * 22, r[0], { anchor: "start", size: 11, bold: true }) +
          txt(70, 60 + i * 22, r[1], { anchor: "start", size: 11, color: C.accent }) +
          txt(112, 60 + i * 22, r[2], { anchor: "start", size: 11, color: C.muted })).join("") +
        arrow(182, 78, 208, 78) +
        table(212, 45, ["id", "name"], [["a1…", "민지"], ["b2…", "준호"]], { w: [50, 88], title: "실제 데이터" }) +
        txt(180, 158, "설계도와 안 맞는 값은 거절해요", { size: 11, color: C.muted })),
      related: ["table", "migration", "null", "constraints"],
    },
    {
      id: "null", part: "DB 기초", term: "NULL", en: "Null (값 없음)",
      definition: "칸에 값이 아예 없다(모른다)는 뜻의 특별한 표시입니다. 0이나 빈 글자('')와는 달라요. 0은 \"영\"이라는 값이 있는 거고, ''는 \"빈 글자\"라는 값이 있는 거예요.\nNULL은 비교도 특별해요. WHERE phone = NULL로는 못 찾고, WHERE phone IS NULL로 찾아야 해요.\n열에 NOT NULL 규칙을 걸면 그 칸은 비워 둘 수 없어요.",
      analogy: "설문지에서 \"0개\"라고 적은 것, 빈칸에 줄을 그어 \"없음\"이라고 쓴 것, 아예 답을 안 한 것은 다르잖아요. NULL은 \"아예 답을 안 한\" 상태예요.",
      diagramLabel: "숫자 0, 빈 글자, NULL이 서로 다른 것임을 비교한 그림",
      diagram: svg(360, 160,
        box(10, 20, 105, 70, "0\n숫자 영", { fill: C.soft, bold: true }) +
        box(127, 20, 105, 70, "''\n빈 글자", { fill: C.hi, bold: true }) +
        box(244, 20, 105, 70, "NULL\n값이 없음·모름", { fill: C.gray, bold: true, dash: true }) +
        txt(120, 112, "값이 있음", { size: 11, color: C.muted }) + txt(296, 112, "값 자체가 없음", { size: 11, color: C.muted }) +
        box(60, 125, 240, 26, "찾을 때: WHERE phone IS NULL", { size: 11, fill: C.box })),
      related: ["schema", "primary-key"],
    },
    {
      id: "join", part: "DB 기초", term: "JOIN", en: "Join (테이블 합치기)",
      definition: "외래키로 이어진 두 테이블을 하나의 결과 표로 합쳐서 읽는 쿼리입니다.\n예를 들어 orders에는 member_id만 있으니, members와 JOIN해야 \"누가 무엇을 주문했는지\"를 이름으로 볼 수 있어요.\nSELECT members.name, orders.item FROM orders JOIN members ON orders.member_id = members.id;\n(Supabase에서는 select('item, members(name)')처럼 쓰면 알아서 JOIN해 줘요.)",
      analogy: "주문서 더미와 회원 명부를 나란히 펴 놓고, 주문서의 회원번호를 명부에서 찾아 이름을 옆에 적어 넣는 거예요.",
      diagramLabel: "orders와 members 테이블을 member_id와 id로 맞춰 이름과 주문을 한 표로 합친 그림",
      diagram: svg(360, 215,
        table(10, 35, ["item", "member_id"], [["책", "1"], ["펜", "2"]], { w: [50, 75], title: "orders", cellFill: (r, c) => c === 1 ? C.soft : null }) +
        table(215, 35, ["id", "name"], [["1", "민지"], ["2", "준호"]], { w: [45, 90], title: "members", cellFill: (r, c) => c === 0 ? C.hi : null }) +
        arrow(137, 68, 213, 68) + arrow(137, 90, 213, 90) + txt(72, 118, "member_id = id 끼리 연결", { size: 10, color: C.muted }) +
        arrow(180, 104, 180, 136, { color: C.ok }) +
        table(110, 140, ["name", "item"], [["민지", "책"], ["준호", "펜"]], { w: [70, 70], cellFill: () => C.okSoft }) +
        txt(50, 162, "JOIN 결과 ▶", { size: 11, bold: true, color: C.ok })),
      related: ["foreign-key", "query"],
    },
    {
      id: "index", part: "DB 기초", term: "인덱스", en: "Index",
      definition: "특정 열의 값을 미리 정렬해 \"어떤 값이 어디에 있는지\" 적어 둔 목록입니다. 이게 있으면 DB가 테이블 전체를 처음부터 훑지 않고 바로 찾아가요.\n행이 많아질수록 차이가 커져요. 대신 데이터를 넣거나 고칠 때마다 인덱스도 고쳐야 해서 쓰기는 조금 느려지고 공간도 더 써요.\n기본키에는 자동으로 인덱스가 생기고, 자주 검색하거나 JOIN하는 열(예: 외래키)에 직접 만들어 주면 좋아요.",
      analogy: "두꺼운 책 맨 뒤의 \"찾아보기\"예요. \"RLS → 142쪽\"이라고 적혀 있으니 첫 장부터 넘길 필요 없이 바로 펼치면 돼요.",
      diagramLabel: "인덱스가 없으면 처음부터 하나씩 확인하고, 인덱스가 있으면 바로 찾아가는 비교 그림",
      diagram: svg(360, 175,
        txt(10, 18, "인덱스 없이", { anchor: "start", bold: true, size: 11 }) +
        [0, 1, 2, 3, 4, 5, 6, 7].map(i => box(10 + i * 42, 28, 36, 24, "", { fill: i === 7 ? C.hi : C.box, rx: 4 })).join("") +
        arrow(14, 62, 334, 62, { color: C.no, label: "처음부터 하나씩 확인", dy: 12 }) +
        txt(10, 102, "인덱스 있으면", { anchor: "start", bold: true, size: 11 }) +
        box(10, 115, 90, 44, "인덱스\n민지 → 8번", { fill: C.soft, size: 11 }) +
        [0, 1, 2, 3, 4, 5, 6, 7].map(i => box(110 + i * 30, 135, 26, 24, "", { fill: i === 7 ? C.hi : C.box, rx: 4 })).join("") +
        arrow(100, 122, 322, 131, { color: C.ok, label: "바로 이동", dy: -8 })),
      related: ["primary-key", "query"],
    },
    {
      id: "transaction", part: "DB 기초", term: "트랜잭션", en: "Transaction",
      definition: "여러 쿼리를 \"전부 성공하거나, 전부 없던 일로\" 처리하는 한 묶음입니다. 중간에 하나라도 실패하면 앞에서 한 것까지 모두 되돌려요(ROLLBACK). 다 성공해야 확정돼요(COMMIT).\n돈 이체처럼 반만 처리되면 큰일 나는 작업에 써요.\n(Git의 커밋과 이름은 같지만 다른 것이에요. 여기서 COMMIT은 \"이 묶음을 확정한다\"는 뜻이에요.)",
      analogy: "계좌 이체예요. 내 통장에서 돈이 빠졌는데 친구 통장에 안 들어가면 안 되잖아요. 은행은 둘 다 되거나, 둘 다 안 된 걸로 해요.",
      diagramLabel: "출금과 입금 두 단계를 묶어서, 둘 다 성공하면 확정되고 중간에 실패하면 되돌리는 그림",
      diagram: svg(360, 170,
        box(10, 20, 170, 120, "", { fill: C.soft, dash: true }) + txt(95, 37, "트랜잭션 (한 묶음)", { bold: true, size: 11 }) +
        box(25, 52, 140, 32, "① 민지 −10,000원", { size: 11 }) + box(25, 94, 140, 32, "② 준호 +10,000원", { size: 11 }) +
        box(210, 25, 140, 44, "둘 다 성공\n→ COMMIT (확정)", { fill: C.okSoft, size: 11 }) +
        box(210, 95, 140, 44, "중간에 실패\n→ ROLLBACK (되돌림)", { fill: C.noSoft, size: 11 }) +
        arrow(180, 62, 208, 47, { color: C.ok }) + arrow(180, 100, 208, 117, { color: C.no }) +
        txt(180, 160, "반만 처리되는 일은 없어요", { size: 11, color: C.muted })),
      related: ["query"],
    },
    {
      id: "constraints", part: "DB 기초", term: "제약 조건", en: "Constraints",
      definition: "열에 걸어 두는 규칙으로, 어긋나는 값은 DB가 저장을 거절해요. 앱 코드에서 실수해도 DB가 마지막으로 막아 줘요.\n• PRIMARY KEY: 기본키 (겹치면 안 되고 비면 안 됨)\n• FOREIGN KEY: 외래키 (가리키는 행이 실제로 있어야 함)\n• UNIQUE: 겹치면 안 됨 (예: 이메일)\n• NOT NULL: 비우면 안 됨\n• CHECK: 조건을 지켜야 함 (예: price >= 0)\n덧붙여 DEFAULT는 값을 안 넣었을 때 들어갈 기본값이에요(예: created_at default now()).",
      analogy: "회원가입 화면의 빨간 경고 문구예요. \"이미 쓰는 이메일입니다\", \"이름은 필수입니다\"처럼, 규칙에 안 맞으면 다음 단계로 못 넘어가요. 다만 이 경고는 DB가 직접 해요.",
      diagramLabel: "열마다 기본키, UNIQUE, NOT NULL, CHECK 규칙이 걸려 있고 규칙에 어긋난 값은 거절되는 그림",
      diagram: svg(360, 165,
        txt(35, 30, "PK", { size: 10, bold: true, color: C.accent }) + txt(120, 30, "UNIQUE", { size: 10, bold: true, color: C.accent }) +
        txt(220, 30, "NOT NULL", { size: 10, bold: true, color: C.accent }) + txt(305, 30, "CHECK ≥ 0", { size: 10, bold: true, color: C.accent }) +
        table(10, 42, ["id", "email", "name", "price"], [["1", "a@x.com", "민지", "3000"]], { w: [50, 120, 80, 90] }) +
        box(10, 100, 340, 26, "✖ email 중복   ✖ name 비움   ✖ price −500", { fill: C.noSoft, stroke: C.no, color: C.no, size: 11 }) +
        txt(180, 150, "규칙에 어긋난 값은 DB가 저장을 거절해요", { size: 11, color: C.muted })),
      related: ["schema", "null", "primary-key", "foreign-key"],
    },
    {
      id: "many-to-many", part: "DB 기초", term: "N:M 관계", en: "Many-to-Many (중간 테이블)",
      definition: "양쪽 모두 여러 개와 이어지는 관계예요. 학생 한 명이 여러 수업을 듣고, 수업 하나에도 여러 학생이 있어요.\n이럴 땐 어느 한쪽에 외래키를 두면 안 되고, 중간 테이블(예: enrollments)을 따로 만들어요. 중간 테이블에는 student_id와 class_id 두 외래키가 있고, 한 줄이 \"누가 무엇을 듣는다\"는 연결 하나예요.\n(student_id, class_id) 짝을 기본키나 UNIQUE로 묶으면 같은 연결이 두 번 들어가지 않아요.",
      analogy: "동아리 가입 명단이에요. 학생 명부와 동아리 목록은 따로 두고, \"민지-독서부\", \"민지-밴드부\", \"준호-독서부\"처럼 가입 한 건당 한 줄씩 적는 명단을 하나 더 만드는 거예요.",
      diagramLabel: "students와 classes 테이블을 중간 테이블 enrollments가 두 외래키로 이어 주는 그림",
      diagram: svg(360, 175,
        table(10, 40, ["id", "이름"], [["1", "민지"], ["2", "준호"]], { w: [30, 50], title: "students", cellFill: (r, c) => c === 0 ? C.hi : null }) +
        table(133, 40, ["student_id", "class_id"], [["1", "A"], ["1", "B"], ["2", "A"]], { w: [62, 55], title: "enrollments", cellFill: () => C.soft }) +
        table(285, 40, ["id", "수업"], [["A", "DB"], ["B", "Git"]], { w: [25, 45], title: "classes", cellFill: (r, c) => c === 0 ? C.hi : null }) +
        arrow(131, 73, 93, 73) + arrow(131, 95, 93, 77) + arrow(131, 117, 93, 95) +
        arrow(252, 73, 283, 73) + arrow(252, 95, 283, 95) + arrow(252, 117, 283, 77) +
        txt(180, 160, "학생 여러 명 ↔ 수업 여러 개: 중간 테이블로 연결", { size: 11, color: C.muted })),
      related: ["relation", "foreign-key", "join"],
    },
    {
      id: "order-limit", part: "DB 기초", term: "정렬과 페이지 나누기", en: "ORDER BY · LIMIT · OFFSET",
      definition: "ORDER BY는 결과를 어떤 열 기준으로 정렬할지 정해요. DESC는 큰 것(최신)부터, ASC는 작은 것부터예요. 정렬을 안 정하면 순서는 보장되지 않아요.\nLIMIT은 몇 개만 가져올지, OFFSET은 앞에서 몇 개를 건너뛸지 정해요. 둘을 합치면 \"한 쪽에 10개씩\" 같은 페이지 나누기가 돼요.\nSupabase: .order('created_at', { ascending: false }).range(0, 9) → 최신 10개. 한 번 요청에 기본 최대 1000행까지만 와요.",
      analogy: "게시판 목록이에요. 최신 글이 맨 위로 오게 줄 세우고(ORDER BY), 한 화면에 10개씩만 보여 주고(LIMIT), 2쪽을 누르면 앞의 10개를 건너뛰어요(OFFSET).",
      diagramLabel: "글을 최신순으로 정렬한 뒤 앞의 세 개는 1쪽, 다음 세 개는 2쪽으로 나누는 그림",
      diagram: svg(360, 172,
        txt(60, 45, "ORDER BY\n최신순 ▶", { size: 11, bold: true, color: C.accent }) +
        ["12/31 글", "12/30 글", "12/29 글", "12/28 글", "12/27 글", "12/26 글"].map((s, i) =>
          box(120, 12 + i * 23, 120, 20, s, { size: 10, rx: 4, fill: i < 3 ? C.hi : C.gray })).join("") +
        txt(252, 45, "◀ 1쪽: LIMIT 3", { anchor: "start", size: 11, bold: true }) +
        txt(252, 114, "◀ 2쪽: OFFSET 3", { anchor: "start", size: 11, color: C.muted }) +
        txt(180, 162, "Supabase: .order(…).range(0, 2)", { size: 11, color: C.muted })),
      related: ["query", "index"],
    },
    {
      id: "group-by", part: "DB 기초", term: "집계 (GROUP BY)", en: "COUNT · SUM · AVG · GROUP BY",
      definition: "여러 행을 묶어서 개수·합계·평균 같은 하나의 값으로 줄이는 것을 집계라고 해요.\n• COUNT(*): 몇 개인지 • SUM(price): 합계 • AVG(price): 평균 • MAX / MIN: 가장 큰·작은 값\nGROUP BY는 \"무엇별로\" 묶을지 정해요. 예) SELECT member, COUNT(*), SUM(price) FROM orders GROUP BY member; → 회원별 주문 수와 합계\n묶은 결과에 조건을 걸 때는 WHERE 대신 HAVING을 써요(예: HAVING COUNT(*) >= 2).",
      analogy: "반별 성적표 정리예요. 학생 한 명 한 명의 점수를 반별로 모은 뒤(GROUP BY), 반마다 인원수(COUNT)와 평균(AVG)을 한 줄로 적어요.",
      diagramLabel: "주문 테이블을 회원별로 묶어서 주문 수와 합계를 구한 그림",
      diagram: svg(360, 150,
        table(10, 40, ["member", "price"], [["민지", "3000"], ["준호", "1000"], ["민지", "2000"]], { w: [60, 60], title: "orders", cellFill: r => r === 1 ? C.soft : C.hi }) +
        arrow(134, 84, 172, 84, { color: C.ok }) + txt(153, 106, "GROUP\nBY", { size: 10, bold: true, color: C.ok }) +
        table(175, 51, ["member", "COUNT", "SUM"], [["민지", "2", "5000"], ["준호", "1", "1000"]], { w: [60, 50, 65], title: "회원별 결과", cellFill: r => r === 0 ? C.hi : C.soft }) +
        txt(180, 138, "여러 행을 묶어서 한 줄로 줄여요", { size: 11, color: C.muted })),
      related: ["query", "join"],
    },
    {
      id: "view", part: "DB 기초", term: "뷰", en: "View",
      definition: "자주 쓰는 SELECT 쿼리에 이름을 붙여 저장해 둔 가상 테이블이에요. 실제 데이터는 원래 테이블에 있고, 뷰는 \"어떻게 보여 줄지\"만 저장해요. 그래서 원래 테이블이 바뀌면 뷰 결과도 바로 바뀌어요.\n복잡한 JOIN을 매번 쓰지 않고 테이블처럼 select할 수 있어요.\nSupabase 주의: 뷰는 기본적으로 만든 사람 권한으로 실행돼서 RLS를 건너뛸 수 있어요. create view … with (security_invoker = true)로 만들면 요청한 사람 기준으로 RLS가 적용돼요.",
      analogy: "쇼핑몰의 \"내 주문 내역\" 화면이에요. 주문 정보는 창고 장부에 있고, 이 화면은 그중 내게 필요한 칸만 골라 보기 좋게 보여 주는 창일 뿐이에요.",
      diagramLabel: "JOIN 쿼리를 저장한 뷰가 원래 테이블에서 데이터를 가져와 가상 표처럼 보여 주는 그림",
      diagram: svg(360, 150,
        box(10, 25, 150, 76, "뷰 = 저장한 쿼리\nSELECT name, item\nFROM orders JOIN …", { fill: C.soft, size: 10 }) +
        arrow(160, 63, 198, 63) +
        table(200, 40, ["name", "item"], [["민지", "책"], ["준호", "펜"]], { w: [70, 80], title: "order_view (가상 표)", cellFill: () => C.okSoft }) +
        txt(180, 130, "실제 데이터는 원래 테이블에, 뷰는 보는 방법만", { size: 11, color: C.muted })),
      related: ["join", "rls"],
    },
    {
      id: "uuid", part: "DB 기초", term: "UUID", en: "Universally Unique Identifier",
      definition: "3f2a9c1e-7b4d-4c2a-9e1f-…처럼 생긴, 사실상 겹칠 일이 없는 아주 긴 무작위 id예요(32자리 16진수).\n1, 2, 3 같은 번호 id는 다음 번호를 짐작할 수 있고, 여러 곳에서 따로 만들면 겹칠 수 있어요. UUID는 어디서 만들어도 겹치지 않아서 안심하고 써요.\nSupabase의 auth.users의 id가 UUID라서, 사용자와 이어지는 user_id 열도 uuid 타입으로 만들어요. 기본값은 gen_random_uuid()로 자동 생성해요.",
      analogy: "번호표 대신 주는 복권 번호 같은 거예요. 대기 번호 15번 다음은 16번인 걸 누구나 알지만, 복권 번호는 다음 번호를 짐작할 수 없고 겹치지도 않아요.",
      diagramLabel: "1, 2, 3 같은 숫자 id와 짐작할 수 없는 긴 UUID를 비교한 그림",
      diagram: svg(360, 145,
        box(10, 15, 130, 92, "숫자 id\n1\n2\n3", { fill: C.gray, size: 11 }) +
        box(160, 15, 190, 92, "UUID\n3f2a9c1e-…\n9b07d4aa-…\nc81e5f02-…", { fill: C.soft, size: 11 }) +
        txt(75, 126, "다음 번호 짐작 가능", { size: 10, color: C.no }) +
        txt(255, 126, "겹치지 않고 짐작도 못 해요", { size: 10, color: C.ok })),
      related: ["primary-key", "auth"],
    },
    {
      id: "timestamptz", part: "DB 기초", term: "시간과 시간대", en: "timestamptz / UTC",
      definition: "같은 순간이라도 나라마다 시계가 달라요. 그래서 DB에는 기준 시각(UTC)으로 저장하고, 보여 줄 때 사용자의 시간대로 바꾸는 게 원칙이에요.\nPostgreSQL의 timestamptz(시간대 포함 시각) 타입이 이걸 해 줘요. timestamp(시간대 없음)는 어느 나라 시각인지 몰라서 헷갈리기 쉬워요.\n한국 시간(KST)은 UTC+9예요. 생성 시각 열은 보통 created_at timestamptz default now()로 만들어요.",
      analogy: "세계 시계예요. 서울이 오전 10시일 때 런던은 새벽 1시지만 같은 순간이잖아요. 기록은 \"런던 기준\" 하나로 해 두고, 보는 사람이 자기 시계로 바꿔 읽는 거예요.",
      diagramLabel: "UTC로 저장한 한 순간을 한국과 런던에서 각자 시각으로 바꿔 보는 그림",
      diagram: svg(360, 160,
        box(110, 12, 140, 44, "저장: UTC\n12-31 01:00", { fill: C.soft, size: 11, bold: true }) +
        arrow(150, 56, 95, 92) + arrow(210, 56, 265, 92) +
        box(10, 94, 165, 44, "한국에서 보면 (+9)\n12-31 오전 10:00", { fill: C.hi, size: 10 }) +
        box(185, 94, 165, 44, "런던에서 보면 (+0)\n12-31 새벽 1:00", { fill: C.okSoft, size: 10 }) +
        txt(180, 152, "같은 순간, 보는 곳에 따라 시계만 달라요", { size: 10, color: C.muted })),
      related: ["schema", "constraints"],
    },

    // ───────── Supabase ─────────
    {
      id: "rls", part: "Supabase", term: "RLS", en: "Row Level Security (행 수준 보안)",
      definition: "테이블의 행마다 \"이 사람이 이 행을 보거나 고칠 수 있는지\"를 DB가 직접 검사하는 기능입니다.\nSupabase는 브라우저에서 DB로 바로 요청이 가기 때문에, RLS가 꺼져 있으면 누구나 모든 행을 읽고 고칠 수 있어요. 그래서 테이블마다 RLS를 켜는 게 기본이에요.\nRLS를 켜고 정책을 하나도 안 만들면 아무 행도 보이지 않아요(전부 막힘). 그다음 정책으로 허용할 것만 열어 줘요.",
      analogy: "아파트 우편함이에요. 우편함이 한 벽에 다 모여 있어도, 내 열쇠로는 내 칸만 열려요. RLS가 꺼진 건 모든 칸이 잠기지 않은 상태예요.",
      diagramLabel: "RLS가 켜진 todos 테이블에서 민지에게는 user_id가 민지인 행만 보이는 그림",
      diagram: svg(360, 185,
        box(10, 75, 72, 44, "민지\n(로그인)", { fill: C.hi, size: 11, bold: true }) +
        table(130, 40, ["id", "user_id", "title"], [["1", "민지", "장보기"], ["2", "준호", "운동"], ["3", "민지", "독서"], ["4", "서연", "공부"]],
          { w: [35, 65, 110], title: "todos (RLS 켜짐)", cellFill: r => r === 0 || r === 2 ? C.okSoft : C.gray }) +
        arrow(82, 92, 127, 73, { color: C.ok }) + arrow(82, 102, 127, 117, { color: C.ok }) +
        txt(235, 172, "민지에게는 초록 행만 보여요", { size: 11, color: C.ok, bold: true })),
      related: ["policy", "auth-uid", "rls-vs-fk"],
    },
    {
      id: "policy", part: "Supabase", term: "정책", en: "Policy",
      definition: "RLS에서 \"누가, 어떤 행에, 무엇을(읽기·추가·수정·삭제) 할 수 있는지\"를 적은 규칙입니다. 행마다 조건을 따져서 참인 행만 허용해요.\n• USING: 이미 있는 행 중 어떤 걸 보거나 고칠 수 있는지\n• WITH CHECK: 새로 넣거나 고친 결과가 규칙에 맞는지\n예) using (user_id = auth.uid()) → 내 행만 허용",
      analogy: "건물 경비원이 들고 있는 출입 규칙표예요. \"이 층은 이 회사 직원만\"이라고 적혀 있으면, 경비원은 들어오는 사람마다 출입증을 보고 규칙에 맞는 사람만 통과시켜요.",
      diagramLabel: "요청이 정책 조건을 거쳐 user_id가 민지인 행만 통과하는 그림",
      diagram: svg(360, 175,
        box(10, 15, 105, 50, "민지의 요청\n\"할 일 보여줘\"", { size: 11 }) +
        arrow(115, 40, 143, 40) +
        box(145, 8, 130, 64, "정책\nuser_id = auth.uid()", { fill: C.soft, size: 11, bold: true }) +
        arrow(210, 72, 210, 98) +
        box(10, 100, 82, 32, "민지의 행 ✔", { fill: C.okSoft, size: 11 }) +
        box(98, 100, 82, 32, "준호의 행 ✖", { fill: C.noSoft, size: 11 }) +
        box(186, 100, 82, 32, "민지의 행 ✔", { fill: C.okSoft, size: 11 }) +
        box(274, 100, 82, 32, "서연의 행 ✖", { fill: C.noSoft, size: 11 }) +
        txt(180, 155, "행마다 조건을 따져서 ✔인 행만 통과", { size: 11, color: C.muted })),
      related: ["rls", "auth-uid"],
    },
    {
      id: "auth-uid", part: "Supabase", term: "auth.uid()", en: "현재 로그인한 사용자의 id",
      definition: "요청을 보낸 사람이 누구인지 DB 안에서 알려 주는 함수입니다. 로그인한 사용자의 id(UUID)를 돌려주고, 로그인하지 않았으면 null을 돌려줘요.\n로그인하면 Supabase가 출입증(JWT 토큰)을 주고, 이후 요청마다 그 출입증이 같이 가요. DB는 출입증을 읽어 auth.uid() 값을 정해요.\n정책에서 \"user_id = auth.uid()\"처럼 써서 \"내 것만\" 규칙을 만들어요.",
      analogy: "출입증에 적힌 사원번호예요. 경비원(정책)은 \"이 출입증 주인이 누구지?\"를 auth.uid()로 확인해요. 출입증이 없으면(로그인 안 함) 번호도 없어요(null).",
      diagramLabel: "로그인하면 JWT 출입증이 생기고, DB에서 auth.uid()가 그 id를 돌려주는 그림",
      diagram: svg(360, 175,
        box(10, 20, 80, 44, "로그인\n(민지)", { fill: C.hi, size: 11 }) + arrow(90, 42, 123, 42) +
        box(125, 15, 110, 54, "출입증 (JWT)\nid: a1b2…", { fill: C.soft, size: 11 }) + arrow(235, 42, 268, 42) +
        box(270, 20, 80, 44, "DB", { bold: true }) +
        txt(180, 98, "DB 안에서 auth.uid()를 부르면", { size: 12 }) +
        box(95, 113, 170, 30, "→ a1b2… (민지의 id)", { fill: C.okSoft, size: 12 }) +
        txt(180, 162, "로그인 안 했으면 → null", { size: 11, color: C.muted })),
      related: ["policy", "rls", "auth"],
    },
    {
      id: "api-keys", part: "Supabase", term: "anon 키와 service_role 키", en: "API Keys",
      definition: "Supabase에 요청할 때 쓰는 열쇠입니다.\n• anon 키: 브라우저 코드에 넣어도 되는 공개 열쇠. 이 키로 들어온 요청은 RLS 검사를 받아요. RLS가 있어서 공개해도 안전한 거예요.\n• service_role 키: RLS를 건너뛰는 관리자 열쇠. 서버나 관리 스크립트에서만 쓰고, 브라우저 코드나 GitHub에 절대 올리면 안 돼요.\n(새 프로젝트에서는 각각 publishable 키, secret 키라는 이름으로 보일 수 있어요.)",
      analogy: "anon 키는 손님용 출입카드예요. 누구에게 줘도 되지만, 들어가면 경비원 검사를 받아요. service_role 키는 건물 마스터키예요. 검사 없이 모든 문이 열리니까 잃어버리면 큰일 나요.",
      diagramLabel: "anon 키 요청은 RLS 검사를 거쳐 내 행만, service_role 키 요청은 RLS를 건너뛰어 모든 행에 닿는 그림",
      diagram: svg(360, 195,
        box(10, 20, 95, 44, "anon 키\n(브라우저)", { fill: C.okSoft, size: 11 }) + arrow(105, 42, 148, 42) +
        box(150, 15, 70, 54, "RLS\n검사", { fill: C.soft, bold: true }) + arrow(220, 42, 253, 42) +
        box(255, 20, 95, 44, "내 행만", { size: 11 }) +
        box(10, 110, 95, 44, "service_role 키\n(서버 전용)", { fill: C.noSoft, size: 11 }) +
        arrow(105, 132, 253, 132, { color: C.no, dash: true, label: "RLS 건너뜀" }) +
        box(255, 110, 95, 44, "모든 행", { size: 11, bold: true }) +
        txt(180, 180, "service_role 키가 새면 누구나 모든 데이터에 접근해요", { size: 11, color: C.no })),
      related: ["rls", "env", "edge-function"],
    },
    {
      id: "rls-vs-fk", part: "Supabase", term: "RLS vs 외래키", en: "헷갈리기 쉬운 두 가지",
      definition: "둘 다 \"행\"을 다루지만 묻는 질문이 달라요.\n• 외래키: 데이터 ↔ 데이터. \"이 주문에 적힌 회원이 실제로 있나?\" 데이터가 서로 맞는지 지켜요. 누가 요청했는지는 상관없어요.\n• RLS: 사람 ↔ 데이터. \"요청한 이 사람이 이 행을 보거나 고칠 수 있나?\" 접근 권한을 지켜요.\n그래서 같이 써요. 예를 들어 todos.user_id는 외래키로 실제 사용자를 가리키게 하고, RLS 정책으로 \"user_id가 나인 행만\" 보이게 해요.",
      analogy: "외래키는 주민등록 확인이에요. 주문서에 적힌 사람이 실존 인물인지 봐요. RLS는 우편함 열쇠예요. 그 사람이 실존하든 말든, 지금 열려는 사람이 주인인지 봐요.",
      diagramLabel: "왼쪽은 외래키가 주문과 회원을 잇는 데이터끼리의 확인, 오른쪽은 RLS가 사람과 행 사이의 권한을 확인하는 비교 그림",
      diagram: svg(360, 200,
        box(5, 5, 170, 190, "", { fill: C.box }) + txt(90, 25, "외래키", { bold: true, color: C.accent, size: 13 }) +
        box(18, 45, 62, 34, "주문", { size: 11 }) + box(100, 45, 62, 34, "회원", { size: 11 }) + arrow(80, 62, 98, 62) +
        txt(90, 110, "데이터 ↔ 데이터", { bold: true }) +
        txt(90, 152, "\"이 주문의 회원이\n실제로 있나?\"", { size: 11, color: C.muted }) +
        box(185, 5, 170, 190, "", { fill: C.box }) + txt(270, 25, "RLS", { bold: true, color: C.ok, size: 13 }) +
        box(198, 45, 62, 34, "사람", { size: 11, fill: C.hi }) + box(280, 45, 62, 34, "행", { size: 11 }) + arrow(260, 62, 278, 62, { color: C.ok }) +
        txt(270, 110, "사람 ↔ 데이터", { bold: true }) +
        txt(270, 152, "\"이 사람이 이 행을\n보거나 고칠 수 있나?\"", { size: 11, color: C.muted })),
      related: ["foreign-key", "rls"],
    },
    {
      id: "migration", part: "Supabase", term: "마이그레이션", en: "Migration",
      definition: "DB 구조(스키마)를 바꾼 내용을 SQL 파일로 하나씩 남겨 두고, 순서대로 적용하는 방식입니다. 파일 이름 앞에 시간이 붙어서 순서가 정해져요.\n대시보드에서 손으로 테이블을 고치면 무엇을 바꿨는지 기록이 안 남아요. 마이그레이션 파일로 남기면 내 컴퓨터 DB와 배포용 DB를 똑같이 맞출 수 있고, 파일도 Git으로 함께 관리돼요.\nSupabase CLI: supabase migration new 이름 → 파일에 SQL 작성 → supabase db push",
      analogy: "가구 조립 설명서의 단계 번호예요. 1번, 2번, 3번을 순서대로 따라 하면 누가 조립해도 같은 가구가 나와요. 마이그레이션 파일도 순서대로 실행하면 어느 DB든 같은 구조가 돼요.",
      diagramLabel: "번호가 붙은 마이그레이션 파일 세 개가 순서대로 DB에 적용되는 그림",
      diagram: svg(360, 165,
        box(10, 15, 100, 54, "001\ntodos 만들기", { size: 11 }) + arrow(110, 42, 128, 42) +
        box(130, 15, 100, 54, "002\ndone 열 추가", { size: 11 }) + arrow(230, 42, 248, 42) +
        box(250, 15, 100, 54, "003\nRLS 켜기", { size: 11 }) +
        arrow(180, 72, 180, 106, { color: C.ok }) + txt(195, 89, "supabase db push", { anchor: "start", size: 11, bold: true, color: C.ok }) +
        box(105, 108, 150, 44, "DB\n(어디서든 같은 구조)", { fill: C.soft, size: 11 })),
      related: ["schema", "rls", "commit"],
    },
    {
      id: "env", part: "Supabase", term: "환경 변수 (.env)", en: "Environment Variables",
      definition: "API 주소나 키처럼 코드에 직접 적으면 곤란한 값을 코드 밖 .env 파일에 따로 적어 두고, 코드에서는 이름으로 불러 쓰는 방식입니다.\n.env 파일은 .gitignore에 적어서 GitHub에 올라가지 않게 해요.\n주의: Vite의 VITE_로 시작하는 값처럼 화면(브라우저) 코드에서 쓰는 환경 변수는 완성된 코드 안에 그대로 들어가서 누구나 볼 수 있어요. 그래서 브라우저 쪽에는 anon 키만 넣고, service_role 키는 서버 쪽에만 둬요.",
      analogy: "현관 비밀번호를 벽에 써 붙이는 대신 내 수첩에 적어 두고, 필요할 때만 꺼내 보는 거예요. 집 사진(코드)을 인터넷에 올려도 수첩(.env)은 안 올라가요.",
      diagramLabel: ".env 파일의 값을 코드가 이름으로 읽어 가고, .gitignore 덕분에 .env는 GitHub에 올라가지 않는 그림",
      diagram: svg(360, 175,
        box(10, 15, 150, 74, ".env\nSUPABASE_URL=https://…\nSUPABASE_ANON_KEY=eyJ…", { size: 10, fill: C.hi }) +
        arrow(160, 52, 213, 52, { label: "읽기" }) +
        box(215, 15, 135, 74, "코드\nimport.meta.env\n.VITE_SUPABASE_URL", { size: 10 }) +
        box(10, 115, 160, 40, ".gitignore에 .env 적기", { size: 11, fill: C.box }) +
        arrow(170, 135, 203, 135, { color: C.no, dash: true, label: "✖" }) +
        box(205, 115, 145, 40, "GitHub엔 안 올라감", { size: 11, fill: C.okSoft })),
      related: ["api-keys", "gitignore"],
    },
    {
      id: "storage", part: "Supabase", term: "Storage 버킷", en: "Storage Bucket",
      definition: "Supabase에서 이미지, PDF 같은 파일을 저장하는 곳이 Storage이고, 그 안에서 파일을 담는 큰 폴더가 버킷이에요.\n• 공개(public) 버킷: 파일 주소만 알면 누구나 볼 수 있어요. 프로필 사진에 써요.\n• 비공개(private) 버킷: RLS 정책을 통과한 사람만 올리고 볼 수 있어요. 파일 권한도 테이블처럼 정책으로 정해요(storage.objects 테이블).\nDB에는 파일 자체 대신 파일 경로(예: avatars/minji.png)만 적어 두는 게 보통이에요.",
      analogy: "건물의 사물함 구역이에요. 로비의 공용 진열장(공개 버킷)은 지나가는 누구나 볼 수 있고, 개인 사물함(비공개 버킷)은 자기 열쇠가 있어야 열려요.",
      diagramLabel: "누구나 볼 수 있는 공개 버킷과 정책을 통과한 사람만 볼 수 있는 비공개 버킷 비교 그림",
      diagram: svg(360, 170,
        box(10, 15, 165, 125, "", { fill: C.okSoft }) + txt(92, 33, "avatars (공개)", { bold: true, size: 12 }) +
        box(25, 48, 135, 26, "minji.png", { size: 11 }) + box(25, 80, 135, 26, "junho.png", { size: 11 }) +
        txt(92, 124, "주소만 알면 누구나", { size: 11, color: C.ok, bold: true }) +
        box(185, 15, 165, 125, "", { fill: C.noSoft }) + txt(267, 33, "receipts (비공개)", { bold: true, size: 12 }) +
        box(200, 48, 135, 26, "민지/12월.pdf", { size: 11 }) + box(200, 80, 135, 26, "준호/12월.pdf", { size: 11 }) +
        txt(267, 124, "정책 통과한 사람만", { size: 11, color: C.no, bold: true }) +
        txt(180, 158, "버킷 = 파일을 담는 큰 폴더", { size: 11, color: C.muted })),
      related: ["policy", "rls"],
    },
    {
      id: "auth", part: "Supabase", term: "Auth와 세션", en: "Authentication / Session",
      definition: "Auth는 회원가입·로그인을 맡는 Supabase 기능이에요. 이메일·비밀번호, 매직 링크, 구글 로그인 등을 지원해요. 가입한 회원은 auth 스키마의 auth.users 테이블에 저장돼요.\n세션은 \"로그인한 상태\"예요. 로그인하면 짧게 쓰는 출입증(access token, JWT)과 그걸 새로 받는 교환권(refresh token)을 받고, supabase-js가 알아서 출입증을 갱신해 줘요.\n닉네임 같은 내 앱의 회원 정보는 auth.users를 직접 고치지 말고, public.profiles 테이블을 만들어 id를 외래키로 연결하는 게 보통이에요.",
      analogy: "놀이공원 입장 절차예요. 매표소(Auth)에서 신분 확인을 하면 손목 밴드(세션)를 채워 줘요. 밴드가 있는 동안은 놀이기구마다 다시 신분증을 안 보여 줘도 돼요.",
      diagramLabel: "로그인하면 Supabase Auth가 세션 출입증을 주고, 회원은 auth.users 테이블에 저장되는 그림",
      diagram: svg(360, 180,
        box(10, 20, 95, 44, "회원가입·로그인\n(이메일 등)", { size: 10, fill: C.hi }) + arrow(105, 42, 128, 42) +
        box(130, 15, 100, 54, "Supabase\nAuth", { fill: C.soft, bold: true }) + arrow(230, 42, 253, 42, { color: C.ok }) +
        box(255, 20, 95, 44, "세션\n(출입증 JWT)", { fill: C.okSoft, size: 11 }) +
        arrow(180, 69, 180, 101) +
        box(95, 103, 170, 44, "auth.users\n(회원 명부)", { size: 11 }) +
        txt(180, 168, "내 앱의 회원 정보는 profiles 테이블로 따로", { size: 11, color: C.muted })),
      related: ["auth-uid", "foreign-key", "schema", "function-trigger"],
    },
    {
      id: "edge-function", part: "Supabase", term: "Edge Function", en: "Edge Functions",
      definition: "Supabase 서버에서 돌아가는 내 코드(TypeScript)입니다. 브라우저 코드에 두면 안 되는 일을 여기서 해요.\n• 비밀 키가 필요한 일: 결제, 메일 보내기, AI API 부르기\n• service_role 키로 RLS를 건너뛰어야 하는 관리 작업\n• 외부 서비스가 보내는 알림(웹훅) 받기\n브라우저는 함수 주소로 요청만 보내고, 비밀 키는 함수 쪽 환경 변수(시크릿)에만 둬요.",
      analogy: "가게 카운터 뒤의 직원이에요. 손님(브라우저)은 금고 열쇠를 받을 수 없으니, \"환불해 주세요\"라고 부탁만 하면 직원이 뒤에서 금고(비밀 키)를 열어 처리해 줘요.",
      diagramLabel: "브라우저가 Edge Function에 요청하면 함수가 비밀 키로 외부 API와 DB를 대신 처리하는 그림",
      diagram: svg(360, 175,
        box(10, 60, 90, 50, "브라우저\n(anon 키)", { fill: C.okSoft, size: 11 }) + arrow(100, 85, 128, 85) +
        box(130, 40, 110, 90, "Edge Function\n(서버 코드)\n비밀 키 보관", { fill: C.soft, size: 11 }) +
        arrow(240, 70, 268, 45) + arrow(240, 100, 268, 125) +
        box(270, 25, 80, 40, "결제·메일\nAPI", { size: 10 }) +
        box(270, 105, 80, 40, "DB\n(service_role)", { size: 10 }) +
        txt(180, 163, "브라우저에 둘 수 없는 일을 대신 해요", { size: 11, color: C.muted })),
      related: ["api-keys", "env", "client-server"],
    },
    {
      id: "realtime", part: "Supabase", term: "Realtime", en: "실시간 구독",
      definition: "DB의 행이 추가·수정·삭제되면 그 소식을 구독 중인 화면에 바로 보내 주는 기능입니다. 새로고침 없이 채팅, 알림, 함께 보는 할 일 목록 같은 걸 만들 수 있어요.\n코드에서 채널을 열고 postgres_changes를 구독해요. 테이블마다 Realtime을 켜 줘야 하고(대시보드의 Replication 설정), RLS도 그대로 적용돼서 볼 권한이 있는 변경만 와요.",
      analogy: "유튜브 알림 설정이에요. 구독해 두면 새 영상이 올라올 때 내가 들어가 보지 않아도 알림이 와요.",
      diagramLabel: "DB 테이블에 행이 바뀌면 구독 중인 여러 화면에 변경 알림이 동시에 가는 그림",
      diagram: svg(360, 170,
        box(10, 60, 90, 50, "DB\ntodos", { fill: C.soft, bold: true }) +
        txt(55, 128, "행이 바뀌면", { size: 10, color: C.muted }) +
        box(250, 15, 100, 34, "민지 화면", { size: 11 }) + box(250, 68, 100, 34, "준호 화면", { size: 11 }) + box(250, 121, 100, 34, "서연 화면", { size: 11 }) +
        arrow(100, 85, 248, 32, { color: C.ok }) + arrow(100, 85, 248, 85, { color: C.ok, label: "변경 알림" }) + arrow(100, 85, 248, 138, { color: C.ok }) +
        txt(55, 150, "새로고침 없이\n바로 반영", { size: 10, color: C.ok, bold: true })),
      related: ["rls"],
    },
    {
      id: "supabase-js", part: "Supabase", term: "supabase-js 클라이언트", en: "createClient",
      definition: "JavaScript 코드에서 Supabase를 쓰게 해 주는 공식 라이브러리예요. 프로젝트 주소와 anon 키로 클라이언트를 한 번 만들고(createClient), 앱 전체에서 그걸 같이 써요.\n이 클라이언트가 DB 조회, 로그인, 파일 업로드 요청을 대신 만들어 보내요.\n결과는 항상 { data, error } 모양으로 와요. 요청이 실패해도 예외가 나지 않을 때가 많으니 error를 꼭 확인하세요. 그리고 RLS에 막히면 error 없이 data가 빈 목록일 수 있어요.",
      analogy: "Supabase 전용 리모컨이에요. 처음에 내 TV(프로젝트 주소)와 짝을 맞춰 두면, 버튼(from, select, auth.signIn…)만 눌러도 알아서 신호를 보내 줘요.",
      diagramLabel: "createClient로 클라이언트를 만들고, 요청 결과가 data와 error로 나뉘어 돌아오는 그림",
      diagram: svg(360, 165,
        box(10, 10, 340, 32, "createClient(주소, anon 키) → supabase", { fill: C.hi, size: 11 }) +
        arrow(180, 42, 180, 58) +
        box(10, 60, 340, 32, "await supabase.from('todos').select('*')", { fill: C.soft, size: 11 }) +
        arrow(110, 92, 90, 113, { color: C.ok }) + arrow(250, 92, 270, 113, { color: C.no }) +
        box(10, 115, 160, 40, "data: 결과 목록", { fill: C.okSoft, size: 11 }) +
        box(190, 115, 160, 40, "error: 무엇이 틀렸는지", { fill: C.noSoft, size: 11 })),
      related: ["api", "api-keys", "env"],
    },
    {
      id: "function-trigger", part: "Supabase", term: "DB 함수와 트리거", en: "Database Function / Trigger",
      definition: "DB 함수는 DB 안에 저장해 두는 SQL 코드 묶음이에요. 여러 단계를 한 번에 처리하거나 계산할 때 쓰고, 코드에서 supabase.rpc('함수이름', { 인자 })로 불러요.\n트리거는 \"이 테이블에 행이 추가·수정·삭제되면 이 함수를 자동으로 실행해\"라는 설정이에요.\n가장 흔한 예: 회원가입으로 auth.users에 행이 생기면, 트리거가 함수를 실행해 public.profiles에 그 사람의 행을 자동으로 만들어요.",
      analogy: "도어벨 카메라 설정이에요. \"문 앞에 누가 오면(이벤트) → 녹화하고 알림 보내기(함수)\"를 정해 두면, 내가 지켜보지 않아도 알아서 실행돼요.",
      diagramLabel: "회원가입으로 auth.users에 행이 생기면 트리거가 함수를 실행해 profiles에 행을 자동으로 만드는 그림",
      diagram: svg(360, 180,
        box(10, 20, 95, 44, "회원가입", { fill: C.hi, size: 11 }) + arrow(105, 42, 128, 42) +
        box(130, 20, 100, 44, "auth.users\n새 행 추가", { size: 11 }) + arrow(230, 42, 253, 42) +
        box(255, 15, 95, 54, "트리거\n자동 실행", { fill: C.soft, size: 11, bold: true }) +
        arrow(302, 69, 302, 98) +
        box(230, 100, 120, 44, "함수\nhandle_new_user()", { fill: C.soft, size: 10 }) +
        arrow(230, 122, 172, 122, { color: C.ok }) +
        box(40, 100, 130, 44, "profiles\n새 행 자동 생성", { fill: C.okSoft, size: 11 }) +
        txt(180, 166, "직접 부를 때: supabase.rpc('함수이름')", { size: 11, color: C.muted })),
      related: ["auth", "transaction"],
    },
    {
      id: "editors", part: "Supabase", term: "Table Editor와 SQL Editor", en: "Supabase 대시보드",
      definition: "Supabase 대시보드에서 DB를 다루는 두 화면이에요.\n• Table Editor: 엑셀처럼 표를 보면서 행을 추가·수정하고, 열을 만들 수 있어요. 처음 배울 때 편해요.\n• SQL Editor: SQL을 직접 써서 실행해요. 테이블 만들기, RLS 정책, 함수·트리거처럼 Table Editor로 하기 어려운 일을 해요. 자주 쓰는 쿼리는 저장해 둘 수 있어요.\n주의: 대시보드에서 바꾼 구조는 기록이 안 남으니, 오래 갈 프로젝트라면 마이그레이션 파일로도 남겨 두세요.",
      analogy: "자동차의 자동 변속기와 수동 변속기예요. Table Editor는 버튼만 누르면 되는 자동, SQL Editor는 직접 조작해서 무엇이든 할 수 있는 수동이에요.",
      diagramLabel: "표로 보고 고치는 Table Editor와 SQL을 직접 실행하는 SQL Editor 비교 그림",
      diagram: svg(360, 150,
        box(10, 12, 165, 115, "", { fill: C.box }) + txt(92, 30, "Table Editor", { bold: true }) +
        table(25, 48, ["id", "title"], [["1", "장보기"], ["2", "운동"]], { w: [30, 105] }) +
        box(185, 12, 165, 115, "", { fill: C.box }) + txt(267, 30, "SQL Editor", { bold: true }) +
        box(198, 46, 140, 70, "select *\nfrom todos\nwhere done = false;", { fill: "#1d1d1f", color: "#e8e8e8", size: 10 }) +
        txt(180, 142, "쉬운 표 화면 ↔ 무엇이든 되는 SQL 화면", { size: 10, color: C.muted })),
      related: ["sql", "migration"],
    },
    {
      id: "gen-types", part: "Supabase", term: "타입 생성", en: "supabase gen types",
      definition: "DB의 테이블·열 구조를 읽어서 TypeScript 타입 파일을 자동으로 만들어 주는 명령이에요.\nsupabase gen types typescript --project-id 프로젝트ID > database.types.ts\n이 파일을 createClient에 알려 주면, 편집기가 테이블 이름과 열 이름을 자동완성해 주고 오타(예: tilte)를 미리 빨간 줄로 잡아 줘요.\nDB 구조를 바꾸면 다시 실행해서 파일을 새로 만들어요.",
      analogy: "새 가구를 들일 때 집 도면을 복사해 주는 거예요. 도면이 있으면 \"이 방에 이 소파가 들어가나?\"를 미리 확인할 수 있어서, 들고 갔다가 안 맞는 일이 없어요.",
      diagramLabel: "DB 스키마를 읽어 타입 파일을 만들고 편집기가 자동완성하는 흐름 그림",
      diagram: svg(360, 145,
        box(10, 40, 95, 54, "DB 구조\n(todos 등)", { fill: C.soft, size: 11 }) + arrow(105, 67, 133, 67) +
        box(135, 40, 95, 54, "supabase\ngen types", { fill: C.hi, size: 11, bold: true }) + arrow(230, 67, 258, 67, { color: C.ok }) +
        box(260, 40, 90, 54, "database\n.types.ts", { fill: C.okSoft, size: 11 }) +
        txt(180, 126, "편집기가 열 이름을 자동완성하고 오타를 잡아 줘요", { size: 10, color: C.muted })),
      related: ["schema", "supabase-js"],
    },
    {
      id: "local-dev", part: "Supabase", term: "로컬 개발", en: "supabase start",
      definition: "Supabase 전체(DB, Auth, Storage, 대시보드)를 내 컴퓨터에 띄워 놓고 연습하는 방식이에요. Docker가 필요하고, supabase start로 켜고 supabase stop으로 꺼요.\n실제 서비스 DB를 건드리지 않으니 마음껏 실험하고 망가뜨려도 돼요. 테이블 구조를 바꿨으면 마이그레이션 파일로 남긴 뒤 supabase db push로 실제 프로젝트에 반영해요.",
      analogy: "실제 무대에 오르기 전 연습실이에요. 연습실에서 아무리 넘어져도 관객은 모르고, 완성된 동작만 무대(실제 서비스)에서 보여 줘요.",
      diagramLabel: "내 컴퓨터에 Supabase를 띄워 연습하고, 완성된 변경만 클라우드로 올리는 그림",
      diagram: svg(360, 150,
        box(10, 15, 165, 115, "", { fill: C.hi }) + txt(92, 33, "내 컴퓨터 (Docker)", { bold: true, size: 11 }) +
        box(25, 48, 135, 24, "DB · Auth · Storage", { size: 10 }) + box(25, 78, 135, 24, "대시보드", { size: 10 }) +
        txt(92, 118, "supabase start", { size: 10, bold: true, color: C.accent }) +
        arrow(175, 72, 233, 72, { color: C.ok, label: "db push" }) +
        box(235, 37, 115, 70, "Supabase 클라우드\n(실제 서비스)", { fill: C.soft, size: 10 }) +
        txt(180, 144, "마음껏 망가뜨려도 되는 연습장", { size: 10, color: C.muted })),
      related: ["migration", "editors"],
    },

    // ───────── Git ─────────
    {
      id: "repository", part: "Git", term: "저장소", en: "Repository (repo)",
      definition: "Git이 관리하는 프로젝트 폴더입니다. 평소처럼 파일이 있고, 안에 숨겨진 .git 폴더가 있어서 지금까지의 모든 변경 기록(커밋)을 보관해요.\ngit init으로 새로 만들거나, git clone으로 남의 저장소를 복사해 와요.",
      analogy: "타임머신이 달린 폴더예요. 겉보기엔 그냥 폴더지만, 안쪽 비밀 서랍(.git)에 지난 모든 날의 사진이 차곡차곡 들어 있어서 언제든 그때로 돌아갈 수 있어요.",
      diagramLabel: "프로젝트 폴더 안에 파일들과 커밋 기록이 담긴 .git 폴더가 있는 그림",
      diagram: svg(360, 170,
        box(10, 12, 340, 150, "", { fill: C.box }) + txt(28, 32, "📁 my-app (저장소)", { anchor: "start", bold: true }) +
        box(28, 50, 90, 26, "index.html", { size: 11 }) + box(28, 84, 90, 26, "app.js", { size: 11 }) + box(28, 118, 90, 26, "style.css", { size: 11 }) +
        box(145, 48, 190, 98, "", { fill: C.soft, dash: true }) + txt(240, 66, ".git 폴더 = 기록 보관함", { size: 11, bold: true }) +
        ln(180, 105, 300, 105) + dot(180, 105, "1") + dot(240, 105, "2") + dot(300, 105, "3") +
        txt(240, 132, "커밋 기록", { size: 10, color: C.muted })),
      related: ["commit", "stages", "clone", "gitignore"],
    },
    {
      id: "stages", part: "Git", term: "작업 폴더 · 스테이징 · 커밋", en: "Working tree / Staging area / Commit",
      definition: "Git에서 변경이 기록되기까지는 세 단계를 거쳐요.\n1. 작업 폴더: 지금 파일을 고치고 있는 곳. 아직 기록 전이에요.\n2. 스테이징(git add): 이번 기록에 넣을 변경만 골라 담아 두는 곳.\n3. 커밋(git commit): 담아 둔 변경을 메시지와 함께 기록으로 남겨요.\n스테이징이 있어서 여러 파일을 고쳤어도 관련된 것끼리 나눠서 커밋할 수 있어요.",
      analogy: "온라인 쇼핑이에요. 이것저것 구경하고(작업 폴더), 살 것만 장바구니에 담고(add), 결제 버튼을 눌러 주문을 확정해요(commit). 장바구니에 안 담은 건 결제되지 않아요.",
      diagramLabel: "작업 폴더에서 git add로 스테이징에, git commit으로 저장소에 기록되는 세 단계 그림",
      diagram: svg(360, 150,
        box(5, 40, 90, 56, "작업 폴더\n(고치는 중)", { size: 11 }) + arrow(95, 68, 133, 68) + txt(114, 28, "git add", { size: 11, bold: true, color: C.accent }) +
        box(135, 40, 90, 56, "스테이징\n(담아 둔 것)", { fill: C.hi, size: 11 }) + arrow(225, 68, 263, 68) + txt(244, 28, "git commit", { size: 11, bold: true, color: C.accent }) +
        box(265, 40, 90, 56, "저장소\n(기록됨)", { fill: C.soft, size: 11 }) +
        txt(180, 125, "장바구니에 담고(add) → 결제(commit)", { size: 11, color: C.muted })),
      related: ["commit", "repository"],
    },
    {
      id: "commit", part: "Git", term: "커밋", en: "Commit",
      definition: "스테이징한 변경을 저장소에 하나의 기록으로 남기는 것, 또는 그 기록 하나를 말해요. 커밋마다 그 순간 파일들의 상태, 메시지, 작성자, 시간, 고유 번호(해시)가 들어 있어요.\n커밋은 내 컴퓨터 안에만 기록돼요. GitHub에 올리려면 따로 푸시해야 해요.\n\"매일 커밋한다\" = 그날 한 작업을 기록으로 남긴다는 뜻이에요.",
      analogy: "게임의 세이브 포인트예요. 저장할 때마다 \"보스 잡기 전\" 같은 메모를 붙여 두면, 나중에 망쳐도 그 지점으로 돌아갈 수 있어요. 다만 세이브 파일은 내 기기에만 있어요.",
      diagramLabel: "커밋 네 개가 시간 순서로 이어지고 마지막 커밋이 지금 위치인 그림",
      diagram: svg(360, 150,
        ln(40, 60, 319, 60) + dot(40, 60, "") + dot(133, 60, "") + dot(226, 60, "") + dot(319, 60, "", { fill: C.ok }) +
        txt(40, 86, "첫 화면", { size: 10 }) + txt(133, 86, "로그인 추가", { size: 10 }) + txt(226, 86, "버그 수정", { size: 10 }) + txt(319, 86, "디자인 변경", { size: 10 }) +
        txt(319, 32, "지금 여기", { size: 11, bold: true, color: C.ok }) +
        txt(180, 125, "커밋 하나 = 그 순간의 사진 + 메모", { size: 11, color: C.muted })),
      related: ["stages", "push", "undo"],
    },
    {
      id: "remote", part: "Git", term: "원격 저장소", en: "Remote (origin)",
      definition: "내 컴퓨터가 아닌 다른 곳(보통 GitHub)에 있는 같은 프로젝트의 저장소예요. 기본 이름은 origin이에요.\n백업 역할도 하고, 여러 컴퓨터나 여러 사람이 이곳을 기준으로 작업을 주고받아요.",
      analogy: "클라우드에 있는 공유 앨범이에요. 내 폰 사진첩(로컬 저장소)과 따로 있어서, 올려 두면 다른 기기나 친구도 같은 사진을 받아 볼 수 있어요.",
      diagramLabel: "내 컴퓨터 저장소와 다른 컴퓨터 저장소가 GitHub 원격 저장소를 통해 이어지는 그림",
      diagram: svg(360, 165,
        box(130, 10, 100, 50, "GitHub\n(원격 저장소)", { fill: C.soft, size: 11, rx: 25, bold: true }) +
        box(10, 80, 100, 50, "내 컴퓨터\n저장소", { fill: C.hi, size: 11 }) +
        box(250, 80, 100, 50, "다른 컴퓨터\n저장소", { size: 11 }) +
        arrow(85, 80, 140, 58, { label: "올리기", dx: -18 }) + arrow(220, 58, 275, 80, { color: C.ok, label: "받기", dx: 16 }) +
        txt(180, 152, "모두가 같은 원격 저장소를 기준으로 맞춰요", { size: 11, color: C.muted })),
      related: ["push", "pull"],
    },
    {
      id: "push", part: "Git", term: "푸시", en: "Push (git push)",
      definition: "내 컴퓨터에 쌓인 커밋 중 원격 저장소에 아직 없는 것을 올려 보내는 것입니다.\n커밋만 하고 푸시하지 않으면 GitHub에는 반영되지 않아요. 그래서 \"커밋하고 푸시\"를 묶어서 말해요.\n원격에 내가 모르는 새 커밋이 있으면 푸시가 거절돼요. 그때는 먼저 풀로 받아 온 뒤 다시 푸시해요.",
      analogy: "폰에서 찍은 사진을 클라우드에 업로드하는 거예요. 찍기(커밋)만 하면 폰에만 있고, 업로드(푸시)를 해야 클라우드에도 생겨요.",
      diagramLabel: "내 컴퓨터에는 커밋 A B C D가 있고 GitHub에는 A B만 있어서 C D를 푸시로 올리는 그림",
      diagram: svg(360, 170,
        txt(10, 45, "내 컴퓨터", { anchor: "start", bold: true, size: 11 }) +
        ln(110, 45, 260, 45) + dot(110, 45, "A") + dot(160, 45, "B") + dot(210, 45, "C", { fill: C.ok }) + dot(260, 45, "D", { fill: C.ok }) +
        txt(10, 125, "GitHub", { anchor: "start", bold: true, size: 11 }) +
        ln(110, 125, 160, 125) + dot(110, 125, "A") + dot(160, 125, "B") +
        dot(210, 125, "", { fill: C.box, stroke: C.ok, dash: true }) + dot(260, 125, "", { fill: C.box, stroke: C.ok, dash: true }) +
        arrow(210, 60, 210, 110, { color: C.ok }) + arrow(260, 60, 260, 110, { color: C.ok }) +
        txt(310, 85, "push", { bold: true, color: C.ok }) +
        txt(180, 158, "아직 없는 C, D만 올라가요", { size: 11, color: C.muted })),
      related: ["commit", "pull", "remote", "deploy"],
    },
    {
      id: "pull", part: "Git", term: "풀", en: "Pull (git pull)",
      definition: "원격 저장소에 새로 생긴 커밋을 내 컴퓨터로 받아와서 합치는 것입니다. 사실은 받아오기(fetch)와 합치기(merge)를 한 번에 해 줘요.\n다른 컴퓨터에서 작업했거나 다른 사람이 올렸을 때, 작업을 시작하기 전에 먼저 풀을 해 두면 충돌이 줄어요.",
      analogy: "클라우드 앨범의 새 사진을 내 폰에 내려받는 거예요. 친구가 올린 사진이 이제 내 폰에도 생겨요.",
      diagramLabel: "GitHub에 새 커밋 C가 있고 풀로 내 컴퓨터에 받아오는 그림",
      diagram: svg(360, 170,
        txt(10, 45, "GitHub", { anchor: "start", bold: true, size: 11 }) +
        ln(110, 45, 210, 45) + dot(110, 45, "A") + dot(160, 45, "B") + dot(210, 45, "C", { fill: C.ok }) +
        txt(10, 125, "내 컴퓨터", { anchor: "start", bold: true, size: 11 }) +
        ln(110, 125, 160, 125) + dot(110, 125, "A") + dot(160, 125, "B") + dot(210, 125, "", { fill: C.box, stroke: C.ok, dash: true }) +
        arrow(210, 60, 210, 110, { color: C.ok }) + txt(255, 85, "pull", { bold: true, color: C.ok }) +
        txt(180, 158, "다른 곳에서 올린 C를 받아와요", { size: 11, color: C.muted })),
      related: ["push", "merge", "remote", "fetch"],
    },
    {
      id: "branch", part: "Git", term: "브랜치", en: "Branch",
      definition: "커밋 기록의 갈래입니다. 기본 갈래는 보통 main이고, 새 기능을 만들 때 갈래를 따로 만들어 거기서 커밋하면 main은 그대로 유지돼요.\n실험이 망해도 갈래만 버리면 되고, 잘되면 main에 합쳐요(머지).",
      analogy: "평행 세계예요. 원래 세계(main)는 그대로 두고, \"만약 버튼을 빨간색으로 바꾸면?\" 세계를 하나 만들어 마음껏 실험해요.",
      diagramLabel: "main 갈래에서 feature 갈래가 갈라져 나가 따로 커밋이 쌓이는 그림",
      diagram: svg(360, 150,
        ln(40, 50, 290, 50) + ln(110, 50, 180, 110, C.accent) + ln(180, 110, 250, 110, C.accent) +
        dot(40, 50, "A", { fill: C.muted }) + dot(110, 50, "B", { fill: C.muted }) + dot(290, 50, "E", { fill: C.muted }) +
        dot(180, 110, "C") + dot(250, 110, "D") +
        txt(310, 50, "main", { anchor: "start", bold: true, color: C.muted }) +
        txt(270, 110, "feature", { anchor: "start", bold: true, color: C.accent }) +
        txt(180, 140, "원본은 그대로 두고 갈래에서 실험", { size: 11, color: C.muted })),
      related: ["merge"],
    },
    {
      id: "merge", part: "Git", term: "머지", en: "Merge (git merge)",
      definition: "다른 갈래에서 한 작업을 지금 갈래에 합치는 것입니다. 보통 기능 갈래를 main에 합쳐요.\n두 갈래가 같은 파일의 같은 부분을 서로 다르게 고쳤으면 Git이 어느 쪽을 쓸지 몰라서 멈춰요. 이걸 충돌(conflict)이라 하고, 직접 골라서 고친 뒤 커밋하면 끝나요.",
      analogy: "평행 세계에서 실험한 결과가 마음에 들어서 원래 세계에 가져오는 거예요. 두 세계에서 같은 벽을 다른 색으로 칠했다면, 어느 색으로 할지 내가 정해야 해요(충돌).",
      diagramLabel: "feature 갈래의 커밋들이 main 갈래로 합쳐져 합친 커밋 M이 생기는 그림",
      diagram: svg(360, 150,
        ln(40, 50, 300, 50) + ln(110, 50, 170, 110, C.accent) + ln(170, 110, 240, 110, C.accent) + ln(240, 110, 300, 50, C.accent) +
        dot(40, 50, "A", { fill: C.muted }) + dot(110, 50, "B", { fill: C.muted }) + dot(220, 50, "E", { fill: C.muted }) +
        dot(170, 110, "C") + dot(240, 110, "D") + dot(300, 50, "M", { fill: C.ok, r: 14 }) +
        txt(300, 22, "합친 커밋", { size: 11, bold: true, color: C.ok }) +
        txt(180, 140, "갈래에서 한 작업을 main에 합쳐요", { size: 11, color: C.muted })),
      related: ["branch", "pull", "conflict", "pull-request"],
    },
    {
      id: "clone", part: "Git", term: "클론", en: "Clone (git clone)",
      definition: "원격 저장소(GitHub)를 내 컴퓨터로 통째로 복사해 오는 것입니다. 파일뿐 아니라 지금까지의 커밋 기록 전부와 원격 저장소 연결(origin)까지 함께 와요.\n처음 한 번만 하면 되고, 그다음부터는 풀로 새 커밋만 받아요.\n예) git clone https://github.com/아이디/저장소.git",
      analogy: "클라우드 앨범을 새 폰에 처음 통째로 내려받는 거예요. 한 번 받아 두면, 그 뒤로는 새로 올라온 사진만 받으면 돼요(풀).",
      diagramLabel: "GitHub 저장소가 git clone으로 내 컴퓨터에 파일과 기록 전부 복사되는 그림",
      diagram: svg(360, 160,
        box(105, 10, 150, 46, "GitHub 저장소\n(커밋 A·B·C)", { fill: C.soft, size: 11, rx: 23, bold: true }) +
        arrow(180, 58, 180, 92, { color: C.ok, label: "git clone", dx: 36, dy: 0 }) +
        box(70, 94, 220, 50, "내 컴퓨터\n파일 + 커밋 기록 전부 + origin 연결", { fill: C.hi, size: 11 }) +
        txt(310, 30, "처음\n한 번만", { size: 10, color: C.muted })),
      related: ["remote", "pull", "repository"],
    },
    {
      id: "gitignore", part: "Git", term: ".gitignore", en: "Git이 무시할 파일 목록",
      definition: "Git이 못 본 척할 파일과 폴더를 적어 두는 파일입니다. 여기에 적힌 것은 git add를 해도 담기지 않아서 커밋에도, GitHub에도 올라가지 않아요.\n주로 적는 것: .env(비밀 값), node_modules/(다시 설치하면 되는 큰 폴더), 빌드 결과물, 운영체제가 만드는 파일.\n주의: 이미 커밋된 파일은 나중에 적어도 계속 추적돼요. 그럴 땐 git rm --cached 파일로 추적을 끊어요.",
      analogy: "이삿짐 센터에 주는 \"이건 옮기지 마세요\" 쪽지예요. 쪽지에 적힌 물건은 상자에 안 담아요.",
      diagramLabel: "내 폴더 파일 중 .gitignore에 적힌 .env와 node_modules는 GitHub에 올라가지 않는 그림",
      diagram: svg(360, 180,
        box(10, 15, 150, 140, "", { fill: C.box }) + txt(85, 32, "내 폴더", { bold: true }) +
        box(25, 45, 120, 24, "index.html", { size: 11 }) + box(25, 73, 120, 24, "app.js", { size: 11 }) +
        box(25, 101, 120, 24, ".env", { size: 11, fill: C.noSoft }) + box(25, 129, 120, 24, "node_modules/", { size: 11, fill: C.noSoft }) +
        box(260, 15, 90, 140, "", { fill: C.soft }) + txt(305, 32, "GitHub", { bold: true }) +
        box(270, 45, 70, 24, "index.html", { size: 10 }) + box(270, 73, 70, 24, "app.js", { size: 10 }) +
        arrow(147, 57, 268, 57, { color: C.ok }) + arrow(147, 85, 268, 85, { color: C.ok }) +
        txt(205, 127, "✖ 안 올라감", { size: 11, bold: true, color: C.no }) +
        txt(180, 170, ".gitignore에 적은 것은 Git이 못 본 척해요", { size: 11, color: C.muted })),
      related: ["env", "stages"],
    },
    {
      id: "conflict", part: "Git", term: "충돌", en: "Merge Conflict",
      definition: "머지나 풀을 할 때, 두 쪽이 같은 파일의 같은 줄을 서로 다르게 고쳐서 Git이 어느 쪽을 쓸지 정하지 못하는 상태입니다.\nGit은 파일 안에 두 버전을 표시해 두고 멈춰요.\n<<<<<<< 와 ======= 사이가 지금 갈래, ======= 와 >>>>>>> 사이가 들어오는 갈래예요.\n원하는 모습으로 고치고 표시 줄을 지운 뒤 git add → git commit 하면 끝나요. 고장이 아니라 \"골라 주세요\"라는 질문이에요.",
      analogy: "같은 문서를 두 사람이 동시에 고쳤는데, 한 명은 \"파랑\", 한 명은 \"빨강\"으로 같은 문장을 바꾼 거예요. 편집자(나)가 어느 쪽을 쓸지 정해 줘야 해요.",
      diagramLabel: "main은 파랑, feature는 빨강으로 같은 줄을 고쳐서 파일에 충돌 표시가 생긴 그림",
      diagram: svg(360, 195,
        box(10, 15, 150, 42, "main\n버튼 색 = 파랑", { fill: C.soft, size: 11 }) +
        box(200, 15, 150, 42, "feature\n버튼 색 = 빨강", { fill: C.hi, size: 11 }) +
        arrow(85, 57, 118, 84, { color: C.no }) + arrow(275, 57, 242, 84, { color: C.no }) +
        box(60, 86, 240, 80, "<<<<<<< HEAD\n버튼 색 = 파랑\n=======\n버튼 색 = 빨강\n>>>>>>> feature", { fill: C.noSoft, size: 10 }) +
        txt(180, 184, "골라서 고친 뒤 add → commit", { size: 11, color: C.muted })),
      related: ["merge", "pull"],
    },
    {
      id: "pull-request", part: "Git", term: "풀 리퀘스트 (PR)", en: "Pull Request",
      definition: "GitHub에서 \"내 갈래의 변경을 main에 합쳐 주세요\" 하고 올리는 요청입니다. Git 명령이 아니라 GitHub의 기능이에요.\nPR 화면에서 무엇이 바뀌었는지 한눈에 보고, 줄마다 댓글을 달고, 자동 검사 결과를 확인한 뒤 Merge 버튼으로 합쳐요.\n혼자 작업할 때도 쓰면, 합치기 전에 변경 내용을 한 번 더 훑어볼 수 있어요.",
      analogy: "보고서를 제출하고 결재를 받는 거예요. 팀장이 읽고 빨간 펜으로 고칠 곳을 적어 주면, 고친 뒤 결재 도장(Merge)을 받아요.",
      diagramLabel: "feature 갈래에서 풀 리퀘스트를 올려 리뷰를 받은 뒤 main에 합치는 그림",
      diagram: svg(360, 150,
        box(10, 50, 85, 44, "feature\n갈래", { fill: C.hi, size: 11 }) + arrow(95, 72, 128, 72) +
        box(130, 30, 110, 84, "풀 리퀘스트\n바뀐 내용 보기\n댓글·리뷰", { fill: C.soft, size: 11 }) +
        arrow(240, 72, 273, 72, { color: C.ok, label: "Merge", dy: -30, dx: 3 }) +
        box(275, 50, 75, 44, "main", { fill: C.okSoft, bold: true }) +
        txt(180, 138, "GitHub에서 \"합쳐도 될까요?\" 묻는 요청", { size: 11, color: C.muted })),
      related: ["branch", "merge"],
    },
    {
      id: "head", part: "Git", term: "HEAD", en: "지금 내가 있는 위치",
      definition: "\"지금 내가 보고 있는 커밋\"을 가리키는 표시입니다. 보통은 브랜치 이름(main 등)을 가리키고, 그 브랜치는 맨 끝 커밋을 가리켜요. 그래서 HEAD → main → 최신 커밋 순서로 이어져요.\n브랜치를 옮기면(git switch) HEAD도 같이 옮겨 가요.\n브랜치가 아니라 옛 커밋을 직접 열면 \"detached HEAD\"(떨어진 HEAD) 상태가 되는데, 이때 만든 커밋은 브랜치를 만들어 두지 않으면 잃기 쉬워요.",
      analogy: "지도 앱의 \"현재 위치\" 핀이에요. main은 \"우리 집\" 같은 저장된 장소이고, HEAD 핀이 보통 그 위에 꽂혀 있어요.",
      diagramLabel: "HEAD가 main을 가리키고 main이 가장 최근 커밋을 가리키는 그림",
      diagram: svg(360, 150,
        ln(40, 100, 280, 100) + dot(40, 100, "A") + dot(120, 100, "B") + dot(200, 100, "C") + dot(280, 100, "D", { fill: C.ok }) +
        box(250, 8, 60, 24, "HEAD", { fill: C.hi, size: 11, bold: true }) + arrow(280, 32, 280, 44) +
        box(250, 46, 60, 24, "main", { fill: C.okSoft, size: 11, bold: true }) + arrow(280, 70, 280, 86) +
        txt(140, 138, "HEAD = 지금 내가 서 있는 곳", { size: 11, color: C.muted })),
      related: ["branch", "commit"],
    },
    {
      id: "fetch", part: "Git", term: "fetch", en: "git fetch",
      definition: "원격 저장소의 새 커밋을 내 컴퓨터로 받아만 오고, 내 작업에는 아직 합치지 않는 것입니다. 받아 온 내용은 origin/main 같은 이름으로 따로 보관돼요.\n먼저 무엇이 바뀌었는지 살펴보고 합치고 싶을 때 써요. pull은 fetch + merge를 한 번에 하는 거예요.",
      analogy: "택배를 현관까지만 받아 두는 거예요. 상자를 열어 정리(merge)하는 건 내용물을 확인한 뒤에 해요. pull은 받자마자 바로 뜯어서 정리까지 하는 거고요.",
      diagramLabel: "fetch로 GitHub의 새 커밋 C를 origin/main에 받아 두지만 내 main에는 아직 합치지 않은 그림",
      diagram: svg(360, 175,
        txt(10, 35, "GitHub", { anchor: "start", bold: true, size: 11 }) +
        ln(130, 35, 230, 35) + dot(130, 35, "A") + dot(180, 35, "B") + dot(230, 35, "C", { fill: C.ok }) +
        txt(10, 95, "origin/main\n(받아 둔 사본)", { anchor: "start", bold: true, size: 11 }) +
        ln(130, 95, 230, 95, C.soft) + dot(130, 95, "A", { fill: C.soft, color: C.ink }) + dot(180, 95, "B", { fill: C.soft, color: C.ink }) + dot(230, 95, "C", { fill: C.okSoft, color: C.ink, stroke: C.ok }) +
        arrow(230, 50, 230, 80, { color: C.ok }) + txt(245, 65, "fetch", { anchor: "start", bold: true, color: C.ok }) +
        txt(10, 150, "내 main", { anchor: "start", bold: true, size: 11 }) +
        ln(130, 150, 180, 150) + dot(130, 150, "A") + dot(180, 150, "B") +
        txt(215, 150, "◀ 아직 안 합침", { anchor: "start", size: 11, color: C.muted })),
      related: ["pull", "remote"],
    },
    {
      id: "undo", part: "Git", term: "되돌리기: revert와 reset", en: "git revert / git reset",
      definition: "커밋을 되돌리는 방법은 두 가지예요.\n• revert: 잘못된 커밋을 거꾸로 적용하는 새 커밋을 하나 더 만들어요. 기록은 그대로 남아서, 이미 푸시한 커밋을 되돌릴 때 안전해요.\n• reset: 브랜치가 가리키는 위치를 옛 커밋으로 옮겨서, 그 뒤 커밋들을 기록에서 빼요. --soft(변경은 스테이징에 남김), --hard(변경까지 지움, 되살리기 어려움)가 있어요. 푸시하기 전, 내 컴퓨터에서만 써요.\n헷갈리면 revert를 쓰세요.",
      analogy: "revert는 장부에 \"앞의 3번 거래 취소\"라고 새 줄을 적는 거예요. reset은 3번 줄을 지우개로 지우는 거예요. 장부를 남들과 같이 보고 있다면(푸시했다면) 지우면 안 돼요.",
      diagramLabel: "revert는 잘못된 커밋 C를 되돌리는 새 커밋을 추가하고, reset은 main을 B로 옮겨 C를 기록에서 빼는 비교 그림",
      diagram: svg(360, 180,
        txt(10, 18, "revert", { anchor: "start", bold: true, color: C.accent }) +
        ln(40, 50, 250, 50) + dot(40, 50, "A") + dot(110, 50, "B") + dot(180, 50, "C", { fill: C.no }) + dot(250, 50, "C'", { fill: C.ok }) +
        txt(180, 76, "잘못된 커밋", { size: 10, color: C.no }) + txt(250, 76, "되돌림 커밋", { size: 10, color: C.ok }) +
        txt(282, 50, "기록 유지\n(푸시 후 OK)", { anchor: "start", size: 10, color: C.ok, bold: true }) +
        txt(10, 108, "reset", { anchor: "start", bold: true, color: C.no }) +
        ln(40, 140, 110, 140) + dot(40, 140, "A") + dot(110, 140, "B") +
        `<line x1="110" y1="140" x2="180" y2="140" stroke="${C.line}" stroke-width="2" stroke-dasharray="4 3"/>` +
        dot(180, 140, "C", { fill: C.box, stroke: C.no, dash: true, color: C.no }) +
        txt(110, 166, "main이 여기로", { size: 10, bold: true }) +
        txt(215, 140, "C가 기록에서 빠짐\n(푸시 전에만)", { anchor: "start", size: 10, color: C.no, bold: true })),
      related: ["commit", "head", "push"],
    },
    {
      id: "stash", part: "Git", term: "stash", en: "git stash",
      definition: "아직 커밋하지 않은 변경을 잠깐 서랍에 넣어 두고, 작업 폴더를 깨끗하게 만드는 명령입니다.\n고치던 중에 급히 풀을 받거나 다른 브랜치로 옮겨야 할 때 써요. 볼일을 마친 뒤 git stash pop으로 꺼내면 고치던 상태로 돌아와요.\n여러 번 넣으면 쌓이고, git stash list로 목록을 볼 수 있어요.",
      analogy: "요리하다가 손님이 오면 도마 위 재료를 쟁반에 옮겨 냉장고에 잠깐 넣어 두는 거예요. 손님이 가면 다시 꺼내서 하던 데부터 이어서 해요.",
      diagramLabel: "고치던 변경을 stash로 서랍에 넣고, 다른 일을 한 뒤 pop으로 다시 꺼내는 그림",
      diagram: svg(360, 165,
        box(10, 60, 95, 50, "고치던 중\n(커밋 전)", { fill: C.hi, size: 11 }) +
        box(132, 10, 96, 44, "stash\n(임시 서랍)", { fill: C.soft, size: 11, bold: true }) +
        box(132, 110, 96, 44, "그사이 다른 일\n(풀·브랜치 이동)", { fill: C.gray, size: 10 }) +
        box(255, 60, 95, 50, "꺼내서\n이어서 작업", { fill: C.okSoft, size: 11 }) +
        arrow(80, 58, 130, 36) + txt(82, 34, "stash", { size: 11, bold: true, color: C.accent }) +
        arrow(230, 36, 280, 58, { color: C.ok }) + txt(280, 34, "pop", { size: 11, bold: true, color: C.ok })),
      related: ["stages", "pull", "branch"],
    },
    {
      id: "diff", part: "Git", term: "diff", en: "git diff",
      definition: "무엇이 바뀌었는지 줄 단위로 보여 주는 명령이에요. 빼거나 바뀌기 전 줄은 −(빨강), 추가된 줄은 +(초록)로 표시돼요.\n• git diff: 아직 스테이징 안 한 변경\n• git diff --staged: 스테이징한(커밋될) 변경\n커밋하기 전에 한 번 훑어보면 실수로 넣은 코드나 비밀 값을 잡을 수 있어요. GitHub의 커밋·PR 화면도 같은 방식으로 보여 줘요.",
      analogy: "선생님이 빨간 펜으로 고쳐 준 작문 숙제예요. 지운 부분엔 줄을 긋고, 새로 쓴 부분은 따로 표시해서 무엇이 달라졌는지 한눈에 보여요.",
      diagramLabel: "지운 줄은 빨간색 빼기, 추가한 줄은 초록색 더하기로 표시된 변경 내용 그림",
      diagram: svg(360, 160,
        box(10, 12, 340, 112, "", { fill: C.box }) +
        `<rect x="11" y="45" width="338" height="22" fill="${C.noSoft}"/><rect x="11" y="67" width="338" height="22" fill="${C.okSoft}"/>` +
        txt(22, 34, "\u00a0\u00a0<h1>할 일</h1>", { anchor: "start", size: 11, color: C.muted }) +
        txt(22, 56, "− <button>저장</button>", { anchor: "start", size: 11, color: C.no, bold: true }) +
        txt(22, 78, "+ <button>저장하기</button>", { anchor: "start", size: 11, color: C.ok, bold: true }) +
        txt(22, 100, "\u00a0\u00a0<ul id=\"list\"></ul>", { anchor: "start", size: 11, color: C.muted }) +
        txt(180, 145, "− 지운 줄 / + 추가한 줄", { size: 11, color: C.muted })),
      related: ["stages", "commit", "pull-request"],
    },
    {
      id: "log", part: "Git", term: "log", en: "git log",
      definition: "지금까지의 커밋 기록을 최신순으로 보여 주는 명령이에요. 커밋마다 고유 번호(해시), 작성자, 날짜, 메시지가 나와요.\n• git log --oneline: 한 줄에 하나씩 짧게\n• git log --oneline --graph: 브랜치 갈래까지 그림으로\n해시 앞 7자리 정도만 있어도 그 커밋을 가리킬 수 있어서, 되돌리거나(revert) 살펴볼 때(git show 해시) 써요. 커밋 메시지를 잘 써 두면 log가 일기장처럼 읽혀요.",
      analogy: "가계부나 일기장의 목록이에요. 날짜별로 무슨 일이 있었는지 한 줄씩 적혀 있어서, \"그 버튼 언제 바꿨더라?\" 할 때 찾아볼 수 있어요.",
      diagramLabel: "커밋 해시와 메시지가 최신순으로 한 줄씩 나열된 log 그림",
      diagram: svg(360, 160,
        [["fc5b7cb", "웹 기초 파트 추가"], ["839ee99", "용어 12개 추가"], ["3fe8d29", "탭 줄 고정"], ["43d41c9", "설계 문서 추가"]].map((r, i) =>
          box(10, 12 + i * 30, 340, 26, "", { fill: i === 0 ? C.okSoft : C.box, rx: 4 }) +
          txt(22, 25 + i * 30, r[0], { anchor: "start", size: 11, bold: true, color: C.accent }) +
          txt(95, 25 + i * 30, r[1], { anchor: "start", size: 11 })).join("") +
        txt(340, 25, "← 최신", { anchor: "end", size: 10, bold: true, color: C.ok }) +
        txt(180, 148, "git log --oneline", { size: 11, color: C.muted })),
      related: ["commit", "undo", "head"],
    },
    {
      id: "tag", part: "Git", term: "태그", en: "Tag (git tag)",
      definition: "특정 커밋에 붙이는 고정 이름표예요. v1.0처럼 배포 버전을 표시하거나, \"리뉴얼 전\" 같은 백업 지점을 표시할 때 써요.\n브랜치는 커밋할 때마다 앞으로 따라 움직이지만, 태그는 처음 붙인 커밋에 계속 머물러요.\n• git tag v1.0: 지금 커밋에 태그 붙이기\n• git push origin v1.0: 태그는 그냥 git push로는 안 올라가서 따로 올려야 해요.",
      analogy: "책에 꽂아 두는 책갈피예요. 계속 읽어 나가도(새 커밋) 책갈피는 그 쪽에 그대로 꽂혀 있어서, 언제든 그 쪽으로 돌아갈 수 있어요.",
      diagramLabel: "커밋 B에 v1.0, 커밋 D에 backup 태그가 고정되어 있고 main은 최신 커밋 E를 가리키는 그림",
      diagram: svg(360, 150,
        ln(40, 95, 320, 95) + dot(40, 95, "A") + dot(110, 95, "B") + dot(180, 95, "C") + dot(250, 95, "D") + dot(320, 95, "E", { fill: C.ok }) +
        box(85, 40, 50, 22, "v1.0", { fill: C.hi, size: 10, bold: true }) + ln(110, 62, 110, 83, C.line) +
        box(220, 40, 60, 22, "backup", { fill: C.hi, size: 10, bold: true }) + ln(250, 62, 250, 83, C.line) +
        box(295, 40, 50, 22, "main", { fill: C.okSoft, size: 10, bold: true }) + arrow(320, 62, 320, 81, { color: C.ok }) +
        txt(180, 132, "main은 따라 움직이고, 태그는 그 자리에 고정", { size: 10, color: C.muted })),
      related: ["commit", "branch", "deploy"],
    },
    {
      id: "commit-message", part: "Git", term: "커밋 메시지", en: "Commit Message",
      definition: "커밋에 붙이는 설명이에요. 나중에 log를 볼 때 이 한 줄만 보고 무엇을 바꿨는지 알 수 있어야 해요.\n• 첫 줄: 무엇을 했는지 짧게(50자 안팎)\n• 한 줄 비우고 본문: 왜 바꿨는지, 주의할 점\n• 한 커밋에는 한 가지 일만 담기\n\"수정\", \"asdf\", \"최종\" 같은 메시지는 일주일 뒤의 나도 못 알아봐요. feat:(기능), fix:(버그) 같은 머리말을 붙이는 규칙도 많이 써요.",
      analogy: "냉동실 반찬통에 붙이는 라벨이에요. \"12/31 김치찌개\"라고 적어 두면 한눈에 알지만, 라벨 없이 넣으면 나중에 하나하나 열어 봐야 해요.",
      diagramLabel: "알아볼 수 없는 나쁜 커밋 메시지와 무엇을 했는지 보이는 좋은 커밋 메시지 비교",
      diagram: svg(360, 145,
        box(10, 15, 165, 95, "✖ 나쁜 예\n수정\nasdf\n최종_진짜최종", { fill: C.noSoft, size: 11 }) +
        box(185, 15, 165, 95, "✔ 좋은 예\n로그인 버튼 색 수정\nRLS에 삭제 정책 추가\n용어 12개 추가", { fill: C.okSoft, size: 10 }) +
        txt(180, 130, "무엇을 했는지 한 줄로, 왜는 본문에", { size: 11, color: C.muted })),
      related: ["commit", "log"],
    },
    {
      id: "rebase", part: "Git", term: "rebase", en: "git rebase",
      definition: "내 갈래의 커밋들을 떼어서 최신 main 끝에 다시 붙이는 거예요. 머지 커밋 없이 기록이 한 줄로 깔끔해져요.\n• git switch feature → git rebase main\n다시 붙인 커밋은 내용은 같아도 새 커밋(새 해시)이 돼요. 그래서 이미 푸시해서 남과 같이 쓰는 커밋은 rebase하면 안 돼요. 혼자 쓰는 갈래를 정리할 때만 쓰세요.\ngit pull --rebase는 풀할 때 머지 대신 rebase를 해요.",
      analogy: "줄을 서 있다가, 앞사람들이 새로 끼어든 걸 보고 내 일행을 데리고 줄 맨 뒤로 다시 서는 거예요. 줄은 한 줄로 반듯해지지만, 내 순서표는 새로 받아요.",
      diagramLabel: "rebase 전에는 feature 갈래가 B에서 갈라져 있고, rebase 후에는 C와 D가 main의 E 뒤에 한 줄로 붙은 그림",
      diagram: svg(360, 165,
        txt(10, 16, "rebase 전", { anchor: "start", bold: true, size: 11 }) +
        ln(40, 40, 180, 40) + ln(110, 40, 160, 74, C.accent) + ln(160, 74, 230, 74, C.accent) +
        dot(40, 40, "A", { fill: C.muted }) + dot(110, 40, "B", { fill: C.muted }) + dot(180, 40, "E", { fill: C.muted }) +
        dot(160, 74, "C") + dot(230, 74, "D") + txt(250, 74, "feature", { anchor: "start", size: 10, bold: true, color: C.accent }) +
        txt(10, 108, "rebase 후", { anchor: "start", bold: true, size: 11 }) +
        ln(40, 135, 320, 135) + dot(40, 135, "A", { fill: C.muted }) + dot(110, 135, "B", { fill: C.muted }) + dot(180, 135, "E", { fill: C.muted }) +
        dot(250, 135, "C'", { fill: C.ok }) + dot(320, 135, "D'", { fill: C.ok }) +
        txt(285, 112, "새 커밋으로 다시 붙음", { size: 10, color: C.ok })),
      related: ["merge", "branch", "pull"],
    },
    {
      id: "fork", part: "Git", term: "fork", en: "Fork",
      definition: "남의 GitHub 저장소를 내 GitHub 계정으로 통째로 복사하는 GitHub 기능이에요. 원본에 쓰기 권한이 없어도 내 복사본에서는 마음대로 고칠 수 있어요.\n흐름: fork → 내 복사본을 clone → 고치고 push → 원본 저장소에 PR을 보내 \"이 변경 받아 주세요\" 제안\n오픈소스에 기여할 때 이렇게 해요. 원본의 새 변경을 받아 오려면 원본을 upstream이라는 이름의 원격 저장소로 추가해요.",
      analogy: "도서관 책을 복사해서 내 공책에 붙여 두는 거예요. 내 복사본엔 마음껏 메모하고, 좋은 수정이 있으면 도서관에 \"이렇게 고치면 좋겠어요\" 하고 제안서(PR)를 내요.",
      diagramLabel: "원본 저장소를 내 계정으로 fork하고 clone해서 고친 뒤 원본에 PR로 제안하는 그림",
      diagram: svg(360, 150,
        box(10, 15, 130, 50, "원본 저장소\n(남의 계정)", { fill: C.soft, size: 11 }) +
        box(220, 15, 130, 50, "내 계정의 복사본", { fill: C.hi, size: 11 }) +
        arrow(140, 32, 218, 32, { label: "fork" }) + arrow(218, 50, 140, 50, { color: C.ok, label: "PR로 제안", dy: 14 }) +
        arrow(285, 65, 285, 98, { label: "clone", dx: 26, dy: 0 }) +
        box(220, 100, 130, 40, "내 컴퓨터", { size: 11 })),
      related: ["pull-request", "clone", "remote"],
    },
    {
      id: "actions", part: "Git", term: "GitHub Actions", en: "CI/CD 자동화",
      definition: "푸시나 PR 같은 일이 생기면 GitHub 서버가 내가 정해 둔 작업을 자동으로 실행해 주는 기능이에요.\n작업 순서는 저장소의 .github/workflows/ 폴더에 YAML 파일로 적어요(예: 테스트 실행 → 빌드 → 배포).\n자동으로 검사하는 걸 CI, 자동으로 배포하는 걸 CD라고 불러요. 결과는 GitHub의 Actions 탭과 커밋 옆 ✔/✖ 표시로 볼 수 있어요.",
      analogy: "공장 컨베이어 벨트예요. 재료(코드)를 벨트에 올리기만(push) 하면, 검사 → 포장 → 출고가 정해진 순서대로 알아서 진행돼요.",
      diagramLabel: "푸시하면 GitHub Actions가 테스트, 빌드, 배포를 순서대로 자동 실행하는 그림",
      diagram: svg(360, 160,
        box(10, 55, 70, 44, "push", { fill: C.hi, bold: true }) + arrow(80, 77, 103, 77) +
        box(105, 20, 245, 110, "", { fill: C.soft }) + txt(227, 38, "GitHub Actions (.github/workflows)", { size: 10, bold: true }) +
        box(117, 58, 66, 40, "테스트", { size: 10 }) + arrow(183, 78, 194, 78) +
        box(195, 58, 66, 40, "빌드", { size: 10 }) + arrow(261, 78, 272, 78) +
        box(273, 58, 66, 40, "배포", { size: 10, fill: C.okSoft }) +
        txt(227, 116, "커밋 옆에 ✔ / ✖ 로 결과 표시", { size: 10, color: C.muted }) +
        txt(180, 150, "푸시하면 정해 둔 일을 GitHub가 자동으로 해요", { size: 11, color: C.muted })),
      related: ["deploy", "push", "build"],
    },

    // ───────── JavaScript 기초 ─────────
    {
      id: "variable", part: "JavaScript 기초", term: "변수", en: "Variable (let · const)",
      definition: "값에 이름을 붙여 담아 두는 상자예요. 이름으로 값을 꺼내 쓰고 바꿀 수 있어요.\n• let: 나중에 다른 값을 다시 넣을 수 있어요. let count = 3; count = 4; ✔\n• const: 한 번 넣으면 다른 값으로 바꿀 수 없어요. const name = \"민지\"; name = \"준호\"; ✖\n기본은 const로 쓰고, 바뀌어야 하는 값만 let으로 써요. 옛날 방식인 var는 헷갈리는 동작이 있어서 요즘은 잘 안 써요.\n(const에 담은 객체·배열은 안의 내용은 바꿀 수 있어요. 상자 자체를 바꿀 수 없는 거예요.)",
      analogy: "이름표 붙인 상자예요. let 상자는 내용물을 꺼내고 다른 걸 넣을 수 있고, const 상자는 테이프로 봉해 둬서 다른 걸로 바꿔 넣을 수 없어요.",
      diagramLabel: "let 상자는 값을 바꿀 수 있고 const 상자는 다시 넣을 수 없는 비교 그림",
      diagram: svg(360, 145,
        txt(90, 25, "let count", { bold: true, color: C.accent }) + box(20, 38, 140, 60, "3 → 4 ✔", { fill: C.hi, size: 15, bold: true }) +
        txt(270, 25, "const name 🔒", { bold: true, color: C.accent }) + box(200, 38, 140, 60, "\"민지\" → ✖", { fill: C.soft, size: 15, bold: true }) +
        txt(180, 125, "let은 바꿀 수 있고, const는 다시 넣을 수 없어요", { size: 11, color: C.muted })),
      related: ["datatype", "object"],
    },
    {
      id: "datatype", part: "JavaScript 기초", term: "자료형", en: "Data Types",
      definition: "값의 종류예요. 종류에 따라 할 수 있는 일이 달라요.\n• 문자열(string): \"민지\", '안녕' — 글자. 따옴표로 감싸요.\n• 숫자(number): 20, 3.14\n• 불리언(boolean): true / false — 참·거짓\n• null: 일부러 \"없음\"이라고 넣은 값\n• undefined: 아직 아무 값도 안 넣은 상태\n• 객체·배열: 여러 값을 묶은 것\n\"2\" + 3은 \"23\"(글자 이어 붙이기)이 되니, 숫자와 글자가 섞이지 않게 조심해요. typeof 값으로 종류를 확인할 수 있어요.",
      analogy: "재료의 종류예요. 밀가루(문자열)와 달걀(숫자)은 다루는 방법이 달라요. 밀가루 2컵 + 달걀 3개를 \"2컵3개\"라고 붙여 버리면 엉뚱한 요리가 되죠.",
      diagramLabel: "문자열, 숫자, 불리언, null, undefined, 객체와 배열 여섯 가지 자료형",
      diagram: svg(360, 145,
        [["문자열\n\"민지\"", C.hi], ["숫자\n20, 3.14", C.soft], ["불리언\ntrue / false", C.okSoft], ["null\n일부러 비움", C.gray], ["undefined\n아직 안 정함", C.gray], ["객체 · 배열\n{ }  [ ]", C.noSoft]].map(([s, f], i) =>
          box(10 + (i % 3) * 115, 12 + Math.floor(i / 3) * 66, 110, 58, s, { fill: f, size: 11 })).join("")),
      related: ["variable", "null", "json"],
    },
    {
      id: "array", part: "JavaScript 기초", term: "배열", en: "Array",
      definition: "여러 값을 순서대로 담은 목록이에요. 대괄호 [ ]로 만들고, 번호(인덱스)로 꺼내요. 번호는 0부터 시작해요.\nconst fruits = [\"사과\", \"배\", \"귤\"]; fruits[1] → \"배\", fruits.length → 3\n자주 쓰는 것: push(끝에 추가), map(하나씩 바꿔 새 배열), filter(조건에 맞는 것만), find(처음 맞는 하나).\nSupabase에서 select()로 받은 data도 배열이에요.",
      analogy: "번호가 매겨진 사물함 줄이에요. 첫 칸이 1번이 아니라 0번이라는 것만 기억하면, 번호로 원하는 칸을 바로 열 수 있어요.",
      diagramLabel: "사과, 배, 귤, 감이 0번부터 번호가 붙은 칸에 들어 있고 1번 칸이 배인 그림",
      diagram: svg(360, 140,
        txt(180, 20, "const fruits = [\"사과\", \"배\", \"귤\", \"감\"]", { size: 11 }) +
        ["사과", "배", "귤", "감"].map((s, i) => box(40 + i * 75, 38, 65, 40, s, { fill: i === 1 ? C.hi : C.box, size: 12 }) +
          txt(72 + i * 75, 92, `[${i}]`, { size: 11, bold: true, color: C.accent })).join("") +
        txt(180, 125, "fruits[1] → \"배\"  (번호는 0부터)", { size: 11, color: C.muted })),
      related: ["object", "datatype"],
    },
    {
      id: "object", part: "JavaScript 기초", term: "객체", en: "Object",
      definition: "이름(키)과 값을 짝지어 묶은 것이에요. 중괄호 { }로 만들어요.\nconst user = { name: \"민지\", age: 20 };\n점(.)으로 꺼내고 바꿔요. user.name → \"민지\", user.age = 21\n관련된 정보를 하나로 묶을 때 써요. DB의 행 하나가 JavaScript에서는 객체 하나로 오고, 여러 행은 객체들의 배열로 와요. JSON도 이 모양을 글자로 쓴 거예요.",
      analogy: "신상 카드예요. \"이름: 민지\", \"나이: 20\"처럼 항목 이름과 내용이 짝지어 적혀 있어서, 항목 이름만 대면 내용을 바로 찾을 수 있어요.",
      diagramLabel: "name, age, done 키와 값이 묶인 user 객체와 점으로 꺼내는 방법",
      diagram: svg(360, 140,
        txt(20, 14, "const user = {", { anchor: "start", bold: true, size: 11 }) +
        box(20, 24, 170, 88, "", { fill: C.box }) +
        [["name", "\"민지\""], ["age", "20"], ["done", "false"]].map(([k, v], i) =>
          txt(35, 46 + i * 26, k + ":", { anchor: "start", size: 12, bold: true, color: C.accent }) + txt(95, 46 + i * 26, v, { anchor: "start", size: 12 })).join("") +
        txt(20, 128, "}", { anchor: "start", bold: true, size: 11 }) +
        txt(210, 50, "user.name\n→ \"민지\"", { anchor: "start", size: 11, bold: true, color: C.ok }) +
        txt(210, 96, "user.age = 21\n→ 값 바꾸기", { anchor: "start", size: 11, color: C.muted })),
      related: ["array", "json", "row-column"],
    },
    {
      id: "function", part: "JavaScript 기초", term: "함수", en: "Function",
      definition: "여러 줄의 코드를 하나로 묶어 이름을 붙인 것이에요. 한 번 만들어 두면 이름만 불러서 몇 번이든 다시 쓸 수 있어요.\nfunction add(a, b) { return a + b; } → add(2, 3)은 5\n• 매개변수(a, b): 함수가 받는 재료 자리\n• 인자(2, 3): 부를 때 실제로 넣는 재료\n• return: 결과를 돌려줘요\n화살표 함수로 짧게 쓸 수도 있어요: const add = (a, b) => a + b;",
      analogy: "믹서기예요. 재료(인자)를 넣고 버튼을 누르면(호출) 주스(결과)가 나와요. 믹서기 안이 어떻게 생겼는지 몰라도, 넣고 누르는 방법만 알면 돼요.",
      diagramLabel: "인자 2와 3을 add 함수에 넣으면 결과 5가 나오는 그림",
      diagram: svg(360, 140,
        box(10, 45, 85, 50, "재료 (인자)\n2, 3", { fill: C.hi, size: 11 }) + arrow(95, 70, 128, 70) +
        box(130, 30, 100, 80, "function add\n(a, b)\nreturn a + b", { fill: C.soft, size: 11 }) + arrow(230, 70, 263, 70, { color: C.ok }) +
        box(265, 45, 85, 50, "결과\n5", { fill: C.okSoft, size: 12, bold: true }) +
        txt(180, 128, "한 번 만들어 두고 여러 번 불러 쓰기", { size: 11, color: C.muted })),
      related: ["variable", "event", "function-trigger"],
    },
    {
      id: "if-loop", part: "JavaScript 기초", term: "조건문과 반복문", en: "if · for",
      definition: "코드의 흐름을 정하는 두 가지 도구예요.\n• 조건문(if / else): 조건이 참이면 이 코드, 거짓이면 저 코드를 실행해요.\n  if (score >= 60) { 합격 } else { 재시험 }\n• 반복문(for, while): 같은 일을 여러 번 해요.\n  for (let i = 0; i < 3; i++) { … } → 3번\n  for (const item of list) { … } → 목록의 항목마다 한 번씩\n비교할 때는 ===(같다), !==(다르다)를 써요. ==는 종류를 마음대로 바꿔 비교해서 헷갈려요.",
      analogy: "조건문은 갈림길 표지판(\"비 오면 우산 챙기기\"), 반복문은 운동 루틴(\"스쿼트 10번\")이에요.",
      diagramLabel: "점수가 60 이상이면 합격, 아니면 재시험으로 갈리는 조건문과, 같은 일을 세 번 하는 반복문 그림",
      diagram: svg(360, 160,
        box(10, 12, 150, 36, "if (점수 >= 60)", { fill: C.soft, size: 11 }) +
        arrow(55, 48, 45, 84, { color: C.ok }) + arrow(115, 48, 125, 84, { color: C.no }) +
        txt(32, 66, "참", { size: 10, bold: true, color: C.ok }) + txt(140, 66, "거짓", { size: 10, bold: true, color: C.no }) +
        box(10, 86, 70, 34, "합격", { fill: C.okSoft, size: 11 }) + box(90, 86, 70, 34, "재시험", { fill: C.noSoft, size: 11 }) +
        box(195, 12, 155, 36, "for (i = 0; i < 3; i++)", { fill: C.hi, size: 10 }) + arrow(272, 48, 272, 84) +
        ln(225, 104, 320, 104) + dot(225, 104, "0") + dot(272, 104, "1") + dot(320, 104, "2") +
        txt(272, 138, "같은 일을 3번 반복", { size: 10, color: C.muted }) + txt(85, 138, "조건에 따라 갈림", { size: 10, color: C.muted })),
      related: ["function", "array"],
    },
    {
      id: "dom", part: "JavaScript 기초", term: "DOM", en: "Document Object Model",
      definition: "브라우저가 HTML을 읽어서 만든, JavaScript로 다룰 수 있는 페이지 구조(나무 모양)예요. JavaScript는 DOM을 통해 화면을 바꿔요.\n• 찾기: document.querySelector('button'), document.getElementById('list')\n• 바꾸기: el.textContent = '저장됨', el.classList.add('done')\n• 만들기·붙이기: document.createElement('li'), list.append(li)\n이 공부집의 카드도 app.js가 DOM에 하나씩 만들어 붙인 거예요.",
      analogy: "가계도예요. html 아래에 body, body 아래에 제목과 버튼… 이렇게 위아래로 이어져 있어서, \"body의 자식 중 버튼\"처럼 찾아가서 바꿀 수 있어요.",
      diagramLabel: "document 아래 body, 그 아래 h1과 button이 나무 모양으로 이어진 DOM 구조 그림",
      diagram: svg(360, 160,
        box(140, 8, 80, 26, "document", { fill: C.soft, size: 10, bold: true }) + ln(180, 34, 180, 50) +
        box(140, 50, 80, 26, "body", { size: 10 }) + ln(180, 76, 90, 100) + ln(180, 76, 270, 100) +
        box(40, 100, 100, 26, "<h1> 할 일", { size: 10 }) + box(220, 100, 100, 26, "<button>", { fill: C.hi, size: 10 }) +
        txt(180, 148, "document.querySelector('button')로 찾아서 바꾸기", { size: 10, color: C.muted })),
      related: ["event", "frontend-backend"],
    },
    {
      id: "event", part: "JavaScript 기초", term: "이벤트", en: "Event (addEventListener)",
      definition: "클릭, 입력, 스크롤, 키보드 누름처럼 페이지에서 일어나는 일이에요. \"이 일이 생기면 이 함수를 실행해\"라고 미리 등록해 두는 걸 이벤트 리스너라고 해요.\nbutton.addEventListener('click', () => { … });\n자주 쓰는 이벤트: click, input(글자 입력), submit(폼 제출), keydown, load\nHTML에 onclick=\"…\"을 직접 쓰는 방식도 있지만, oddz.click처럼 보안 규칙(CSP)이 있는 사이트에서는 막혀서 addEventListener를 써요.",
      analogy: "초인종이에요. \"초인종이 울리면 문 열어 주기\"를 정해 두면, 언제 손님이 올지 몰라도 울리는 순간 그 일을 해요.",
      diagramLabel: "버튼을 클릭하면 등록해 둔 함수가 실행되어 화면이 바뀌는 그림",
      diagram: svg(360, 140,
        box(10, 45, 80, 50, "버튼\n클릭!", { fill: C.hi, size: 11, bold: true }) + arrow(90, 70, 118, 70) +
        box(120, 35, 120, 70, "addEventListener\n('click', 함수)", { fill: C.soft, size: 10 }) + arrow(240, 70, 268, 70, { color: C.ok }) +
        box(270, 45, 80, 50, "화면\n바뀜", { fill: C.okSoft, size: 11 }) +
        txt(180, 128, "일이 생기면(이벤트) → 정해 둔 함수 실행", { size: 11, color: C.muted })),
      related: ["dom", "function"],
    },
    {
      id: "async", part: "JavaScript 기초", term: "Promise와 async/await", en: "비동기 처리",
      definition: "서버 요청처럼 시간이 걸리는 일을 기다리는 방법이에요(비동기).\n• Promise: \"나중에 결과를 줄게\"라는 약속 상자. 기다리는 중 → 성공(resolve) 또는 실패(reject)\n• await: Promise의 결과가 올 때까지 그 함수 안에서만 기다려요. 그동안 화면은 멈추지 않아요.\n• await는 async가 붙은 함수 안에서 써요.\nconst { data, error } = await supabase.from('todos').select();\nawait를 빼먹으면 결과 대신 아직 비어 있는 Promise를 받아서 \"왜 데이터가 없지?\"가 돼요. 실패는 try/catch나 error 확인으로 처리해요.",
      analogy: "카페 진동벨이에요. 주문하면 진동벨(Promise)을 받고 자리에 가서 다른 일을 해요. 벨이 울리면(결과 도착) 그때 음료를 받으러 가요(await 다음 줄 실행).",
      diagramLabel: "await로 요청 결과를 기다린 뒤 다음 줄을 실행하고, Promise는 대기 중에서 성공 또는 실패로 바뀌는 그림",
      diagram: svg(360, 160,
        box(10, 15, 160, 36, "await supabase…select()", { fill: C.soft, size: 10 }) +
        arrow(90, 51, 90, 103, { color: C.muted }) + txt(100, 77, "기다리는 중…\n(화면은 안 멈춤)", { anchor: "start", size: 10, color: C.muted }) +
        box(10, 105, 160, 36, "data 도착 → 다음 줄", { fill: C.okSoft, size: 10 }) +
        box(200, 15, 150, 36, "Promise: 대기 중", { fill: C.gray, size: 11 }) +
        arrow(245, 51, 237, 83, { color: C.ok }) + arrow(305, 51, 313, 83, { color: C.no }) +
        box(200, 85, 72, 40, "성공\nresolve", { fill: C.okSoft, size: 10 }) + box(278, 85, 72, 40, "실패\nreject", { fill: C.noSoft, size: 10 })),
      related: ["function", "supabase-js", "client-server"],
    },
    {
      id: "module", part: "JavaScript 기초", term: "모듈 (import / export)", en: "ES Modules",
      definition: "코드를 여러 파일로 나누고, 필요한 것만 주고받는 방식이에요.\n• export: 이 파일의 것을 밖에서 쓸 수 있게 내놓기. export function add() {…}\n• import: 다른 파일이 내놓은 것을 가져오기. import { add } from './math.js';\n• npm 패키지도 같은 방식: import { createClient } from '@supabase/supabase-js';\n브라우저에서 바로 쓰려면 <script type=\"module\">이 필요하고, Vite 같은 도구를 쓰면 알아서 처리해 줘요.",
      analogy: "레고 세트를 상자별로 나눠 두는 거예요. 바퀴 상자에서 바퀴만 꺼내(import) 자동차를 조립하고, 각 상자는 자기 부품을 \"꺼내 써도 됨\"(export)이라고 표시해 둬요.",
      diagramLabel: "math.js가 add 함수를 export하고 app.js가 import해서 쓰는 그림",
      diagram: svg(360, 140,
        box(10, 30, 150, 70, "math.js\nexport function add()", { fill: C.soft, size: 10 }) +
        arrow(160, 65, 198, 65, { color: C.ok }) +
        box(200, 30, 150, 70, "app.js\nimport { add }\nfrom './math.js'", { fill: C.hi, size: 10 }) +
        txt(180, 125, "파일을 나눠 만들고 필요한 것만 가져다 쓰기", { size: 11, color: C.muted })),
      related: ["npm", "function"],
    },

    // ───────── 개발 도구 ─────────
    {
      id: "terminal", part: "개발 도구", term: "터미널", en: "Terminal / CLI",
      definition: "마우스 대신 글자로 컴퓨터에 명령을 내리는 창이에요. 명령줄(CLI)이라고도 해요. Windows에서는 PowerShell, Git Bash 등을 쓰고, VS Code 안에도 터미널이 있어요.\n자주 쓰는 명령: cd 폴더(이동), ls(목록), git status, npm install, npm run dev\n명령을 실행하는 '현재 폴더'가 중요해요. 엉뚱한 폴더에서 명령하면 \"파일이 없다\"는 오류가 나요.",
      analogy: "식당에서 메뉴판을 손가락으로 가리키는 대신(마우스) 직원에게 정확한 주문을 말로 하는(글자 명령) 거예요. 익숙해지면 훨씬 빠르고 정확해요.",
      diagramLabel: "검은 터미널 창에 git status, npm run dev 같은 명령을 입력하는 그림",
      diagram: svg(360, 150,
        box(10, 10, 340, 120, "", { fill: "#1d1d1f", stroke: "#1d1d1f" }) +
        `<circle cx="26" cy="24" r="5" fill="#ff5f57"/><circle cx="42" cy="24" r="5" fill="#febc2e"/><circle cx="58" cy="24" r="5" fill="#28c840"/>` +
        txt(24, 52, "$ git status", { anchor: "start", size: 12, color: "#e8e8e8" }) +
        txt(24, 74, "$ npm run dev", { anchor: "start", size: 12, color: "#e8e8e8" }) +
        txt(24, 96, "  ➜ Local: http://localhost:5173/", { anchor: "start", size: 11, color: "#7ee2a8" }) +
        txt(24, 116, "$ ▌", { anchor: "start", size: 12, color: "#e8e8e8" }) +
        txt(180, 143, "글자로 명령을 내리는 창", { size: 10, color: C.muted })),
      related: ["nodejs", "npm"],
    },
    {
      id: "nodejs", part: "개발 도구", term: "Node.js", en: "JavaScript 런타임",
      definition: "브라우저 밖, 내 컴퓨터나 서버에서 JavaScript를 실행하게 해 주는 프로그램이에요.\n원래 JavaScript는 브라우저 안에서만 돌았는데, Node.js 덕분에 파일 읽기, 서버 만들기, 개발 도구 실행 같은 일도 JavaScript로 할 수 있어요.\nnpm, Vite, Supabase CLI 같은 개발 도구도 Node.js 위에서 돌아가요. 이 공부집의 test.js도 node test.js로 실행해요.",
      analogy: "같은 레시피(JavaScript)를 집 주방(브라우저)뿐 아니라 큰 식당 주방(내 컴퓨터·서버)에서도 쓸 수 있게 해 주는 조리 도구 세트예요.",
      diagramLabel: "JavaScript가 브라우저에서는 화면을, Node.js에서는 파일과 서버와 도구를 다루는 그림",
      diagram: svg(360, 150,
        box(130, 10, 100, 34, "JavaScript", { fill: C.hi, bold: true }) +
        arrow(160, 44, 100, 78) + arrow(200, 44, 260, 78, { color: C.ok }) +
        box(10, 80, 160, 54, "브라우저에서\n화면 · 버튼 다루기", { fill: C.soft, size: 11 }) +
        box(190, 80, 160, 54, "Node.js에서\n파일 · 서버 · 도구", { fill: C.okSoft, size: 11 })),
      related: ["npm", "terminal"],
    },
    {
      id: "npm", part: "개발 도구", term: "npm과 패키지", en: "npm / Package",
      definition: "패키지는 남이 만들어 공개한 코드 묶음이에요(라이브러리). npm은 그 패키지를 내려받고 관리하는 도구예요. Node.js를 설치하면 같이 깔려요.\n• npm install 패키지이름: 내려받아 node_modules/ 폴더에 넣고, package.json에 기록해요.\n• npm install: package.json에 적힌 걸 전부 설치해요(clone 직후에 해요).\nnode_modules/는 다시 설치하면 되니 .gitignore에 넣어요. package-lock.json은 정확한 버전을 고정하니 커밋해요.",
      analogy: "앱 스토어예요. 필요한 기능(패키지)을 검색해서 설치하면 내 폰(node_modules)에 깔리고, \"설치한 앱 목록\"(package.json)에 기록돼요. 새 폰에서는 목록만 보고 한꺼번에 다시 깔면 돼요.",
      diagramLabel: "npm 저장소에서 npm install로 패키지를 받아 node_modules에 넣고 package.json에 기록하는 그림",
      diagram: svg(360, 150,
        box(115, 10, 130, 42, "npm 저장소\n(패키지 창고)", { fill: C.soft, size: 11, rx: 21 }) +
        arrow(160, 52, 95, 88) + arrow(200, 52, 265, 88, { color: C.ok }) +
        txt(180, 72, "npm install", { size: 11, bold: true, color: C.accent }) +
        box(10, 90, 160, 44, "node_modules/\n(실제 코드)", { fill: C.hi, size: 11 }) +
        box(190, 90, 160, 44, "package.json\n(설치 목록 기록)", { fill: C.okSoft, size: 11 })),
      related: ["package-json", "nodejs", "gitignore"],
    },
    {
      id: "package-json", part: "개발 도구", term: "package.json", en: "프로젝트 설정 파일",
      definition: "Node.js 프로젝트의 신분증 같은 파일이에요.\n• name, version: 프로젝트 이름과 버전\n• scripts: 자주 쓰는 명령에 별명 붙이기. \"dev\": \"vite\"라고 적어 두면 npm run dev로 실행\n• dependencies: 앱이 실제로 쓰는 패키지와 버전\n• devDependencies: 개발할 때만 쓰는 도구(빌드·테스트 등)\n버전 앞의 ^는 \"이 버전과 호환되는 새 버전까지 허용\"이라는 뜻이에요.",
      analogy: "요리책 첫 장의 \"재료 목록과 조리 순서 요약\"이에요. 재료(dependencies)와 \"굽기 = 오븐 180도 20분\" 같은 단축 순서(scripts)가 적혀 있어요.",
      diagramLabel: "name, scripts, dependencies가 들어 있는 package.json 예시와 각 부분 설명",
      diagram: svg(360, 160,
        box(10, 10, 225, 140, "", { fill: C.box }) +
        ["{", "\u00a0\u00a0\"name\": \"my-app\",", "\u00a0\u00a0\"scripts\": { \"dev\": \"vite\" },", "\u00a0\u00a0\"dependencies\": {", "\u00a0\u00a0\u00a0\u00a0\"@supabase/supabase-js\": \"^2\"", "\u00a0\u00a0}", "}"].map((l, i) =>
          txt(20, 28 + i * 18, l, { anchor: "start", size: 10 })).join("") +
        txt(243, 64, "◀ npm run dev", { anchor: "start", size: 10, bold: true, color: C.accent }) +
        txt(243, 100, "◀ 쓰는 패키지", { anchor: "start", size: 10, bold: true, color: C.ok })),
      related: ["npm", "json", "build"],
    },
    {
      id: "library-framework", part: "개발 도구", term: "라이브러리와 프레임워크", en: "Library / Framework",
      definition: "둘 다 남이 만든 코드지만, 누가 주도하느냐가 달라요.\n• 라이브러리: 내 코드가 필요할 때 불러 써요. 주도권이 나에게 있어요. 예) supabase-js, 날짜 계산 라이브러리\n• 프레임워크: 정해진 틀이 있고, 틀이 정해진 때에 내 코드를 불러요. 나는 빈칸을 채워요. 예) Next.js, SvelteKit\nReact는 스스로를 라이브러리라고 부르지만, 많이 쓰다 보면 틀처럼 느껴지기도 해요.",
      analogy: "라이브러리는 공구함이에요. 내가 필요할 때 망치를 꺼내 써요. 프레임워크는 조립식 집 키트예요. 키트의 설계와 순서대로, 정해진 자리에 내 가구를 채워 넣어요.",
      diagramLabel: "내 코드가 라이브러리를 부르는 경우와 프레임워크가 내 코드를 부르는 경우 비교",
      diagram: svg(360, 145,
        box(10, 15, 115, 40, "내 코드", { fill: C.hi, bold: true }) + box(235, 15, 115, 40, "라이브러리", { fill: C.soft, bold: true }) +
        arrow(125, 35, 233, 35, { label: "필요할 때 부름" }) +
        box(10, 80, 115, 40, "내 코드", { fill: C.hi, bold: true }) + box(235, 80, 115, 40, "프레임워크", { fill: C.okSoft, bold: true }) +
        arrow(233, 100, 127, 100, { color: C.ok, label: "정해진 때 부름" }) +
        txt(180, 137, "주도권이 누구에게 있나", { size: 11, color: C.muted })),
      related: ["npm", "supabase-js"],
    },
    {
      id: "build", part: "개발 도구", term: "빌드", en: "Build (npm run build)",
      definition: "개발할 때 쓰던 여러 파일을 배포하기 좋게 변환·압축해서 묶는 과정이에요.\n• 여러 JS 파일과 패키지를 몇 개 파일로 합치기(번들)\n• 공백·주석을 지워 크기 줄이기(압축)\n• 최신 문법이나 JSX를 브라우저가 이해하는 코드로 바꾸기\nVite 프로젝트는 npm run build를 하면 dist/ 폴더에 결과가 생기고, 그 폴더를 호스팅에 올려요. 이 공부집은 빌드 없이 바로 열리게 만들었어요.",
      analogy: "이사 짐 싸기예요. 방 곳곳에 흩어진 물건(소스 파일)을 정리해서 상자 몇 개(dist)에 꽉꽉 압축해 담으면, 옮기기(배포)가 훨씬 쉬워요.",
      diagramLabel: "여러 소스 파일과 패키지가 빌드를 거쳐 dist 폴더의 작은 파일 몇 개로 묶이는 그림",
      diagram: svg(360, 150,
        ["App.jsx", "style.css", "utils.js", "node_modules"].map((s, i) => box(10, 12 + i * 30, 100, 24, s, { size: 10, fill: C.hi })).join("") +
        arrow(112, 63, 213, 63, { color: C.ok, label: "npm run build" }) +
        box(215, 25, 135, 76, "dist/\nindex.html\nassets/index-a1b2.js", { fill: C.okSoft, size: 10 }) +
        txt(180, 140, "배포하기 좋게 묶고 줄이기", { size: 11, color: C.muted })),
      related: ["deploy", "dev-server", "package-json"],
    },
    {
      id: "dev-server", part: "개발 도구", term: "개발 서버와 localhost", en: "Dev Server / localhost",
      definition: "개발하는 동안 내 컴퓨터에서만 사이트를 띄워 주는 임시 서버예요. npm run dev를 하면 http://localhost:5173 같은 주소가 나와요.\n• localhost: '이 컴퓨터 자신'이라는 뜻의 주소라서 다른 사람은 들어올 수 없어요.\n• 5173 같은 숫자는 포트(같은 컴퓨터 안의 문 번호)예요.\n• 코드를 저장하면 화면이 자동으로 새로고침돼요(핫 리로드).\n터미널을 닫으면 개발 서버도 꺼져요. 남에게 보여 주려면 배포해야 해요.",
      analogy: "집에서 혼자 해 보는 리허설이에요. 거울 앞에서 바로바로 고쳐 볼 수 있지만, 관객은 아무도 못 봐요. 공연(배포)을 해야 다른 사람이 볼 수 있어요.",
      diagramLabel: "코드를 저장하면 개발 서버가 localhost 주소의 화면을 바로 새로고침하는 그림",
      diagram: svg(360, 145,
        box(10, 40, 90, 50, "코드 저장", { fill: C.hi, size: 11 }) + arrow(100, 65, 128, 65) +
        box(130, 30, 100, 70, "개발 서버\nnpm run dev", { fill: C.soft, size: 11 }) + arrow(230, 65, 258, 65, { color: C.ok }) +
        box(260, 40, 90, 50, "localhost\n:5173", { fill: C.okSoft, size: 11 }) +
        txt(180, 125, "고치면 바로 새로고침 · 나만 볼 수 있음", { size: 11, color: C.muted })),
      related: ["build", "terminal", "url"],
    },
    {
      id: "devtools", part: "개발 도구", term: "개발자 도구", en: "DevTools (F12)",
      definition: "브라우저에 들어 있는 개발용 도구예요. F12(또는 Ctrl+Shift+I)로 열어요.\n• Console: console.log로 찍은 값과 오류 메시지를 봐요. 빨간 줄이 오류예요.\n• Elements: 지금 화면의 HTML·CSS를 보고 임시로 고쳐 봐요.\n• Network: 페이지가 보낸 모든 요청과 상태 코드(200, 403…)를 봐요. Supabase 요청이 실패했는지, 무엇이 돌아왔는지 확인할 때 좋아요.\n• Application: localStorage, 쿠키를 봐요.\n\"안 돼요\" 할 때 가장 먼저 Console과 Network부터 열어 보세요.",
      analogy: "자동차 정비소의 진단기예요. 겉으로는 \"차가 이상해\"밖에 모르지만, 진단기를 꽂으면 어느 부품이 어떤 오류를 내는지 정확히 보여요.",
      diagramLabel: "개발자 도구 Console 탭에 출력 값과 빨간 403 오류가 보이는 그림",
      diagram: svg(360, 150,
        box(10, 10, 340, 125, "", { fill: C.box }) + box(10, 10, 340, 26, "", { fill: C.gray, rx: 0 }) +
        txt(45, 23, "Elements", { size: 10, color: C.muted }) + txt(115, 23, "Console", { size: 10, bold: true, color: C.accent }) + txt(185, 23, "Network", { size: 10, color: C.muted }) +
        txt(22, 55, "> console.log(data)", { anchor: "start", size: 11 }) +
        txt(22, 77, "[{ id: 1, title: '장보기' }]", { anchor: "start", size: 11, color: C.ok }) +
        `<rect x="11" y="90" width="338" height="24" fill="${C.noSoft}"/>` +
        txt(22, 102, "✖ 403 Forbidden · POST /rest/v1/todos", { anchor: "start", size: 10, color: C.no, bold: true }) +
        txt(180, 145, "안 되면 F12 → Console · Network부터", { size: 10, color: C.muted })),
      related: ["status-code", "cookie-storage"],
    },
  ];
})();
