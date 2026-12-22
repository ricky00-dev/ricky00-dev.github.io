/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArchDiagram } from "@/components/ArchDiagram";
import { Diff } from "@/components/Diff";
import { Rich } from "@/components/Rich";
import { Phone } from "@/components/Shots";
import type { Project } from "@/content/projects";
import { FLAGSHIP_CASES, SEARCH_FLAGSHIP_CASE, VOICE_FLAGSHIP_CASE, getVariant, resolve, variants, ways, type Options, type PrintCase } from "@/content/variants";
import { Flagship } from "./Flagship";
import { SearchFlagship } from "./SearchFlagship";
import { VoiceFlagship } from "./VoiceFlagship";

// Job-specific A4 editions of the portfolio, rendered to PDF by scripts/pdf.mjs. Not linked from the site.
export const metadata: Metadata = {
  title: "조성빈 · 포트폴리오",
  robots: { index: false },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return variants.map((v) => ({ variant: v.slug }));
}

const SITE = "https://ricky00-dev.github.io";
// Items listed under "그 밖에 한 일" before pointing to the site for the rest.
const REST_LIMIT = 8;

const credentials = [
  { name: "정보처리기사", issuer: "한국산업인력공단", date: "2026.12" },
  { name: "SQL 개발자 (SQLD)", issuer: "Kdata", date: "2026.03" },
  { name: "데이터분석 준전문가 (ADsP)", issuer: "Kdata", date: "2026.03" },
  { name: "TOEIC Speaking IH (150)", issuer: "ETS", date: "2026.03" },
];

const awards = [
  {
    name: "2026 캡스톤디자인(종합설계) 경진대회 은상",
    issuer: "단국대학교 공과대학장 수여",
    project: "Mask Aligner",
    date: "2026.12",
    cert: "/awards/mask-aligner-capstone-silver.jpg",
  },
  {
    name: "2026 캡스톤 페스티벌 장려상",
    issuer: "SW중심대학사업단장 수여",
    project: "불앤베어",
    date: "2026.11",
    cert: "/awards/bull-and-bear-capstone-festival.pdf",
  },
];

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 border-b border-line pb-1.5 text-[13pt] font-bold">{children}</h2>;
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="pt-[1px] text-[8.5pt] font-semibold text-faint">{children}</div>;
}

