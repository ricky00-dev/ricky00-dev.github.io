import { Diff } from "@/components/Diff";

// Keepsa's long-form case: two-character search terms that read the whole shop table.
// Figures come from the team's design note (2026-10-06) and the repository worklog (PR #102 – #112).

const timeline = [
  { when: "9.30", title: "기존 방식", body: "내 주변 2km → 5km → 전국. 흔한 검색어만 빨라지고 드문 이름은 3~9초" },
  { when: "10.01", title: "원인 측정", body: "평가 검색어 152개 중 39개가 가게 표 전체를 읽고 있었음" },
  { when: "10.01", title: "두 글자 인덱스", body: "근처로 좁히지 않고 전국을 인덱스로 찾은 뒤 정렬만 가까운 순" },
  { when: "10.02", title: "운영에서 드러난 것", body: "운영 DB에서만 인덱스가 섞여 읽히는 문제를 찾아 수정" },
  { when: "10.02 ~", title: "검색어 이해", body: "초성, 자동완성, 상권명, 역 이름, 한영 자판 변환 추가" },
];

const options = {
  criteria: ["드문 이름도 빠른가", "먼 곳의 정답을 놓치지 않는가", "서버 한 대로 운영할 수 있는가"],
  columns: [
    {
      name: "기존: 근처부터 찾기",
      chosen: false,
      cells: [
        { ok: false, text: "세 단계를 다 돌아 표 전체의 약 8배를 읽음" },
        { ok: false, text: "범위를 제한하면 빠짐" },
        { ok: true, text: "코드만 변경" },
      ],
    },
    {
      name: "별도 검색 서버 (엘라스틱서치 등)",
      chosen: false,
      cells: [
        { ok: null, text: "시험하지 않음" },
        { ok: null, text: "시험하지 않음" },
        { ok: false, text: "t3.small 한 대에 메모리 · 운영 · 데이터 동기화 부담" },
      ],
    },
    {
      name: "PostgreSQL 두 글자 인덱스",
      chosen: true,
      cells: [
        { ok: true, text: "읽은 블록 p95 11.5만 → 9,400" },
        { ok: true, text: "전국을 찾고 정렬만 가까운 순" },
        { ok: true, text: "확장 설치 없이 기본 기능만 사용" },
      ],
    },
  ],
};

const gates = [
  {
    k: "품질",
    how: "고정 검색어 152개(기본 116 + 튜닝에 쓰지 않은 36)의 1위 정답 수. 나빠진 검색 0개가 합격선",
    why: "손으로 몇 개 쳐 보는 것은 운에 좌우됩니다. 36개는 평가 세트에만 맞춘 개선을 걸러 내려고 따로 뒀습니다.",
  },
  {
    k: "속도 (로컬)",
    how: "운영과 같은 70만 곳 데이터에서 검색 한 번이 읽은 블록 수",
    why: "로컬은 데이터가 모두 메모리에 있어 시간이 운영과 다릅니다. 읽은 양은 환경과 무관합니다.",
  },
  {
    k: "속도 (운영)",
    how: "운영 DB 실행 계획(읽기 전용)과 서버 로그의 단계별 시간",
    why: "사용자가 겪는 것은 운영 시간이고, 로컬에서 보이지 않던 문제가 운영에서만 드러났습니다.",
  },
];

