import { projects, type Case, type Project } from "./projects";

// Job-specific PDF editions of the portfolio. Each edition picks a few cases per project
// and shows them in depth; the facts stay in projects.ts, with edition-only additions here.

export type PrintCase = Case & { why?: string; cost?: string; cond?: string; options?: Options };

// "Why this approach": what was weighed and why it was chosen. Keyed by case title.
const whys: Record<string, string> = {
  "음성 리뷰 비동기 처리와 완료 알림":
    "알림은 서버에서 앱으로만 가면 되므로 이론상 SSE가 더 맞습니다. 그런데 모바일에서는 앱이 백그라운드로 가면 WebSocket이든 SSE든 OS가 연결을 끊습니다. '앱을 나가 있어도 결과를 받는다'는 약속을 지키는 것은 프로토콜이 아니라 다시 켰을 때의 상태 조회였습니다. 그렇다면 SSE는 얻는 것 없이 인프라만 하나 더 늘리는 선택이라 버렸습니다. 처음 구현은 WebSocket 연결 여부와 무관하게 폴링이 계속 돌았는데, 부하를 이중으로 진다는 팀원의 지적을 받아 연결이 살아 있을 때는 20~30초로 늦추고, 연결 실패나 앱 복귀 직후에만 촘촘히 돌게 바꿨습니다.",
  "두 글자 검색어가 표 전체를 읽던 문제":
    "기존 '내 주변 2km → 5km → 전국' 방식은 흔한 검색어는 빨라졌지만, 드문 이름은 세 단계를 모두 돌아 표 전체의 약 8배를 읽었습니다. 범위를 근처로 제한하면 먼 곳의 정답이 빠집니다. 그래서 범위는 제한하지 않고 두 글자 인덱스로 전국을 찾은 뒤 정렬만 가까운 순으로 하기로 팀과 정했습니다. 엘라스틱서치 같은 검색 서버를 따로 두는 방법은, 운영 서버가 한 대(t3.small)라 메모리와 데이터 동기화 부담이 커서 택하지 않았습니다. 로컬은 데이터가 모두 메모리에 있어 시간이 운영과 다르므로, 환경과 무관한 '읽은 블록 수'로 전후를 비교했습니다.",
  "운영 콘솔 2단계 인증과 권한 분리":
    "앱 로그인은 그대로 두고 운영 콘솔 전용 로그인 경로를 따로 만들었습니다. 대신 앱에서 받은 토큰으로는 운영자 계정이라도 admin API가 403을 주게 해서 2단계 인증을 건너뛸 길을 없앴습니다. 함께 들어간 운영 기능이 많았는데, 작업 순서는 보안, 운영에 꼭 필요한 것, 편의 순으로 잡았습니다.",
  "신고가 실제 조치로 이어지도록 모더레이션 재설계":
    "정지한 사용자의 글을 한꺼번에 내리지 않고, 글은 그대로 두고 문제 된 글만 신고 건별로 내리는 것으로 정책을 정했습니다(팀 위임). 정지 사유와 해제일은 본인이 로그인할 때 보이게 했는데, 이를 위해 앱을 고쳐 다시 배포하는 대신 서버 응답 코드를 앱이 이미 처리하는 방식에 맞췄습니다.",
  "한 번도 작동하지 않던 자동 방문 인증 되살리기":
    "자동 인증은 사용자 확인 없이 '방문했다'고 단정하는 기능입니다. 그래서 기준을 새로 만들지 않고 방문 제안 목록과 같은 10분 문턱을 썼습니다. 10분 미만 체류는 버리지 않고 제안으로 넘겨 사용자가 직접 답하게 했습니다.",
  "배포 관문과 모니터링의 거짓 경보 줄이기":
    "무조건 기다렸다가 다시 확인하면 간단하지만, 검사에 실패한 코드까지 판정이 늦어집니다. 그래서 실행 기록이 하나도 보이지 않을 때만 다시 확인하고, 실패 기록이 있거나 실행 중이면 그것이 답이므로 바로 판정합니다. 감시 알림은 문제가 없는데 오는 알림이 사람으로 하여금 알림을 무시하게 만든다고 보고 한 번 더 확인한 뒤에만 보내며, 재확인 간격(60초)은 점검 주기(5분)보다 짧게 잡아 실행이 겹치지 않게 했습니다.",
  "판정 전에는 AI 판정이 새지 않게":
    "워커가 판정을 빼고 보내게 하는 대신, 원본은 DB에 그대로 저장하고 브라우저로 나가는 길목인 Spring 한 곳에서 가리게 했습니다. 판정을 공개할 때 원본이 필요하고, 워커 쪽에서 실수해도 사용자에게는 새지 않아야 하기 때문입니다.",
  "전시 관람객 100명 동시 접속 대비":
    "새 토론 생성을 뺀 것은 비용 때문만이 아닙니다. 워커의 동시 2개 제한에 먼저 걸려 서버 자체를 측정할 수 없기 때문입니다. 상태 코드만 세면 내용이 틀린 응답도 성공으로 잡히므로 응답 내용을 함께 검사했습니다. 운영 서버가 대상이라 사용자가 없는 새벽에 돌렸고, 100명에서 멈춰 한계점까지는 밀지 않았습니다.",
  "서버가 멈춘 원인은 GC가 아니라 스왑이었다":
    "GC가 의심됐지만 힙 설정부터 바꾸지 않고, 멈춤을 다시 재현해 기록을 맞춰 보는 것을 먼저 했습니다. Full GC는 6번을 모두 합쳐도 8.6초라 한 번에 수십 초 멈추는 것을 설명하지 못했습니다. 그래서 GC가 아니라 스왑 쪽을 고쳤습니다.",
  "같은 데이터면 토론을 다시 돌리지 않기":
    "토론은 1~2분이 걸립니다. 비동기로 처리해도 사용자가 기다리는 시간은 그대로라, 기다릴 일 자체를 줄이는 쪽을 골랐습니다. 10월 22일 장 마감 뒤에 만든 토론과 23일 오전에 만들 토론은 같은 종가 데이터를 쓰므로, 재사용 기준을 '만든 날'이 아니라 '데이터 기준일'로 바꾸면 다음 날 장 마감 전까지 재사용됩니다. 동시 요청은 잠금 대신 DB 유니크 인덱스로 막아, 위반이 나면 먼저 만들어진 토론을 돌려줍니다.",
  "JWT 인증과 Auth 도메인":
    "인증 실패와 인가 실패를 한 가지 오류로 돌려주면 클라이언트가 '다시 로그인'과 '권한 없음'을 구분할 수 없습니다. 그래서 401과 403을 전용 핸들러로 나눴습니다. 로그인만 확인하지 않고 미니앱을 변경하는 API마다 워크스페이스 멤버인지 따로 검증했습니다.",
  "한글 자모 분해 검색":
    "검색할 때마다 이름을 분해하지 않고, 저장할 때 분해해 별도 컬럼에 두었습니다. 조회는 앞부분 일치(prefix LIKE)만 하면 되어 인덱스를 쓸 수 있습니다. 분해한 값이 이름과 어긋나지 않도록 저장·수정 시점에 자동으로 맞춥니다.",
  "정수 픽셀 측정을 서브픽셀로":
    "정렬 기준이 축별 0.5px인데 측정이 정수 픽셀이면 기준 안에 들어왔는지부터 판단할 수 없습니다. 그래서 제어를 손보기 전에 측정 해상도를 먼저 올렸습니다. 실장비에서는 정답 좌표를 알 수 없어, 정답을 아는 합성 이미지로 측정 방법끼리 먼저 비교한 뒤 장비에 올렸습니다.",
  "θ 회전까지 자동으로":
    "회전 서보가 각도가 아니라 방향과 시간으로만 움직여서, 계산한 각도를 그대로 명령할 수 없었습니다. 그래서 펄스당 회전량을 카메라로 직접 재는 도구부터 만들었고, 약 46ms 이하 펄스에는 반응이 없다는 것을 측정으로 확인한 뒤 최소 펄스를 정했습니다. 한 번에 맞추지 않고, 움직인 뒤 다시 재서 보정하는 것을 기준 안에 들어올 때까지 반복합니다.",
  "실장비 프레임으로 YOLO 다시 학습":
    "1,863장을 손으로 라벨링하는 대신, 이미 실장비에서 검증한 규칙 기반 + 서브픽셀 검출로 자동 라벨을 만들었습니다. 0.5초 간격 프레임은 서로 거의 같아서 무작위로 나누면 검증 점수가 부풀려지므로, 학습·검증을 시간 구간 단위로 나눴습니다. 최종 정렬 좌표는 YOLO 박스가 아니라 원본 경계를 다시 재서 정합니다. 모델은 키를 놓치지 않게 하는 역할입니다.",
  "키 두 쌍을 동시에 맞추기":
    "마스크를 올린 채로는 키 간격이 15% 크게 보여 두 쌍의 오차를 동시에 0으로 만들 수 없었습니다. 그래서 실제로 정렬이 이뤄지는 높이, 즉 마스크를 내린 상태에서 재도록 순서를 바꿨습니다. 검출은 YOLO 하나에 의존하지 않고 모양 기반 검색을 함께 두었고, 키가 보이지 않으면 추정해서 움직이지 않고 모터를 멈추게 했습니다.",
};

