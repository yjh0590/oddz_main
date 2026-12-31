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
      related: ["row-column", "primary-key"],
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
      related: ["primary-key", "relation", "rls-vs-fk"],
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
      related: ["foreign-key"],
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
      related: ["sql"],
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
      related: ["policy", "rls"],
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
      related: ["rls"],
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
      related: ["commit", "stages"],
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
      related: ["stages", "push"],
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
      related: ["commit", "pull", "remote"],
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
      related: ["push", "merge", "remote"],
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
      related: ["branch", "pull"],
    },
  ];
})();
