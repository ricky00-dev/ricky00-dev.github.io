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

function SectionTitle({ title }: { title: string }) {
  return <h2 className="border-b border-line pb-3 text-2xl font-bold tracking-tight">{title}</h2>;
}

export default function Home() {
  return (
    <main>
      <section className="pt-14 pb-16 sm:pt-20">
        <div>
          <p className="text-sm font-medium text-muted">조성빈 · Backend · Product Engineer</p>
          <h1 className="mt-4 text-4xl leading-[1.2] font-bold tracking-tight sm:text-[3.25rem]">
            백엔드부터 화면과 배포까지,
            <br />
            서비스를 <span className="text-accent">끝까지</span> 만듭니다.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            문제를 재현하고, 방법을 비교해 고른 뒤, 결과를 숫자로 남깁니다.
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
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {projects.map((p) => {
            return (
              <Link
                key={p.slug}
                href={`/projects/${p.slug}/`}
                className="card group flex flex-col overflow-hidden transition hover:border-fg/30 hover:shadow-lg hover:shadow-stone-300/40"
              >
                <div className="h-52 overflow-hidden border-b border-line">
                  <ProjectCover p={p} />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
                      <span className="group-hover:text-accent">{p.name}</span>
                      <span className="rounded-full border border-line px-2 py-0.5 text-[11px] font-normal tracking-normal text-faint">
                        {p.privateNote ? "비공개 저장소" : "공개 저장소"}
                      </span>
                    </h3>
                    <span className="font-mono text-xs text-faint">{p.period}</span>
                  </div>
                  <p className="mt-1 font-medium">{p.headline}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.tagline}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4">
                    <span className="text-lg font-bold tracking-tight text-accent">{p.cardMetric.value}</span>
                    <span className="text-sm text-muted">{p.cardMetric.label}</span>
                    {p.cardTag && (
                      <span className="ml-auto rounded-full border border-line bg-surface-2 px-2.5 py-1 text-xs font-semibold">
                        {p.cardTag}
                      </span>
                    )}
                    {p.cardAward && (
                      <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3" />
                        </svg>
                        {p.cardAward}
                      </span>
                    )}
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-xs text-muted">
                    {p.stack.slice(0, 5).map((s) => (
                      <span key={s} className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-fg/25" />
                        {s}
                      </span>
                    ))}
                  </div>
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
