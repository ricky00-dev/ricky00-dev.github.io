// 불앤베어 · 부하 테스트: a load test that passed and the stall left in its maximum, one finding per page.
// Facts are the same as components/longform/LoadTestCase.tsx (PR #97, #105, docs/LOAD-TEST.md).
import { BeforeAfter, Bullets, Card, Flow, Node, Panel, Slide } from "./kit";

const K = "부하 테스트";

const COND =
  "운영 서버(EC2 t3.small, 2 vCPU · 1.9GB), 한국에서 시드니 서버로 k6 동시 100명 약 4분. 새 토론 생성, 판정 제출, 카카오 로그인은 포함하지 않았고, 서버가 무너지는 한계점은 측정하지 않았습니다.";

const hypotheses = [
  {
    name: "JVM GC",
    verdict: "기각",
    ok: false,
    rows: [
      "Young GC 582번 합계 4.2초, 평균 7ms",
      "Full GC는 6번을 모두 합쳐도 8.6초",
      "한 번에 수십 초 멈추는 것을 설명하지 못함",
    ],
  },
  {
    name: "스왑 다시 읽기",
    verdict: "일치",
    ok: true,
    rows: [
      "느린 요청이 몰린 세 시각 모두, 직전 8~11초 동안 스왑을 초당 10~20MB 읽음",
      "그동안 CPU의 약 45%가 디스크를 기다림",
      "사용자 CPU는 2~15%로 놀고 있었음",
    ],
  },
];

// Four runs of the same script on the production server, with vmstat logged every second.
const runs = [
  { n: 1, state: "5일째 한가하던 그대로", max: 39.9, fail: "21 / 8,866", swap: 381 },
  { n: 2, state: "1 직후, 메모리가 올라온 상태", max: 1.4, fail: "0 / 10,454", swap: 1.5 },
  { n: 3, state: "800MB로 메모리를 밀어낸 뒤", max: 2.1, fail: "0 / 10,378", swap: 84 },
  { n: 4, state: "1.1GB로 밀어내고 파일 캐시도 비운 뒤", max: 2.9, fail: "0 / 10,391", swap: 143 },
];

function Bar({ value, max, unit, strong }: { value: number; max: number; unit: string; strong: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-[3.5mm] flex-1 rounded-sm bg-white">
        <div
          className={`h-full rounded-sm ${strong ? "bg-accent" : "bg-fg/35"}`}
          style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }}
        />
      </div>
      <span className={`w-[15mm] shrink-0 text-right font-mono text-[9pt] ${strong ? "font-semibold text-accent" : ""}`}>
        {value}
        {unit}
      </span>
    </div>
  );
}