// What each choice cost, or what it still does not cover. Keyed by case title.
const costs: Record<string, string> = {
  "음성 리뷰 비동기 처리와 완료 알림":
    "처리가 서버 프로세스 안의 백그라운드 작업이라, 서버가 재시작되면 진행 중이던 작업은 사라지고 재시도도 없습니다.",
  "두 글자 검색어가 표 전체를 읽던 문제":
    "인덱스 두 개가 디스크를 61MB 더 씁니다(이름 38MB + 주소 23MB). 가게 표의 GIN 인덱스는 합쳐 약 220MB가 되어, 새 데이터 판본을 적재할 때 그만큼 느려집니다. 한 글자 검색어는 여전히 인덱스를 쓰지 못합니다.",
  "운영 콘솔 2단계 인증과 권한 분리":
    "서버의 비밀키를 바꾸면 운영자 전원이 OTP를 다시 등록해야 하고, 운영 콘솔 계정은 이메일·비밀번호 계정만 쓸 수 있습니다.",
  "신고가 실제 조치로 이어지도록 모더레이션 재설계":
    "앱에 리뷰 댓글과 동선 댓글 화면이 아직 없어, 그 두 가지에는 신고 버튼을 붙이지 못했습니다.",
  "한 번도 작동하지 않던 자동 방문 인증 되살리기":
    "10분 미만의 짧은 방문은 자동으로 인증되지 않아 사용자가 직접 답해야 합니다.",
  "배포 관문과 모니터링의 거짓 경보 줄이기":
    "실제 장애 알림이 최대 1분 늦어지고, 실행 기록이 정말 없을 때는 배포 관문이 60초 더 걸립니다.",
  "약관에 맞지 않던 외부 API 응답 저장 걷어내기":
    "캐시가 없어져, 가까운 위치에서 반복되는 요청도 매번 외부 API를 호출합니다.",
  "같은 데이터면 토론을 다시 돌리지 않기":
    "비용 상한은 잠그지 않았기 때문에, 동시 요청이 몰리면 토론 1~2건만큼 상한을 넘을 수 있습니다.",
  "서버 한 대 운영: 밖으로 여는 문은 하나, 복구는 미리 해 보기":
    "서버가 한 대라 서버가 멈추면 서비스도 멈추고, 백업 파일이 같은 서버에만 있습니다.",
  "한글 자모 분해 검색": "이름을 저장하거나 고칠 때마다 분해한 값을 함께 써야 하고, 컬럼이 하나 늘어납니다.",
  "정수 픽셀 측정을 서브픽셀로":
    "오차는 화면 픽셀로만 쟀습니다. 픽셀을 실제 길이로 바꾸는 교정을 하지 못해 μm 단위 정확도는 말할 수 없습니다.",
  "θ 회전까지 자동으로":
    "키가 겹친 상태에서는 측정이 약 ±2px 튀어, 완료 직전에 맴도는 경우가 있었습니다. 이후 겹침 대응 작업으로 보완했습니다.",
  "키 두 쌍을 동시에 맞추기": "정렬할 때마다 마스크를 내리고 올리는 시간이 각 5초씩 더 듭니다.",
};

