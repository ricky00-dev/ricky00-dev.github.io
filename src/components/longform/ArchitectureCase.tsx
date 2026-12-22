// 불앤베어's lead case: the service flow and the two-server structure, designed from the first PR.
// Sources: the first commit (c3144d6, 2026-10-20), README, PR #2, #4, #10, #12, #13, #19, #41, #91, #92 and docs/ARCHITECTURE.md, docs/worker-api.md in the bull-and-bear repository.

const timeline = [
  { when: "10.20", title: "첫 토론 파이프라인", body: "데이터 스냅샷, 3라운드 토론, 근거 검증, 중재자, 판정 봉인을 CLI로 구현" },
  { when: "10.22", title: "서버 뼈대와 채점", body: "가짜 워커로 토론 → 중계 → 봉인 → 공개 → 채점까지 구현" },
  { when: "10.23", title: "계약과 결정 기록", body: "Spring ↔ 워커 계약 문서, 결정·대안·이유를 남기는 문서 시작" },
  { when: "10.26", title: "실제 워커 연결", body: "배포 구성과 워커 틀. 가짜 워커로는 보이지 않던 기동 실패를 발견" },
  { when: "11.10", title: "운영 배포", body: "EC2에 올리고 전시와 제출까지 직접 운영" },
];

const flow = [
  { step: "종목 검색", note: "워커의 시세·종목 데이터" },
  { step: "토론 생성", note: "있으면 재사용" },
  { step: "실시간 중계", note: "SSE, 순번 저장" },
  { step: "판정 봉인", note: "AI 판정은 가림" },
  { step: "내 판정", note: "한 번만 제출" },
  { step: "AI 판정 공개", note: "제출한 뒤에만" },
  { step: "채점", note: "3·7거래일 뒤 주가" },
];

const rejected = [
  { name: "폴링", why: "발언이 나올 때마다 보여 주기에는 지연과 부하가 모두 나쁩니다." },
  { name: "WebSocket", why: "서버에서 브라우저로 한 방향만 흐릅니다. 재연결과 '어디까지 받았는지'는 SSE 표준에 이미 있습니다." },
  { name: "메시지 큐 (Kafka 등)", why: "2인 팀, 서버 한 대 규모에 과합니다. 이벤트 기록 표가 큐와 재생 저장소 역할을 함께 합니다." },
];

const rules = [
  {
    k: "판정 봉인",
    v: "워커는 중재자 판정을 토론 이벤트에 그대로 담아 보냅니다. Spring이 원본은 저장하고 브라우저에는 판정을 뺀 '봉인' 이벤트로 바꿔 보냅니다. 워커가 실수해도 새지 않도록 막는 곳을 하나로 뒀습니다.",
  },
  {
    k: "판정은 한 번",
    v: "사용자 판정은 한 번만 받고, 그 뒤에만 AI 판정을 공개합니다. 채점은 봉인된 판정을 바꾸지 않습니다.",
  },
  {
    k: "퀴즈의 정답 가리기",
    v: "종목과 날짜를 가린 과거 토론 퀴즈에서 정답이 새는 길을 세 번 찾아 막았습니다. 금액, 화면에 안 보이는 근거 원자료(운영 DB에서 확인), 날짜 순입니다.",
  },
];

const small = [
  "거래일 달력을 두지 않았습니다. 기준일 뒤 실제 시세가 있는 날을 세어 N번째 종가를 쓰므로 휴장일을 관리할 필요가 없습니다.",
  "'오늘'은 모두 주입한 시계로 계산합니다. 테스트에서 날짜를 옮겨 채점과 재사용을 확인합니다.",
  "게스트로 먼저 쓰게 하고, 카카오 로그인을 하면 기록을 넘겨받습니다. 겹친 판정은 가입 계정 쪽을 남깁니다.",
];

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="break-inside-avoid rounded-lg border border-line p-4">
      <h4 className="mb-2 text-[10pt] font-bold">{title}</h4>
      {children}
    </div>
  );
}