export function LoadTestDeck() {
  return (
    <>
      <Slide
        kicker={K}
        title="부하를 어떻게 걸었나"
        lead="전시 전에 운영 서버에 부하 테스트를 했습니다. 실제 관람객이 지나는 흐름을 k6 스크립트로 만들어 동시 100명까지 걸었습니다."
        closing="관람객이 실제로 쓰는 흐름을 걸고, 응답 내용까지 검사했습니다."
        cond={COND}
      >
        <Panel label="k6 스크립트가 따라간 관람객 흐름">
          <div className="grid grid-cols-6 gap-2">
            <Node name="1. 게스트 생성" />
            <Node name="2. 피드" />
            <Node name="3. 검색" />
            <Node name="4. 토론 재생" />
            <Node name="5. 퀴즈" note="5문제" />
            <Node name="6. 랭킹" />
          </div>
          <div className="mt-2.5">
            <Node name="전시장 화면" note="15초 주기 갱신을 함께 걸었습니다." tone="dark" />
          </div>
        </Panel>
        <div className="grid grid-cols-3 gap-3">
          <Card title="응답 내용까지 검사">상태 코드만 세면 내용이 틀린 응답도 성공으로 잡힙니다.</Card>
          <Card title="새 토론 생성은 제외">
            LLM 비용 때문만이 아니라, 워커의 동시 2개 제한에 먼저 걸려 서버 자체를 측정할 수 없기 때문입니다.
          </Card>
          <Card title="운영 서버라서">
            사용자가 없는 새벽에 돌렸고, 끝난 뒤 테스트 계정 771명과 퀴즈 답 3,855개를 지웠습니다.
          </Card>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="통과한 결과에 남은 이상"
        lead="11.21 테스트는 통과했습니다. 동시 100명, 요청 10,666건 중 실패는 1건이고 p95는 0.48초였습니다. 그런데 최대 응답이 이상했습니다."
        closing="p95는 통과였지만, 최대값에는 서버가 멈춘 흔적이 있었습니다."
        cond="약 4분씩 측정한 값입니다."
      >
        <Panel label="결과 (11.21)">
          <BeforeAfter
            head={["30명", "100명"]}
            rows={[
              { k: "요청 수 (약 4분)", a: "3,254", b: "10,666" },
              { k: "실패", a: "1", b: "1" },
              { k: "응답 내용 검사", a: "2,148개 통과", b: "7,088개 통과" },
              { k: "응답 p95", a: "0.49초", b: "0.48초" },
              { k: "최대 응답", a: "3.7초", b: "7.2초" },
              { k: "load average 최대", a: "0.7", b: "0.87" },
            ]}
          />
        </Panel>
        <div className="grid grid-cols-2 gap-3">
          <Card title="같은 순간에 6~7초">여러 API의 최대 응답이 같은 순간에 6~7초로 늘었습니다.</Card>
          <Card title="원인 미확인으로 기록">그날은 원인을 확인하지 못했고, 그대로 문서에 적어 두었습니다.</Card>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="GC인가, 스왑인가"
        lead="DB만 쓰는 게스트 생성 API도 12초가 걸렸습니다. 특정 API가 아니라 서버 전체가 멈춘 것이라, 처음에는 JVM GC를 의심했습니다. 힙 설정부터 바꾸지 않고 기록으로 두 가설을 대조했습니다."
        closing="원인이 GC가 아니라 스왑이라는 것을 기록으로 확인했습니다."
      >
        <Panel label="12.02 확인 순서">
          <Flow
            items={[
              { name: "다시 재현", note: "5일 한가하던 서버에 같은 부하. 최대 39.9초, 실패 21건", tone: "dark", grow: 1.2 },
              { name: "기록 대조", note: "vmstat 1초 기록과 느린 요청 시각을 맞춤", grow: 1.1 },
              { name: "원인 확인", note: "두 가설 중 기록과 일치하는 쪽을 남김" },
            ]}
          />
        </Panel>
        <div className="grid grid-cols-2 gap-3">
          {hypotheses.map((h) => (
            <div key={h.name} className={`rounded-xl border p-4 ${h.ok ? "border-accent bg-accent-soft" : "border-line"}`}>
              <div className="flex items-baseline justify-between">
                <span className="text-[11pt] font-bold">{h.name}</span>
                <span className={`text-[10pt] font-semibold ${h.ok ? "text-accent" : "text-faint"}`}>
                  {h.ok ? "✓" : "✕"} {h.verdict}
                </span>
              </div>
              <div className="mt-2.5">
                <Bullets items={h.rows} />
              </div>
            </div>
          ))}
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="같은 테스트 네 번"
        lead="운영 서버에서 같은 스크립트를 서버 상태만 바꿔 네 번 돌렸습니다. 스왑에서 다시 읽은 양과 최대 응답을 나란히 놓고 봤습니다."
        closing="스왑을 많이 읽을수록 오래 멈췄습니다."
        cond="네 번 모두 vmstat을 1초마다 기록했습니다. 실패는 실패 건수 / 전체 요청 수입니다."
      >
        <Panel label="서버 상태별 결과">
          <div className="grid grid-cols-[5mm_1.15fr_1fr_1fr_21mm] items-center gap-x-3 gap-y-3 text-[9.5pt] leading-[1.4]">
            <span />
            <span className="text-[8.5pt] text-faint">서버 상태</span>
            <span className="text-[8.5pt] text-faint">최대 응답</span>
            <span className="text-[8.5pt] text-faint">스왑에서 다시 읽은 양</span>
            <span className="text-right text-[8.5pt] text-faint">실패</span>
            {runs.map((r) => (
              <div key={r.n} className="contents">
                <span className="font-mono text-faint">{r.n}</span>
                <span className={r.n === 1 ? "font-semibold" : ""}>{r.state}</span>
                <Bar value={r.max} max={40} unit="초" strong={r.n === 1} />
                <Bar value={r.swap} max={400} unit="MB" strong={r.n === 1} />
                <span className="text-right font-mono text-[9pt]">{r.fail}</span>
              </div>
            ))}
          </div>
        </Panel>
        <Panel label="스왑이 쌓인 이유">
          <div className="grid grid-cols-2 gap-2.5">
            <Node name="서버 메모리 1.9GB" note="EC2 t3.small" />
            <Node name="컨테이너 상한의 합 1.66GB" note="API 640 · 워커 512 · DB 384 · 웹 128" tone="dark" />
          </div>
          <p className="mt-3 text-[10pt] leading-[1.55] text-muted">
            한가할 때 앱 메모리가 디스크로 밀려났다가, 사람이 몰리면 한꺼번에 다시 읽느라 멈춘 것입니다.
          </p>
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="조치와 아직 확인 못 한 것"
        lead="원인이 스왑이므로 API 컨테이너의 스왑을 금지하고, 서버의 swappiness를 조정하고, GC 로그를 켰습니다. 다만 고친 효과는 아직 확인하지 못했습니다."
        closing="p95는 통과였습니다. 최대값에 남은 한 번의 멈춤을 넘기지 않았고, 처음 의심한 원인은 측정으로 버렸습니다."
        cond={<>PR #97 · #105. {COND}</>}
      >
        <Panel label="조치 (저장소에 반영)">
          <BeforeAfter
            rows={[
              { k: "API 컨테이너 스왑", a: "허용", b: "금지" },
              { k: "vm.swappiness", a: "60", b: "10" },
              { k: "GC 로그", a: "없음", b: "켬" },
            ]}
          />
        </Panel>
        <Panel label="대가와 한계">
          <Bullets
            items={[
              "API 컨테이너는 메모리가 상한을 넘으면 느려지는 대신 종료될 수 있습니다.",
              <><span className="font-semibold text-fg">운영 서버에는 아직 적용하지 않았습니다.</span> 이 조치는 저장소에 반영한 상태입니다.</>,
              "메모리를 인위적으로 밀어낸 3·4번으로는 1번의 멈춤이 재현되지 않았습니다. 그래서 고친 효과는 서버를 며칠 한가하게 둔 뒤 같은 테스트로 확인해야 합니다.",
            ]}
          />
        </Panel>
      </Slide>
    </>
  );
}