// How the numbers were measured. Keyed by case title.
const conds: Record<string, string> = {
  "두 글자 검색어가 표 전체를 읽던 문제":
    "평가 DB 70만 행, 검색어 152건을 같은 코드에서 인덱스만 켜고 꺼서 비교. 1.2초 → 178ms는 운영 DB에서 캐시를 데운 뒤 '블루 보틀' 검색 전체를 실행한 값이고, 3~9초 → 0.5~1초는 서버 로그 기준.",
  "음성 리뷰 비동기 처리와 완료 알림": "음성을 글로 바꾸고 다듬는 AI 처리는 팀원이 맡았고, 저는 접수·상태·알림·보관을 맡았습니다. 처리 시간은 장소 5개, 50~100초 녹음 실측. 운영은 워커 1개라 다중 워커 릴레이는 협업 기능에서 검증된 구조를 그대로 쓴 것.",
  "운영 콘솔 2단계 인증과 권한 분리": "자동 테스트와 로컬 브라우저 확인 기준.",
  "신고가 실제 조치로 이어지도록 모더레이션 재설계":
    "마이그레이션은 옛 표에 신고 3건을 넣고 upgrade → downgrade → upgrade 왕복으로 확인.",
  "한 번도 작동하지 않던 자동 방문 인증 되살리기":
    "end-to-end 테스트는 위치가 한 곳으로 확정된 경우. 후보가 여러 곳이면 사용자 확인 경로로 가며, 실기기 검증은 별도.",
  "배포 관문과 모니터링의 거짓 경보 줄이기": "가짜 gh와 가짜 서버로 재현한 결과.",
  "같은 초에 두 번 갱신하면 뚫리던 토큰 재사용 탐지": "커버리지 분모에서 AI 서비스 연동 파일 2개는 제외한 값.",
  "판정 전에는 AI 판정이 새지 않게": "가짜 워커를 붙인 Testcontainers(PostgreSQL 16) 통합 테스트 기준.",
  "같은 데이터면 토론을 다시 돌리지 않기": "동시 6건 테스트에서 실제로 유니크 위반 경로를 탔음을 로그로 확인.",
  "서버 한 대 운영: 밖으로 여는 문은 하나, 복구는 미리 해 보기": "로컬에서 운영 구성 그대로 띄워 확인.",
  "한글 자모 분해 검색": "응답 시간은 측정하지 않았습니다.",
  "JWT 인증과 Auth 도메인": "PR 기록이 간단해, 테스트 수 같은 수치는 남아 있지 않습니다.",
  "정수 픽셀 측정을 서브픽셀로": "합성 이미지 벤치마크와 2026-10-02 실장비 기록.",
  "θ 회전까지 자동으로": "2026-10-12 실장비에서 θ + XY 전체 정렬 3회.",
  "실장비 프레임으로 YOLO 다시 학습":
    "녹화한 정지 프레임 383장의 오프라인 평가. 자동 라벨의 정답은 규칙 기반 검출 결과.",
  "키 두 쌍을 동시에 맞추기": "2026-11-20 실장비. 쌍별 오차 (+1.8, −0.5)px, (−0.4, +2.4)px.",
};

