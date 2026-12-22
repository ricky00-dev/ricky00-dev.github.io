// Keepsa · 음성 리뷰: the server side of voice reviews, one decision per page.
// Facts are the same as components/longform/VoiceCase.tsx (PR #32, #35, #77, #80, #225, design notes 7.27, 8.08, 8.17).
import { Bullets, Card, Compare, Flow, Panel, Rows, Slide, Steps } from "./kit";

const K = "음성 리뷰";

const B = ({ children }: { children: React.ReactNode }) => <span className="font-semibold text-fg">{children}</span>;

export function VoiceDeck() {
  return (
    <>
      <Slide
        kicker={K}
        title="접수와 처리를 나눈 구조"
        hero={{ value: "10~21초", label: "장소 5곳 처리 시간" }}
        lead="동선을 다녀온 뒤 말로 남긴 후기를 AI가 장소별 리뷰로 정리하는 기능입니다. 장소 하나에 3~7초가 걸립니다."
        closing="접수와 처리를 분리하고, 결과가 사용자에게 닿는 길을 상황별로 하나씩 메웠습니다."
        cond="처리 시간은 장소 5개, 50~100초 녹음 실측입니다. PR #32 · #35 · #77 · #80 · #225. 음성을 글로 바꾸고 다듬는 AI 처리는 팀원이 만들었습니다."
      >
        <Panel label="요청을 붙잡고 기다리게 하면">
          <Flow
            items={[
              { name: "앱", note: "녹음 업로드" },
              { name: "응답 대기", note: "장소 하나에 3~7초", tone: "bad", grow: 1.4 },
              { name: "타임아웃 또는 앱 종료", note: "모바일에서 타임아웃이 나거나 사용자가 앱을 닫음", tone: "bad", grow: 2 },
            ]}
          />
        </Panel>
        <Panel label="받고 나서 처리">
          <Flow
            items={[
              { name: "앱", note: "녹음 업로드" },
              { name: "접수", note: "검증 후 202와 작업 번호를 즉시 응답", tone: "mine", grow: 1.3 },
              { name: "백그라운드 처리", note: "장소별 처리 요청과 결과 수집, 상태 관리", tone: "mine", grow: 1.4 },
              { name: "AI 처리", note: "음성을 글로 바꾸고 문장을 다듬음", tone: "other", grow: 1.2 },
              { name: "Redis", note: "결과를 24시간 보관", tone: "mine" },
            ]}
          />
          <p className="mt-3 text-[8.5pt] text-faint">초록: 직접 맡은 서버 · 점선: AI 담당 팀원이 만든 것</p>
        </Panel>
        <div className="grid grid-cols-3 gap-3">
          <Card title="팀원이 만든 것">음성을 글로 바꾸고 문장을 다듬는 AI 처리입니다.</Card>
          <Card title="제가 맡은 서버">
            녹음 접수와 검증, 장소별 처리 요청과 결과 수집, 상태 관리, 완료 알림, 녹음 보관, 확인 후 제출까지입니다.
          </Card>
          <Card title="직접 고친 앱">작업 번호 복원, 동의 절차, 푸시를 눌렀을 때의 이동입니다.</Card>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="정한 것 네 가지와 이유"
        lead="처리를 뒤로 미루면 결과를 어디에 둘지, 어떤 상태를 실패로 볼지, 녹음과 작업 번호를 어떻게 다룰지를 정해야 했습니다."
        closing="작업 상태 3가지와 장소별 상태 4가지를 문서로 먼저 정해 앱 담당에게 전달했습니다."
      >
        <Panel label="진행 순서">
          <Steps
            items={[
              { when: "7.27", title: "접수 구조", note: "202로 바로 받고 처리는 백그라운드로" },
              { when: "8.08", title: "API 명세", note: "작업 상태 3가지, 장소별 상태 4가지" },
              { when: "8.17", title: "알림과 보관", note: "알림 방법 비교. 녹음은 동선에 연결" },
              { when: "9.11", title: "실기기 검사", note: "모든 사용자 403을 찾아 동의 절차 추가", point: true },
              { when: "9.26", title: "푸시 알림", note: "화면 밖 완료를 FCM으로 알림" },
            ]}
          />
        </Panel>
        <Panel>
          <Rows
            items={[
              {
                k: "결과를 어디에 두나",
                v: (
                  <>
                    <B>새 표 없이 Redis에 24시간만 보관합니다.</B> 확인 전까지는 초안이고, 제출하면 기존 리뷰 작성 로직을 호출합니다.
                  </>
                ),
              },
              {
                k: "'언급 없음'은 실패인가",
                v: (
                  <>
                    <B>정상 결과로 분류합니다.</B> 실패로 묶으면 '다시 시도'를 안내하는데 다시 해도 같습니다. '직접 쓰기'를 안내합니다.
                  </>
                ),
              },
              {
                k: "녹음을 언제 지우나",
                v: (
                  <>
                    <B>삭제에서 보관으로 바꿨습니다.</B> 다시 듣는 기능이 확정돼 업로드 직후 동선에 연결하고, 처리가 실패해도 녹음은 남습니다.
                  </>
                ),
              },
              {
                k: "앱을 껐다 켜면",
                v: (
                  <>
                    <B>작업 번호를 기기 보안 저장소에 둡니다.</B> WebSocket은 화면이 떠 있을 때만 붙어 있어, 다시 열 때 그 번호로 조회합니다.
                  </>
                ),
              },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="완료를 어떻게 알릴 것인가"
        lead="모바일 OS는 앱이 백그라운드로 가면 WebSocket이든 SSE든 연결을 끊습니다. 그래서 SSE로 바꿔도 얻는 것이 없었습니다."
        closing="협업 기능에서 이미 검증된 WebSocket 채널에 완료 이벤트만 추가하고, 폴링은 안전망으로 남겼습니다."
        cond="운영은 서버 워커 1개라, 워커 간 전달은 협업 기능에서 검증된 구조를 그대로 쓴 것입니다."
      >
        <Panel label="방법 비교">
          <Compare
            columns={["SSE", "폴링만", "WebSocket + 폴링 안전망"]}
            chosen={2}
            rows={[
              {
                criterion: "앱이 백그라운드로 가도 결과를 받는가",
                cells: ["✕ OS가 연결을 끊음 (WebSocket과 같음)", "✓ 다시 켜면 조회로 복원", "✓ 끊긴 동안은 폴링과 푸시가 메움"],
              },
              {
                criterion: "이미 있는 인프라로 되는가",
                cells: ["✕ 새로 만들어야 하고 Flutter 지원이 빈약", "✓ HTTP만 있으면 됨", "✓ 협업 기능이 쓰던 채널에 이벤트만 추가"],
              },
              {
                criterion: "서버 워커를 늘려도 되는가",
                cells: ["✕ 워커 간 전달을 새로 구축해야 함", "– 워커와 무관하지만 계속 요청해 부하가 큼", "✓ Redis Pub/Sub 전달을 그대로 사용"],
              },
            ]}
          />
        </Panel>
        <Panel label="폴링을 남긴 방식">
          <Flow
            items={[
              { name: "WebSocket", note: "협업 기능이 쓰던 채널에 완료 이벤트 추가" },
              { name: "앱이 백그라운드로", note: "모바일 OS가 연결을 끊음", tone: "bad" },
              { name: "폴링 안전망", note: "연결이 끊겼을 수 있는 순간에만 촘촘히 조회", tone: "info" },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="상황별 동작"
        hero={{ value: "202", label: "업로드 요청에 작업 번호와 함께 즉시 응답" }}
        lead="처리 시간 자체는 줄일 수 없습니다. 기다리는 동안 사용자가 어디에 있든 결과가 닿는 길이 하나씩 있어야 했습니다."
        results={[
          { value: "10~21초", label: "장소 5곳 처리 시간. 그동안 다른 화면 사용 가능" },
          { value: "11개", label: "접수·처리·조회·제출·권한을 고정한 테스트" },
          { value: "24시간", label: "Redis에 결과를 보관하는 시간" },
        ]}
        closing="화면에 있으면 WebSocket, 앱의 다른 화면이면 푸시, 껐다 켜면 작업 번호가 결과를 잇습니다."
        cond="처리 시간은 장소 5개, 50~100초 녹음 실측입니다."
      >
        <Panel label="완료 시점에 사용자가 있는 곳">
          <div className="space-y-2">
            <Flow
              items={[
                { name: "화면에 머무는 중" },
                { name: "WebSocket", note: "즉시 갱신합니다.", tone: "mine", grow: 1.8 },
              ]}
            />
            <Flow
              items={[
                { name: "앱의 다른 화면" },
                { name: "푸시 알림", note: "누르면 그 동선으로 이동합니다.", tone: "mine", grow: 1.8 },
              ]}
            />
            <Flow
              items={[
                { name: "완전히 껐다 켠 뒤" },
                { name: "작업 번호", note: "그 번호로 복원합니다.", tone: "mine", grow: 1.8 },
              ]}
            />
            <Flow
              items={[
                { name: "AI 처리가 실패한 장소", tone: "bad" },
                { name: "직접 쓰기", note: "녹음은 남고 직접 쓰기로 안내합니다.", tone: "mine", grow: 1.8 },
              ]}
            />
          </div>
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="실기기 검사에서 찾은 것"
        hero={{ value: "403", label: "9.11 실기기 검사, 모든 사용자" }}
        lead="실기기 검사에서 모든 사용자가 403으로 막혀 있던 것을 찾았습니다. 그 밖에도 세 가지가 더 나왔습니다."
        closing="화면을 벗어나면 완료를 알 수 없던 빈틈은 9.26 푸시 알림으로 메웠습니다."
      >
        <Panel label="403의 원인과 수정">
          <Flow
            items={[
              { name: "앱", note: "동의를 받는 화면이 없음", tone: "bad" },
              { name: "서버", note: "AI 처리 동의를 요구" },
              { name: "403", note: "모든 사용자가 막힘", tone: "bad" },
              { name: "수정", note: "녹음 전에 설명하고 동의를 받음", tone: "mine", grow: 1.3 },
            ]}
          />
        </Panel>
        <div className="grid grid-cols-3 gap-3">
          <Card title="틀렸던 첫 진단">
            빈 결과 카드를 '오래된 작업을 넘긴 탓'으로 봤다가 40분 뒤 정정했습니다. 실제 원인은 방문 인증한 장소만 보여 주던
            조건이었습니다.
          </Card>
          <Card title="완료를 알 수 없음">
            화면을 벗어나면 다시 들어가야만 결과가 보였습니다. 알림이 화면에 묶인 WebSocket 하나뿐이었기 때문입니다.
          </Card>
          <Card title="잘린 문장">
            장소가 여럿이면 AI가 다듬은 글이 '~맛이 좋았고'에서 끊겼습니다. 원인 위치를 짚어 AI 담당에게 넘겼습니다.
          </Card>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="푸시 알림, 그리고 대가와 한계"
        lead="화면을 벗어나면 완료를 알 수 없던 빈틈을 FCM 푸시로 메우면서 세 가지를 정했습니다."
        closing="느린 처리를 빠르게 만들 수 없을 때는, 기다리는 동안 사용자가 무엇을 할 수 있고 결과가 어떤 길로 닿는지를 설계했습니다."
        cond="음성을 글로 바꾸고 다듬는 AI 처리는 팀원이 만들었습니다. 운영은 서버 워커 1개입니다."
      >
        <Panel label="푸시를 넣으며 정한 것">
          <Flow
            items={[
              { name: "WebSocket 하나뿐", note: "화면을 벗어나면 완료를 알 수 없음", tone: "bad" },
              {
                name: "WebSocket과 푸시를 함께 보냄",
                note: "화면에 있으면 WebSocket이 즉시 갱신하고, 없으면 푸시가 부릅니다.",
                tone: "mine",
                grow: 1.6,
              },
            ]}
          />
          <div className="mt-4">
            <Bullets
              items={[
                <><B>개별 설정 없음.</B> 직접 올리고 기다리는 결과라 전체 알림 끄기와 방해 금지 시간만 따릅니다.</>,
                <><B>푸시 전용.</B> 알림함에 남길 필요가 없어 DB에 알림 행을 만들지 않습니다.</>,
              ]}
            />
          </div>
        </Panel>
        <Panel label="대가와 한계">
          <Bullets
            items={[
              <><B>재시작에 약함.</B> 서버 프로세스 안의 백그라운드 작업이라 재시작되면 진행 중이던 작업이 사라지고 재시도도 없습니다. 다시 만든다면 영속 큐를 둡니다.</>,
              <><B>초안은 24시간.</B> 결과를 Redis에만 두므로 24시간 안에 확인하지 않은 초안은 사라집니다. 녹음은 남습니다.</>,
              <><B>iOS 푸시 미확인.</B> 제 개발용 빌드의 서명으로는 받을 수 없어, 팀 서명 빌드에서의 확인을 넘겼습니다.</>,
            ]}
          />
        </Panel>
      </Slide>
    </>
  );
}
