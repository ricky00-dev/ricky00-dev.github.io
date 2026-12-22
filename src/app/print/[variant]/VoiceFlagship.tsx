// Keepsa's second long-form case: the server side of voice reviews, told as a chain of decisions.
// Sources: PR #32, #35, #77, #80, #225 and the team's design notes (2026-07-27, 08-08, 08-17).

const timeline = [
  { when: "7.27", title: "접수 구조", body: "업로드는 202로 바로 받고 처리는 백그라운드로. 결과는 Redis에 24시간" },
  { when: "8.08", title: "API 명세", body: "작업 상태 3가지와 장소별 상태 4가지를 문서로 먼저 정해 앱 담당에게 전달" },
  { when: "8.17", title: "알림과 보관", body: "WebSocket · SSE · 폴링 비교. 녹음은 지우지 않고 동선에 연결" },
  { when: "9.11", title: "실기기 검사", body: "모든 사용자가 403으로 막혀 있던 것을 찾아 앱에 동의 절차 추가" },
  { when: "9.26", title: "푸시 알림", body: "화면을 벗어나면 완료를 알 수 없던 빈틈을 FCM으로 메움" },
];

const options = {
  criteria: ["앱이 백그라운드로 가도 결과를 받는가", "이미 있는 인프라로 되는가", "서버 워커를 늘려도 되는가"],
  columns: [
    {
      name: "SSE",
      chosen: false,
      cells: [
        { ok: false, text: "OS가 연결을 끊음 (WebSocket과 같음)" },
        { ok: false, text: "새로 만들어야 하고 Flutter 지원이 빈약" },
        { ok: false, text: "워커 간 전달을 새로 구축해야 함" },
      ],
    },
    {
      name: "폴링만",
      chosen: false,
      cells: [
        { ok: true, text: "다시 켜면 조회로 복원" },
        { ok: true, text: "HTTP만 있으면 됨" },
        { ok: null, text: "워커와 무관하지만 계속 요청해 부하가 큼" },
      ],
    },
    {
      name: "WebSocket + 폴링 안전망",
      chosen: true,
      cells: [
        { ok: true, text: "끊긴 동안은 폴링과 푸시가 메움" },
        { ok: true, text: "협업 기능이 쓰던 채널에 이벤트만 추가" },
        { ok: true, text: "Redis Pub/Sub 전달을 그대로 사용" },
      ],
    },
  ],
};

const decisions = [
  {
    k: "결과를 어디에 두나",
    how: "새 표를 만들지 않고 Redis에 24시간만 보관",
    why: "AI가 쓴 글은 사용자가 확인하기 전까지 초안입니다. 확인해서 제출하면 기존 리뷰 작성 로직을 그대로 호출해, 리뷰 저장 경로가 둘로 갈라지지 않게 했습니다.",
  },
  {
    k: "'언급 없음'은 실패인가",
    how: "장소별 상태를 4가지로 나누고 '녹음에 언급이 없던 장소'를 정상 결과로 분류",
    why: "실패로 묶으면 화면이 '다시 시도'를 안내하는데, 다시 해도 결과가 같습니다. 정상 결과로 나눠 '직접 쓰기'를 안내하게 했습니다.",
  },
  {
    k: "녹음을 언제 지우나",
    how: "처음에는 처리 성공 시 삭제 → 업로드 직후 동선에 연결해 보관으로 변경",
    why: "'다녀온 동선'에서 다시 듣는 기능이 확정되면서 뒤집었습니다. AI 결과를 기다리지 않고 연결하므로 처리가 실패해도 녹음은 남습니다.",
  },
  {
    k: "앱을 껐다 켜면",
    how: "작업 번호를 기기 보안 저장소에 저장하고, 다시 열 때 그 번호로 조회",
    why: "WebSocket은 화면이 떠 있을 때만 붙어 있습니다. 연결이 없던 사이에 끝난 작업을 찾을 열쇠가 기기에 있어야 했습니다.",
  },
];