export type Options = {
  criteria: string[];
  columns: { name: string; chosen?: boolean; cells: { ok: boolean | null; text: string }[] }[];
  note?: string;
};

// Alternatives laid side by side, where the record shows what was compared. Keyed by case title.
const optionTables: Record<string, Options> = {
  "두 글자 검색어가 표 전체를 읽던 문제": {
    criteria: ["드문 이름도 빠른가", "먼 곳의 정답을 놓치지 않는가", "운영 환경을 바꾸지 않는가"],
    columns: [
      {
        name: "기존: 근처부터 찾기 (2km → 5km → 전국)",
        cells: [
          { ok: false, text: "세 단계를 다 돌아 표 전체의 약 8배를 읽음" },
          { ok: false, text: "범위를 제한하면 빠짐" },
          { ok: true, text: "코드만 변경" },
        ],
      },
      {
        name: "별도 검색 서버 (엘라스틱서치 등)",
        cells: [
          { ok: null, text: "시험하지 않음" },
          { ok: null, text: "시험하지 않음" },
          { ok: false, text: "서버 한 대(t3.small)에 메모리 · 운영 · 데이터 동기화 부담" },
        ],
      },
      {
        name: "PostgreSQL 안에서: SQL 함수 + GIN 인덱스",
        chosen: true,
        cells: [
          { ok: true, text: "읽은 블록 p95 115k → 9.4k" },
          { ok: true, text: "전국을 찾고 정렬만 가까운 순" },
          { ok: true, text: "확장 설치 없이 기본 기능만 사용, DROP으로 원복" },
        ],
      },
    ],
  },
  "음성 리뷰 비동기 처리와 완료 알림": {
    criteria: ["앱이 백그라운드로 가도 결과를 받는가", "이미 있는 인프라로 되는가", "서버 워커를 늘려도 되는가"],
    columns: [
      {
        name: "SSE",
        cells: [
          { ok: false, text: "OS가 연결을 끊음 (WebSocket과 같음)" },
          { ok: false, text: "새로 만들어야 하고 Flutter 지원이 빈약" },
          { ok: false, text: "워커 간 전달을 새로 구축해야 함" },
        ],
      },
      {
        name: "폴링만",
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
          { ok: true, text: "끊긴 동안은 폴링이 메움" },
          { ok: true, text: "협업 기능의 채널에 이벤트만 추가" },
          { ok: true, text: "Redis Pub/Sub 릴레이가 이미 검증됨" },
        ],
      },
    ],
  },
};

