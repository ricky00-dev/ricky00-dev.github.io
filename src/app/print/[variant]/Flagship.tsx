import { Diff } from "@/components/Diff";

// The one case told at length: a load test that passed, and the stall left in its maximum.
// Figures come from docs/LOAD-TEST.md in the bull-and-bear repository (PR #97, #105).

const timeline = [
  { when: "11.21", title: "부하 테스트 통과", body: "동시 100명, 요청 10,666건 중 실패 1건, p95 0.48초" },
  { when: "같은 날", title: "최대값의 이상", body: "여러 API의 최대 응답이 같은 순간에 6~7초. 원인 미확인으로 문서에 기록" },
  { when: "12.02", title: "다시 재현", body: "5일 한가하던 서버에 같은 부하. 최대 39.9초, 실패 21건" },
  { when: "같은 날", title: "기록 대조", body: "vmstat 1초 기록과 느린 요청 시각을 맞춰 원인 확인" },
  { when: "같은 날", title: "조치", body: "API 컨테이너 스왑 금지, 서버 swappiness 조정, GC 로그 켬" },
];

const load = [
  { k: "요청 수 (약 4분)", a: "3,254", b: "10,666" },
  { k: "실패", a: "1", b: "1" },
  { k: "응답 내용 검사", a: "2,148개 통과", b: "7,088개 통과" },
  { k: "응답 p95", a: "0.49초", b: "0.48초" },
  { k: "최대 응답", a: "3.7초", b: "7.2초" },
  { k: "load average 최대", a: "0.7", b: "0.87" },
];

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
      <div className="h-[3mm] flex-1 rounded-sm bg-surface-2">
        <div
          className={`h-full rounded-sm ${strong ? "bg-accent" : "bg-fg/35"}`}
          style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }}
        />
      </div>
      <span className={`w-[4.2rem] shrink-0 text-right font-mono text-[8pt] ${strong ? "font-semibold text-accent" : ""}`}>
        {value}
        {unit}
      </span>
    </div>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="break-inside-avoid rounded-lg border border-line p-4">
      <h4 className="mb-2 text-[10pt] font-bold">{title}</h4>
      {children}
    </div>
  );
}