const behaviors = [
  { k: "업로드 요청", v: "202와 작업 번호를 즉시 응답" },
  { k: "처리 중 (장소 5곳, 10~21초)", v: "다른 화면 사용 가능" },
  { k: "화면에 머무는 중 완료", v: "WebSocket으로 즉시 갱신" },
  { k: "앱의 다른 화면에서 완료", v: "푸시 알림, 누르면 그 동선으로" },
  { k: "앱을 완전히 껐다 켠 뒤", v: "작업 번호로 복원" },
  { k: "AI 처리가 실패한 장소", v: "녹음은 남고 직접 쓰기로 안내" },
  { k: "고정한 테스트", v: "접수·처리·조회·제출·권한 11개" },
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

export function VoiceFlagship() {
  return (
    <div className="space-y-3">
      <div className="break-inside-avoid">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[14pt] font-bold">수십 초 걸리는 음성 리뷰를 기다리지 않게 만들기</h3>
          <span className="shrink-0 font-mono text-[8pt] text-faint">PR #32 · #35 · #77 · #80 · #225</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <div className="border-r-2 border-fg pr-4">
            <div className="text-[20pt] leading-none font-bold whitespace-nowrap">10~21초</div>
            <div className="mt-1 text-[8pt] text-faint">기다리지 않아도 되는 처리 시간</div>
          </div>
          <p className="text-[10.5pt]">
            동선을 다녀온 뒤 말로 남긴 후기를 AI가 장소별 리뷰로 정리하는 기능입니다. 장소 하나에 3~7초가 걸려, 요청을 붙잡고
            기다리게 하면 모바일에서 타임아웃이 나거나 사용자가 앱을 닫습니다.{" "}
            <span className="font-semibold">접수와 처리를 분리하고, 결과가 사용자에게 닿는 길을 상황별로 하나씩 메웠습니다.</span>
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

      <Box title="1. 맡은 범위">
        <p className="text-muted">
          음성을 글로 바꾸고 문장을 다듬는 AI 처리는 AI 담당 팀원이 만들었습니다. 저는 그 처리를 서비스에 잇는 서버를 맡았습니다.
          녹음 접수와 검증, 장소별 처리 요청과 결과 수집, 상태 관리, 완료 알림, 녹음 보관, 확인 후 제출까지입니다. 앱 쪽은 작업 번호
          복원과 동의 절차, 푸시를 눌렀을 때의 이동을 직접 고쳤습니다.
        </p>
      </Box>

      <Box title="2. 정한 것과 이유">
        <div className="space-y-1.5">
          {decisions.map((g) => (
            <div key={g.k} className="grid grid-cols-[30mm_1fr_1.25fr] gap-3 border-t border-line pt-1.5 text-[8.5pt] leading-[1.45] first:border-t-0 first:pt-0">
              <span className="font-semibold">{g.k}</span>
              <span>{g.how}</span>
              <span className="text-muted">{g.why}</span>
            </div>
          ))}
        </div>
      </Box>

      <Box title="3. 완료를 어떻게 알릴 것인가">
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
          모바일 OS는 앱이 백그라운드로 가면 WebSocket이든 SSE든 연결을 끊습니다. 그래서 SSE로 바꿔도 얻는 것이 없었고, 동선 협업
          기능에서 이미 검증된 WebSocket 채널에 완료 이벤트만 추가했습니다. 폴링은 없애지 않고, 연결이 끊겼을 수 있는 순간에만
          촘촘히 도는 안전망으로 남겼습니다.
        </p>
      </Box>

      <div className="grid grid-cols-[1fr_78mm] gap-3">
        <Box title="4. 상황별 동작">
          <table className="w-full text-[8.5pt]">
            <tbody>
              {behaviors.map((r) => (
                <tr key={r.k} className="border-t border-line first:border-t-0">
                  <td className="py-[3px] text-muted">{r.k}</td>
                  <td className="py-[3px] text-right font-semibold text-accent">{r.v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
        <Box title="5. 실기기 검사에서 찾은 것">
          <ul className="space-y-1.5 text-[8.5pt] leading-[1.5]">
            <li>
              <span className="font-semibold">모든 사용자가 403.</span> 서버는 AI 처리 동의를 요구하는데 앱에 동의를 받는 화면이
              없었습니다. 녹음 전에 설명하고 동의를 받게 고쳤습니다.
            </li>
            <li>
              <span className="font-semibold">틀렸던 첫 진단.</span> 결과 카드가 비어 보이는 것을 &apos;오래된 작업을 넘긴 탓&apos;으로
              봤다가 40분 뒤 정정했습니다. 실제 원인은 방문 인증한 장소만 보여 주던 조건이었습니다.
            </li>
            <li>
              <span className="font-semibold">완료를 알 수 없음.</span> 화면을 벗어나면 다시 들어가야만 결과가 보였습니다. 알림이
              화면에 묶인 WebSocket 하나뿐이었기 때문입니다.
            </li>
            <li>
              <span className="font-semibold">잘린 문장.</span> 장소가 여럿이면 AI가 다듬은 글이 &apos;~맛이 좋았고&apos;에서
              끊겼습니다. 원인 위치를 짚어 AI 담당에게 넘겼습니다.
            </li>
          </ul>
        </Box>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Box title="6. 푸시를 넣으며 정한 것">
          <ul className="space-y-1 text-[8.5pt] leading-[1.5]">
            {[
              "WebSocket과 푸시를 함께 보냅니다. 화면에 있으면 WebSocket이 즉시 갱신하고, 없으면 푸시가 부릅니다.",
              "사용자가 직접 올리고 기다리는 결과라 개별 알림 설정은 두지 않고, 전체 알림 끄기와 방해 금지 시간만 따릅니다.",
              "알림함에 남길 필요가 없어 DB에 알림 행을 만들지 않는 푸시 전용 종류로 뒀습니다.",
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
              "처리는 서버 프로세스 안의 백그라운드 작업입니다. 서버가 재시작되면 진행 중이던 작업이 사라지고 재시도도 없습니다. 다시 만든다면 영속 큐를 둡니다.",
              "결과를 Redis에만 두므로 24시간 안에 확인하지 않은 초안은 사라집니다. 녹음은 남습니다.",
              "iOS 푸시는 제 개발용 빌드의 서명으로는 받을 수 없어, 팀 서명 빌드에서의 확인을 넘겼습니다.",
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
          느린 처리를 빠르게 만들 수 없을 때는, 기다리는 동안 사용자가 무엇을 할 수 있고 결과가 어떤 길로 닿는지를 설계했습니다.
        </p>
        <p className="mt-1.5 text-[8pt] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>처리 시간은 장소 5개, 50~100초 녹음 실측입니다. 운영은 서버 워커
          1개라, 워커 간 전달은 협업 기능에서 검증된 구조를 그대로 쓴 것입니다. 음성을 글로 바꾸고 다듬는 AI 처리는 팀원이
          만들었습니다.
        </p>
      </div>
    </div>
  );
}