// "일하는 방식": habits that show across projects, each with where it can be checked.
export const ways = [
  {
    title: "계약 문서를 먼저 쓴다",
    why: "불앤베어는 Spring 서버와 Python AI 워커를 두 사람이 나눠 만들었습니다. 서로의 완성을 기다리지 않으려면 주고받을 형식부터 정해야 했습니다.",
    did: "워커 API 계약 문서 v0.1을 먼저 쓰고, 그 형식대로 동작하는 가짜 워커로 검색 → 토론 → 중계 → 판정 → 공개 흐름을 먼저 완성했습니다. 형식이 바뀔 때마다 버전과 변경 이력을 남겼고, 필요한 변경은 PR 본문에서 이유와 함께 팀원에게 요청했습니다. Keepsa 음성 리뷰에서도 상태값과 오류 응답을 명세로 먼저 정리해 앱 개발자에게 넘겼습니다.",
    proof: "docs/worker-api.md (v0.1 → v0.13)",
    href: "https://github.com/ricky00-dev/bull-and-bear/blob/main/docs/worker-api.md",
  },
  {
    title: "결정은 이유와 함께, 하지 않기로 한 것도 적는다",
    why: "LLM 토론은 1~2분이 걸립니다. 무엇으로 대기 시간을 줄일지 여러 방법이 있었고, 나중에 왜 그렇게 했는지 설명할 수 있어야 했습니다.",
    did: "재사용과 사전 계산, 발언 병렬화 제안, 이벤트 로그 기반 중계, 부하·비용 보호, 서버 분리까지 결정 다섯 건을 문서로 남겼습니다. 토큰 단위 스트리밍을 하지 않는 이유처럼 고르지 않은 것도 함께 적었습니다.",
    proof: "docs/ARCHITECTURE.md (ADR-1 ~ 5)",
    href: "https://github.com/ricky00-dev/bull-and-bear/blob/main/docs/ARCHITECTURE.md",
  },
  {
    title: "테스트가 정말 결함을 잡는지 확인한다",
    why: "통과하는 테스트가 있다는 것과, 그 테스트가 결함을 잡아낸다는 것은 다릅니다.",
    did: "Keepsa 모더레이션에서는 숨김·정지 검사를 일부러 빼서 테스트 4개가 실패하는 것을 확인했습니다. 검색 인덱스는 켰을 때와 껐을 때 결과가 같은지를 테스트로 고정했고, 배포 관문은 가짜 gh로 통과와 차단 두 경우를 모두 재현했습니다.",
    proof: "Keepsa PR #84 · #102 · #106",
  },
  {
    title: "모르는 것은 모른다고 적고, 다시 돌아온다",
    why: "확인하지 못한 것을 덮어 두면 다음 사람도, 나중의 나도 같은 곳에서 다시 막힙니다.",
    did: "부하 테스트에서 6~7초 멈춤의 원인을 찾지 못했을 때 '원인 미확인'으로 문서에 남겼고, 11일 뒤 다시 재현해 원인을 찾았습니다. 그때도 고친 효과를 아직 확인하지 못했다는 한계를 함께 적었습니다.",
    proof: "docs/LOAD-TEST.md",
    href: "https://github.com/ricky00-dev/bull-and-bear/blob/develop/docs/LOAD-TEST.md",
  },
];

// The two cases that the long-form Flagship section replaces when an edition lists both.
export const FLAGSHIP_CASES = ["전시 관람객 100명 동시 접속 대비", "서버가 멈춘 원인은 GC가 아니라 스왑이었다"];

// Keepsa's long-form case, shown by SearchFlagship wherever an edition lists it.
export const SEARCH_FLAGSHIP_CASE = "두 글자 검색어가 표 전체를 읽던 문제";
export const VOICE_FLAGSHIP_CASE = "음성 리뷰 비동기 처리와 완료 알림";

