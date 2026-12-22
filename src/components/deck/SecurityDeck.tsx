// Keepsa · 운영과 보안: five cases, one per page.
// Facts are the same as content/projects.ts (keepsa cases) and content/variants.ts (extraCases, whys, costs, conds).
// PR #85 · #83 · #86, #84 · #85, #30, #106 · #119, #49 · #55.
import { Arrow, Bars, Bullets, Flow, Node, Panel, Rows, Slide } from "./kit";

const K = "운영과 보안";

export function SecurityDeck() {
  return (
    <>
      <Slide
        kicker={K}
        title="비밀번호 하나로 열리던 운영 콘솔"
        lead="운영자 비밀번호 하나만 새도 운영 콘솔 전체가 열리는 구조였습니다. 콘솔 전용 로그인 경로에 2단계 인증을 넣었습니다."
        results={[
          { value: "16개", label: "TOTP 테스트" },
          { value: "13개", label: "운영자 로그인 테스트. 실제 발급 토큰 사용" },
          { value: "5분 · 5회", label: "증표 제한. 1회용" },
          { value: "403", label: "앱에서 받은 토큰으로 admin API를 부르면" },
        ]}
        closing="2단계 인증을 건너뛸 길을 없애고 테스트로 고정했습니다."
        cond="자동 테스트와 로컬 브라우저 확인 기준. PR #85 · #83 · #86."
      >
        <Panel label="운영 콘솔 전용 로그인 경로 (앱 로그인은 그대로)">
          <Node name="전: 비밀번호만 맞으면 끝" note="전체 공지, 영구 정지, 사업자 등록증 열람이 모두 가능" tone="bad" />
          <div className="mt-2.5">
            <Flow
              items={[
                { name: "비밀번호", note: "통과하면 증표를 받음" },
                { name: "증표", note: "5분, 5회, 1회용", tone: "mine" },
                { name: "TOTP 코드", note: "RFC 6238 직접 구현. 같은 코드는 다시 못 씀", tone: "mine", grow: 1.3 },
                { name: "admin API", note: "2단계 인증을 거친 토큰만. 앱 토큰은 운영자 계정이라도 403", tone: "dark", grow: 1.3 },
              ]}
            />
          </div>
          <p className="mt-3 text-[9.5pt] leading-[1.55] text-muted">위험한 작업은 최고 관리자만 할 수 있게 나눴고, 모든 운영 조치는 기록에 남깁니다.</p>
        </Panel>
        <div className="grid grid-cols-2 gap-4">
          <Panel label="구현">
            <Bullets
              items={[
                "TOTP는 RFC 부록의 공식 시험값으로 검증했고, 비밀키는 암호화해 저장합니다.",
                "같은 코드의 재사용은 행 잠금과 마지막 사용 시점 기록으로 막습니다.",
              ]}
            />
          </Panel>
          <Panel label="대가와 한계">
            <Bullets
              items={[
                "서버의 비밀키를 바꾸면 운영자 전원이 OTP를 다시 등록해야 합니다.",
                "운영 콘솔 계정은 이메일·비밀번호 계정만 쓸 수 있습니다.",
              ]}
            />
          </Panel>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="조치 완료여도 보이던 신고 글"
        lead="신고를 '조치 완료'로 바꿔도 상태값만 바뀌고 글은 그대로 보였습니다. 신고 표도 둘로 나뉘어 있었습니다."
        results={[
          { value: "2개 → 1개", label: "신고 테이블" },
          { value: "26개", label: "새 테스트" },
          { value: "4개 실패", label: "숨김·정지 검사를 일부러 뺐을 때" },
          { value: "423", label: "정지된 계정의 로그인 응답" },
        ]}
        closing="검사를 빼면 실패하는 것으로, 테스트가 결함을 잡는지 확인했습니다."
        cond="마이그레이션은 옛 표에 신고 3건을 넣고 upgrade → downgrade → upgrade 왕복으로 확인. PR #84 · #85."
      >
        <Panel label="전과 후">
          <div className="grid grid-cols-[1fr_auto_1.25fr] gap-x-1 gap-y-2.5 [&>div]:h-full">
            <Node name="조치 완료된 글이 계속 노출" note="상태값만 바뀜" tone="bad" />
            <Arrow />
            <Node name="숨김" note="숨김 조건을 한 모듈에 모아 모든 공개 조회와 평점 계산에 적용" tone="mine" />
            <Node name="신고 표 2개" note="한 사용자의 누적 신고 수가 따로 집계됨" tone="bad" />
            <Arrow />
            <Node name="신고 표 1개" note="합치는 마이그레이션을 작성하고 upgrade/downgrade 왕복을 검증" tone="mine" />
          </div>
        </Panel>
        <Panel label="정한 것과 한계">
          <Rows
            items={[
              { k: "정책 (팀 위임)", v: "정지한 사용자의 글을 한꺼번에 내리지 않고, 문제 된 글만 신고 건별로 내립니다." },
              { k: "이용 정지", v: "모든 기기에서 즉시 로그아웃됩니다." },
              { k: "로그인 응답 423", v: "앱이 /auth의 403을 '로그인 만료'로 처리해서 423을 썼습니다. 앱 수정 없이 정지 사유와 해제일이 보입니다." },
              { k: "한계", v: "앱에 리뷰 댓글과 동선 댓글 화면이 아직 없어, 그 두 가지에는 신고 버튼을 붙이지 못했습니다." },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="같은 초에 같아지던 토큰"
        hero={{ before: "86%", value: "90%", label: "테스트 커버리지 (측정을 고친 뒤 기준, 전체 281개)" }}
        lead="커버리지를 올리려 테스트를 채우다가, 같은 초 안에 두 번 갱신하면 refresh 토큰 재사용 탐지가 되지 않는 결함을 찾았습니다."
        closing="커버리지 숫자부터 믿을 수 있게 고쳤고, 테스트를 채우던 중 찾은 토큰 결함은 jti로 고쳤습니다."
        cond="커버리지 분모에서 AI 서비스 연동 파일 2개는 제외한 값. PR #30."
      >
        <Panel label="원인과 수정 (원래 동작: 쓴 토큰은 새 토큰으로 바뀌고, 쓴 토큰이 다시 오면 세션을 끊음)">
          <Flow
            items={[
              { name: "같은 초에 갱신 두 번", note: "발급마다 달라지는 값이 초 단위 시각뿐" },
              { name: "새 토큰 = 이전 토큰", note: "내용이 완전히 같아짐", tone: "bad" },
              { name: "재사용 탐지 안 됨", note: "이미 쓴 토큰과 구분할 수 없음", tone: "bad" },
              { name: "refresh 토큰에 jti", note: "access 토큰이 이미 쓰던 토큰별 고유 ID를 같은 방식으로 적용", tone: "mine", grow: 1.3, arrow: "수정" },
            ]}
          />
          <p className="mt-3 text-[9pt] leading-[1.55] text-muted">재사용 탐지 테스트를 5회 연속 다시 돌려 재현되지 않는 것을 확인했습니다.</p>
        </Panel>
        <Panel label="찾게 된 경위: 테스트 커버리지 올리기">
          <Bars
            items={[
              { label: "처음 측정", value: 64, display: "64%", note: "잘못 집계된 값", tone: "bad" },
              { label: "측정 설정만 수정", value: 86, display: "86%", tone: "plain" },
              { label: "빈 테스트를 채운 뒤", value: 90, display: "90%", tone: "good" },
            ]}
          />
          <div className="mt-4">
            <Bullets
              items={[
                "64%는 비동기 DB 호출과 스레드 실행 뒤의 코드가 '실행 안 됨'으로 잘못 집계된 값이었습니다.",
                "채운 테스트는 비어 있던 파일 저장, 친구 피드, 프로필, 관리자 API입니다.",
              ]}
            />
          </div>
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="거짓 경보를 줄인 재확인"
        hero={{ value: "60초", label: "뒤에 한 번 더 확인하고 알림" }}
        lead="CI 결과가 GitHub API에 늦게 반영돼 정상 배포가 막혔고, 배포 중 컨테이너를 교체하는 몇 초 동안 서버 다운 알림이 잘못 왔습니다."
        results={[
          { value: "6분 안", label: "실제 장애가 알림으로 오기까지" },
          { value: "20초 × 3번", label: "배포 관문의 재확인 간격과 최대 횟수" },
          { value: "5분", label: "모니터링 점검 주기" },
        ]}
        closing="문제가 없는데 오는 알림은 사람이 알림을 무시하게 만든다고 봤습니다."
        cond="가짜 gh와 가짜 서버로 통과와 차단 두 경우를 모두 재현한 결과. PR #106 · #119."
      >
        <Panel label="두 곳 모두 바로 판정하지 않고 다시 확인">
          <p className="mb-1.5 text-[9pt] font-semibold">배포 관문</p>
          <Flow
            items={[
              { name: "CI 반영 지연", note: "정상 배포가 차단됨", tone: "bad" },
              { name: "기록이 하나도 안 보일 때만", note: "20초 간격으로 최대 3번 다시 확인", tone: "dark", grow: 1.3 },
              { name: "실패 기록, 실행 중", note: "그것이 답이므로 바로 판정", grow: 1.1 },
            ]}
          />
          <p className="mt-4 mb-1.5 text-[9pt] font-semibold">모니터링</p>
          <Flow
            items={[
              { name: "컨테이너 교체 몇 초", note: "서버 다운 알림이 즉시 발송됨", tone: "bad" },
              { name: "60초 뒤 한 번 더", note: "점검 주기 5분보다 짧아 실행이 겹치지 않음", tone: "dark", grow: 1.3 },
              { name: "두 번 모두 실패", note: "그때만 알림 발송", grow: 1.1 },
            ]}
          />
        </Panel>
        <Panel label="이유와 대가">
          <Rows
            items={[
              { k: "조건을 건 이유", v: "무조건 기다렸다가 다시 확인하면 간단하지만, 검사에 실패한 코드까지 판정이 늦어집니다." },
              { k: "대가: 알림", v: "실제 장애 알림이 최대 1분 늦어집니다." },
              { k: "대가: 배포", v: "실행 기록이 정말 없을 때는 배포 관문이 60초 더 걸립니다." },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="저장하면 안 되던 API 응답"
        hero={{ value: "191곳", label: "이미 쌓여 있던 장소" }}
        lead="장소 검색 속도를 위해 카카오 Local API 응답 전체(상호·주소·전화·좌표)를 5분간 서버에 캐시하고 있었습니다. 약관상 저장이 허용되는 것은 장소 ID와 URL뿐이었습니다."
        closing="기술적으로 가능한 것과 해도 되는 것을 구분하고, 되돌릴 수 없는 삭제는 먼저 세어 보게 했습니다."
        cond="응답 캐시를 제거한 뒤에도 기존 테스트가 모두 통과했고, 정리 스크립트가 대상만 지우는 것을 테스트로 확인했습니다. PR #49 · #55."
      >
        <Panel label="걷어낸 순서">
          <Flow
            items={[
              { name: "응답 전체를 5분 캐시", note: "5분짜리라도 서버에 남기면 저장이라고 판단", tone: "bad", grow: 1.1 },
              { name: "응답 캐시 제거", note: "조회 API 두 곳. 화면 동작과 장애 시 DB 대체 경로는 그대로", tone: "mine", grow: 1.25 },
              { name: "신규 저장 차단", note: "설정으로 막음", tone: "mine" },
              { name: "쌓인 데이터 정리", note: "기본 실행은 조사만", tone: "dark" },
            ]}
          />
        </Panel>
        <div className="grid grid-cols-2 gap-4">
          <Panel label="이미 쌓인 191곳">
            <Bullets
              items={[
                "처음 계획은 '행은 남기고 값만 교체'였습니다. 지우면 연결된 리뷰·방문 인증·저장이 함께 사라집니다.",
                "조사해 보니 출시 전이라 연결된 사용자 콘텐츠가 사실상 없어 삭제로 바꿨습니다.",
                "대상과 딸린 콘텐츠 수를 먼저 보여 주고, 확인 뒤 옵션을 줘야 지웁니다. 공공데이터로 대체된 장소는 제외하고 테스트로 고정했습니다.",
              ]}
            />
          </Panel>
          <Panel label="대가">
            <Bullets
              items={[
                "캐시가 없어져, 가까운 위치에서 반복되는 요청도 매번 외부 API를 호출합니다.",
                "호출량이 문제가 되면 캐시를 되살리지 않고 공공데이터 기반 경로를 넓히는 것이 맞다고 정리했습니다.",
              ]}
            />
          </Panel>
        </div>
      </Slide>
    </>
  );
}
