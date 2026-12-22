// 불앤베어's design case: a slow, paid LLM debate made reusable and kept inside a budget.
// Sources: PR #2, #7, #8, #20, #43, #53, #65, #66, #68 and docs/ARCHITECTURE.md (ADR-1, ADR-4) in the bull-and-bear repository.

const timeline = [
  { when: "10.22", title: "뼈대", body: "가짜 워커로 검색 → 토론 → 중계 → 판정 → 공개 흐름을 먼저 완성" },
  { when: "10.23", title: "재사용 기준 교체", body: "하루 전에 정한 '같은 날' 기준을 '데이터 기준일'로 바꿈" },
  { when: "10.23", title: "비용 상한", body: "워커가 사용량을 보고하게 계약을 바꾸고 출처별 하루 상한을 둠" },
  { when: "10.30 ~ 11.11", title: "추정치 조정", body: "실측이 나올 때마다 토론 1건 추정 비용을 네 번 고침" },
  { when: "11.11", title: "백테스트", body: "과거 날짜 토론은 출처와 상한을 따로 두고, 기준일이 틀리면 비용 전에 중단" },
];

const options = {
  criteria: ["자정을 넘겨도 다시 쓰는가", "아무도 보지 않을 토론에 돈을 쓰는가", "같은 종목 요청이 동시에 오면"],
  columns: [
    {
      name: "처음: (종목, 생성일)",
      chosen: false,
      cells: [
        { ok: false, text: "자정에 비어, 다음 날 오전 사용자가 다시 1~2분 대기" },
        { ok: true, text: "요청받은 것만 생성" },
        { ok: true, text: "유니크 인덱스로 1건" },
      ],
    },
    {
      name: "종목 화면을 열면 미리 시작",
      chosen: false,
      cells: [
        { ok: null, text: "해당 없음" },
        { ok: false, text: "열어만 보고 누르지 않는 사람이 많아 낭비" },
        { ok: null, text: "해당 없음" },
      ],
    },
    {
      name: "(종목, 데이터 기준일) + 사전 계산",
      chosen: true,
      cells: [
        { ok: true, text: "새 종가가 나올 때까지 같은 토론을 재사용" },
        { ok: true, text: "요청받은 것과 정해 둔 종목만" },
        { ok: true, text: "유니크 위반을 잡아 먼저 만든 토론으로 연결" },
      ],
    },
  ],
};

const guards = [
  { k: "1인 하루 새 토론 5회", why: "한 사람이 크레딧을 다 쓰는 것을 막습니다." },
  { k: "출처별 하루 상한", why: "사용자 요청, 사전 계산, 백테스트를 따로 셉니다. 실험을 돌려도 사용자 몫이 줄지 않습니다." },
  { k: "진행 중 토론은 추정 비용으로", why: "사용량은 토론이 끝나야 들어옵니다. 그 사이의 토론도 예산에서 빼 둡니다." },
  { k: "재사용은 상한과 무관", why: "상한에 걸려도 이미 만들어진 토론은 언제나 볼 수 있습니다." },
];

const estimates = [
  { pr: "#20", v: "$0.3 → 0.15", why: "단가표에 Sonnet이 빠져 있어 상한이 실제보다 훨씬 빨리 걸렸습니다." },
  { pr: "#43", v: "$0.15 → 0.6", why: "실측은 $0.51이었습니다. 사전 계산 10종목 중 7~8번째부터 건너뛰고 있었습니다." },
  { pr: "#53", v: "$0.6 → 2.0", why: "모든 역할을 Sonnet으로 바꾸면서 토큰 기준 추정으로 올렸습니다." },
  { pr: "#66", v: "테스트 수정", why: "올린 추정치 때문에 동시 요청 테스트가 예산 초과로 가끔 실패했습니다." },
  { pr: "#68", v: "$2.0 → 0.6", why: "$2로 두면 진행 중인 토론 3건만으로 막혔습니다. 실측(약 $0.5)에 다시 맞췄습니다." },
];

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="break-inside-avoid rounded-lg border border-line p-4">
      <h4 className="mb-2 text-[10pt] font-bold">{title}</h4>
      {children}
    </div>
  );
}