function OptionTable({ o }: { o: Options }) {
  return (
    <table className="w-full border-separate border-spacing-x-1 border-spacing-y-1 text-[8.5pt] leading-[1.4]">
      <thead>
        <tr>
          <th className="w-[24%]" />
          {o.columns.map((c) => (
            <th
              key={c.name}
              className={`rounded-md px-2 py-1 text-left font-semibold ${c.chosen ? "bg-fg text-white" : "text-muted"}`}
            >
              {c.name}
              {c.chosen && <span className="ml-1 font-normal opacity-80">· 선택</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {o.criteria.map((k, i) => (
          <tr key={k}>
            <td className="pr-2 font-semibold">{k}</td>
            {o.columns.map((c) => {
              const cell = c.cells[i];
              return (
                <td
                  key={c.name}
                  className={`rounded-md border px-2 py-1 align-top ${c.chosen ? "border-fg" : "border-line"} ${cell.ok === null ? "text-faint" : ""}`}
                >
                  <span className={`mr-1 font-semibold ${cell.ok ? "text-accent" : "text-faint"}`}>
                    {cell.ok === null ? "–" : cell.ok ? "✓" : "✕"}
                  </span>
                  {cell.text}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function CaseBlock({ c }: { c: PrintCase }) {
  return (
    <article className="case rounded-lg border border-line p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[11.5pt] font-bold">{c.title}</h3>
        <span className="shrink-0 font-mono text-[8pt] text-faint">{c.refs}</span>
      </div>
      {c.diff && (
        <div className="mt-2.5">
          <Diff rows={c.diff} compact />
        </div>
      )}
      <div className="rows mt-3 grid grid-cols-[2.6rem_1fr] gap-x-3 gap-y-2.5">
        <Label>문제</Label>
        <p className="text-muted">{c.problem}</p>
        {c.options && (
          <>
            <Label>비교</Label>
            <div className="break-inside-avoid">
              <OptionTable o={c.options} />
            </div>
          </>
        )}
        {c.why && (
          <>
            <Label>판단</Label>
            <p className="rounded-md bg-surface-2 px-3 py-2">{c.why}</p>
          </>
        )}
        <Label>한 일</Label>
        <ul className="space-y-1">
          {c.solution.map((s) => (
            <li key={s} className="flex gap-2">
              <span className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-fg/50" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
        <Label>결과</Label>
        <p>
          <Rich text={c.result} />
        </p>
        {c.cost && (
          <>
            <Label>대가</Label>
            <p className="text-muted">{c.cost}</p>
          </>
        )}
      </div>
      {c.cond && (
        <p className="mt-2.5 border-t border-line pt-2 text-[8pt] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>
          {c.cond}
        </p>
      )}
    </article>
  );
}

function ProjectSection({ p, cases, rest, lead }: { p: Project; cases: PrintCase[]; rest: string[]; lead: boolean }) {
  const meta = [
    { k: "기간", v: p.period },
    { k: "역할", v: `${p.role} · ${p.team}` },
    { k: "담당", v: p.contribution },
    { k: "기술", v: p.stack.join(", ") },
  ];
  const phones = p.gallery?.filter((g) => g.phone) ?? [];
  // The edition's lead project shows a second picture; the others keep to one.
  const wides = (p.gallery?.filter((g) => !g.phone) ?? []).slice(0, lead ? 2 : 1);
  // Demo, report and live links; the repo is already in the header and PRs are cited inline.
  const extra = p.links.filter((l) => l.href !== p.repo && !l.label.includes("PR"));
  const shown = rest.slice(0, REST_LIMIT);
  // When an edition lists both halves of the load-test story, tell it once at length instead.
  const flagship = FLAGSHIP_CASES.every((t) => cases.some((c) => c.title === t));
  const searchFlagship = cases.some((c) => c.title === SEARCH_FLAGSHIP_CASE);
  const voiceFlagship = cases.some((c) => c.title === VOICE_FLAGSHIP_CASE);
  const blocks = cases.filter(
    (c) => !(flagship && FLAGSHIP_CASES.includes(c.title)) && !(searchFlagship && c.title === SEARCH_FLAGSHIP_CASE) &&
      !(voiceFlagship && c.title === VOICE_FLAGSHIP_CASE),
  );

  return (
    <section className="break-before-page">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-[22pt] font-bold tracking-tight">{p.name}</h1>
        <a href={p.repo ?? `${SITE}/projects/${p.slug}/`} className="font-mono text-[8.5pt] text-accent">
          {p.repo ? p.repo.replace("https://", "") : "비공개 저장소 · 사이트에서 자세히"}
        </a>
      </div>
      <p className="mt-0.5 text-[12pt] font-medium">{p.headline}</p>
      <p className="mt-1.5 text-muted">
        {p.tagline}. {p.summary}
      </p>
      {extra.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-x-4 text-[8.5pt]">
          {extra.map((l) => (
            <a key={l.href} href={l.href} className="text-accent">
              {l.label} ↗
            </a>
          ))}
        </div>
      )}

      <div className={`mt-4 grid gap-4 ${phones.length ? "grid-cols-[1fr_auto]" : ""}`}>
        <dl className="grid h-fit grid-cols-[3.2rem_1fr] gap-x-3 gap-y-1.5 rounded-lg bg-surface-2 px-4 py-3">
          {meta.map((m) => (
            <div key={m.k} className="contents">
              <dt className="text-faint">{m.k}</dt>
              <dd>{m.v}</dd>
            </div>
          ))}
          <dt className="text-faint">성과</dt>
          <dd>
            <Rich text={p.outcome} />
          </dd>
        </dl>
        {phones.length > 0 && (
          <div className="flex items-start gap-2.5">
            {phones.map((s) => (
              <figure key={s.src} className="w-[23mm]">
                <Phone src={s.src} alt={s.caption} />
              </figure>
            ))}
          </div>
        )}
      </div>
      {!phones.length &&
        wides.map((w) => (
          <figure key={w.src} className="mt-4 break-inside-avoid">
            <img src={w.src} alt={w.caption} className="h-[62mm] w-full rounded-lg border border-line object-cover object-top" />
            <figcaption className="mt-1 text-[8.5pt] text-faint">{w.caption}</figcaption>
          </figure>
        ))}

      <div className="mt-5 break-inside-avoid">
        <H2>구조와 담당 범위</H2>
        <ArchDiagram layers={p.architecture} compact />
      </div>

      {flagship && (
        <div className="mt-6">
          <H2>대표 사례</H2>
          <Flagship />
        </div>
      )}

      {searchFlagship && (
        <div className="mt-6">
          <H2>대표 사례</H2>
          <SearchFlagship />
        </div>
      )}

      {voiceFlagship && (
        <div className="mt-6 break-before-page">
          <VoiceFlagship />
        </div>
      )}

      <div className="mt-6 space-y-3">
        {blocks.map((c, i) => (
          <div key={c.title}>
            {i === 0 && <H2>주요 작업</H2>}
            <CaseBlock c={c} />
          </div>
        ))}
      </div>

      <div className="mt-6 break-inside-avoid">
        <H2>회고</H2>
        <div className="grid grid-cols-2 gap-3">
          {p.retro.map((r) => (
            <div key={r.title} className="rounded-lg border border-line p-3">
              <h3 className="font-semibold">{r.title}</h3>
              <p className="mt-1 text-muted">{r.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 break-inside-avoid">
        <H2>그 밖에 한 일</H2>
        <ul className="columns-2 gap-6 text-[8.5pt] leading-[1.5] [&>li]:mb-1 [&>li]:break-inside-avoid">
          {shown.map((a) => (
            <li key={a} className="flex gap-2">
              <span className="text-faint">·</span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
        {rest.length > shown.length && (
          <p className="mt-1 text-[8.5pt] text-faint">
            외 {rest.length - shown.length}건은{" "}
            <a href={`${SITE}/projects/${p.slug}/`} className="text-accent">
              {SITE.replace("https://", "")}/projects/{p.slug}
            </a>
            에 있습니다.
          </p>
        )}
      </div>
    </section>
  );
}

function BriefProject({ p }: { p: Project }) {
  const wide = p.gallery?.find((g) => !g.phone);
  return (
    <article className="break-inside-avoid rounded-lg border border-line p-4">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-[14pt] font-bold whitespace-nowrap">{p.name}</h3>
        <span className="text-right font-mono text-[8pt] text-faint">
          {p.period} · {p.role} · {p.team}
        </span>
      </div>
      <p className="mt-0.5 font-medium">{p.headline}</p>
      <div className={`mt-2.5 grid gap-4 ${wide ? "grid-cols-[1fr_78mm]" : ""}`}>
        <div>
          <p className="text-muted">{p.tagline}.</p>
          <p className="mt-2">
            <span className="mr-1.5 font-semibold">담당</span>
            {p.contribution}
          </p>
          <p className="mt-2">
            <span className="mr-1.5 font-semibold">성과</span>
            <Rich text={p.outcome} />
          </p>
          <ul className="mt-2 space-y-0.5 text-[8.5pt]">
            {p.cases.slice(0, 4).map((c) => (
              <li key={c.title} className="flex gap-2">
                <span className="text-faint">·</span>
                <span>
                  {c.title} <span className="font-mono text-[8pt] text-faint">({c.refs})</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[8.5pt]">
            <a href={`${SITE}/projects/${p.slug}/`} className="text-accent">
              {SITE.replace("https://", "")}/projects/{p.slug} ↗
            </a>
          </p>
        </div>
        {wide && <img src={wide.src} alt={wide.caption} className="h-[27mm] w-full self-start rounded-lg border border-line object-cover object-top" />}
      </div>
    </article>
  );
}

export default async function VariantPage({ params }: PageProps<"/print/[variant]">) {
  const { variant } = await params;
  const v = getVariant(variant);
  if (!v) notFound();
  const { full, brief } = resolve(v);
  const ordered = [...full.map((f) => f.p), ...brief];

  return (
    <main className="print-doc mx-auto max-w-[180mm] py-8 text-[9.5pt] leading-[1.6] print:py-0">
      <style>{`
        @page { size: A4; margin: 14mm 14mm 16mm; }
        body > header, body > footer { display: none !important; }
        html, body { background: white !important; }
        .print-doc { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        /* Blurred shadows turn into solid gray boxes in macOS Preview and Quick Look. */
        .print-doc * { box-shadow: none !important; filter: none !important; }
        .break-before-page { break-before: page; }
        /* A case may run over a page, but never inside its heading, numbers, or a single paragraph or bullet. */
        .case { -webkit-box-decoration-break: clone; box-decoration-break: clone; }
        .case > div:not(.rows), .case .rows > p, .case .rows li { break-inside: avoid; }
        .case > div:not(.rows) { break-after: avoid; }
        .print-doc h2 { break-after: avoid; }
      `}</style>

      <section>
        <p className="text-[10pt] font-medium text-muted">{v.role}</p>
        <h1 className="mt-1 text-[28pt] leading-tight font-bold tracking-tight">조성빈</h1>
        <p className="mt-3 text-[12pt] leading-relaxed">
          {v.lead[0]}
          <span className="font-semibold text-accent">{v.lead[1]}</span>
          {v.lead[2]}
        </p>
        <p className="mt-1.5 text-muted">{v.intro}</p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <a href="mailto:comicricky20@gmail.com" className="text-accent">
            comicricky20@gmail.com
          </a>
          <a href="https://github.com/ricky00-dev" className="text-accent">
            github.com/ricky00-dev
          </a>
          <a href={SITE} className="text-accent">
            ricky00-dev.github.io
          </a>
          <span className="text-muted">단국대학교 소프트웨어학과</span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {v.highlights.map((h) => (
            <div key={h.label} className="rounded-lg border border-line p-3">
              <div className="text-[14pt] font-bold text-accent">{h.value}</div>
              <div className="mt-0.5 text-[8.5pt] text-muted">{h.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <H2>프로젝트</H2>
          <div className="space-y-1.5">
            {ordered.map((p) => (
              <div key={p.slug} className="grid grid-cols-[7.8rem_1fr] gap-3">
                <div>
                  <div className="text-[11pt] font-bold">{p.name}</div>
                  <div className="font-mono text-[8pt] whitespace-nowrap text-faint">{p.period}</div>
                </div>
                <div>
                  <div className="font-medium">{p.headline}</div>
                  <div className="mt-0.5">
                    <Rich text={p.outcome} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4">
          <H2>기술</H2>
          <dl className="grid grid-cols-[7.5rem_1fr] gap-x-3 gap-y-0.5">
            {v.core.map((s) => (
              <div key={s.group} className="contents">
                <dt className="font-medium">{s.group}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
            <dt className="mt-1.5 text-faint">사용 경험</dt>
            <dd className="mt-1.5 text-muted">{v.used}</dd>
          </dl>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-8">
          <div>
            <H2>수상</H2>
            <ul className="space-y-1">
              {awards.map((a) => (
                <li key={a.name}>
                  <div className="flex justify-between gap-3">
                    <span className="font-medium">{a.name}</span>
                    <span className="font-mono text-[8.5pt] text-faint">{a.date}</span>
                  </div>
                  <div className="text-[8.5pt] text-faint">
                    {a.project} · {a.issuer} ·{" "}
                    <a href={`${SITE}${a.cert}`} className="text-accent">
                      상장 보기
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <H2>자격증 · 어학</H2>
            <ul className="space-y-0.5">
              {credentials.map((c) => (
                <li key={c.name} className="flex justify-between gap-3">
                  <span>
                    {c.name} <span className="text-faint">· {c.issuer}</span>
                  </span>
                  <span className="font-mono text-[8.5pt] text-faint">{c.date}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {full.map((f, i) => (
        <ProjectSection key={f.p.slug} {...f} lead={i === 0} />
      ))}

      <section className="mt-10">
        {[ways.slice(0, 2), ways.slice(2)].map((row, r) => (
          <div key={r} className={`break-inside-avoid ${r ? "pt-3" : ""}`}>
            {r === 0 && (
              <>
                <h1 className="text-[22pt] font-bold tracking-tight">일하는 방식</h1>
                <p className="mt-1 mb-4 text-muted">프로젝트가 달라도 반복한 습관입니다. 각각 어디서 확인할 수 있는지 함께 적었습니다.</p>
              </>
            )}
            <div className="grid grid-cols-2 gap-3">
              {row.map((w, i) => (
                <article key={w.title} className="rounded-lg border border-line p-4">
                  <div className="font-mono text-[8pt] text-faint">0{r * 2 + i + 1}</div>
                  <h3 className="text-[11.5pt] font-bold">{w.title}</h3>
                  <div className="mt-2 grid grid-cols-[2.2rem_1fr] gap-x-2 gap-y-1.5">
                    <Label>왜</Label>
                    <p className="text-muted">{w.why}</p>
                    <Label>한 일</Label>
                    <p>{w.did}</p>
                    <Label>근거</Label>
                    <p className="font-mono text-[8pt]">
                      {w.href ? (
                        <a href={w.href} className="text-accent">
                          {w.proof} ↗
                        </a>
                      ) : (
                        w.proof
                      )}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>

      {brief.length > 0 && (
        <section className="mt-8 break-inside-avoid">
          <H2>그 밖의 프로젝트</H2>
          <div className="space-y-3">
            {brief.map((p) => (
              <BriefProject key={p.slug} p={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
