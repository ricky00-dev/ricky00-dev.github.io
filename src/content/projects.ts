export type Case = {
  title: string;
  tag: string;
  problem: string;
  solution: string[];
  result: string;
  refs: string;
  image?: Shot;
  diff?: { label: string; before: string; after: string }[];
};

export type Shot = { src: string; caption: string; phone?: boolean };

export type Layer = { label: string; nodes: { name: string; note?: string; mine?: boolean }[] };

export type Project = {
  slug: string;
  name: string;
  category: string;
  headline: string;
  contribution: string;
  outcome: string;
  links: { label: string; href: string }[];
  cover?: string;
  coverVideo?: string;
  coverPhones?: string[];
  coverMetric?: { value: string; label: string };
  cardMetric: { value: string; label: string };
  cardAward?: string;
  cardTag?: string;
  gallery?: Shot[];
  video?: { src: string; poster: string; caption: string };
  architecture: Layer[];
  tagline: string;
  period: string;
  team: string;
  role: string;
  stack: string[];
  repo?: string;
  privateNote?: string;
  stats: { label: string; value: string }[];
  summary: string;
  cases: Case[];
  alsoDid: string[];
  /** One sentence the reader should leave with; shown above the retro items. */
  takeaway: string;
  retro: { title: string; body: string }[];
};