const mark = (ok: boolean | null) => (ok === null ? "–" : ok ? "✓" : "✕");

export function DebateCase() {
  return (
    <div className="space-y-3">
      <div className="break-inside-avoid">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[14pt] font-bold">1~2분 걸리고 건마다 돈이 드는 AI 토론 다루기</h3>
          <span className="shrink-0 font-mono text-[8pt] text-faint">PR #2 · #7 · #8 · #43 · #53 · #65 · #68</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <div className="border-r-2 border-fg pr-4">
            <div className="text-[20pt] leading-none font-bold whitespace-nowrap">6 → 1건</div>
            <div className="mt-1 text-[8pt] text-faint">같은 종목 동시 요청이 만든 토론</div>
          </div>
          <p className="text-[10.5pt]">
            AI 토론 한 번은 1~2분이 걸리고 건마다 비용이 나갑니다. 팀 예산은 월 $200였습니다. 비동기로 돌려도 사용자가 기다리는
            시간은 그대로라, <span className="font-semibold">기다릴 일 자체를 줄이고 쓸 수 있는 돈의 한도를 서버가 지키는</span>{" "}
            구조로 만들었습니다.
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

      <Box title="1. 토론 결과를 정하는 것은 날짜가 아니라 입력 데이터">
        <p className="text-muted">
          처음에는 &apos;같은 종목, 같은 날&apos;이면 토론을 다시 쓰게 했습니다. 그런데 10/22 16:40에 만든 토론과 10/23 오전 10시에 만들
          토론은 둘 다 10/22 종가 데이터를 씁니다. 날짜를 기준으로 두면 자정에 캐시가 비어, 같은 데이터로 같은 토론을 다시 돌리게
          됩니다. 하루 만에 기준을 &apos;워커가 알려 주는 최신 종가 날짜&apos;로 바꿨습니다.
        </p>
      </Box>

      <Box title="2. 방법 비교">
        <div className="grid grid-cols-[30mm_1fr_1fr_1fr] gap-x-2 gap-y-1.5 text-[8.5pt] leading-[1.4]">
          <span />
          {options.columns.map((c) => (
            <div key={c.name} className={`rounded-md px-2 py-1.5 font-semibold ${c.chosen ? "bg-fg text-white" : ""}`}>
              {c.name}
              {c.chosen && <span className="ml-1 font-normal opacity-70">· 선택</span>}
            </div>
          ))}
          {options.criteria.map((cr, i) => (
            <div key={cr} className="contents">
              <span className="self-center font-semibold">{cr}</span>
              {options.columns.map((c) => (
                <div
                  key={c.name}
                  className={`rounded-md border px-2 py-1.5 ${c.chosen ? "border-fg" : "border-line"} ${c.cells[i].ok === null ? "text-faint" : ""}`}
                >
                  {mark(c.cells[i].ok)} {c.cells[i].text}
                </div>
              ))}
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-muted">
          장 마감 뒤 정해 둔 종목을 미리 돌려 두면 그 종목은 다음 종가가 나올 때까지 아무도 기다리지 않습니다. 그 밖의 종목은 첫
          사용자 한 명만 기다립니다. 인기 종목을 장 시작 전에 미리 돌리는 방법은 검색 기록이 쌓인 뒤에 검토하기로 남겼습니다.
        </p>
      </Box>

      <Box title="3. 동시 요청은 락 없이 DB 하나로">
        <p className="text-muted">
          (종목, 데이터 기준일)에 유니크 인덱스를 걸되 <span className="font-semibold">실패한 토론은 제외</span>하는 부분 인덱스로
          만들었습니다. 같은 종목 요청이 동시에 들어오면 하나만 저장되고, 나머지는 유니크 위반을 잡아 먼저 만들어진 토론으로
          연결합니다. 실패한 토론은 인덱스에 없으므로 다시 요청할 수 있습니다. 토론 ID를 워커 요청의 중복 방지 키로 함께 써서, 같은
          토론이 워커에서 두 번 시작되지 않게 했습니다.
        </p>
      </Box>

      <div className="grid grid-cols-2 gap-3">
        <Box title="4. 비용을 지키는 장치">
          <div className="space-y-1.5">
            {guards.map((g) => (
              <div key={g.k} className="border-t border-line pt-1.5 text-[8.5pt] leading-[1.45] first:border-t-0 first:pt-0">
                <div className="font-semibold">{g.k}</div>
                <div className="text-muted">{g.why}</div>
              </div>
            ))}
          </div>
        </Box>
        <Box title="5. 추정치를 네 번 고친 기록">
          <div className="space-y-1.5">
            {estimates.map((e) => (
              <div key={e.pr} className="grid grid-cols-[9mm_23mm_1fr] gap-2 border-t border-line pt-1.5 text-[8.5pt] leading-[1.45] first:border-t-0 first:pt-0">
                <span className="font-mono text-faint">{e.pr}</span>
                <span className="font-mono font-semibold">{e.v}</span>
                <span className="text-muted">{e.why}</span>
              </div>
            ))}
          </div>
        </Box>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Box title="6. 테스트로 확인한 것">
          <ul className="space-y-1 text-[8.5pt] leading-[1.5]">
            {[
              "같은 종목 동시 요청 6건이 토론 1건으로 합쳐집니다. 실제로 유니크 위반 경로를 탔는지 로그로 확인했습니다.",
              "사전 계산은 동시에 2개까지만 돌고, 다음 날 09:30 요청은 그 토론을 재사용하며 하루 횟수를 차감하지 않습니다.",
              "백테스트에서 워커가 요청한 기준일을 무시하면 비용을 쓰기 전에 전체를 멈춥니다.",
            ].map((t) => (
              <li key={t} className="flex gap-1.5">
                <span className="text-faint">·</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Box>
        <Box title="대가와 한계">
          <ul className="space-y-1 text-[8.5pt] leading-[1.5]">
            {[
              "위 확인은 가짜 워커를 붙인 테스트 결과입니다. 운영에서의 재사용 비율은 재지 못했습니다.",
              "사전 계산 스케줄러는 만들어 두었지만 정식 운용은 보류했습니다. 토론 엔진의 실패가 많아 과거 날짜 백테스트로 계획을 바꿨습니다.",
              "상한은 추정치로 입장을 막는 장치입니다. 요청이 동시에 몰리면 토론 1~2건만큼 넘을 수 있고, 잠그지 않기로 한 것입니다.",
            ].map((t) => (
              <li key={t} className="flex gap-1.5">
                <span className="text-faint">·</span>
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </Box>
      </div>

      <div className="break-inside-avoid">
        <p className="rounded-lg bg-fg px-4 py-2.5 font-semibold text-white">
          LLM 호출을 빠르게 만들 수는 없어서, 호출할 일을 줄이고 한도를 서버가 지키게 했습니다. 추정치는 실측이 나올 때마다 고쳤습니다.
        </p>
        <p className="mt-1.5 text-[8pt] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>Spring Boot API와 PostgreSQL, 통합 테스트는 Testcontainers와 가짜
          워커 기준입니다. 토론을 만드는 에이전트와 프롬프트, 발언 병렬 실행은 팀원이 만들었고, 저는 토론을 요청·저장·재사용·중계하고
          비용을 세는 서버를 만들었습니다. 실측 비용 $0.51은 팀원이 잰 값이고, 제가 로컬에서 잰 1건은 $0.77, 약 4분이었습니다.
        </p>
      </div>
    </div>
  );
}
