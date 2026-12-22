// 불앤베어 · 서비스 설계: the service flow and two-server structure, one decision per page.
// Facts are the same as components/longform/ArchitectureCase.tsx (PR #2, #4, #10, #12, #13, #19, #41, #91, #92, docs/ARCHITECTURE.md).
import { Bullets, Card, Compare, Flow, Node, Panel, Slide, Steps } from "./kit";

const K = "서비스 설계";

export function ArchitectureDeck() {
  return (
    <>
      <Slide
        kicker={K}
        title="한 번의 판정이 지나는 길"
        lead="규칙은 하나입니다. 사용자가 AI보다 먼저 판정합니다. AI 판정을 먼저 보면 스스로 판단하지 않기 때문입니다."
        closing="이 흐름 전체를 첫 PR에서 끝까지 돌아가게 만들고, 그 위에 기능을 얹었습니다."
      >
        <Panel label="토론부터 채점까지">
          <div className="grid grid-cols-4 gap-2.5">
            <Node name="1. 종목 검색" note="이름, 코드, 초성" />
            <Node name="2. 토론 생성" note="같은 데이터면 재사용" />
            <Node name="3. 실시간 중계" note="발언 6개가 차례로 도착" />
            <Node name="4. 판정 봉인" note="중재자 판정은 서버가 가림" tone="dark" />
            <Node name="5. 내 판정" note="매수·보류·매도, 한 번만" tone="dark" />
            <Node name="6. AI 판정 공개" note="제출한 뒤에만 열림" />
            <Node name="7. 채점" note="3·7거래일 뒤 실제 주가" />
            <Node name="8. 성적" note="나와 AI를 같은 규칙으로" />
          </div>
        </Panel>
        <div className="grid grid-cols-2 gap-4">
          <Panel label="토론의 규칙">
            <Bullets
              items={[
                <><span className="font-semibold text-fg">같은 데이터.</span> 두 AI는 판단 시점에 고정한 같은 스냅샷(시세·재무·공시·뉴스)만 씁니다.</>,
                <><span className="font-semibold text-fg">3라운드 6발언.</span> 입론, 반박, 마무리를 한 번씩 하고, 숫자마다 근거 번호를 답니다.</>,
              ]}
            />
          </Panel>
          <Panel label="채점의 규칙 · 3·7거래일 뒤 종가의 코스피 대비 초과수익률">
            <div className="grid grid-cols-3 gap-2">
              <Node name="매수" note="+2%p 초과" tone="info" />
              <Node name="보류" note="그 사이" tone="info" />
              <Node name="매도" note="−2%p 미만" tone="info" />
            </div>
            <div className="mt-3">
              <Bullets
                items={[
                  <><span className="font-semibold text-fg">장부는 넣지 않음.</span> 판정 채점만으로 충분하고 화면이 복잡해진다고 봤습니다.</>,
                ]}
              />
            </div>
          </Panel>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="서버를 둘로 나눈 이유"
        hero={{ value: "서버 2 · 계약 1", label: "Spring Boot API와 Python AI 워커, HTTP + SSE 계약 하나" }}
        lead="서버를 나눈다고 토론이 빨라지지는 않습니다. 시간 대부분은 LLM 응답 대기이고, 서버 사이를 한 번 더 거치는 만큼 오히려 조금 늘어납니다."
        closing="나눈 이유는 속도가 아니라 응답성, 장애 격리, 언어의 강점입니다."
        cond="현재 워커는 프로세스 하나만 허용해, 서버를 복제하는 것만으로는 늘릴 수 없습니다."
      >
        <Panel label="구조">
          <Flow
            items={[
              { name: "브라우저", note: "React PWA" },
              { name: "Spring Boot API", note: "인증, 토론 수명주기, 중계, 판정 봉인, 채점, 비용 상한", tone: "mine", grow: 1.5, arrow: "HTTPS · SSE" },
              { name: "Python AI 워커", note: "시세·공시 수집, 토론 엔진", tone: "other", grow: 1.2, arrow: "계약 하나" },
            ]}
          />
          <div className="mt-3 flex justify-center">
            <div className="w-[52mm]">
              <Node name="PostgreSQL" note="토론, 이벤트 기록, 판정, 채점" tone="mine" />
            </div>
          </div>
          <p className="mt-3 text-[8.5pt] text-faint">초록: 직접 설계·구현 · 점선: 팀원이 이어받아 구현(첫 파이프라인은 직접 구현)</p>
        </Panel>
        <div className="grid grid-cols-3 gap-3">
          <Card title="응답성">수 분 걸리는 LLM 작업이 검색과 판정 요청을 막지 않습니다.</Card>
          <Card title="장애 격리">워커가 죽어도 끝난 토론과 판정은 Spring에서 그대로 볼 수 있습니다.</Card>
          <Card title="언어의 강점">데이터 수집과 LLM 호출은 Python, 인증·트랜잭션·스케줄링은 Spring이 맡습니다.</Card>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="발언을 어떻게 전달할 것인가"
        lead="토론은 몇 분이 걸리고, 그동안 브라우저도 워커와의 연결도 끊길 수 있습니다. 끊겼다 돌아와도 이어서 볼 수 있어야 했습니다."
        closing="이벤트 기록 표 하나가 큐와 재생 저장소 역할을 함께 합니다."
        cond="재생 도중 토론이 끝나면 마지막 발언이 빠지던 경합은 이후 팀원이 고쳤습니다. 발언은 글자 단위가 아니라 발언 단위로 전달합니다."
      >
        <Panel label="방법 비교">
          <Compare
            columns={["폴링", "WebSocket", "메시지 큐", "SSE + 이벤트 기록"]}
            chosen={3}
            rows={[
              { criterion: "발언이 나오는 즉시", cells: ["✕ 주기만큼 늦음", "✓", "✓", "✓"] },
              { criterion: "끊겼다 이어 받기", cells: ["✓ 다시 조회", "✕ 직접 구현", "✓", "✓ 표준에 있음"] },
              { criterion: "끝난 토론 재생", cells: ["✕ 별도 저장", "✕ 별도 저장", "✕ 별도 저장", "✓ 같은 기록"] },
              { criterion: "2인 팀, 서버 한 대", cells: ["✓", "✓", "✕ 과함", "✓ DB 표 하나"] },
            ]}
          />
        </Panel>
        <Panel label="이어 받기">
          <Flow
            items={[
              { name: "워커", note: "발언 이벤트를 순서대로 보냄", tone: "other" },
              { name: "Spring", note: "순번을 붙여 DB에 먼저 저장한 뒤 중계", tone: "mine", grow: 1.3 },
              { name: "브라우저", note: "마지막으로 받은 순번을 기억" },
            ]}
          />
          <div className="mt-4">
            <Bullets
              items={[
                "브라우저가 끊겼다 붙으면 마지막 순번 다음부터 받습니다. 워커와 끊기면 Spring이 다시 구독합니다(5회).",
              ]}
            />
          </div>
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="AI 판정이 먼저 새지 않게"
        lead="워커는 중재자의 판정을 토론 이벤트에 담아 보냅니다. 그대로 중계하면 사용자가 판정하기 전에 답이 보입니다."
        closing="워커가 실수해도 새지 않도록, 막는 곳을 서버 한 곳으로 정했습니다."
        cond="봉인 → 판정 → 공개 순서는 가짜 워커를 붙인 Testcontainers(PostgreSQL 16) 통합 테스트로 확인했습니다."
      >
        <Panel label="봉인">
          <div className="space-y-3">
            <Flow
              items={[
                { name: "워커의 완료 이벤트", note: "중재자 판정과 이유 포함", tone: "other" },
                { name: "Spring", note: "원본은 DB에 저장하고, 내보낼 때는 판정을 뺀 '봉인' 이벤트로 바꿈", tone: "mine", grow: 1.2 },
                { name: "브라우저", note: "'판정이 준비됐습니다'만 받음" },
              ]}
            />
            <Flow
              items={[
                { name: "내 판정 제출", note: "한 번만 받음", tone: "dark" },
                { name: "Spring", note: "제출을 확인한 뒤에만 공개 API가 열림", tone: "mine", grow: 1.2 },
                { name: "AI 판정 공개", note: "이유, 다른 사용자 분포" },
              ]}
            />
          </div>
        </Panel>
        <Panel label="퀴즈에서 정답이 새던 길 세 가지">
          <p className="mb-3 text-[9.5pt] leading-[1.55] text-muted">
            전시용 퀴즈는 종목과 날짜를 가린 과거 토론입니다. 가린 뒤에도 정답을 알 수 있는 길이 차례로 나왔습니다.
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            <Node name="① 금액" note="발언 속 주가와 시가총액으로 종목을 알 수 있었음 (PR #19)" tone="bad" />
            <Node name="② 근거 원자료" note="화면에 안 보이는 기사 제목·링크가 응답에 있었음. 운영 DB에서 확인 (PR #91)" tone="bad" />
            <Node name="③ 날짜" note="일봉 근거 번호에 날짜가 들어 있었음. 판정일 기준 거래일 수로 바꿈 (PR #92)" tone="bad" />
          </div>
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="계약을 먼저 쓰고, 가짜 워커로"
        lead="토론 엔진을 기다리면 서버와 화면을 만들 수 없습니다. 두 서버의 경계를 계약 문서 하나로 좁히고, 계약대로 답하는 가짜 워커를 먼저 만들었습니다."
        closing="느리고 틀릴 수 있는 AI를 서비스 바깥에 두고, 무엇을 언제 보여 줄지는 서버 한 곳에서 정하게 했습니다."
        cond="2인 팀. 첫 토론 파이프라인은 직접 만들었고, 이후 토론 엔진은 팀원이 이어받아 다시 만들어 운영했습니다. 결정과 대안, 이유는 저장소의 결정 기록 문서에 남겼습니다."
      >
        <Panel label="진행 순서">
          <Steps
            items={[
              { when: "10.20", title: "첫 토론 파이프라인", note: "CLI로 구현 (스냅샷, 3라운드, 중재자)" },
              { when: "10.22", title: "가짜 워커로 완성", note: "검색부터 채점까지 서버와 화면", point: true },
              { when: "10.23", title: "계약 문서 v0.1", note: "바뀔 때마다 버전과 이유 기록" },
              { when: "10.26", title: "실제 워커 연결" },
              { when: "11.10", title: "운영 배포" },
            ]}
          />
        </Panel>
        <div className="grid grid-cols-2 gap-4">
          <Panel label="얻은 것">
            <Bullets
              items={[
                "봉인, 재연결, 재사용, 채점을 토론 엔진 없이 통합 테스트로 먼저 고정했습니다.",
                "계약이 문서로 있어, 변경을 이유와 함께 팀원에게 요청할 수 있었습니다.",
                "'오늘'을 주입한 시계로 계산해, 테스트에서 날짜를 옮겨 채점을 확인합니다.",
              ]}
            />
          </Panel>
          <Panel label="놓친 것과 한계">
            <Bullets
              items={[
                "테스트가 전부 가짜 워커라, 실제 워커 모드에서 서버가 뜨지 않는 것을 연결할 때에야 알았습니다.",
                "워커가 재시작되면 만들던 토론은 실패로 정리하고, 자동으로 이어 만들지 않습니다.",
              ]}
            />
          </Panel>
        </div>
      </Slide>
    </>
  );
}