// Cases written for one edition only (the site lists them under "그 밖에 한 일").
const extraCases: Record<string, PrintCase[]> = {
  keepsa: [
    {
      title: "같은 초에 두 번 갱신하면 뚫리던 토큰 재사용 탐지",
      tag: "Security",
      problem:
        "refresh 토큰은 한 번 쓰면 새 토큰으로 바뀌고, 이미 쓴 토큰이 다시 들어오면 세션을 끊는 재사용 탐지가 있었습니다. 그런데 같은 초 안에 두 번 갱신하면 새 토큰이 이전 토큰과 완전히 같아져서 탐지가 되지 않았습니다.",
      why: "토큰 내용이 같아진 것은 발급할 때마다 달라지는 값이 초 단위 시각뿐이었기 때문입니다. access 토큰에는 이미 토큰마다 고유한 ID(jti)가 있었으므로, 같은 방식을 refresh 토큰에도 적용했습니다. 이 결함은 테스트 커버리지를 올리던 중 찾았는데, 그 전에 커버리지 숫자부터 믿을 수 있게 고쳤습니다.",
      solution: [
        "커버리지가 64%로 나오던 원인이 측정 설정이라는 것을 찾았습니다. 비동기 DB 호출과 스레드 실행 뒤의 코드가 '실행 안 됨'으로 잘못 집계되고 있었고, 설정을 고치자 코드 변경 없이 86%가 됐습니다.",
        "실제로 테스트가 비어 있던 파일 저장, 친구 피드, 프로필, 관리자 API의 테스트를 채워 90%로 올렸습니다.",
        "그 과정에서 찾은 토큰 결함은 refresh 토큰에 jti를 넣어 고쳤습니다.",
      ],
      result:
        "재사용 탐지 테스트를 **5회 연속** 다시 돌려 재현되지 않는 것을 확인했습니다. 테스트 **281개**, 커버리지 **64% → 90%**.",
      refs: "PR #30",
      diff: [
        { label: "같은 초에 발급한 refresh 토큰", before: "서로 같음", after: "jti로 구분" },
        { label: "테스트 커버리지", before: "64% (측정 오류 포함)", after: "90%" },
      ],
    },
    {
      title: "약관에 맞지 않던 외부 API 응답 저장 걷어내기",
      tag: "Compliance",
      problem:
        "장소 검색 속도를 위해 카카오 Local API 응답 전체(상호·주소·전화·좌표)를 5분간 서버에 캐시하고 있었습니다. 약관을 확인해 보니 저장이 허용되는 것은 장소 ID와 URL뿐이었습니다.",
      why: "5분짜리 캐시라도 응답을 서버에 남기면 저장이라고 판단해 제거했습니다. 캐시가 없으면 같은 요청마다 외부 API를 호출하게 되지만, 호출량이 문제가 되면 캐시를 되살릴 것이 아니라 공공데이터 기반 경로를 넓히는 것이 맞다고 정리했습니다. 이미 쌓인 장소 191곳은 처음에 '행은 남기고 값만 교체'로 방향을 잡았습니다. 지우면 연결된 리뷰·방문 인증·저장이 함께 사라지기 때문입니다. 조사해 보니 출시 전이라 연결된 사용자 콘텐츠가 사실상 없어 삭제로 바꿨고, 삭제는 되돌릴 수 없으므로 지우기 전에 대상과 딸린 콘텐츠 수를 먼저 세어 보여 주게 했습니다.",
      solution: [
        "두 조회 API에서 응답 캐시를 걷어냈습니다. 화면 동작과 장애 시 DB 대체 경로는 그대로입니다.",
        "신규 저장은 설정으로 막고, 그 전에 쌓인 데이터를 정리하는 스크립트를 만들었습니다. 기본 실행은 조사만 하고, 확인한 뒤 옵션을 줘야 삭제합니다.",
        "공공데이터로 대체된 장소는 삭제 대상에서 제외하고, 이 구분을 테스트로 고정했습니다.",
      ],
      result:
        "응답 캐시를 제거한 뒤에도 기존 테스트가 모두 통과했고, 정리 스크립트가 대상만 지우는 것을 테스트로 확인했습니다. 기술적으로 가능한 것과 해도 되는 것을 구분하는 계기가 됐습니다.",
      refs: "PR #49 · #55",
      diff: [{ label: "외부 API 응답 서버 저장", before: "5분 캐시", after: "저장 안 함" }],
    },
  ],
  "bull-and-bear": [
    {
      title: "서버 한 대 운영: 밖으로 여는 문은 하나, 복구는 미리 해 보기",
      tag: "Infra",
      problem:
        "전시에서 쓸 서비스를 EC2 한 대에 올려야 했습니다. 설치형 웹앱(PWA)은 HTTPS에서만 동작하고, 서버가 한 대라 데이터가 날아가면 되살릴 방법이 필요했습니다.",
      why: "웹과 API를 같은 출처에 두어 CORS 설정 자체가 필요 없게 했고, 외부에는 프록시(Caddy)만 열어 API 서버와 DB는 내부 네트워크에서만 접근하게 했습니다. 감시용 헬스 체크는 컨테이너 헬스 체크와 분리했습니다. AI 워커가 실패했다는 이유로 API 컨테이너의 기동 순서까지 영향받으면 안 되기 때문입니다. 백업은 받아 두는 것으로 끝내지 않고 실제로 복구해 봤습니다.",
      solution: [
        "Docker Compose로 Caddy, Spring, PostgreSQL, 워커를 구성하고 80/443만 외부에 열었습니다. 인증서는 Caddy가 자동으로 발급·갱신하고, 관리용 경로(/actuator)는 외부에서 막았습니다. 컨테이너는 비루트 사용자로 실행합니다.",
        "DB 연결, 워커 상태, 그날 예정된 작업이 빠졌는지를 확인하는 /healthz를 두고 문제가 있으면 503을 주게 했습니다.",
        "매일 DB를 덤프해 14일 보관하고, 확인을 받은 뒤 API를 멈추고 복구한 다음 다시 켜는 복구 스크립트를 만들었습니다.",
      ],
      result:
        "운영 구성 그대로 띄워 외부에서 /actuator가 **404**인 것을 확인했고, 백업 뒤 데이터를 바꾸고 복구해 원래 값으로 돌아오는 것을 확인했습니다.",
      refs: "PR #10 · #31",
      diff: [
        { label: "외부에 열린 포트", before: "-", after: "80 · 443 (Caddy)" },
        { label: "백업", before: "받기만 함", after: "복구까지 확인" },
      ],
    },
  ],
};

export type Variant = {
  slug: string;
  file: string;
  role: string;
  lead: [string, string, string];
  intro: string;
  highlights: { value: string; label: string }[];
  full: { project: string; cases: string[] }[];
  brief: string[];
  core: { group: string; items: string }[];
  used: string;
  // "그 밖에 한 일" items containing one of these words are listed first.
  alsoFirst: string[];
};

