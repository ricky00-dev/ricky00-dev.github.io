// 불앤베어 · 토론 재사용과 비용: a slow, paid LLM debate made reusable and kept inside a budget, one decision per page.
// Facts are the same as components/longform/DebateCase.tsx (PR #2, #7, #8, #20, #43, #53, #65, #66, #68, docs/ARCHITECTURE.md ADR-1, ADR-4).
import { Bars, Bullets, Card, Compare, Flow, Node, Panel, Rows, Slide, Steps } from "./kit";

const K = "토론 재사용과 비용";

// Shared by the six-page and the three-page edition so both say the same thing.

/** The first rule and why it wasted a run: two debates on the same closing data, split by midnight. */
function MidnightProblem() {
  return (
    <Panel label="처음 기준 '같은 종목, 같은 날'의 문제">
      <div className="grid grid-cols-[1fr_1fr_auto_1fr] items-stretch gap-2.5">
        <Node name="10/22 16:40에 만든 토론" note="10/22 종가 데이터 사용" tone="info" />
        <Node name="10/23 오전 10시에 만들 토론" note="10/22 종가 데이터 사용" tone="info" />
        <div className="flex items-center px-1 text-[12pt] text-faint">→</div>
        <Node name="자정에 캐시가 빔" note="같은 데이터로 같은 토론을 다시 돌림" tone="bad" />
      </div>
    </Panel>
  );
}

function MethodCompare() {
  return (
    <Panel label="방법 비교">
      <Compare
        columns={["처음: (종목, 생성일)", "종목 화면을 열면 미리 시작", "(종목, 데이터 기준일) + 사전 계산"]}
        chosen={2}
        rows={[
          {
            criterion: "자정을 넘겨도 다시 쓰는가",
            cells: ["✕ 자정에 비어, 다음 날 다시 1~2분 대기", "– 해당 없음", "✓ 새 종가가 나올 때까지 재사용"],
          },
          {
            criterion: "안 볼 토론에 돈을 쓰는가",
            cells: ["✓ 요청받은 것만 생성", "✕ 열어만 보고 누르지 않는 사람이 많아 낭비", "✓ 요청받은 것과 정해 둔 종목만"],
          },
          {
            criterion: "같은 종목 요청이 동시에 오면",
            cells: ["✓ 유니크 인덱스로 1건", "– 해당 없음", "✓ 유니크 위반을 잡아 먼저 만든 토론으로 연결"],
          },
        ]}
      />
    </Panel>
  );
}

const dedupeFlow = [
  { name: "동시 요청", note: "같은 종목, 같은 데이터 기준일" },
  { name: "PostgreSQL", note: "하나만 저장되고 나머지는 유니크 위반", tone: "mine" as const, grow: 1.2 },
  { name: "Spring", note: "유니크 위반을 잡아 먼저 만들어진 토론으로 연결", tone: "mine" as const, grow: 1.2 },
  { name: "워커", note: "토론 ID가 중복 방지 키. 두 번 시작되지 않음", tone: "other" as const, grow: 1.1 },
];

/** Per-debate cost estimate after each change, in dollars. Bar lengths are the real values. */
const estimates = [
  { label: "처음", value: 0.3, display: "$0.3", tone: "plain" as const },
  { label: "PR #20", value: 0.15, display: "$0.15", tone: "plain" as const },
  { label: "PR #43", value: 0.6, display: "$0.6", tone: "plain" as const },
  { label: "PR #53", value: 2.0, display: "$2.0", tone: "bad" as const },
  { label: "PR #68", value: 0.6, display: "$0.6", tone: "good" as const },
];

/** Short reasons shown beside the bars in the three-page edition (the six-page one lists them in full). */
const estimateWhy: Record<string, string> = {
  "PR #20": "단가표에 Sonnet이 빠져 상한이 빨리 걸림",
  "PR #43": "실측 $0.51. 사전 계산이 7~8번째부터 건너뜀",
  "PR #68": "진행 중 3건만으로 막혀 실측에 다시 맞춤",
};

const ESTIMATE_HISTORY = "$0.3 → $0.15 → $0.6 → $2.0";