const results = [
  { k: "표 전체를 읽는 검색 (152개 중)", a: "39개", b: "2개" },
  { k: "검색당 읽은 블록 p95", a: "11.5만", b: "9,400" },
  { k: "'쉑쉑'이 읽은 블록", a: "14.7만", b: "17" },
  { k: "'카페' 전국 이름 조회 (운영)", a: "2.1초", b: "0.05초" },
  { k: "'블루 보틀' 검색 (운영, 서버 로그)", a: "3~9초", b: "0.5~1초" },
  { k: "1위 정답 (기본 116 / 처음 보는 36)", a: "105 / 28", b: "107 / 29" },
  { k: "나빠진 검색", a: "-", b: "0개" },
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

export function SearchFlagship() {
  return (
    <div className="space-y-3">
      <div className="break-inside-avoid">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-[14pt] font-bold">두 글자 검색어가 가게 70만 곳을 통째로 읽던 문제</h3>
          <span className="shrink-0 font-mono text-[8pt] text-faint">PR #102 · #107 · #109 – #112 · #118</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <div className="border-r-2 border-fg pr-4">
            <div className="text-[20pt] leading-none font-bold whitespace-nowrap">39 → 2개</div>
            <div className="mt-1 text-[8pt] text-faint">표 전체를 읽는 검색</div>
          </div>
          <p className="text-[10.5pt]">
            &apos;블루 보틀&apos;처럼 드문 이름을 검색하면 운영에서 3~9초가 걸렸습니다. 검색 범위를 좁히는 대신{" "}
            <span className="font-semibold">결과는 그대로 두고 읽는 양만 줄이는</span> 방법을 골랐고, 매 변경을 같은 검색어 152개로 재서
            나빠진 검색이 없을 때만 넣었습니다.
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

      <Box title="1. 왜 통째로 읽었나">
        <p className="text-muted">
          이름 인덱스(pg_trgm)는 문자열을 세 글자 조각으로 쪼개 둡니다. 검색어가 두 글자면(<span className="font-mono">%블루%</span>)
          연속된 세 글자 조각이 하나도 나오지 않아 인덱스를 쓸 수 없습니다. 먼저 들어가 있던 &apos;내 주변 2km → 5km → 전국&apos; 방식은
          &apos;카페&apos;처럼 흔한 말은 가까운 곳에서 금방 채워져 빨라졌지만, 드문 이름은 세 단계를 모두 돌고 결국 전국을 읽었습니다.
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
          근처부터 찾으면 먼 곳의 정답을 놓치거나 결국 전국을 다 읽습니다. 그래서 범위는 제한하지 않고, 두 글자 조각을 돌려주는 SQL
          함수에 GIN 인덱스를 걸어 후보만 좁혔습니다. 기존 검색 조건은 그대로 두어 결과가 달라지지 않습니다.
        </p>
      </Box>

      <Box title="3. 무엇으로 재고, 어디서 합격인가">
        <div className="space-y-1.5">
          {gates.map((g) => (
            <div key={g.k} className="grid grid-cols-[22mm_1fr_1fr] gap-3 border-t border-line pt-1.5 text-[8.5pt] leading-[1.45] first:border-t-0 first:pt-0">
              <span className="font-semibold">{g.k}</span>
              <span>{g.how}</span>
              <span className="text-muted">{g.why}</span>
            </div>
          ))}
        </div>
      </Box>

      <div className="grid grid-cols-[1fr_72mm] gap-3">
        <Box title="4. 결과">
          <table className="w-full text-[8.5pt]">
            <thead>
              <tr className="text-faint">
                <th className="pb-1 text-left font-normal" />
                <th className="pb-1 text-right font-normal">전</th>
                <th className="pb-1 text-right font-normal">후</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.k} className="border-t border-line">
                  <td className="py-[3px] text-muted">{r.k}</td>
                  <td className="py-[3px] text-right font-mono">{r.a}</td>
                  <td className="py-[3px] text-right font-mono font-semibold text-accent">{r.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Box>
        <Box title="5. 운영에서만 드러난 것">
          <ul className="space-y-1.5 text-[8.5pt] leading-[1.5]">
            <li>
              <span className="font-semibold">인덱스 섞임.</span> 이름 인덱스로 2곳까지 좁혀졌는데도 운영 DB는 판본 번호 인덱스까지 함께
              읽었습니다. 섞지 않게 고쳐 &apos;스벅&apos; 50~150ms → 15ms.
            </li>
            <li>
              <span className="font-semibold">평가 세트의 빈칸.</span> 배포 직후 &apos;성수 술집&apos;에 빵집이 먼저 나왔습니다. 평가 DB에는
              사용자가 등록한 장소가 없어 잡지 못한 경우였고, 원본 업종으로 판정하게 고쳤습니다.
            </li>
            <li>
              <span className="font-semibold">뺐다가 되돌린 것.</span> 느린 오타·줄임말 단계를 통째로 건너뛰자 &apos;백다방&apos; → 빽다방
              같은 정답을 잃었습니다. 이름에 그대로 나온 단어만 건너뛰게 좁혔습니다.
            </li>
          </ul>
        </Box>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Box title="6. 배포와 되돌리기">
          <Diff
            compact
            rows={[
              { label: "코드와 인덱스의 배포 순서", before: "맞춰야 함", after: "무관" },
              { label: "문제가 생기면", before: "코드 롤백", after: "인덱스만 삭제" },
            ]}
          />
          <p className="mt-2 text-[8.5pt] leading-[1.5] text-muted">
            70만 행 인덱스는 서비스를 멈추지 않고 따로 만듭니다. 검색 직전에 인덱스가 있는지 묻고 5분간 기억해, 있으면 새 경로로 없으면
            기존 방식으로 찾습니다. 인덱스만 지워도 5분 안에 예전 방식으로 돌아갑니다.
          </p>
        </Box>
        <Box title="대가와 한계">
          <ul className="space-y-1 text-[8.5pt] leading-[1.5]">
            {[
              "인덱스 두 개가 디스크 61MB를 더 씁니다. 가게 표의 GIN 인덱스는 합쳐 약 220MB라(운영 여유 3GB대), 붙일 때마다 여유를 확인했고 새 데이터를 적재할 때 그만큼 느려집니다.",
              "인덱스를 만든 직후처럼 캐시가 식어 있으면 '카페'가 3.1초로 예전(1.5초)보다 느렸습니다. 데운 뒤 48ms입니다.",
              "초성 검색은 두 글자면 7초가 걸려 세 글자부터 받습니다. 한 글자 검색어는 여전히 인덱스를 쓰지 못합니다.",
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
          범위를 좁혀 빠르게 만드는 길 대신, 결과를 바꾸지 않는 길을 골랐습니다. 무엇으로 잴지와 합격선을 먼저 정하고 그 안에서만 바꿨습니다.
        </p>
        <p className="mt-1.5 text-[8pt] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>운영 서버 한 대(EC2 t3.small), 공공데이터 가게 70만 곳. 블록 수는 로컬
          평가 DB에서 같은 코드로 인덱스만 켜고 꺼서 비교했고, 운영 시간은 실행 계획(캐시를 데운 뒤)과 서버 로그 기준입니다. 검색
          엔진 본체와 평가 세트, 기존 &apos;근처부터 찾기&apos;는 팀원이 만든 것이고, 저는 그 위에 두 글자·초성·자동완성 인덱스와 검색어
          이해 기능을 더했습니다. 1위 정답 수의 개선은 검색어 이해 기능의 효과입니다.
        </p>
      </div>
    </div>
  );
}