export function ArchitectureCase() {
  return (
    <div className="space-y-3">
      <div className="break-inside-avoid">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[14pt] font-bold">AI보다 먼저 판정하게 만드는 서비스 구조 설계</h3>
          <span className="shrink-0 font-mono text-[8pt] text-faint">PR #2 · #4 · #10 · #12 · #13 · #41 · #91 · #92</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <div className="border-r-2 border-fg pr-4">
            <div className="text-[20pt] leading-none font-bold whitespace-nowrap">서버 2 · 계약 1</div>
            <div className="mt-1 text-[8pt] text-faint">Spring ↔ AI 워커, HTTP + SSE</div>
          </div>
          <p className="text-[10.5pt]">
            매수·매도 AI가 토론하고, 중재자 AI가 판단하기 전에 사용자가 먼저 판정한 뒤, 둘의 판정을 실제 주가로 함께 채점하는
            서비스입니다. 2인 팀에서{" "}
            <span className="font-semibold">토론 형식과 판정·채점 규칙, 서버 구조와 계약을 제가 설계했고</span>, 첫 토론
            파이프라인도 직접 만들었습니다.
          </p>
        </div>
      </div>

      <div className="break-inside-avoid rounded-lg bg-surface-2 p-4">
        <div className="grid grid-cols-5 gap-3">
          {timeline.map((t) => (
            <div key={t.title} className="border-t-2 border-fg/60 pt-1.5">
              <div className="font-mono text-[8pt] text-faint">{t.when}</div>
              <div className="font-semibold">{t.title}</div>
              <div className="mt-0.5 text-[8.5pt] leading-[1.45] text-muted">{t.body}</div>
            </div>
          ))}
        </div>
      </div>

      <Box title="1. 한 번의 판정이 지나는 길">
        <div className="grid grid-cols-7 gap-1.5 text-[8.5pt] leading-[1.35]">
          {flow.map((f, i) => (
            <div key={f.step} className="rounded-md border border-line px-2 py-1.5">
              <div className="font-mono text-[7.5pt] text-faint">{i + 1}</div>
              <div className="font-semibold">{f.step}</div>
              <div className="text-muted">{f.note}</div>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-muted">
          이 흐름 전체를 첫 PR에서 가짜 워커로 끝까지 돌아가게 만들고, 그 위에 기능을 얹었습니다. 4번이 이 서비스의 핵심 규칙입니다.
          AI 판정을 먼저 보면 사용자가 스스로 판단하지 않기 때문입니다.
        </p>
      </Box>

      <Box title="2. 토론과 채점의 규칙">
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[8.5pt] leading-[1.45]">
          {[
            { k: "같은 데이터", v: "매수 AI와 매도 AI는 판단 시점에 고정한 같은 스냅샷(시세·재무·공시·뉴스)만 근거로 씁니다." },
            { k: "3라운드 6발언", v: "입론, 반박, 마무리를 양쪽이 한 번씩 합니다. 숫자마다 근거 번호를 달아 원자료를 열어 볼 수 있습니다." },
            { k: "먼저 판정", v: "사용자는 매수·보류·매도와 확신도, 설득된 근거를 고릅니다. 그 전까지 중재자 판정은 봉인됩니다." },
            { k: "같은 규칙으로 채점", v: "3·7거래일 뒤 종가의 코스피 대비 초과수익률로 사용자와 AI를 함께 채점합니다. ±2%p 안이면 보류가 정답입니다." },
          ].map((x) => (
            <div key={x.k} className="border-t border-line pt-1.5">
              <span className="font-semibold">{x.k}</span>
              <span className="ml-2 text-muted">{x.v}</span>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-muted">
          AI가 정답을 알려 주는 서비스가 아니라, 양쪽 근거를 읽고 스스로 판단하는 눈을 기르는 서비스로 정했습니다. 가상 자산을
          굴리는 장부는 넣지 않았습니다. 판정 채점만으로 충분하고 화면이 복잡해진다고 판단했기 때문입니다.
        </p>
      </Box>

      <Box title="3. 서버를 둘로 나눈 이유">
        <p className="text-muted">
          서버를 나눈다고 토론이 빨라지지는 않습니다. 시간 대부분은 LLM 응답을 기다리는 데 쓰이고, 서버 사이를 한 번 더 거치는
          만큼 오히려 조금 늘어납니다. 나눈 이유는 속도가 아니라 세 가지입니다.
        </p>
        <div className="mt-2 grid grid-cols-3 gap-2 text-[8.5pt] leading-[1.45]">
          {[
            { k: "응답성", v: "수 분 걸리는 LLM 작업이 검색과 판정 요청을 막지 않습니다." },
            { k: "장애 격리", v: "워커가 죽어도 끝난 토론과 판정은 Spring에서 그대로 볼 수 있습니다." },
            { k: "언어의 강점", v: "시세·공시 데이터와 LLM 호출은 Python, 인증·트랜잭션·스케줄링은 Spring." },
          ].map((x) => (
            <div key={x.k} className="rounded-md bg-surface-2 px-2.5 py-2">
              <div className="font-semibold">{x.k}</div>
              <div className="text-muted">{x.v}</div>
            </div>
          ))}
        </div>
      </Box>

      <Box title="4. 중계 방식: SSE와 이벤트 기록">
        <p className="text-muted">
          워커 → Spring → 브라우저를 SSE로 잇고, Spring은 모든 이벤트를 순번과 함께 DB에 쌓은 뒤 중계합니다. 브라우저가 끊겼다
          붙으면 마지막으로 받은 순번부터 이어 받고, 끝난 토론은 DB에서 처음부터 재생합니다. 그래서 다시 쓰는 토론도 진행 중인
          토론처럼 볼 수 있습니다. 워커와의 연결이 끊기면 마지막 순번부터 다시 구독합니다(간격을 늘려 가며 5회).
        </p>
        <div className="mt-2 space-y-1.5">
          {rejected.map((r) => (
            <div key={r.name} className="grid grid-cols-[34mm_1fr] gap-3 border-t border-line pt-1.5 text-[8.5pt] leading-[1.45]">
              <span className="font-semibold">✕ {r.name}</span>
              <span className="text-muted">{r.why}</span>
            </div>
          ))}
        </div>
      </Box>

      <Box title="5. 서버 한 곳에서 지키는 규칙">
        <div className="space-y-1.5">
          {rules.map((r) => (
            <div key={r.k} className="grid grid-cols-[30mm_1fr] gap-3 border-t border-line pt-1.5 text-[8.5pt] leading-[1.45] first:border-t-0 first:pt-0">
              <span className="font-semibold">{r.k}</span>
              <span className="text-muted">{r.v}</span>
            </div>
          ))}
        </div>
      </Box>

      <div className="grid grid-cols-2 gap-3">
        <Box title="6. 계약을 먼저 쓰고 가짜 워커로 개발">
          <ul className="space-y-1 text-[8.5pt] leading-[1.5]">
            {[
              "두 서버의 경계를 HTTP + SSE 계약 문서 하나로 좁히고, 바뀔 때마다 버전과 이유를 남겼습니다.",
              "계약대로 동작하는 가짜 워커를 만들어, 실제 토론 엔진이 붙기 전에 전체 흐름과 통합 테스트를 먼저 돌렸습니다.",
              "놓친 것도 있었습니다. 테스트가 전부 가짜 워커라, 실제 워커 모드에서 서버가 뜨지 않는 것을 연결할 때에야 발견했습니다.",
            ].map((t) => (
              <li key={t} className="flex gap-1.5">
                <span className="text-faint">·</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Box>
        <Box title="7. 작게 정한 것">
          <ul className="space-y-1 text-[8.5pt] leading-[1.5]">
            {small.map((t) => (
              <li key={t} className="flex gap-1.5">
                <span className="text-faint">·</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Box>
      </div>

      <Box title="대가와 한계">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-[8.5pt] leading-[1.5]">
          {[
            "워커가 재시작되면 그때 만들던 토론은 실패로 정리하고 자동으로 이어 만들지 않습니다.",
            "워커는 프로세스 하나만 허용해, 서버를 복제하는 것만으로는 늘릴 수 없습니다.",
            "발언은 글자 단위가 아니라 발언 단위로 전달합니다.",
            "재생 도중 토론이 끝나면 마지막 발언이 빠지던 경합은 이후 팀원이 고쳤습니다.",
          ].map((t) => (
            <li key={t} className="flex gap-1.5">
              <span className="text-faint">·</span>
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </Box>

      <div className="break-inside-avoid">
        <p className="rounded-lg bg-fg px-4 py-2.5 font-semibold text-white">
          느리고 틀릴 수 있는 AI를 서비스 바깥에 두고, 사용자에게 무엇을 언제 보여 줄지는 서버 한 곳에서 정하게 했습니다.
        </p>
        <p className="mt-1.5 text-[8pt] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>2인 팀. 첫 토론 파이프라인은 제가 만들었고, 이후 토론
          엔진은 팀원이 이어받아 다시 만들어 운영했습니다(처음 넣은 근거 검증 단계는 11월에 빠졌습니다). 통합 테스트는 Testcontainers(PostgreSQL 16)와 가짜 워커 기준이며, 결정과 대안, 이유는 저장소의 결정 기록
          문서에 남겼습니다.
        </p>
      </div>
    </div>
  );
}