export function DebateDeck() {
  return (
    <>
      <Slide
        kicker={K}
        title="재사용 기준은 입력 데이터"
        hero={{ value: "1~2분", label: "AI 토론 한 번, 건마다 비용" }}
        lead="비동기로 돌려도 사용자가 기다리는 시간은 그대로라, 기다릴 일 자체를 줄여야 했습니다."
        closing="토론 결과를 정하는 것은 날짜가 아니라 입력 데이터라서, 하루 만에 기준을 '워커가 알려 주는 최신 종가 날짜'로 바꿨습니다."
      >
        <MidnightProblem />
        <Panel label="진행 순서">
          <Steps
            items={[
              { when: "10.22", title: "뼈대", note: "가짜 워커로 검색 → 토론 → 중계 → 판정 → 공개 흐름을 먼저 완성" },
              { when: "10.23", title: "기준 교체", note: "'같은 날' 기준을 '데이터 기준일'로 바꿈", point: true },
              { when: "10.23", title: "비용 상한", note: "워커가 사용량을 보고하게 계약을 바꾸고 출처별 하루 상한을 둠" },
              { when: "10.30 ~ 11.11", title: "추정치 수정", note: "실측이 나올 때마다 토론 1건 추정 비용을 네 번 고침" },
              { when: "11.11", title: "백테스트", note: "출처와 상한을 따로 두고, 기준일이 틀리면 비용 전에 중단" },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="세 가지 방법 비교"
        lead="자정을 넘겨도 토론을 다시 쓸 수 있어야 하고, 아무도 보지 않을 토론에 돈을 쓰지 않아야 했습니다."
        closing="(종목, 데이터 기준일)로 재사용하고, 정해 둔 종목은 장 마감 뒤 미리 돌리는 방법을 골랐습니다."
        cond="인기 종목을 장 시작 전에 미리 돌리는 방법은 검색 기록이 쌓인 뒤에 검토하기로 남겼습니다."
      >
        <MethodCompare />
        <div className="grid grid-cols-2 gap-3">
          <Card title="사전 계산한 종목">다음 종가가 나올 때까지 아무도 기다리지 않습니다.</Card>
          <Card title="그 밖의 종목">첫 사용자 한 명만 기다립니다.</Card>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="동시 요청은 락 없이 DB 하나로"
        hero={{ before: "6건", value: "1건", label: "같은 종목 동시 요청이 만든 토론" }}
        lead="같은 종목 요청이 동시에 들어와도 토론은 하나만 만들어져야 합니다. (종목, 데이터 기준일)에 부분 유니크 인덱스를 걸었습니다."
        closing="같은 종목 동시 요청 6건이 토론 1건으로 합쳐집니다."
        cond="가짜 워커를 붙인 Testcontainers 통합 테스트 결과입니다. 실제로 유니크 위반 경로를 탔는지 로그로 확인했습니다."
      >
        <Panel label="(종목, 데이터 기준일) 부분 유니크 인덱스">
          <Flow items={dedupeFlow} />
          <div className="mt-4">
            <Bullets
              items={[
                <><span className="font-semibold text-fg">실패한 토론은 제외.</span> 실패한 토론은 인덱스에 없으므로 다시 요청할 수 있습니다.</>,
              ]}
            />
          </div>
        </Panel>
        <Panel label="통합 테스트 결과">
          <Bars
            items={[
              { label: "동시 요청", value: 6, display: "6건", tone: "plain" },
              { label: "만들어진 토론", value: 1, display: "1건", tone: "good" },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="비용을 지키는 장치"
        hero={{ value: "월 $200", label: "팀 예산" }}
        lead="쓸 수 있는 돈의 한도를 서버가 지키는 구조로 만들었습니다."
        closing="상한에 걸려도 이미 만들어진 토론은 언제나 볼 수 있습니다."
        cond="상한은 추정치로 입장을 막는 장치입니다. 요청이 동시에 몰리면 토론 1~2건만큼 넘을 수 있고, 잠그지 않기로 한 것입니다."
      >
        <div className="grid grid-cols-3 gap-3">
          <Card title="1인 하루 새 토론 5회">한 사람이 크레딧을 다 쓰는 것을 막습니다.</Card>
          <Card title="출처별 하루 상한">사용자 요청, 사전 계산, 백테스트를 따로 셉니다. 실험을 돌려도 사용자 몫이 줄지 않습니다.</Card>
          <Card title="진행 중은 추정 비용">사용량은 토론이 끝나야 들어옵니다. 그 사이의 토론도 예산에서 빼 둡니다.</Card>
        </div>
        <Panel label="백테스트 (11.11)">
          <Flow
            items={[
              { name: "과거 날짜 토론", note: "출처와 상한을 따로 둠" },
              { name: "워커가 기준일을 무시", note: "요청한 기준일을 따르지 않으면", tone: "bad", grow: 1.1 },
              { name: "전체 중단", note: "비용을 쓰기 전에 멈춤", tone: "dark" },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="추정치를 네 번 고친 기록"
        hero={{ before: ESTIMATE_HISTORY, value: "$0.6", label: "토론 1건 추정 비용" }}
        lead="진행 중인 토론은 토론 1건 추정 비용으로 예산에서 빼 둡니다. 10.30부터 11.11까지 네 번 고쳤습니다."
        closing="추정치는 실측이 나올 때마다 고쳤고, 마지막에는 실측(약 $0.5)에 맞춘 $0.6으로 두었습니다."
        cond="실측 비용 $0.51은 팀원이 잰 값이고, 제가 로컬에서 잰 1건은 $0.77, 약 4분이었습니다."
      >
        <Bars items={estimates} unit="토론 1건 추정 비용(달러)" />
        <Panel label="고친 이유 (10.30 ~ 11.11)">
          <Rows
            items={[
              { k: "#20 · $0.3 → 0.15", v: "단가표에 Sonnet이 빠져 상한이 실제보다 훨씬 빨리 걸렸습니다." },
              { k: "#43 · $0.15 → 0.6", v: "실측은 $0.51. 사전 계산 10종목 중 7~8번째부터 건너뛰고 있었습니다." },
              { k: "#53 · $0.6 → 2.0", v: "모든 역할을 Sonnet으로 바꾸며 토큰 기준 추정으로 올렸습니다." },
              { k: "#66 · 테스트 수정", v: "올린 추정치 때문에 동시 요청 테스트가 예산 초과로 가끔 실패했습니다." },
              { k: "#68 · $2.0 → 0.6", v: "진행 중 3건만으로 막혀, 실측(약 $0.5)에 다시 맞췄습니다." },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="확인한 것과 재지 못한 것"
        lead="아래 확인은 가짜 워커를 붙인 테스트 결과입니다. 운영에서의 재사용 비율은 재지 못했습니다."
        results={[
          { value: "6건 → 1건", label: "같은 종목 동시 요청이 만든 토론" },
          { value: "2개까지", label: "사전 계산 동시 실행" },
          { value: "4번", label: "실측에 맞춰 추정치를 고친 횟수" },
          { value: "$0.6", label: "실측(약 $0.5)에 맞춘 추정 비용" },
        ]}
        closing="LLM 호출을 빠르게 만들 수는 없어서, 호출할 일을 줄이고 한도를 서버가 지키게 했습니다."
        cond="Spring Boot API와 PostgreSQL, 통합 테스트는 Testcontainers와 가짜 워커 기준입니다. 운영에 쓴 토론 엔진(발언 병렬 실행 포함)은 팀원이 만들었고, 저는 토론을 요청·저장·재사용·중계하고 비용을 세는 서버를 만들었습니다."
      >
        <Panel label="테스트로 확인한 것">
          <Bullets
            items={[
              "동시 요청이 실제로 유니크 위반 경로를 탔는지 로그로 확인했습니다.",
              "사전 계산한 토론을 다음 날 09:30 요청이 재사용하고, 하루 횟수를 차감하지 않습니다.",
              "백테스트에서 워커가 요청한 기준일을 무시하면 비용을 쓰기 전에 전체를 멈춥니다.",
            ]}
          />
        </Panel>
        <Panel label="대가와 한계">
          <Bullets
            items={[
              "운영에서의 재사용 비율은 재지 못했습니다.",
              "사전 계산 스케줄러는 만들었지만 정식 운용은 보류했습니다. 토론 엔진의 실패가 많아 과거 날짜 백테스트로 계획을 바꿨습니다.",
              "상한은 추정치로 입장을 막는 장치입니다. 요청이 동시에 몰리면 토론 1~2건만큼 넘을 수 있고, 잠그지 않기로 한 것입니다.",
            ]}
          />
        </Panel>
      </Slide>
    </>
  );
}

/** The same case in three pages, for editions where the full six would make the PDF too long. */
export function DebateDeckShort() {
  return (
    <>
      <Slide
        kicker={K}
        title="재사용 기준은 입력 데이터"
        hero={{ value: "1~2분", label: "AI 토론 한 번, 건마다 비용" }}
        lead="비동기로 돌려도 사용자가 기다리는 시간은 그대로라, 기다릴 일 자체를 줄여야 했습니다."
        closing="토론 결과를 정하는 것은 날짜가 아니라 입력 데이터라서, 하루 만에 기준을 '데이터 기준일'로 바꿨습니다."
        cond="인기 종목을 장 시작 전에 미리 돌리는 방법은 검색 기록이 쌓인 뒤에 검토하기로 남겼습니다."
      >
        <MidnightProblem />
        <MethodCompare />
      </Slide>

      <Slide
        kicker={K}
        title="동시 요청 6건을 토론 1건으로"
        hero={{ before: "6건", value: "1건", label: "같은 종목 동시 요청이 만든 토론" }}
        lead="같은 종목 요청이 동시에 들어와도 토론은 하나만 만들어져야 합니다. 팀 예산은 월 $200였고, 한도도 서버가 지키게 했습니다."
        closing="상한에 걸려도 이미 만들어진 토론은 언제나 볼 수 있습니다."
        cond="가짜 워커를 붙인 Testcontainers 통합 테스트 결과입니다. 실제로 유니크 위반 경로를 탔는지 로그로 확인했습니다."
      >
        <Panel label="(종목, 데이터 기준일) 부분 유니크 인덱스. 실패한 토론은 인덱스에서 빼 다시 요청할 수 있습니다.">
          <Flow items={dedupeFlow} />
        </Panel>
        <Panel label="비용을 지키는 장치">
          <Rows
            items={[
              { k: "1인 하루 새 토론 5회", v: "한 사람이 크레딧을 다 쓰는 것을 막습니다." },
              { k: "출처별 하루 상한", v: "사용자 요청, 사전 계산, 백테스트를 따로 셉니다. 실험을 돌려도 사용자 몫이 줄지 않습니다." },
              { k: "진행 중은 추정 비용", v: "사용량은 토론이 끝나야 들어옵니다. 그 사이의 토론도 예산에서 빼 둡니다." },
              { k: "기준일이 틀리면 중단", v: "백테스트에서 워커가 요청한 기준일을 무시하면 비용을 쓰기 전에 전체를 멈춥니다." },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="추정치를 네 번 고친 기록"
        hero={{ before: ESTIMATE_HISTORY, value: "$0.6", label: "토론 1건 추정 비용" }}
        lead="진행 중인 토론은 토론 1건 추정 비용으로 예산에서 빼 둡니다. 실측이 나올 때마다 10.30부터 11.11까지 네 번 고쳤습니다."
        results={[
          { value: "6건 → 1건", label: "같은 종목 동시 요청이 만든 토론" },
          { value: "4번", label: "실측에 맞춰 추정치를 고친 횟수" },
          { value: "약 $0.5", label: "추정치를 맞춘 실측 비용 (팀원 측정 $0.51)" },
        ]}
        closing="LLM 호출을 빠르게 만들 수는 없어서, 호출할 일을 줄이고 한도를 서버가 지키게 했습니다."
        cond="운영에 쓴 토론 엔진은 팀원이 만들었고, 저는 토론을 요청·저장·재사용·중계하고 비용을 세는 서버를 만들었습니다. 실측 비용 $0.51은 팀원이 잰 값이고, 제가 로컬에서 잰 1건은 $0.77, 약 4분이었습니다."
      >
        <Bars
          items={estimates.map((b) => ({ ...b, note: estimateWhy[b.label] }))}
          unit="토론 1건 추정 비용(달러). PR #53은 모든 역할을 Sonnet으로 바꾸며 올린 값입니다."
        />
        <Panel label="대가와 한계">
          <Bullets
            items={[
              "운영에서의 재사용 비율은 재지 못했습니다.",
              "사전 계산 스케줄러는 만들었지만 정식 운용은 보류했습니다. 토론 엔진의 실패가 많아 과거 날짜 백테스트로 계획을 바꿨습니다.",
              "상한은 추정치로 입장을 막는 장치입니다. 요청이 동시에 몰리면 토론 1~2건만큼 넘을 수 있고, 잠그지 않기로 한 것입니다.",
            ]}
          />
        </Panel>
      </Slide>
    </>
  );
}
