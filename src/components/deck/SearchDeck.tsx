// Keepsa · 두 글자 검색: two-character search terms that read the whole shop table, one decision per page.
// Facts are the same as components/longform/SearchCase.tsx (design note 2026-10-06, PR #102, #107, #109 – #112, #118).
import { Bars, BeforeAfter, Bullets, Card, Compare, Flow, Node, Panel, Rows, Slide, Steps } from "./kit";

const K = "두 글자 검색";

const OWNERSHIP =
  "검색 엔진 본체와 평가 세트, 기존 '근처부터 찾기'는 팀원이 만든 것이고, 저는 그 위에 두 글자·초성·자동완성 인덱스와 검색어 이해 기능을 더했습니다.";

export function SearchDeck() {
  return (
    <>
      <Slide
        kicker={K}
        title="두 글자가 표 전체를 읽은 이유"
        hero={{ value: "3~9초", label: "'블루 보틀' 검색 (운영, 서버 로그)" }}
        lead="드문 이름을 검색하면 운영에서 3~9초가 걸렸습니다. 평가 검색어 152개 중 39개가 가게 표 전체를 읽고 있었습니다."
        closing="근처부터 찾는 방식은 흔한 검색어만 빨라지고, 드문 이름은 결국 전국을 읽었습니다."
        cond={<>운영 서버 한 대(EC2 t3.small), 공공데이터 가게 70만 곳. {OWNERSHIP} PR #102 · #107 · #109 – #112 · #118.</>}
      >
        <Panel label="왜 통째로 읽었나">
          <Flow
            items={[
              { name: "두 글자 검색어", note: <span className="font-mono">%블루%</span> },
              { name: "이름 인덱스 (pg_trgm)", note: "세 글자 조각으로 쪼개 둠. 두 글자에서는 조각이 하나도 나오지 않음", grow: 1.6 },
              { name: "인덱스를 쓸 수 없음", note: "가게 70만 곳을 통째로 읽음", tone: "bad", grow: 1.2 },
            ]}
          />
        </Panel>
        <Panel label="먼저 들어가 있던 방식: 내 주변 2km → 5km → 전국 (팀원 구현)">
          <div className="grid grid-cols-2 gap-2.5">
            <Node name="흔한 말 ('카페')" note="가까운 곳에서 금방 채워져 빨라졌습니다." tone="other" />
            <Node name="드문 이름 ('블루 보틀')" note="세 단계를 모두 돌고 결국 전국을 읽었습니다. 표 전체의 약 8배를 읽었습니다." tone="other" />
          </div>
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="방법 세 가지 비교"
        lead="근처부터 찾으면 먼 곳의 정답을 놓치거나 결국 전국을 다 읽습니다. 아래 세 기준을 모두 채우는 방법을 찾았습니다."
        closing="검색 범위를 좁히는 대신 결과는 그대로 두고 읽는 양만 줄이는 방법을 골랐습니다."
        cond="별도 검색 서버는 시험하지 않았습니다. 기존 '근처부터 찾기'는 팀원이 만든 것입니다."
      >
        <Panel label="방법 비교">
          <Compare
            columns={["기존: 근처부터 찾기", "별도 검색 서버 (엘라스틱서치 등)", "PostgreSQL 두 글자 인덱스"]}
            chosen={2}
            rows={[
              {
                criterion: "드문 이름도 빠른가",
                cells: ["✕ 세 단계를 다 돌아 표 전체의 약 8배를 읽음", "– 시험하지 않음", "✓ 읽은 블록 p95 11.5만 → 9,400"],
              },
              {
                criterion: "먼 곳의 정답을 놓치지 않는가",
                cells: ["✕ 범위를 제한하면 빠짐", "– 시험하지 않음", "✓ 전국을 찾고 정렬만 가까운 순"],
              },
              {
                criterion: "서버 한 대로 운영할 수 있는가",
                cells: ["✓ 코드만 변경", "✕ t3.small 한 대에 메모리 · 운영 · 데이터 동기화 부담", "✓ 확장 설치 없이 기본 기능만 사용"],
              },
            ]}
          />
        </Panel>
        <Panel label="고른 방법">
          <Bullets
            items={[
              <><span className="font-semibold text-fg">범위는 제한하지 않음.</span> 두 글자 조각을 돌려주는 SQL 함수에 GIN 인덱스를 걸어 후보만 좁혔습니다.</>,
              <><span className="font-semibold text-fg">결과는 그대로.</span> 기존 검색 조건은 그대로 두어 결과가 달라지지 않습니다.</>,
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="무엇으로 재고, 어디서 합격인가"
        hero={{ value: "152개", label: "고정 검색어 (기본 116 + 튜닝에 쓰지 않은 36)" }}
        lead="손으로 몇 개 쳐 보는 것은 운에 좌우됩니다. 바꾸기 전에 무엇으로 잴지와 합격선을 먼저 정했습니다."
        closing="합격선은 나빠진 검색 0개입니다. 매 변경을 같은 검색어 152개로 쟀습니다."
        cond="평가 세트는 팀원이 만든 것입니다."
      >
        <Panel label="변경 한 건이 들어가는 절차">
          <Flow
            items={[
              { name: "변경 한 건" },
              { name: "같은 검색어 152개로 측정", note: "1위 정답 수와 읽은 블록 수", grow: 1.4 },
              { name: "나빠진 검색 0개", note: "이때만 넣었습니다.", tone: "dark" },
            ]}
          />
        </Panel>
        <Panel label="세 가지 기준">
          <Rows
            items={[
              {
                k: "품질",
                v: (
                  <>
                    <span className="text-fg">고정 검색어 152개의 1위 정답 수.</span> 36개는 평가 세트에만 맞춘 개선을 걸러 내려고 따로 뒀습니다.
                  </>
                ),
              },
              {
                k: "속도 (로컬)",
                v: (
                  <>
                    <span className="text-fg">운영과 같은 70만 곳에서 검색 한 번이 읽은 블록 수.</span> 로컬은 시간이 운영과 다르지만 읽은 양은 환경과 무관합니다.
                  </>
                ),
              },
              {
                k: "속도 (운영)",
                v: (
                  <>
                    <span className="text-fg">운영 DB 실행 계획(읽기 전용)과 서버 로그의 단계별 시간.</span> 로컬에서 보이지 않던 문제가 운영에서만 드러났습니다.
                  </>
                ),
              },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="읽는 양과 시간의 변화"
        hero={{ before: "39개", value: "2개", label: "표 전체를 읽는 검색 (152개 중)" }}
        lead="근처로 좁히지 않고 전국을 인덱스로 찾은 뒤 정렬만 가까운 순으로 했습니다. 같은 검색어 152개로 인덱스 전과 후를 비교했습니다."
        results={[
          { value: "0.5~1초", label: "'블루 보틀' 검색 (운영, 서버 로그). 전 3~9초" },
          { value: "107 / 29", label: "1위 정답 (기본 116 / 처음 보는 36). 전 105 / 28" },
          { value: "0개", label: "나빠진 검색" },
        ]}
        closing="나빠진 검색 없이 읽는 양을 줄였습니다."
        cond="블록 수는 로컬 평가 DB에서 같은 코드로 인덱스만 켜고 꺼서 비교했고, 운영 시간은 실행 계획(캐시를 데운 뒤)과 서버 로그 기준입니다. 1위 정답 수의 개선은 검색어 이해 기능(초성, 자동완성, 상권명, 역 이름, 한영 자판 변환)의 효과입니다."
      >
        <Panel label="검색 한 번이 읽은 블록 수 (로컬 평가 DB)">
          <Bars
            items={[
              { label: "p95, 인덱스 전", value: 115000, display: "11.5만", tone: "bad" },
              { label: "p95, 인덱스 후", value: 9400, display: "9,400", tone: "good" },
              { label: "'쉑쉑', 인덱스 전", value: 147000, display: "14.7만", tone: "bad" },
              { label: "'쉑쉑', 인덱스 후", value: 17, display: "17", tone: "good" },
            ]}
            unit="막대 길이는 읽은 블록 수에 비례합니다."
          />
        </Panel>
        <Panel label="'카페' 전국 이름 조회 시간 (운영)">
          <Bars
            items={[
              { label: "인덱스 전", value: 2.1, display: "2.1초", tone: "bad" },
              { label: "인덱스 후", value: 0.05, display: "0.05초", tone: "good" },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="운영에서만 드러난 것"
        lead="로컬 평가를 통과한 뒤에도 운영에서만 보이는 문제가 세 가지 있었습니다. 운영 DB 실행 계획과 배포 직후의 검색 결과에서 찾았습니다."
        closing="평가 세트가 잡지 못한 문제는 운영에서 확인하고 고쳤습니다."
      >
        <Panel label="진행 순서">
          <Steps
            items={[
              { when: "9.30", title: "기존 방식 (팀원 구현)", note: "내 주변 2km → 5km → 전국. 드문 이름은 3~9초" },
              { when: "10.01", title: "원인 측정", note: "152개 중 39개가 가게 표 전체를 읽고 있었음" },
              { when: "10.01", title: "두 글자 인덱스", note: "전국을 인덱스로 찾은 뒤 정렬만 가까운 순" },
              { when: "10.02", title: "운영", note: "운영 DB에서만 인덱스가 섞여 읽히는 문제를 찾아 수정", point: true },
              { when: "10.02 ~", title: "검색어 이해", note: "초성, 자동완성, 상권명, 역 이름, 한영 자판 변환 추가" },
            ]}
          />
        </Panel>
        <div className="grid grid-cols-3 gap-3">
          <Card title="인덱스 섞임">
            이름 인덱스로 2곳까지 좁혀졌는데도 운영 DB는 판본 번호 인덱스까지 함께 읽었습니다.
            <span className="mt-1.5 block font-mono font-semibold text-fg">&apos;스벅&apos; 50~150ms → 15ms</span>
          </Card>
          <Card title="평가 세트의 빈칸">
            배포 직후 &apos;성수 술집&apos;에 빵집이 먼저 나왔습니다. 평가 DB에는 사용자가 등록한 장소가 없어 잡지 못했습니다. 원본 업종으로 판정하게 고쳤습니다.
          </Card>
          <Card title="뺐다가 되돌린 것">
            느린 오타·줄임말 단계를 통째로 건너뛰자 &apos;백다방&apos; → 빽다방 같은 정답을 잃었습니다. 이름에 그대로 나온 단어만 건너뛰게 좁혔습니다.
          </Card>
        </div>
      </Slide>

      <Slide
        kicker={K}
        title="배포와 되돌리기"
        lead="70만 행 인덱스는 서비스를 멈추지 않고 따로 만듭니다. 코드와 인덱스 중 무엇이 먼저 나가도 검색이 되어야 했습니다."
        closing="결과를 바꾸지 않는 길을 고르고, 무엇으로 잴지와 합격선을 먼저 정한 뒤 그 안에서만 바꿨습니다."
        cond={OWNERSHIP}
      >
        <Panel label="검색 직전에 인덱스가 있는지 묻고 5분간 기억">
          <div className="grid grid-cols-2 gap-2.5">
            <Node name="인덱스가 있으면" note="새 경로로 찾습니다." tone="mine" />
            <Node name="인덱스가 없으면" note="기존 방식으로 찾습니다. 인덱스만 지워도 5분 안에 예전 방식으로 돌아갑니다." />
          </div>
          <div className="mt-4">
            <BeforeAfter
              rows={[
                { k: "코드와 인덱스의 배포 순서", a: "맞춰야 함", b: "무관" },
                { k: "문제가 생기면", a: "코드 롤백", b: "인덱스만 삭제" },
              ]}
            />
          </div>
        </Panel>
        <Panel label="대가와 한계">
          <Bars
            items={[
              { label: "'카페', 예전", value: 1.5, display: "1.5초", tone: "plain" },
              { label: "'카페', 캐시가 식었을 때", value: 3.1, display: "3.1초", note: "인덱스를 만든 직후", tone: "bad" },
              { label: "'카페', 데운 뒤", value: 0.048, display: "48ms", tone: "good" },
            ]}
          />
          <div className="mt-4">
            <Bullets
              items={[
                "인덱스 두 개가 디스크 61MB를 더 씁니다. 가게 표의 GIN 인덱스는 합쳐 약 220MB라(운영 여유 3GB대) 붙일 때마다 여유를 확인했고, 새 데이터 적재가 그만큼 느려집니다.",
                "초성 검색은 두 글자면 7초가 걸려 세 글자부터 받습니다. 한 글자 검색어는 여전히 인덱스를 쓰지 못합니다.",
              ]}
            />
          </div>
        </Panel>
      </Slide>
    </>
  );
}