export function Flagship() {
  return (
    <div className="space-y-3">
      <div className="break-inside-avoid">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[14pt] font-bold">통과한 부하 테스트에 남은 한 번의 멈춤</h3>
          <span className="shrink-0 font-mono text-[8pt] text-faint">PR #97 · #105</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <div className="border-r-2 border-fg pr-4">
            <div className="text-[20pt] leading-none font-bold">39.9초</div>
            <div className="mt-1 text-[8pt] text-faint">재현한 최대 응답</div>
          </div>
          <p className="text-[10.5pt]">
            전시 전 부하 테스트는 통과했지만, 최대 응답에 서버 전체가 멈춘 흔적이 있었습니다. 넘기지 않고 다시 재현해{" "}
            <span className="font-semibold">원인이 GC가 아니라 스왑</span>이라는 것을 기록으로 확인했습니다.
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

      <div className="grid grid-cols-[1fr_66mm] gap-3">
        <Box title="1. 부하를 어떻게 걸었나">
          <ul className="space-y-1.5">
            <li>
              <span className="font-semibold">실제 관람객 흐름으로.</span> 게스트 생성 → 피드 → 검색 → 토론 재생 → 퀴즈 5문제 → 랭킹, 그리고
              전시장 화면의 15초 주기 갱신을 k6 스크립트로 만들었습니다.
            </li>
            <li>
              <span className="font-semibold">응답 내용까지 검사.</span> 상태 코드만 세면 내용이 틀린 응답도 성공으로 잡힙니다.
            </li>
            <li>
              <span className="font-semibold">새 토론 생성은 제외.</span> LLM 비용 때문만이 아니라, 워커의 동시 2개 제한에 먼저 걸려 서버
              자체를 측정할 수 없기 때문입니다.
            </li>
            <li>
              <span className="font-semibold">운영 서버라서.</span> 사용자가 없는 새벽에 돌렸고, 끝난 뒤 테스트 계정 771명과 퀴즈 답
              3,855개를 지웠습니다.
            </li>
          </ul>
        </Box>
        <Box title="결과 (11.21)">
          <table className="w-full text-[8.5pt]">
            <thead>
              <tr className="text-faint">
                <th className="pb-1 text-left font-normal" />
                <th className="pb-1 text-right font-normal">30명</th>
                <th className="pb-1 text-right font-normal">100명</th>
              </tr>
            </thead>
            <tbody>
              {load.map((r) => (
                <tr key={r.k} className="border-t border-line">
                  <td className="py-[3px] text-muted">{r.k}</td>
                  <td className="py-[3px] text-right font-mono">{r.a}</td>
                  <td className={`py-[3px] text-right font-mono ${r.k === "최대 응답" ? "font-semibold text-accent" : ""}`}>{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
      </div>

      <Box title="2. 두 가설을 기록으로 가르기">
        <p className="mb-2.5 text-muted">
          DB만 쓰는 게스트 생성 API도 12초가 걸렸습니다. 특정 API가 아니라 서버 전체가 멈춘 것이라, 처음에는 JVM GC를 의심했습니다. 힙
          설정부터 바꾸지 않고, 멈춤을 다시 재현하면서 vmstat을 1초마다 기록해 두 가설을 대조했습니다.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {hypotheses.map((h) => (
            <div key={h.name} className={`rounded-md border p-3 ${h.ok ? "border-accent bg-accent-soft" : "border-line"}`}>
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">{h.name}</span>
                <span className={`text-[8.5pt] font-semibold ${h.ok ? "text-accent" : "text-faint"}`}>
                  {h.ok ? "✓" : "✕"} {h.verdict}
                </span>
              </div>
              <ul className="mt-1.5 space-y-1 text-[8.5pt] leading-[1.45]">
                {h.rows.map((r) => (
                  <li key={r} className="flex gap-1.5">
                    <span className="text-faint">·</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Box>

      <Box title="3. 같은 테스트 네 번: 스왑을 많이 읽을수록 오래 멈췄다">
        <div className="grid grid-cols-[1.4rem_1fr_1fr_1fr_4.6rem] items-center gap-x-3 gap-y-1.5 text-[8.5pt]">
          <span />
          <span className="text-faint">서버 상태</span>
          <span className="text-faint">최대 응답</span>
          <span className="text-faint">스왑에서 다시 읽은 양</span>
          <span className="text-right text-faint">실패</span>
          {runs.map((r) => (
            <div key={r.n} className="contents">
              <span className="font-mono text-faint">{r.n}</span>
              <span>{r.state}</span>
              <Bar value={r.max} max={40} unit="초" strong={r.n === 1} />
              <Bar value={r.swap} max={400} unit="MB" strong={r.n === 1} />
              <span className="text-right font-mono text-[8pt]">{r.fail}</span>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-muted">
          서버 메모리는 1.9GB인데 컨테이너 상한의 합이 1.66GB(API 640 · 워커 512 · DB 384 · 웹 128)였습니다. 한가할 때 앱 메모리가
          디스크로 밀려났다가, 사람이 몰리면 한꺼번에 다시 읽느라 멈춘 것입니다.
        </p>
      </Box>

      <div className="grid grid-cols-2 gap-3">
        <Box title="4. 조치 (저장소에 반영)">
          <Diff
            compact
            rows={[
              { label: "API 컨테이너 스왑", before: "허용", after: "금지" },
              { label: "vm.swappiness", before: "60", after: "10" },
              { label: "GC 로그", before: "없음", after: "켬" },
            ]}
          />
        </Box>
        <Box title="대가와 한계">
          <ul className="space-y-1 text-[8.5pt] leading-[1.5]">
            <li className="flex gap-1.5">
              <span className="text-faint">·</span>
              <span>API 컨테이너는 메모리가 상한을 넘으면 느려지는 대신 종료될 수 있습니다.</span>
            </li>
            <li className="flex gap-1.5">
              <span className="text-faint">·</span>
              <span>이 조치는 저장소에 반영했고, 운영 서버에는 아직 적용하지 않았습니다.</span>
            </li>
            <li className="flex gap-1.5">
              <span className="text-faint">·</span>
              <span>
                메모리를 인위적으로 밀어낸 3·4번으로는 1번의 멈춤이 재현되지 않았습니다. 그래서 고친 효과는 서버를 며칠 한가하게 둔 뒤
                같은 테스트로 확인해야 합니다.
              </span>
            </li>
          </ul>
        </Box>
      </div>

      <div className="break-inside-avoid">
        <p className="rounded-lg bg-fg px-4 py-2.5 font-semibold text-white">
          p95는 통과였습니다. 최대값에 남은 한 번의 멈춤을 넘기지 않았고, 처음 의심한 원인은 측정으로 버렸습니다.
        </p>
        <p className="mt-1.5 text-[8pt] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>운영 서버(EC2 t3.small, 2 vCPU · 1.9GB), 한국에서 시드니 서버로 k6 동시
          100명 약 4분. 새 토론 생성, 판정 제출, 카카오 로그인은 포함하지 않았고, 서버가 무너지는 한계점은 측정하지 않았습니다.
        </p>
      </div>
    </div>
  );
}