export const variants: Variant[] = [
  {
    slug: "backend",
    file: "조성빈_포트폴리오_백엔드.pdf",
    role: "Backend Engineer",
    lead: ["재현하고, 비교하고, ", "숫자로 확인", "합니다."],
    intro:
      "Spring Boot와 FastAPI로 API를 만들고, 운영 서버에 올려 직접 운영했습니다. 문제를 만나면 먼저 재현하고, 방법을 비교해 고른 뒤, 고친 결과를 테스트와 측정값으로 남깁니다. 위치 기반 서비스 Keepsa에 원년멤버로 합류해 백엔드를 맡고 있고, 졸업 전시 프로젝트 불앤베어로 캡스톤 페스티벌 장려상을 받았습니다.",
    highlights: [
      { value: "p95 0.48s", label: "운영 서버 동시 100명 부하 테스트 (불앤베어)" },
      { value: "1.2s → 178ms", label: "두 글자 검색 응답 (Keepsa 운영)" },
      { value: "TOTP 2FA", label: "운영 콘솔 2단계 인증 직접 구현 (Keepsa)" },
    ],
    full: [
      {
        project: "bull-and-bear",
        cases: [
          "전시 관람객 100명 동시 접속 대비",
          "서버가 멈춘 원인은 GC가 아니라 스왑이었다",
          "판정 전에는 AI 판정이 새지 않게",
          "같은 데이터면 토론을 다시 돌리지 않기",
        ],
      },
      {
        project: "keepsa",
        cases: [
          "두 글자 검색어가 표 전체를 읽던 문제",
          "음성 리뷰 비동기 처리와 완료 알림",
          "운영 콘솔 2단계 인증과 권한 분리",
          "신고가 실제 조치로 이어지도록 모더레이션 재설계",
        ],
      },
      { project: "union", cases: ["한글 자모 분해 검색", "JWT 인증과 Auth 도메인"] },
    ],
    brief: ["mask-aligner"],
    core: [
      { group: "Backend", items: "Java · Spring Boot · JPA, Python · FastAPI · SQLAlchemy" },
      { group: "Data", items: "PostgreSQL, Redis" },
      { group: "Infra", items: "Docker, GitHub Actions, AWS EC2" },
      { group: "Test", items: "Pytest, JUnit · Testcontainers, k6" },
    ],
    used: "React · TypeScript · Next.js, Flutter, Nginx · Caddy, SSE · WebSocket, FCM, S3 · GCS, OpenCV · YOLO, Arduino",
    alsoFirst: ["N+1", "초성", "동시", "전수 조사", "스케줄러", "CI"],
  },
  {
    slug: "security",
    file: "조성빈_포트폴리오_인프라보안.pdf",
    role: "IT Infra · Security",
    lead: ["만든 서비스를 직접 운영하며 ", "인증 · 권한 · 배포 · 장애 대응", "을 다뤘습니다."],
    intro:
      "운영 콘솔 2단계 인증과 권한 분리, 운영 조치 기록, 토큰 재사용 탐지 결함 수정처럼 계정과 접근을 지키는 일을 했습니다. 서버는 EC2 배포부터 헬스 체크, 백업·복구, 부하 테스트, 장애 원인 추적까지 직접 운영했습니다. 외부 API 약관을 검토해 맞지 않는 데이터 저장을 걷어낸 경험도 있습니다. 정보처리기사와 SQLD를 취득했습니다.",
    highlights: [
      { value: "TOTP 2FA", label: "운영 콘솔 2단계 인증 · 권한 분리 · 운영 기록" },
      { value: "p95 0.48s", label: "운영 서버 동시 100명 부하 테스트" },
      { value: "정보처리기사", label: "2026.12 취득 · SQLD 보유" },
    ],
    full: [
      {
        project: "keepsa",
        cases: [
          "운영 콘솔 2단계 인증과 권한 분리",
          "같은 초에 두 번 갱신하면 뚫리던 토큰 재사용 탐지",
          "배포 관문과 모니터링의 거짓 경보 줄이기",
          "약관에 맞지 않던 외부 API 응답 저장 걷어내기",
        ],
      },
      {
        project: "bull-and-bear",
        cases: [
          "서버 한 대 운영: 밖으로 여는 문은 하나, 복구는 미리 해 보기",
          "전시 관람객 100명 동시 접속 대비",
          "서버가 멈춘 원인은 GC가 아니라 스왑이었다",
        ],
      },
      { project: "union", cases: ["JWT 인증과 Auth 도메인"] },
    ],
    brief: ["mask-aligner"],
    core: [
      { group: "인증 · 보안", items: "JWT, TOTP 2단계 인증(RFC 6238), Spring Security, 권한 분리 · 운영 기록" },
      { group: "인프라 · 운영", items: "AWS EC2(Ubuntu), Docker Compose, Nginx · Caddy(TLS), GitHub Actions" },
      { group: "점검 · 측정", items: "헬스 체크, 백업 · 복구 스크립트, k6 부하 테스트, vmstat · jstat" },
      { group: "Data", items: "PostgreSQL, Redis" },
    ],
    used: "Java · Spring Boot, Python · FastAPI, React · TypeScript, Flutter, S3 · GCS, FCM, OpenCV · YOLO, Arduino",
    alsoFirst: ["비밀번호", "인증서", "개인정보", "헬스 체크", "CORS", "CI", "운영 장애", "관리자", "대학 이메일", "TestFlight"],
  },
  {
    slug: "equipment",
    file: "조성빈_포트폴리오_장비.pdf",
    role: "Vision · Equipment Software",
    lead: ["카메라로 재고 모터로 맞추는 장비 소프트웨어를 ", "실장비에서 검증", "했습니다."],
    intro:
      "웨이퍼와 마스크의 정렬 키를 카메라로 재고, 그 오차를 모터 명령으로 바꿔 자동 정렬하는 장비 소프트웨어를 만들어 캡스톤디자인 경진대회 은상을 받았습니다. 측정, 제어, 펌웨어, 운전 화면을 함께 만들고 결과를 실장비에서 수치로 확인했습니다. 서버 개발에서도 같은 방식으로 일해, 부하 테스트 중 서버가 멈추는 원인을 기록으로 추적해 찾았습니다.",
    highlights: [
      { value: "132px → 0.37px", label: "실장비 X·Y 정렬 오차 (Mask Aligner)" },
      { value: "27.4% → 97.7%", label: "실장비 영상 키 인식률" },
      { value: "은상", label: "2026 캡스톤디자인 경진대회" },
    ],
    full: [
      {
        project: "mask-aligner",
        cases: [
          "정수 픽셀 측정을 서브픽셀로",
          "θ 회전까지 자동으로",
          "실장비 프레임으로 YOLO 다시 학습",
          "키 두 쌍을 동시에 맞추기",
        ],
      },
      {
        project: "bull-and-bear",
        cases: ["전시 관람객 100명 동시 접속 대비", "서버가 멈춘 원인은 GC가 아니라 스왑이었다"],
      },
      {
        project: "keepsa",
        cases: ["두 글자 검색어가 표 전체를 읽던 문제", "한 번도 작동하지 않던 자동 방문 인증 되살리기"],
      },
    ],
    brief: ["union"],
    core: [
      { group: "Vision", items: "Python, OpenCV, NumPy, 서브픽셀 경계 측정" },
      { group: "AI", items: "YOLO 파인튜닝, SAM2, PyTorch" },
      { group: "제어 · 펌웨어", items: "Arduino C++(Mega), pySerial, 스텝 모터 · 서보 제어" },
      { group: "검증", items: "가상 장비 시뮬레이터, 합성 이미지 벤치마크" },
    ],
    used: "Java · Spring Boot, FastAPI, PostgreSQL · Redis, Docker · AWS EC2, React · TypeScript, Flutter",
    alsoFirst: ["시뮬레이터", "보정", "펌웨어", "HMI", "카메라"],
  },
];