export const projects: Project[] = [
  {
    slug: "keepsa",
    cardMetric: { value: "1.2s → 178ms", label: "두 글자 검색 응답 (운영)" },
    cardTag: "원년멤버",
    name: "Keepsa",
    category: "스타트업 원년멤버 · 백엔드",
    headline: "검색 성능부터 운영 콘솔 보안까지",
    contribution:
      "백엔드 API 구현, 검색 성능·품질 개선, 운영 콘솔 인증·권한·모더레이션, 배포 관문과 모니터링 보완, 앱 QA 결함 수정",
    outcome:
      "두 글자 검색 **1.2초 → 178ms**(운영), 평가 DB에서 전체를 읽는 검색 **39건 → 2건**, 운영 콘솔 **TOTP 2단계 인증** 도입",
    links: [],
    coverMetric: { value: "1.2s → 178ms", label: "두 글자 검색 응답 · 운영" },
    coverPhones: ["/images/keepsa/map.jpg", "/images/keepsa/search.jpg"],
    gallery: [
      { src: "/images/keepsa/map.jpg", caption: "지도 홈. 저장한 장소와 방문한 곳을 지도에서 보고, 장소·주소로 검색합니다.", phone: true },
      { src: "/images/keepsa/search.jpg", caption: "초성 검색 'ㅅㅌㅂㅅ' → 스타벅스. 가까운 순으로 보여줍니다.", phone: true },
      { src: "/images/keepsa/voice.jpg", caption: "음성 리뷰 작성. 업로드는 바로 응답하고, 처리가 끝나면 알림이 옵니다.", phone: true },
    ],
    architecture: [
      {
        label: "Client",
        nodes: [
          { name: "모바일 앱", note: "Flutter · QA 결함 수정 · 지도", mine: true },
          { name: "운영 콘솔", note: "admin.keepsamap.com", mine: true },
        ],
      },
      {
        label: "Edge",
        nodes: [{ name: "Nginx", note: "TLS · 로그인 속도 제한 · 도메인 분리", mine: true }],
      },
      {
        label: "API",
        nodes: [
          { name: "검색", note: "bigram · 초성 · 자동완성", mine: true },
          { name: "인증 · 2FA", note: "JWT · TOTP · 권한 분리", mine: true },
          { name: "모더레이션", note: "신고 · 숨김 · 정지", mine: true },
          { name: "타임라인", note: "체류 · 자동 방문 인증", mine: true },
          { name: "음성 리뷰", note: "202 + 백그라운드", mine: true },
          { name: "AI 서비스", note: "별도 FastAPI" },
        ],
      },
      {
        label: "Data",
        nodes: [
          { name: "PostgreSQL", note: "GIN · trgm 인덱스", mine: true },
          { name: "Redis", note: "Pub/Sub 중복 방지 · 2FA 증표", mine: true },
          { name: "S3", note: "음성 리뷰 업로드 · presigned URL", mine: true },
          { name: "FCM", note: "리뷰 완료 · 전체 공지", mine: true },
        ],
      },
      {
        label: "Ops",
        nodes: [
          { name: "배포 관문", note: "GitHub Actions", mine: true },
          { name: "헬스 체크", note: "재확인 후 알림", mine: true },
        ],
      },
    ],
    tagline: "SNS·AI로 장소를 발견하고 동선을 기록·공유하는 위치 기반 서비스",
    period: "2026.07 – 진행 중",
    team: "원년멤버(Founding Member)",
    role: "Backend · 앱 일부",
    stack: ["FastAPI", "SQLAlchemy (async)", "PostgreSQL", "Redis", "Alembic", "Pytest", "FCM", "Flutter"],
    privateNote: "출시 준비 중인 팀 프로젝트라 저장소는 비공개입니다.",
    stats: [
      { label: "전체를 읽는 검색 (평가 DB)", value: "39 → 2건" },
      { label: "두 글자 검색 (운영)", value: "1.2s → 178ms" },
      { label: "운영 콘솔 인증", value: "TOTP 2FA" },
    ],
    summary:
      "비어 있던 API를 구현하는 것으로 시작해 검색 성능, 운영 콘솔 보안, 모더레이션, 배포·모니터링까지 맡았습니다. 버그는 테스트로 먼저 재현하고, 원인을 고친 뒤 회귀 테스트를 남기는 방식으로 작업했습니다.",
    cases: [
      {
        title: "두 글자 검색어가 표 전체를 읽던 문제",
        tag: "Performance",
        problem:
          "이름 인덱스(pg_trgm)는 세 글자 단위라 '블루 보틀', '쉑쉑'처럼 두 글자 조각으로 된 검색어에는 쓰이지 못했고, 가게 70만 곳을 통째로 읽었습니다. 먼저 들어가 있던 '내 주변 2km → 5km → 전국' 방식은 흔한 검색어만 빨라졌고, 드문 이름은 결국 전국 단계까지 가서 운영에서 3~9초가 걸렸습니다.",
        solution: [
          "두 글자 조각을 돌려주는 IMMUTABLE SQL 함수(ref.bigrams)에 GIN 표현식 인덱스를 걸었습니다. 확장 설치는 필요 없습니다.",
          "인덱스로 후보만 좁히고 기존 LIKE 조건은 그대로 둬서 결과가 바뀌지 않게 했고, 인덱스를 켰을 때와 껐을 때 결과가 같은지 테스트로 확인합니다.",
          "함수와 인덱스가 있는지 확인해 5분간 캐시하므로, 배포 순서와 상관없이 적용할 수 있고 DROP만으로 되돌릴 수 있습니다.",
          "고정된 검색어 152개(기본 116개 + 튜닝에 쓰지 않은 36개)로 변경마다 전후를 재서, 나빠진 검색이 0개일 때만 머지했습니다.",
        ],
        result:
          "평가 DB(70만 행)에서 전체를 읽는 검색 **39건 → 2건**, 검색당 읽은 블록 p95 **115k → 9.4k**, 나빠진 검색 **0건**. 운영 DB에서 '블루 보틀' 검색 **1.2초 → 178ms**, 사용자가 겪던 3~9초는 배포 뒤 0.5~1초가 됐습니다.",
        refs: "PR #102 · #109",
        diff: [
          { label: "'블루 보틀' 검색 (운영)", before: "1.2s", after: "178ms" },
          { label: "표 전체를 읽는 검색 (평가 DB)", before: "39건", after: "2건" },
          { label: "검색당 읽은 블록 p95", before: "115k", after: "9.4k" },
        ],
      },
      {
        title: "음성 리뷰 비동기 처리와 완료 알림",
        tag: "Architecture",
        problem:
          "음성 리뷰는 AI가 장소 하나를 처리하는 데 3~7초가 걸립니다. 장소가 5곳인 동선이면 수십 초라, 요청을 붙잡고 기다리게 하면 모바일에서 타임아웃이 나거나 사용자가 앱을 닫습니다.",
        solution: [
          "업로드 요청에는 202와 작업 번호만 바로 돌려주고, 처리는 백그라운드로 넘겼습니다. 결과는 24시간 보관합니다.",
          "작업 상태(3가지)와 장소별 상태(4가지)를 나눠 API 명세로 먼저 정리했습니다. '녹음에 언급이 없던 장소'는 오류가 아닌 정상 결과로 구분해, 화면이 '다시 시도'가 아니라 '직접 쓰기'를 안내하게 했습니다.",
          "완료 알림은 WebSocket, SSE, 폴링을 비교해 정했습니다. 협업 기능이 쓰던 WebSocket 채널(Redis Pub/Sub)에 이벤트만 추가하고, 폴링은 연결이 끊겼을 수 있는 순간에만 촘촘히 도는 안전망으로 남겼습니다.",
          "작업 번호를 기기에 저장해, 앱을 완전히 껐다 켜도 진행 상태를 복원합니다. 화면을 벗어나도 결과를 받도록 FCM 푸시를 추가했습니다.",
          "녹음 파일은 업로드 직후에 동선에 연결해, AI 처리가 실패해도 녹음은 다시 들을 수 있게 했습니다.",
        ],
        result:
          "장소 5개, 50~100초 녹음 기준 전체 처리 **10~21초** 동안 사용자는 다른 화면을 쓸 수 있고, 끝나면 앱 어디서든 알림을 받습니다. 접수·처리·조회·제출 흐름과 권한 차단을 테스트 **11개**로 고정했습니다.",
        refs: "PR #32 · #35 · #80",
        diff: [
          { label: "업로드 요청", before: "처리 끝까지 대기", after: "202 즉시 응답" },
          { label: "앱을 껐다 켠 뒤", before: "결과 확인 불가", after: "작업 번호로 복원" },
        ],
      },
      {
        title: "운영 콘솔 2단계 인증과 권한 분리",
        tag: "Security",
        problem:
          "운영자 비밀번호 하나만 새도 전체 공지, 영구 정지, 사업자 등록증 열람이 모두 가능한 구조였습니다.",
        solution: [
          "RFC 6238 TOTP를 직접 구현하고 RFC 부록의 공식 시험값으로 검증했습니다. 비밀키는 암호화해서 저장합니다.",
          "행 잠금과 마지막 사용 시점 기록으로 같은 코드의 재사용을 막고, 비밀번호 통과 뒤 받는 증표는 5분·5회·1회용으로 제한했습니다.",
          "admin API는 2단계 인증을 거친 토큰만 받고, 위험한 작업은 최고 관리자만 할 수 있게 나눴습니다. 모든 운영 조치는 기록에 남깁니다.",
        ],
        result: "TOTP 테스트 **16개**, 실제 발급 토큰을 쓰는 운영자 로그인 테스트 **13개**.",
        refs: "PR #85 · #83 · #86",
        diff: [
          { label: "운영 콘솔 로그인", before: "비밀번호", after: "비밀번호 + TOTP" },
        ],
      },
      {
        title: "신고가 실제 조치로 이어지도록 모더레이션 재설계",
        tag: "Backend",
        problem:
          "신고를 '조치 완료'로 바꿔도 상태값만 바뀌고 글은 그대로 보였습니다. 신고 표도 둘로 나뉘어 있어 한 사용자의 누적 신고 수가 따로 집계됐습니다.",
        solution: [
          "신고 표를 하나로 합치는 마이그레이션을 작성하고 upgrade/downgrade 왕복을 검증했습니다.",
          "숨김 조건을 한 모듈에 모아 모든 공개 조회와 평점 계산에 적용했습니다.",
          "이용 정지 시 모든 기기에서 즉시 로그아웃되게 했습니다. 앱이 /auth의 403을 '로그인 만료'로 처리하기 때문에, 로그인은 423으로 응답해 앱 수정 없이 정지 사유가 보이게 했습니다.",
        ],
        result: "새 테스트 **26개**. 숨김·정지 검사를 일부러 빼면 **4개가 실패**하는 것으로 테스트가 실제로 결함을 잡는지 확인했습니다.",
        refs: "PR #84 · #85",
        diff: [
          { label: "조치 완료된 신고 글", before: "계속 노출", after: "숨김" },
          { label: "신고 테이블", before: "2개", after: "1개" },
        ],
        image: { src: "/images/keepsa/admin-reports.jpg", caption: "운영 콘솔 신고 처리 화면. 2단계 인증을 거친 운영자만 접근하고, 처리 내역은 운영 기록에 남습니다." },
      },
      {
        title: "한 번도 작동하지 않던 자동 방문 인증 되살리기",
        tag: "Debugging",
        problem:
          "체류 위치가 코스 장소와 겹치면 방문을 자동 인증하는 기능이 있었지만, 실제로는 한 번도 인증된 적이 없었습니다.",
        solution: [
          "추적해 보니 poi_boundaries가 항상 빈 배열이었고, UUID를 담을 수 없는 int 필드가 원인이었습니다.",
          "요청 안에서만 쓰는 로컬 인덱스를 넘기고, 저장 직전에 Place.id로 바꾸도록 했습니다.",
          "기능이 살아나자 근처를 지나가기만 해도 인증되는 오탐이 생겨, 10분 체류 하한을 추가했습니다.",
        ],
        result: "체류 → 자동 인증 → 코스 반영까지 end-to-end 테스트로 검증했습니다.",
        refs: "PR #44 · #46 · #53",
        diff: [
          { label: "자동 방문 인증", before: "동작 안 함", after: "동작" },
          { label: "근처를 스쳐 지나간 경우", before: "인증됨", after: "10분 미만 제외" },
        ],
      },
      {
        title: "인덱스 58개 감사",
        tag: "Database",
        problem: "인덱스는 많았지만 실제로 쿼리에 쓰이는지는 확인된 적이 없었습니다.",
        solution: [
          "enable_seqscan=off 상태로 EXPLAIN을 돌리며 인덱스 조건과 실제 쿼리 조건을 하나씩 대조했습니다.",
          "부분 인덱스 조건(confirmed_poi)이 쿼리 조건(confirmed_at)과 달라 한 번도 쓰이지 않던 인덱스를 고쳤습니다.",
          "중복 인덱스 4개를 지우고 리뷰 조회에 빠진 인덱스를 추가했습니다. 마이그레이션은 여러 번 실행해도 안전하게 작성했습니다.",
        ],
        result: "쓰이지 않던 인덱스 **1개 수정**, 중복 **4개 제거**, 누락 **1개 추가**.",
        refs: "PR #51",
        diff: [
          { label: "쓰이지 않던 부분 인덱스", before: "1개", after: "0개" },
          { label: "중복 인덱스", before: "4개", after: "0개" },
        ],
      },
      {
        title: "가끔 깨지던 CI에서 찾은 타임존 버그",
        tag: "Debugging",
        problem: "점주 통계 테스트가 자정 무렵에만 간헐적으로 실패했습니다.",
        solution: [
          "'오늘'은 UTC, 일별 집계는 DB 세션 타임존 기준이라 매일 9시간 동안 통계가 틀리고 있었습니다.",
          "timezone('Asia/Seoul')을 명시해 기준을 KST로 맞췄습니다.",
          "타임존을 바인드 파라미터로 넘기면 SELECT와 GROUP BY가 다른 식으로 인식돼 literal_column으로 해결했습니다.",
        ],
        result: "간헐적 실패가 사라졌고, 운영 통계 버그도 함께 고쳤습니다.",
        refs: "PR #52",
        diff: [
          { label: "통계가 틀리는 시간", before: "매일 9시간", after: "0" },
          { label: "자정 무렵 CI", before: "간헐 실패", after: "통과" },
        ],
      },
      {
        title: "배포 관문과 모니터링의 거짓 경보 줄이기",
        tag: "Infra",
        problem:
          "GitHub API에 CI 결과가 늦게 반영돼 정상 배포가 막혔고, 배포 중 컨테이너를 교체하는 몇 초 동안 서버 다운 알림이 잘못 왔습니다.",
        solution: [
          "배포 관문은 실행 기록이 하나도 보이지 않을 때만 20초 간격으로 최대 3번 다시 확인합니다. 실패 기록이 있거나 실행 중이면 바로 판정합니다.",
          "모니터링은 실패하면 60초 뒤 한 번 더 확인하고, 두 번 모두 실패해야 알립니다.",
          "가짜 gh와 가짜 서버로 통과와 차단 두 경우를 모두 재현해 확인했습니다.",
        ],
        result: "실제 장애는 **6분 안에** 알림이 가고, 배포 관문이 늦어지는 경우도 최대 60초입니다.",
        refs: "PR #106 · #119",
        diff: [
          { label: "배포 중 서버 다운 알림", before: "즉시 발송", after: "60초 뒤 재확인 후" },
          { label: "CI 반영 지연 시 배포", before: "차단", after: "재확인 후 통과" },
        ],
      },
    ],
    alsoDid: [
      "초성 검색(ㅅㅌㅂㅅ → 스타벅스), 앞글자 일치 자동완성 (PR #110 · #111)",
      "검색어 이해: 상권명, 역 이름, 한영 자판 변환, 업종 동의어. 평가 1위 105 → 107건, 나빠진 검색 0건 (PR #107)",
      "거리 200m 단위 안에서만 인기도를 반영하는 검색 정렬 (PR #112)",
      "운영 콘솔 도메인 배포와 인증서 누락 버그 수정 (PR #86)",
      "운영 콘솔 사용자 목록을 필요한 컬럼만 쪽 단위로 조회: 비밀번호 해시와 2단계 인증 비밀값이 SQL에 나오지 않는 것을 테스트가 쿼리를 잡아 확인. 신고 목록 N+1 제거, 점주가 승인 뒤 바꾼 값의 전후 기록 (PR #101)",
      "동선 공동 편집: 재연결 뒤 일부 동선만 복구되어 알림이 끊기던 것을 전체 재구독(0.5~30초 백오프)으로, 재시도 중복은 요청 번호 + SET NX로, 장소 수 상한 검사는 행 잠금으로 막음. 동시 요청 경쟁을 포함한 테스트 8개 (PR #3)",
      "같은 초에 발급된 refresh 토큰이 같아져 재사용 탐지가 뚫리던 버그를 jti로 수정 (PR #30)",
      "비어 있던 스텁 라우터 7개 구현, 그 과정에서 기존 버그 5개 수정(리뷰 API가 등록되지 않아 항상 404, 커넥션 재사용으로 테스트 18개가 항상 실패 등) (PR #1)",
      "방문 인증 가능 시간 계산이 8/31, 12/31 같은 월말에 500을 내던 버그 수정 (PR #43)",
      "인스타그램 링크 등록에서 잠금 만료 시간이 AI 대기 시간과 같아 잠금이 먼저 풀리던 것, 외부 장애가 500으로 새던 것 수정",
      "소셜 로그인을 붙인 이메일 계정이 비밀번호를 다시 만들 길이 없던 것을 직접 겪고 앱 설정에 경로 추가 (PR #265)",
      "친구 피드 N+1 제거: 친구 10명이면 21개이던 쿼리를 친구 수와 상관없이 3개로 (PR #39)",
      "엔드포인트 196개 전수 조사, 테스트 없던 22개에 테스트 47개 추가 (PR #50)",
      "카카오 API 약관 검토 후 직접 만든 응답 캐시 제거, 잔존 데이터 정리 스크립트 작성 (PR #49 · #55)",
      "기본 킵박스가 없는 사용자의 저장 버튼이 비활성이던 것(운영 사용자 26명 중 기본 킵박스 보유 0명): get-or-create로 바꾸고 동시 요청은 SAVEPOINT로 처리, 서버만 고쳐 앱 업데이트 없이 해결 (PR #97)",
      "리뷰 사진을 presigned URL로 S3에 직접 업로드: DB에는 주소가 아닌 키만 저장하고 조회할 때마다 임시 주소를 발급, 키에 본인 ID가 들어 있는지 검증",
      "음성 리뷰가 전 사용자에게 403으로 막혀 있던 원인(AI 처리 동의를 받는 화면이 없음)을 QA에서 찾아 앱에 동의 절차 추가 (PR #77)",
      "리뉴얼: 장소 가져오기 첫 화면, 친구들이 이번 주 담은 곳 거르기와 지도 보기, 추천 마무리 시험 4건 (PR #594 · #611 · #612 · #618)",
      "인스타그램 링크로 장소를 등록하는 SNS2Map 연결 (PR #31)",
      "실제 코드와 약 2,000줄 어긋나 있던 OpenAPI 문서 재생성 (PR #45)",
      "앱 코스 검색이 위치를 보내지 않아 전국 지점이 섞이던 것('단국대 메가커피' → 양평)을 지도 중심 기준으로 수정, '이 지역에서 다시 검색' 추가 (PR #225 · #248)",
      "설정에 'AI 기능 사용' 스위치 추가: 끄면 서버 동의가 철회되어 음성 리뷰 AI 정리와 SNS2Map이 실제로 멈춤 (PR #248)",
      "음성 리뷰를 기다리다 화면을 나가면 완료 배너와 알림이 뜨지 않던 원인 두 가지 수정 (PR #225)",
      "지도 대표 핀에서 회사·접객주점 제외(평가 DB 서울 줌 15 기준 회사 핀 71 → 13개), 지도 조작 프레임 측정 도구 (PR #103 · #105)",
      "main에서 깨진 iOS 빌드 복구: PR 검사가 Swift를 컴파일하지 않아 아무도 몰랐던 괄호 누락 (PR #246)",
      "기록 피드 업종 필터를 다중 선택으로 확장: 서버 category를 목록으로 바꾸되 기존 단일 값 요청과 호환, 20개·64자 상한 초과 시 422 (PR #269)",
      "명령 한 줄로 릴리스 빌드부터 TestFlight 업로드까지 하는 배포 스크립트 작성 (PR #261)",
      "검색 상세가 열린 채 다른 핀을 누르면 상세가 바뀌지 않던 응답 경합 버그 수정, 회귀 테스트 추가 (PR #272)",
      "홈 검색과 자동완성 기준점을 GPS 대신 지금 보고 있는 지도 가운데로 변경 (PR #274)",
    ],
    takeaway: "빠르게 만드는 것보다, 사용자가 무엇을 먼저 보는지 아는 일이 먼저였습니다.",
    retro: [
      {
        title: "베타에서 실패를 인정하고 다시 만들기",
        body: "2026년 11월 베타에서 '무엇을 하는 앱인지 모르겠다', '장소 정보가 부족하다'는 반응을 받았고, 가입한 사람 중 장소를 저장한 비율이 목표(60%)에 한참 못 미쳤습니다. 장소 정보 부족은 팀이 이미 알던 문제였습니다. 비용 때문에 무료 지도와 공공데이터로 버텨 왔는데, 저도 지인들에게 직접 받은 피드백을 근거로 지도를 바꿔야 한다는 의견을 냈고, 팀은 베타를 실패로 보고 네이버 지도 탑재, 온보딩, 추천을 넣는 리뉴얼을 결정했습니다. 저는 그 제약 안에서 검색 속도와 지도 표시를 다듬고 있었는데, 사용자가 먼저 본 것은 속도가 아니라 장소 정보의 양이었습니다.",
      },
      {
        title: "백그라운드 작업의 내구성",
        body: "음성 리뷰는 프로세스 내 BackgroundTasks로 처리합니다. 워커가 재시작되면 작업이 유실되고 재시도도 없습니다. 다시 설계한다면 영속 큐(arq/Celery)와 하트비트 기반 만료 처리를 두겠습니다.",
      },
      {
        title: "성능보다 약관이 먼저",
        body: "카카오 응답을 캐시해 응답 속도를 크게 줄였지만, 약관상 서버 저장이 허용되지 않는다는 것을 확인하고 직접 제거했습니다. 기술적으로 가능한 것과 해도 되는 것을 구분하는 계기가 됐습니다.",
      },
    ],
  },
  {
    slug: "bull-and-bear",
    cardMetric: { value: "p95 0.48s", label: "운영 서버 동시 100명 부하 테스트" },
    cardAward: "캡스톤 페스티벌 장려상",
    name: "불앤베어",
    category: "졸업 전시 · 캡스톤 페스티벌 장려상",
    headline: "AI 토론을 심판하는 모의투자 교육 서비스",
    contribution:
      "Spring API 전체(코드의 약 93%)와 웹(약 82%), 배포·CI·운영 스크립트, AI 워커 초기 초안과 Spring↔워커 API 계약 작성",
    outcome:
      "**캡스톤 페스티벌 장려상**, API 테스트 **64개**, 운영 서버 동시 100명 부하 테스트 **p95 0.48초**, 졸업작품 제출과 EC2 운영",
    links: [
      { label: "소개 페이지", href: "https://bullandbear-ten.vercel.app" },
      { label: "시연 영상 (PC)", href: "https://youtu.be/FYpuZBcTEJk" },
      { label: "시연 영상 (모바일)", href: "https://youtube.com/shorts/0l3WMyUk54w" },
      { label: "저장소", href: "https://github.com/ricky00-dev/bull-and-bear" },
      { label: "결과보고서 PDF", href: "https://github.com/ricky00-dev/bull-and-bear/blob/main/docs/submission/%EB%B6%88%EC%95%A4%EB%B2%A0%EC%96%B4_%EA%B2%B0%EA%B3%BC%EB%B3%B4%EA%B3%A0%EC%84%9C.pdf" },
    ],
    coverPhones: ["/images/bnb/home.jpg", "/images/bnb/debate.jpg"],
    gallery: [
      { src: "/images/bnb/home.jpg", caption: "홈. 바로 읽을 수 있는 토론 목록과 종목 검색.", phone: true },
      { src: "/images/bnb/debate.jpg", caption: "매수·매도 AI 토론. 내가 판정하기 전까지 중재자 판정은 봉인됩니다.", phone: true },
      { src: "/images/bnb/quiz.jpg", caption: "저장된 과거 토론을 LLM 호출 없이 다시 보는 타임머신 퀴즈.", phone: true },
    ],
    architecture: [
      {
        label: "Client",
        nodes: [
          { name: "React 웹 (PWA)", note: "토론 시청 · 판정 · 퀴즈 · 성적표", mine: true },
          { name: "전시용 화면", note: "노트북 전체 화면", mine: true },
          { name: "관리자 화면", note: "비용 · 실패 원인 · 캐시 적중률", mine: true },
        ],
      },
      {
        label: "API",
        nodes: [
          { name: "Spring Boot", note: "판정 봉인 · 채점 · SSE 중계 · 비용 상한", mine: true },
          { name: "스케줄러", note: "채점 · 사전 실행 · 백테스트", mine: true },
          { name: "카카오 로그인", note: "게스트 기록 승계", mine: true },
        ],
      },
      {
        label: "AI Worker",
        nodes: [
          { name: "FastAPI 서버 골격", note: "엔드포인트 · 인증 · 오류 형식", mine: true },
          { name: "LangGraph 토론 엔진", note: "매수·매도 6발언 + 중재자 (팀원 담당)" },
          { name: "Claude Sonnet", note: "Anthropic API" },
        ],
      },
      {
        label: "Data",
        nodes: [
          { name: "PostgreSQL", note: "토론 이벤트 로그 · 판정 · 채점", mine: true },
          { name: "KRX · OpenDART · 네이버 뉴스", note: "워커 입력 데이터" },
        ],
      },
      {
        label: "Infra",
        nodes: [
          { name: "EC2 · Docker Compose · Caddy", note: "HTTPS · 헬스 체크 · 백업", mine: true },
          { name: "GitHub Actions", note: "변경 폴더별 테스트", mine: true },
          { name: "k6", note: "관람객 흐름 부하 테스트", mine: true },
        ],
      },
    ],
    tagline: "매수·매도 AI 에이전트의 토론을 보고 먼저 판정한 뒤, 실제 주가로 채점받는 서비스",
    period: "2026.10 – 2026.11",
    team: "졸업 전시 · 개발 2인",
    role: "Backend · Web · 배포",
    stack: ["Java", "Spring Boot", "JPA", "PostgreSQL", "Flyway", "SSE", "Testcontainers", "React", "TypeScript", "Next.js", "FastAPI", "Docker", "AWS EC2", "k6"],
    repo: "https://github.com/ricky00-dev/bull-and-bear",
    stats: [
      { label: "API 테스트", value: "64개" },
      { label: "동시 100명 p95", value: "0.48s" },
    ],
    summary:
      "Python AI 워커가 만든 매수·매도 토론을 Spring 서버가 SSE로 중계하고, 사용자가 판정을 낸 뒤에만 AI 중재자의 판정을 공개합니다. 3·7거래일 뒤 코스피 대비 초과수익으로 사용자와 AI를 같은 규칙으로 채점합니다.",
    cases: [
      {
        title: "판정 전에는 AI 판정이 새지 않게",
        tag: "Backend",
        problem: "사용자가 먼저 판정해야 하는 서비스인데, 워커는 중재자 판정을 토론 이벤트에 그대로 담아 보냈습니다.",
        solution: [
          "DB에는 원본 이벤트를 순번(seq)과 함께 저장하고, 브라우저로 보낼 때는 완료 이벤트에서 판정 내용을 뺀 '봉인' 이벤트로 바꿔 보냅니다.",
          "판정을 제출한 뒤에만 공개 API로 판정을 보여주고, 판정은 한 번만 받습니다.",
          "워커 쪽에서 실수해도 Spring 한 곳에서 막히도록 책임을 모았습니다.",
        ],
        result: "스트림에 판정 내용이 없는지, 봉인 → 판정 → 공개 순서가 지켜지는지 통합 테스트로 확인했습니다.",
        refs: "PR #2",
      },
      {
        title: "끊겨도 이어 보는 토론 중계",
        tag: "Realtime",
        problem: "토론은 몇 분이 걸리고, 그동안 워커와 브라우저 연결이 모두 끊길 수 있었습니다.",
        solution: [
          "워커 → Spring → 브라우저를 SSE로 잇고, 모든 이벤트를 순번과 함께 DB에 쌓습니다.",
          "워커 연결이 끊기면 마지막 순번부터 다시 구독합니다(지수 백오프, 최대 5회).",
          "브라우저는 Last-Event-ID부터 이어 받고, 끝난 토론은 DB에서 그대로 재생합니다.",
        ],
        result: "끝난 토론도 진행 중인 토론처럼 재생됩니다. 마지막 발언이 빠지던 경합 문제는 이후 팀원이 고쳤습니다(PR #50).",
        refs: "PR #2",
      },
      {
        title: "같은 데이터면 토론을 다시 돌리지 않기",
        tag: "Performance",
        problem:
          "같은 종목을 동시에 누르면 토론이 두 번 돌아 LLM 비용이 두 번 나갔고, 날짜를 재사용 기준으로 쓰다 보니 자정이 지나면 재사용이 끊겼습니다.",
        solution: [
          "재사용 기준을 (종목, 데이터 기준일)로 바꾸고 부분 유니크 인덱스로 강제했습니다.",
          "동시 요청은 유니크 위반을 잡아 먼저 만들어진 토론을 재사용합니다.",
          "장 마감 뒤 정해진 종목을 미리 돌려 두는 스케줄러를 붙였습니다(동시 2개).",
        ],
        result: "같은 종목 동시 요청 **6건**이 토론 **1건**으로 합쳐지는 것을 테스트로 확인했습니다.",
        refs: "PR #7 · #8",
        diff: [{ label: "토론 재사용 기준", before: "(종목, 생성일 KST)", after: "(종목, 데이터 기준일)" }],
      },
      {
        title: "LLM 비용 상한",
        tag: "Backend",
        problem: "팀 예산은 월 $200인데, 사용자 한 명이 크레딧을 다 써 버릴 수 있었습니다.",
        solution: [
          "워커가 보고한 사용량을 토론별로 저장하고, 비용 값이 없으면 모델별 단가로 계산합니다.",
          "사용자별 하루 비용과 횟수 상한을 두되, 이미 있는 토론을 다시 보는 것은 상한과 관계없이 허용합니다.",
          "사용량이 아직 들어오지 않은 진행 중 토론은 추정 비용으로 계산하고, 추정치는 팀 실측에 맞춰 조정했습니다.",
        ],
        result: "토론 1건 추정 비용을 팀 실측(약 $0.5)에 맞춰 $2.0에서 $0.6으로 보정했습니다.",
        refs: "PR #7 · #53 · #68",
      },
      {
        title: "전시 관람객 100명 동시 접속 대비",
        tag: "Performance",
        problem:
          "전시장에서는 관람객이 QR로 한꺼번에 들어옵니다. 운영 서버는 2 vCPU EC2 한 대라, 몰렸을 때 버티는지 미리 확인해야 했습니다.",
        solution: [
          "k6로 실제 관람객 흐름(게스트 → 피드 → 검색 → 토론 재생 → 퀴즈 5문제 → 랭킹)과 전시장 화면 갱신을 스크립트로 만들었습니다.",
          "운영 서버에 동시 30명·100명으로 약 4분씩 부하를 주고, 상태 코드뿐 아니라 응답 내용까지 검사했습니다.",
          "LLM을 부르는 새 토론은 빼서 비용이 나가지 않게 하고, 끝난 뒤 테스트 계정과 퀴즈 기록을 정리하는 명령을 따로 두었습니다.",
        ],
        result:
          "동시 100명에서 요청 **10,666건** 중 실패 1건, p95 **0.48초**, load average 최대 0.87이었습니다. 다만 서버 전체가 6~7초 멈춘 순간이 있어 따로 추적했습니다.",
        refs: "PR #97",
      },
      {
        title: "서버가 멈춘 원인은 GC가 아니라 스왑이었다",
        tag: "Infra",
        problem:
          "부하 테스트 중 특정 API가 아니라 서버 전체가 몇 초씩 멈췄습니다. DB만 쓰는 게스트 생성 API도 12초가 걸렸습니다. 처음에는 JVM GC를 의심했습니다.",
        solution: [
          "서버를 며칠 한가하게 둔 뒤 같은 부하를 주어 멈춤을 다시 재현하고(최대 39.9초, 실패 21건), 그동안 vmstat을 1초마다 기록했습니다.",
          "느린 요청이 몰린 시각이 모두 스왑을 초당 10~20MB 다시 읽고 CPU의 약 45%가 디스크를 기다린 구간 바로 뒤라는 것을 맞춰 봤습니다. jstat으로 본 GC 시간은 Young GC 평균 7ms로, 수십 초 멈춤을 설명하지 못했습니다.",
          "1.9GB 서버에 컨테이너 상한 합이 1.66GB라, 한가할 때 앱 메모리가 디스크로 밀려났다가 사람이 몰리면 한꺼번에 다시 읽느라 멈춘 것이었습니다.",
          "API 컨테이너는 스왑을 못 쓰게 막고, 서버는 파일 캐시를 먼저 비우도록 바꿨습니다. 다음 측정을 위해 GC 로그도 켰습니다.",
        ],
        result:
          "같은 테스트를 메모리가 올라온 상태에서 다시 돌리면 최대 응답 **39.9초 → 1.4초**, 실패 **21건 → 0건**. 고친 설정의 효과는 서버를 다시 며칠 쉬게 한 뒤 확인해야 합니다.",
        refs: "PR #105",
        diff: [
          { label: "API 컨테이너 스왑", before: "허용", after: "금지 (memswap_limit 640m)" },
          { label: "vm.swappiness", before: "60", after: "10" },
        ],
      },
      {
        title: "퀴즈 정답이 응답으로 새지 않게",
        tag: "Backend",
        problem:
          "타임머신 퀴즈는 종목과 날짜를 가린 과거 토론을 보여 줍니다. 그런데 화면에 보이지 않는 근거 원자료로 기사 제목, 링크, 기준일이 응답에 그대로 나가고 있었습니다.",
        solution: [
          "운영 DB에서 근거마다 붙은 원자료 필드를 확인하고, 퀴즈 응답에는 근거 칩 제목 하나만 남겼습니다. 그 제목 속 종목명·별칭·코드·금액도 가립니다.",
          "'10월 15일 등락률'처럼 날짜가 드러나는 일봉 근거는 판정일 기준 거래일 수로 바꿔 보내고, 발언 속 날짜도 가립니다.",
          "정답을 공개한 뒤와 일반 토론 화면은 원래대로 보여 줍니다.",
        ],
        result: "날짜 가리기와 거래일 변환을 단위 테스트(QuizHintsTest)로 확인했습니다.",
        refs: "PR #91 · #92",
        diff: [{ label: "퀴즈 일봉 근거 ID", before: "PX.DAY_20261015", after: "PX.DAY_D-3" }],
      },
      {
        title: "뉴스에 섞인 미래 정보 차단",
        tag: "Data",
        problem: "11/6 종가 기준 토론에 11/9 기사가 들어가 발언에 인용됐습니다. 뉴스만 현재 시각까지 가져오고 있었습니다.",
        solution: [
          "뉴스 검색 범위의 끝을 '현재'와 '기준일 장 마감(15:30 KST)' 중 이른 쪽으로 바꿨습니다.",
          "공급자가 범위를 무시해도 데이터를 모으는 단계에서 한 번 더 잘라냅니다.",
        ],
        result: "기준일 장 마감 뒤 기사가 빠지는지 확인하는 테스트를 추가했습니다.",
        refs: "PR #46",
      },
    ],
    alsoDid: [
      "3·7거래일 뒤 코스피 대비 채점 스케줄러: 거래일 달력 없이 실제 시세가 있는 날짜로 계산 (PR #4)",
      "저장된 토론을 LLM 호출 없이 다시 보는 타임머신 퀴즈 (PR #16)",
      "토론 없이 혼자 판단하는 AI와 비교하는 실험 조건과 AI 성적표 API (PR #23)",
      "카카오 로그인과 게스트 기록 병합 (PR #41)",
      "과거 기준일 백테스트 실행기: 결과보고서 실험 표본(토론 85건) 수집, 워커가 기준일을 무시하면 비용을 쓰기 전에 중단 (PR #65)",
      "서비스 소개 랜딩 페이지(Next.js, Vercel): 캐릭터에 반응하는 상승·하락 그래프, 실제 토론 장면 소개, 움직임 줄이기 설정 대응 (PR #100)",
      "운영 관리자 화면: 별도 관리자 토큰, 기간별 비용·1건 평균 비용, 모델별 캐시 적중률, 실패 원인, 토론 단계별 시간 (PR #78)",
      "뉴스 근거를 담으면 판정 제출이 400으로 막히던 문제 수정 (PR #84)",
      "대형주 30종목 밖 코스피 종목 시세가 코스닥 API 403으로 막히던 운영 장애 수정 (PR #82)",
      "카카오 가입자가 게스트로 보이던 문제 수정과 닉네임 설정 (PR #69 · #70)",
      "헬스 체크 운영 감시, 백업·복구 스크립트 (PR #31)",
      "변경된 폴더만 테스트하는 GitHub Actions CI (PR #29)",
      "HTTPS 프록시 뒤에서 나던 CORS 403 수정 (PR #59)",
      "Docker Compose와 Caddy로 EC2 배포 (PR #10)",
    ],
    takeaway: "결과가 좋아 보일수록, 어디까지 말할 수 있는지를 먼저 정했습니다.",
    retro: [
      {
        title: "토론 AI가 가장 높았지만, 증명이라고 하지는 않았다",
        body: "백테스트 토론 85건의 7거래일 적중률은 토론 + 중재자가 47.1%로 가장 높았습니다(혼자 판단한 AI 16.4%, 항상 매도 44.7%). 다만 하락장이라 '항상 매도'와의 차이가 오차(±11%p) 안이고 3거래일에서는 앞서지 못해, '이 기간에 측정한 값'으로만 발표했습니다.",
      },
      {
        title: "처음 의심한 원인이 틀렸다",
        body: "서버 멈춤을 처음에는 GC 탓으로 짐작했지만, 재현하고 기록을 맞춰 보니 스왑이었습니다. 다만 인위적으로 메모리를 밀어내는 방법으로는 같은 멈춤이 재현되지 않아, 고친 설정의 효과는 아직 같은 조건에서 비교하지 못했습니다.",
      },
    ],
  },
  {
    slug: "mask-aligner",
    cardMetric: { value: "132px → 0.37px", label: "실장비 정렬 오차" },
    cardAward: "캡스톤디자인 경진대회 은상",
    name: "Mask Aligner",
    category: "캡스톤 디자인 · 경진대회 은상",
    headline: "카메라로 재고 모터로 맞추는 웨이퍼 자동 정렬",
    contribution:
      "SW 3인이 함께 개발: 서브픽셀 키 측정, θ·X·Y 폐루프 정렬과 키 2쌍 정렬, 실장비 프레임 YOLO 학습, Arduino 통합 펌웨어, 가상 장비 시뮬레이터, 운전 화면",
    outcome:
      "**캡스톤디자인 경진대회 은상**, 실장비 정렬 오차 **132px → 0.37px**, θ 포함 전체 정렬 **172px → 0.49px**(29.6초), 실장비 키 인식률 **27.4% → 97.7%**",
    links: [
      { label: "저장소", href: "https://github.com/dku-signal/mask-aligner-vision" },
      { label: "전체 공정 영상 (45초)", href: "https://ricky00-dev.github.io/videos/mask-aligner-process.mp4" },
      { label: "정렬 시연 영상 (36초)", href: "https://github.com/dku-signal/mask-aligner-vision/raw/main/docs/media/alignment-demo-v4.mp4" },
    ],
    cover: "/images/mask/process-poster.jpg",
    coverVideo: "/videos/mask-aligner-cover.mp4",
    video: {
      src: "/videos/mask-aligner-process.mp4",
      poster: "/images/mask/process-poster.jpg",
      caption:
        "FOUP에서 웨이퍼를 꺼내 θ 회전과 정렬을 마치고 다음 웨이퍼를 넣기까지의 전체 공정(45초). 왼쪽은 웹 운전 화면, 오른쪽은 같은 시각에 찍은 실제 장비입니다.",
    },
    gallery: [
      {
        src: "/images/mask/align-v4.jpg",
        caption: "정밀 얼라인 v4 실장비 화면. θ → X·Y 보정을 마치고 중심 오차 dx −0.12px · dy 0.97px로 ALIGN FINISH.",
      },
      {
        src: "/images/mask/key-stages.jpg",
        caption: "실제 장비 프레임에서 카메라 원본 → YOLO 키 박스 → SAM2 분할 → 기하 측정. 두 키 쌍의 중심 차이를 0에 가깝게 맞춥니다.",
      },
    ],
    architecture: [
      {
        label: "Vision",
        nodes: [
          { name: "서브픽셀 측정", note: "모서리 직선 피팅 · 가림 영역 제외", mine: true },
          { name: "YOLO 파인튜닝", note: "실장비 프레임 자동 라벨링", mine: true },
          { name: "SAM2 연동", note: "YOLO 박스로 분할", mine: true },
          { name: "규칙 기반 키 검출", note: "OpenCV", mine: true },
        ],
      },
      {
        label: "App",
        nodes: [
          { name: "정밀 얼라인 앱", note: "정렬 상태 머신 · 웹 화면", mine: true },
          { name: "운전 화면 (HMI)", note: "연속 운전 상태 · 오차 과녁", mine: true },
          { name: "통합 스테이션", note: "이송 · 프리얼라인 연속 운전", mine: true },
        ],
      },
      {
        label: "Firmware",
        nodes: [
          { name: "Arduino Mega 통합 펌웨어", note: "유한 이동 · 이동 한계 · EEPROM 위치", mine: true },
          { name: "θ 서보 제어", note: "시간 기반 회전", mine: true },
          { name: "가상 장비 시뮬레이터", note: "가상 시리얼 + 합성 카메라", mine: true },
        ],
      },
      {
        label: "Hardware",
        nodes: [
          { name: "X·Y 스테이지 · 이송 레일 · Z축", note: "HW팀 제작" },
        ],
      },
    ],
    tagline: "카메라로 마스크 키와 웨이퍼 키의 위치·각도를 재고, 그 차이를 모터 명령으로 바꿔 웨이퍼를 정렬하는 장비 소프트웨어",
    period: "2026.10 – 2026.11",
    team: "Lab-Linked 캡스톤 · SW 3인 + HW팀",
    role: "Vision · 제어 SW · 펌웨어",
    stack: ["Python", "OpenCV", "NumPy", "YOLO", "SAM2", "PyTorch", "Arduino C++", "pySerial"],
    repo: "https://github.com/dku-signal/mask-aligner-vision",
    stats: [
      { label: "실장비 XY 정렬", value: "132 → 0.37px" },
      { label: "키 인식률", value: "97.7%" },
      { label: "θ 포함 전체 정렬", value: "172 → 0.49px" },
    ],
    summary:
      "장비에 연결할 수 있는 노트북이 한 대뿐이라, SW 3명이 함께 코드를 짜고 바로 실장비에 올려 확인하며 만들었습니다. θ를 먼저 맞추고 X·Y를 맞춘 뒤, 새 영상으로 다시 재서 기준 안에 들어올 때까지 반복합니다.",
    cases: [
      {
        title: "정수 픽셀 측정을 서브픽셀로",
        tag: "Vision",
        problem:
          "기존 키 측정은 윤곽선 꼭짓점과 템플릿 매칭 최고점을 정수 픽셀로 읽었습니다. 정렬 기준이 축별 0.5px라 측정 해상도부터 부족했습니다.",
        solution: [
          "모서리에 수직인 방향의 밝기 기울기를 포물선으로 보간해 경계를 소수점 픽셀로 찾고, 모서리마다 직선을 맞춰 교점으로 중심을 계산했습니다.",
          "웨이퍼 십자는 팔 양쪽 모서리의 중심선 교점으로 재고, 마스크 사각형에 가려진 구간은 피팅에서 뺍니다.",
          "정답 좌표를 아는 합성 이미지로 측정 정밀도를 비교하는 벤치마크를 만들었습니다.",
        ],
        result:
          "합성 이미지 오차 중간값 **0.456px → 0.079px**(5.8배). 실장비 X·Y 자동 정렬 **132px → 0.37px**(40초, 모터 명령 14회).",
        refs: "commit 4166799",
        diff: [{ label: "합성 이미지 중심 오차 (중간값)", before: "0.456 px · 정수 픽셀", after: "0.079 px · 서브픽셀" }],
      },
      {
        title: "θ 회전까지 자동으로",
        tag: "Control",
        problem:
          "X·Y만 자동이라 마스크 방향은 사람이 손으로 맞춰야 했습니다. 회전용 서보는 각도를 지정하는 방식이 아니라 방향과 시간만큼 도는 연속 회전 서보였습니다.",
        solution: [
          "펌웨어에 θ 명령(방향·시간)을 추가하고, 키 각도 변화로 펄스당 회전량을 재는 측정 도구를 만들었습니다.",
          "측정해 보니 약 46ms 이하 펄스에는 서보가 반응하지 않아, 최소 펄스를 20ms에서 60ms로 올렸습니다.",
          "θ가 돌면 웨이퍼 키가 마스크에서 멀어질 수 있어, 키를 화면 전체에서 찾도록 바꿨습니다.",
        ],
        result: "실장비에서 θ **11.5° → 3.5°**, XY **172px → 0.49px**(29.6초). 가장 좋은 실행은 XY 64.6px → **0.18px**.",
        refs: "PR #1",
      },
      {
        title: "실장비 프레임으로 YOLO 다시 학습",
        tag: "AI",
        problem: "합성 이미지로 학습한 YOLO는 실제 장비 영상에서 두 키를 모두 찾는 비율이 27.4%에 그쳤습니다.",
        solution: [
          "정렬하는 동안 프레임을 녹화하고, 규칙 기반 + 서브픽셀 검출로 자동 라벨을 만드는 도구를 작성했습니다. 모터가 움직이던 프레임은 빼고, 0.5초 간격 프레임이 거의 같아서 학습·검증은 시간 구간 단위로 나눴습니다.",
          "실장비 프레임 1,863장으로 YOLO11n을 50 epoch 학습했습니다.",
          "학습한 가중치는 Release로 배포하고, 팀원이 같은 파일을 받도록 해시와 설치 경로를 적었습니다.",
        ],
        result:
          "녹화한 정지 프레임 383장 오프라인 평가에서 두 키 검출률 **27.4% → 97.7%**로 규칙 기반 검출과 같은 수준이 됐고, 프레임당 52ms, 규칙 기반 측정과의 중심 차이 p95 0.36px.",
        refs: "PR #3 · weights-v1",
        diff: [{ label: "두 키 모두 검출 (383프레임)", before: "27.4% · 합성 학습", after: "97.7% · 실장비 학습" }],
      },
      {
        title: "키 두 쌍을 동시에 맞추기",
        tag: "Vision",
        problem:
          "마스크 키 2묶음과 웨이퍼 십자 2개를 한 카메라로 동시에 맞춰야 했습니다. 마스크가 검은 판 위에 있으면 YOLO가 키를 하나도 못 찾았고, 마스크를 올린 채로는 키 간격이 15% 크게 보여(82.5px vs 70px) 두 쌍이 동시에 맞지 않았습니다.",
        solution: [
          "YOLO가 놓쳐도 2×2 사각형 두 묶음의 배치로 키를 찾는 모양 기반 검색을 붙였습니다(8/8 검출).",
          "Z축으로 마스크를 내린 상태(71.4px)에서 정렬하도록 순서를 바꿨습니다. START → 키 확인 → Z 내림 → θ·X·Y → Z 올림.",
          "START 때 키가 안 보이거나 정렬 중 5초 이상 사라지면 어느 키인지 알리고 모터를 멈춥니다.",
          "보드 펌웨어를 자동으로 알아보고 명령을 바꿔 보내서, 다른 펌웨어가 올라간 보드도 다시 올리지 않고 씁니다.",
        ],
        result: "실장비에서 ALIGN FINISH. 녹화 재생에서 마스크 중심 흔들림 **1.2px 이하**, 최신 시연에서 중심 오차 dx −0.12px · dy 0.97px.",
        refs: "PR #4",
      },
    ],
    alsoDid: [
      "HW팀 펌웨어(이송 레일, Z축, 전자석, 레이저 거리 센서)와 정렬 펌웨어를 하나로 통합, 키가 겹쳐도 마스크 키를 잃지 않는 추적 (PR #3)",
      "장비 없이 보정과 폐루프 정렬 전체를 돌리는 가상 장비 시뮬레이터(가상 시리얼 + 합성 카메라)",
      "카메라로 축 매핑, 부호, 스텝/픽셀, 백래시를 재는 자동 보정 도구",
      "시연·운전용 HMI 화면: 연속 운전 상태, 정렬 오차 과녁, 웨이퍼별 결과, 프리얼라인 방식 선택 (PR #15 · #16)",
      "윈도우 장비 PC에서 카메라 번호가 엇갈리고 USB 대역폭이 부족하던 문제 수정 (PR #12)",
      "시스템 아키텍처 그림, 키 인식 단계별 화면, 시연 영상 정리 (PR #8 · #13 · #14)",
    ],
    takeaway: "인식률을 올리는 일과 정확히 맞추는 일은 다른 문제였습니다.",
    retro: [
      {
        title: "픽셀은 맞췄지만 마이크로미터는 모른다",
        body: "오차를 화면 픽셀로만 쟀습니다. 픽셀을 실제 길이로 바꾸는 교정을 하지 못해, 장비 기준의 μm 정확도는 말할 수 없습니다.",
      },
      {
        title: "인식률과 정렬 정확도는 다르다",
        body: "YOLO 검출률이 올라도 정렬 좌표는 원본 경계를 다시 재서 정합니다. 모델은 키를 놓치지 않게 하는 역할이고, 정밀도는 측정 단계에서 나온다는 것을 실험으로 확인했습니다.",
      },
    ],
  },
  {
    slug: "union",
    cardMetric: { value: "도메인 5개", label: "미니앱 · 알림 · 신고 · 대학 인증 · 사용자 담당" },
    name: "Union",
    category: "캡스톤 디자인",
    headline: "인증 기반부터 검색·알림·신고 도메인까지",
    contribution:
      "JWT 인증 기반 구성, 미니앱·검색·알림·신고·사용자 도메인 API 설계와 구현",
    outcome: "담당 도메인 **5개**(미니앱 · 알림 · 신고 · 대학 인증 · 사용자)",
    links: [
      { label: "백엔드 저장소", href: "https://github.com/dku-union/union-app-backend" },
      { label: "자모 검색 PR #25", href: "https://github.com/dku-union/union-app-backend/pull/25" },
      { label: "알림 시스템 PR #49", href: "https://github.com/dku-union/union-app-backend/pull/49" },
      { label: "퍼블리셔 콘솔", href: "https://union-phi.vercel.app/" },
    ],
    cover: "/images/union/console-hero.jpg",
    gallery: [
      {
        src: "/images/union/console-hero.jpg",
        caption: "퍼블리셔 콘솔 첫 화면. 프런트엔드는 팀원이 만들었고, 콘솔이 호출하는 미니앱·심사·알림 API를 구현했습니다.",
      },
      {
        src: "/images/union/console-features.jpg",
        caption: "콘솔의 출시 흐름: 업로드 → 테스트 → 심사 → 배포. 심사 상태 전이와 테스트 링크 발급 API를 맡았습니다.",
      },
    ],
    architecture: [
      {
        label: "Client",
        nodes: [
          { name: "iOS 앱", note: "SwiftUI" },
          { name: "퍼블리셔 콘솔", note: "Next.js · 내부 JWT" },
        ],
      },
      {
        label: "API",
        nodes: [
          { name: "인증", note: "Spring Security · JWT 필터", mine: true },
          { name: "미니앱 · 심사", note: "상태 전이 · 테스트 링크", mine: true },
          { name: "검색", note: "자모 분해 · ZSET 랭킹", mine: true },
          { name: "알림", note: "토큰 upsert · 인박스", mine: true },
          { name: "신고 · 사용자", note: "중복 신고 409 · 탈퇴 퍼지", mine: true },
          { name: "분석 · 워크스페이스", note: "팀원 담당" },
        ],
      },
      {
        label: "Data",
        nodes: [
          { name: "PostgreSQL", note: "JPA 엔티티 · 쿼리", mine: true },
          { name: "Redis", note: "캐시 · 인기 검색어", mine: true },
          { name: "GCS", note: "아이콘 · 앱 버전 업로드", mine: true },
          { name: "FCM", note: "푸시", mine: true },
        ],
      },
    ],
    tagline: "퍼블리셔가 미니앱을 배포하고 대학생이 실행하는 슈퍼앱 플랫폼",
    period: "2026.03 – 2026.06",
    team: "캡스톤 디자인 · 4인",
    role: "Backend",
    stack: ["Java", "Spring Boot", "Spring Security", "JPA", "PostgreSQL", "Redis", "FCM", "GCS"],
    repo: "https://github.com/dku-union/union-app-backend",
    stats: [
      { label: "인증", value: "JWT · 401/403 분리" },
      { label: "Owned domains", value: "5" },
    ],
    summary:
      "인증의 기반을 세우는 것부터 시작해 미니앱, 검색, 알림, 신고, 사용자 도메인을 맡았습니다. 대시보드(Next.js)·iOS 앱과 API를 맞추며 개발했습니다.",
    cases: [
      {
        title: "JWT 인증과 Auth 도메인",
        tag: "Security",
        problem: "사용자 앱과 퍼블리셔 대시보드가 같은 백엔드를 쓰기 때문에, 인증 기반부터 필요했습니다.",
        solution: [
          "Spring Security 필터 체인에 JWT 인증 필터를 구성했습니다.",
          "인증 실패(401)와 인가 실패(403)를 전용 핸들러로 분리해, 클라이언트가 구분할 수 있는 응답을 주도록 했습니다.",
          "미니앱을 변경하는 API마다 워크스페이스 멤버십을 검증했습니다.",
        ],
        result: "이후 추가된 내부 JWT, 워크스페이스 권한 구조의 기반이 되었습니다.",
        refs: "PR #1",
      },
      {
        title: "한글 자모 분해 검색",
        tag: "Search",
        problem: "입력 중인 'ㅎㅏㄱ' 같은 조합 전 상태로는 LIKE 검색에 걸리지 않아, 자동완성이 한 박자 늦었습니다.",
        solution: [
          "유니코드 연산으로 음절을 자모로 분해해 searchableName 컬럼에 저장했습니다.",
          "@PrePersist/@PreUpdate로 이름이 바뀔 때마다 자동 동기화되게 했습니다.",
          "검색은 prefix LIKE로 해서 인덱스를 탈 수 있게 했습니다.",
        ],
        result: "자모를 입력하는 단계부터 결과가 매칭됩니다.",
        refs: "PR #25",
        diff: [
          { label: "입력 중 'ㅎㅏㄱ'", before: "결과 없음", after: "매칭" },
        ],
      },
      {
        title: "Redis ZSET 인기 검색어와 차등 캐시",
        tag: "Caching",
        problem: "탐색 화면의 인기·추천·신규 목록이 요청마다 DB를 조회하고 있었습니다.",
        solution: [
          "검색과 클릭 이벤트마다 ZSET 점수를 올려, 실시간 인기 검색어 랭킹을 만들었습니다.",
          "데이터 특성에 따라 캐시 수명을 달리했습니다. 인기·추천은 30분, 신규는 10분 주기로 무효화합니다.",
          "Redis에서 LocalDateTime 직렬화 오류로 500이 나던 문제도 함께 고쳤습니다.",
        ],
        result: "탐색 API가 DB 대신 캐시에서 응답합니다.",
        refs: "PR #22 · #42",
        diff: [
          { label: "탐색 목록 조회", before: "요청마다 DB", after: "Redis 캐시" },
        ],
      },
      {
        title: "FCM 푸시와 인박스 알림",
        tag: "Messaging",
        problem: "공지·심사 결과 등을 푸시로 보내고, 앱 안에서도 다시 볼 수 있어야 했습니다.",
        solution: [
          "(user_id, device_id) 유니크 제약을 걸고 기기별 토큰을 upsert했습니다.",
          "캠페인 1건을 사용자별 인박스로 펼쳐, 1,000명 단위로 나눠 저장했습니다.",
          "딥링크 data payload와 APNs mutable-content를 설정했습니다.",
        ],
        result: "푸시를 탭하면 해당 화면으로 바로 이동하고, 인박스에 기록이 남습니다.",
        refs: "PR #43 · #49",
      },
    ],
    alsoDid: [
      "대학 이메일 도메인 검증을 하드코딩에서 DB로 재설계, 외부 API에 타임아웃 적용과 예외 변환 (PR #2 · #4)",
      "대상 타입별 검증과 중복 신고 409 처리를 갖춘 신고 도메인 설계, 어드민 처리 API (PR #50 · #53)",
      "회원 탈퇴 시 FCM 토큰 등 연관 개인정보 삭제 (PR #53)",
      "미니앱 심사 흐름: 테스트 번들 링크 발급과 상태 전이 (PR #7 · #26 · #36 · #38)",
      "아이콘과 앱 버전 업로드 API (PR #46 · #47)",
    ],
    takeaway: "코드만 바꾸고 DB를 그대로 두면 운영에서 터진다는 것을 장애로 배웠습니다.",
    retro: [
      {
        title: "enum 하나가 만든 운영 장애",
        body: "미니앱 상태에 DEPLOYED를 추가했는데, 운영 DB의 CHECK 제약을 갱신하지 않아 500이 발생했고 라이브 목록이 비었습니다. 스키마를 코드와 함께 관리하는 마이그레이션 도구(Flyway)와 스테이징 검증의 필요성을 배웠습니다.",
      },
      {
        title: "@Async self-invocation",
        body: "알림 fan-out에 @Async를 붙였지만 같은 클래스 안에서 호출해 프록시를 거치지 않았고, 결국 동기로 실행되고 있었습니다. 별도 빈으로 분리하고 @TransactionalEventListener(AFTER_COMMIT)로 커밋 이후에 실행하는 구조가 맞다고 봅니다.",
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
