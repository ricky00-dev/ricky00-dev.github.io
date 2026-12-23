import Link from "next/link";
import { ProjectCover } from "@/components/ProjectCover";
import { projects } from "@/content/projects";

const stack = [
  { group: "Backend", items: ["Java", "Spring Boot", "Spring Security", "JPA", "Python", "FastAPI", "SQLAlchemy"] },
  { group: "Frontend · App", items: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Flutter"] },
  { group: "Database", items: ["PostgreSQL", "Redis", "Flyway"] },
  { group: "Infra", items: ["Docker", "Nginx", "Caddy", "AWS EC2 · S3 · SQS", "Google Cloud", "GitHub Actions"] },
  { group: "Realtime", items: ["SSE", "WebSocket", "Redis Pub/Sub", "FCM"] },
  { group: "Vision · Embedded", items: ["OpenCV", "YOLO", "SAM2", "PyTorch", "Arduino"] },
  { group: "Testing", items: ["Pytest", "JUnit", "Testcontainers"] },
];

const credentials = [
  { name: "정보처리기사", issuer: "한국산업인력공단", date: "2026.12" },
  { name: "SQL 개발자 (SQLD)", issuer: "한국데이터산업진흥원", date: "2026.03" },
  { name: "데이터분석 준전문가 (ADsP)", issuer: "한국데이터산업진흥원", date: "2026.03" },
  { name: "TOEIC Speaking IH (150)", issuer: "ETS", date: "2026.03" },
];

const awards = [
  {
    name: "2026 캡스톤디자인(종합설계) 경진대회 은상",
    issuer: "단국대학교 공과대학장 수여 · 공학교육혁신센터 주최",
    project: "Mask Aligner",
    slug: "mask-aligner",
    date: "2026.12.03",
    cert: "/awards/mask-aligner-capstone-silver.jpg",
  },
  {
    name: "2026 캡스톤 페스티벌 장려상",
    issuer: "SW중심대학사업단장 수여",
    project: "불앤베어",
    slug: "bull-and-bear",
    date: "2026.11.27",
    cert: "/awards/bull-and-bear-capstone-festival.pdf",
  },
];

// What I did myself in each project, three lines. Facts are from projects.ts and the long-form cases.
const DID: Record<string, { k: string; v: string }[]> = {
  keepsa: [
    { k: "검색", v: "두 글자·초성·자동완성 인덱스, 검색어 이해" },
    { k: "음성 리뷰", v: "접수와 처리 분리, 완료 알림(WebSocket · 푸시)" },
    { k: "운영 콘솔", v: "TOTP 2단계 인증, 권한 분리, 모더레이션" },
  ],
  "bull-and-bear": [
    { k: "서비스 설계", v: "토론 형식, 판정·채점 규칙, 서버 구조와 계약" },
    { k: "서버", v: "Spring API, SSE 중계, 판정 봉인, 토론 재사용, 비용 상한" },
    { k: "운영", v: "EC2 배포, 동시 100명 부하 테스트, 멈춤 원인 추적" },
  ],
  "mask-aligner": [
    { k: "측정", v: "마스크 키·웨이퍼 키 서브픽셀 측정" },
    { k: "제어", v: "θ·X·Y 폐루프 정렬, 키 두 쌍 정렬" },
    { k: "학습", v: "실장비 프레임으로 YOLO 다시 학습 (SW 3인이 함께 개발)" },
  ],
  union: [
    { k: "인증", v: "JWT 인증 기반과 Auth 도메인" },
    { k: "검색", v: "한글 자모 분해 검색, Redis 인기 검색어" },
    { k: "알림", v: "FCM 푸시와 인박스 알림" },
  ],
};

function SectionTitle({ title }: { title: string }) {
  return <h2 className="border-b border-line pb-3 text-2xl font-bold tracking-tight">{title}</h2>;
}

export default function Home() {
  return (
    <main>
      <section className="pt-14 pb-16 sm:pt-20">
        <div>
          <p className="text-sm font-medium text-muted">조성빈 · Backend · Product Engineer</p>
          <h1 className="mt-4 text-3xl leading-[1.25] font-bold tracking-tight sm:text-[2.5rem]">
            백엔드부터 화면과 배포까지,
            <br />
            서비스를 <span className="text-accent">끝까지</span> 만듭니다.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            느린 원인은 끝까지 찾고, 줄일 수 없는 시간은 기다리지 않게 만듭니다.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm font-medium">
            <Link href="/#projects" className="rounded-md bg-fg px-4 py-2.5 text-white transition hover:bg-fg/85">
              프로젝트 보기
            </Link>
            <a
              href="https://github.com/ricky00-dev"
              className="rounded-md border border-line bg-surface px-4 py-2.5 transition hover:border-fg/40"
            >
              GitHub ↗
            </a>
          </div>
          <dl className="mt-14 grid max-w-3xl gap-6 border-t border-line pt-8 sm:grid-cols-3">
            {[
              { value: "1.2s → 178ms", label: "두 글자 검색 응답", project: "Keepsa 운영" },
              { value: "p95 0.48s", label: "운영 서버 동시 100명 부하 테스트", project: "불앤베어" },
              { value: "132px → 0.37px", label: "실장비 X·Y 정렬 오차", project: "Mask Aligner" },
            ].map((h) => (
              <div key={h.value}>
                <dd className="text-2xl font-bold tracking-tight text-accent">{h.value}</dd>
                <dt className="mt-1 text-sm text-muted">{h.label}</dt>
                <p className="text-xs text-faint">{h.project}</p>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="projects" className="scroll-mt-16 pt-10">
        <SectionTitle title="프로젝트" />
        <div className="mt-8 space-y-6">
          {projects.map((p) => {
            const mine = DID[p.slug] ?? [];
            return (
              <Link
                key={p.slug}
                href={`/projects/${p.slug}/`}
                className="card group grid overflow-hidden transition hover:border-fg/30 hover:shadow-lg hover:shadow-stone-300/40 lg:grid-cols-[24rem_1fr]"
              >
                <div className="h-72 overflow-hidden border-b border-line lg:h-full lg:min-h-[23rem] lg:border-r lg:border-b-0">
                  <ProjectCover p={p} />
                </div>
                <div className="flex flex-col p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-faint">
                    <span>{p.team}</span>
                    <span className="font-mono">{p.period}</span>
                  </div>
                  <h3 className="mt-2 text-2xl font-bold tracking-tight group-hover:text-accent">{p.name}</h3>
                  <p className="mt-1.5 text-base leading-snug text-muted">{p.headline}</p>

                  {p.cardAward && (
                    <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-900">
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
                      </svg>
                      {p.cardAward}
                    </p>
                  )}

                  <dl className="mt-5 divide-y divide-line border-y border-line text-[15px]">
                    <div className="grid grid-cols-[5rem_1fr] gap-3 py-3">
                      <dt className="text-sm font-semibold">직접 담당</dt>
                      <dd className="space-y-1.5">
                        {mine.map((m) => (
                          <p key={m.k} className="flex gap-3">
                            <span className="w-20 shrink-0 font-semibold">{m.k}</span>
                            <span className="text-muted">{m.v}</span>
                          </p>
                        ))}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[5rem_1fr] items-baseline gap-3 py-3">
                      <dt className="text-sm font-semibold">결과</dt>
                      <dd>
                        <span className="text-xl font-bold tracking-tight text-accent">{p.cardMetric.value}</span>
                        <span className="ml-2 text-sm text-muted">{p.cardMetric.label}</span>
                      </dd>
                    </div>
                    <div className="grid grid-cols-[5rem_1fr] items-center gap-3 py-3">
                      <dt className="text-sm font-semibold">기술</dt>
                      <dd className="flex flex-wrap gap-1.5">
                        {p.stack.slice(0, 6).map((t) => (
                          <span key={t} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">
                            {t}
                          </span>
                        ))}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-5 text-sm font-semibold text-accent">프로젝트 읽기 →</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="stack" className="scroll-mt-16 pt-20">
        <SectionTitle title="사용 기술" />
        <dl className="mt-6 divide-y divide-line">
          {stack.map((g) => (
            <div key={g.group} className="grid gap-2 py-3.5 sm:grid-cols-[8rem_1fr] sm:items-center">
              <dt className="text-sm text-faint">{g.group}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {g.items.map((i) => (
                  <span key={i} className="rounded-md border border-line bg-surface px-2.5 py-1 text-sm">
                    {i}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="awards" className="scroll-mt-16 pt-20">
        <SectionTitle title="수상" />
        <ul className="mt-6 divide-y divide-line">
          {awards.map((a) => (
            <li key={a.name} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 py-4">
              <div>
                <div className="text-lg font-semibold">{a.name}</div>
                <div className="mt-0.5 text-sm text-faint">
                  {a.project} · {a.issuer}
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <Link href={`/projects/${a.slug}/`} className="text-accent hover:underline">
                  프로젝트 보기
                </Link>
                <a href={a.cert} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                  상장 보기 ↗
                </a>
                <span className="font-mono text-xs text-faint">{a.date}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="credentials" className="scroll-mt-16 pt-20">
        <SectionTitle title="자격증 · 어학" />
        <ul className="mt-6 divide-y divide-line">
          {credentials.map((c) => (
            <li key={c.name} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <div>
                <span className="text-lg font-semibold">{c.name}</span>
                <span className="ml-3 text-sm text-faint">{c.issuer}</span>
              </div>
              <span className="text-sm text-faint">{c.date}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" className="scroll-mt-16 pt-20">
        <div className="card flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-10">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">연락처</h2>
            <p className="mt-2 text-muted">단국대학교 소프트웨어학과</p>
          </div>
          <div className="flex flex-col gap-1.5 sm:items-end">
            <a href="mailto:comicricky20@gmail.com" className="text-xl font-semibold text-accent hover:underline sm:text-2xl">
              comicricky20@gmail.com
            </a>
            <a href="https://github.com/ricky00-dev" className="text-sm text-muted hover:text-fg">
              github.com/ricky00-dev ↗
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