export const getVariant = (slug: string) => variants.find((v) => v.slug === slug);

export function resolve(v: Variant): {
  full: { p: Project; cases: PrintCase[]; rest: string[] }[];
  brief: Project[];
} {
  const find = (slug: string) => {
    const p = projects.find((x) => x.slug === slug);
    if (!p) throw new Error(`variants.ts: unknown project "${slug}"`);
    return p;
  };
  const full = v.full.map(({ project, cases }) => {
    const p = find(project);
    const pool: PrintCase[] = [...p.cases, ...(extraCases[project] ?? [])];
    const picked = cases.map((title) => {
      const c = pool.find((x) => x.title === title);
      if (!c) throw new Error(`variants.ts: no case "${title}" in ${project}`);
      return { ...c, why: c.why ?? whys[title], cost: costs[title], cond: conds[title], options: optionTables[title] };
    });
    // Everything not written up in full, most relevant first. A stable sort keeps the source order otherwise.
    const others = [
      ...p.cases.filter((c) => !cases.includes(c.title)).map((c) => `${c.title} (${c.refs})`),
      ...p.alsoDid,
    ];
    const rank = (s: string) => (v.alsoFirst.some((k) => s.includes(k)) ? 0 : 1);
    const rest = others
      .map((s, i) => ({ s, i }))
      .sort((a, b) => rank(a.s) - rank(b.s) || a.i - b.i)
      .map((x) => x.s);
    return { p, cases: picked, rest };
  });
  return { full, brief: v.brief.map(find) };
}
