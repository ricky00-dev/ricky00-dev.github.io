/* eslint-disable @next/next/no-img-element */
// Pages that every edition shares: cover, strengths, contents, timeline, project intro, summary, retro, closing.
import type { ReactNode } from "react";
import { Rich } from "@/components/Rich";
import { Phone } from "@/components/Shots";
import type { Case, Project } from "@/content/projects";
import { Bullets, Card, Panel, Slide } from "./kit";

export const SITE = "https://ricky00-dev.github.io";

export type CoverShot = { src: string; phone?: boolean; caption: string; right?: boolean };

/** Landscape page in two columns: a narrow left column (head on top, foot at the bottom) and the body on the right. */
function Split({ head, foot, children, className = "" }: { head: ReactNode; foot?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`slide ${className}`}>
      <div className="slide-head">{head}</div>
      <div className="slide-body">{children}</div>
      <div className="slide-foot">{foot}</div>
    </section>
  );
}

/** Landscape page that uses the whole width: a header row, the content, and an optional footer row. */
function Full({ kicker, title, lead, children, foot }: { kicker?: string; title: ReactNode; lead?: ReactNode; children: ReactNode; foot?: ReactNode }) {
  return (
    <section className="slide full">
      <div className={lead ? "grid grid-cols-[1fr_1.1fr] items-end gap-12" : ""}>
        <div>
          {kicker && <p className="mb-2 text-[10pt] text-faint">{kicker}</p>}
          <h2 className="text-[21pt] leading-[1.35] font-bold tracking-tight">{title}</h2>
        </div>
        {lead && <p className="pb-1 text-[11pt] leading-[1.7] text-muted">{lead}</p>}
      </div>
      <div className="my-5 flex min-h-0 flex-1 flex-col justify-center">
        <div data-fit>{children}</div>
      </div>
      {foot}
    </section>
  );
}

const PageTitle = ({ kicker, title }: { kicker?: string; title: string }) => (
  <div className="slide-title flex">
    {kicker && <span className="text-[10pt] text-faint">{kicker}</span>}
    <h2 className="font-bold tracking-tight">{title}</h2>
  </div>
);

export function Cover({ role, lead, intro, highlights, shots }: { role: string; lead: [string, string, string]; intro: string; highlights: { value: string; label: string }[]; shots: CoverShot[] }) {
  const phones = shots.filter((s) => s.phone);
  const wides = shots.filter((s) => !s.phone);
  return (
    <Split
      className="cover"
      head={
        <>
          <p className="text-[11pt] font-medium text-muted">{role}</p>
          <h1 className="mt-10 text-[32pt] leading-none font-bold tracking-tight">조성빈</h1>
          <p className="mt-6 text-[17pt] leading-[1.4] font-semibold tracking-tight">
            {lead[0]}
            <span className="text-accent">{lead[1]}</span>
            {lead[2]}
          </p>
          <p className="mt-5 text-[11pt] leading-[1.75] text-muted">{intro}</p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-[10pt]">
            <a href="mailto:comicricky20@gmail.com" className="text-accent">comicricky20@gmail.com</a>
            <a href="https://github.com/ricky00-dev" className="text-accent">github.com/ricky00-dev</a>
            <a href={SITE} className="text-accent">ricky00-dev.github.io</a>
            <span className="text-muted">단국대학교 소프트웨어학과</span>
          </div>
        </>
      }
      foot={
        <div className="grid grid-cols-3 gap-4 border-t border-line pt-5">
          {highlights.map((h) => (
            <div key={h.label}>
              <div className="text-[14pt] leading-tight font-bold whitespace-nowrap text-accent">{h.value}</div>
              <div className="mt-1 text-[9pt] leading-[1.45] text-muted">{h.label}</div>
            </div>
          ))}
        </div>
      }
    >
      {/* What I built, shown whole. */}
      <div className="relative flex h-full items-center justify-center rounded-2xl bg-surface-2 px-6 py-9">
        <div data-fit className="flex flex-col items-center gap-5">
        {wides.map((sh) => (
          <img key={sh.src} src={sh.src} alt={sh.caption} className="h-[62mm] w-auto rounded-lg border border-line" />
        ))}
        {phones.length > 0 && (
          <div className="flex items-start justify-center gap-4">
            {phones.map((sh) => (
              <Phone key={sh.src} src={sh.src} alt={sh.caption} className={wides.length ? "w-[23mm]" : "w-[29mm]"} />
            ))}
          </div>
        )}
        </div>
        <p className="absolute inset-x-0 bottom-3 text-center text-[8pt] text-faint">{shots.map((sh) => sh.caption).join(" · ")}</p>
      </div>
    </Split>
  );
}

export type Strength = { title: string; body: string; where: string };

export function Strengths({ lead, items, core, used }: { lead: string; items: Strength[]; core: string; used: string }) {
  return (
    <Full
      kicker="일하는 방식"
      title={lead}
      foot={
        <dl className="grid grid-cols-2 gap-12 border-t border-line pt-4 text-[10pt]">
          <div className="grid grid-cols-[22mm_1fr] gap-3">
            <dt className="text-faint">주력 기술</dt>
            <dd className="font-medium">{core}</dd>
          </div>
          <div className="grid grid-cols-[22mm_1fr] gap-3">
            <dt className="text-faint">사용 경험</dt>
            <dd className="text-muted">{used}</dd>
          </div>
        </dl>
      }
    >
      <div className="grid grid-cols-2 gap-12">
        {items.map((s, i) => (
          <div key={s.title} className="border-t-2 border-fg pt-5">
            <p className="font-mono text-[9pt] text-faint">0{i + 1}</p>
            <h3 className="mt-2 text-[17pt] leading-snug font-bold">{s.title}</h3>
            <p className="mt-4 text-[12.5pt] leading-[1.8] text-muted">{s.body}</p>
            <p className="mt-6 rounded-lg bg-surface-2 px-4 py-3 text-[11pt]">
              <span className="mr-2 font-semibold text-accent">관련 사례</span>
              {s.where}
            </p>
          </div>
        ))}
      </div>
    </Full>
  );
}

export type ContentsGroup = { name: string; note: string; items: { title: string; note: string }[] };

export function Contents({ groups }: { groups: ContentsGroup[] }) {
  return (
    <Full title="목차">
      <div className="grid gap-10" style={{ gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))` }}>
        {groups.map((g, gi) => (
          <div key={g.name}>
            <p className="font-mono text-[10pt] text-accent">0{gi + 1}</p>
            <div className="mt-1 border-b-2 border-fg pb-3 text-[18pt] font-bold whitespace-nowrap">{g.name}</div>
            <p className="mt-3 text-[9.5pt] leading-[1.5] text-faint">{g.note}</p>
            <div className="mt-3">
              {g.items.map((it) => (
                <div key={it.title} className="border-t border-line py-3.5">
                  <div className="text-[12pt] font-semibold">{it.title}</div>
                  <div className="mt-1 text-[10pt] leading-[1.5] text-muted">{it.note}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Full>
  );
}

export function Timeline({ title, lead, items }: { title: string; lead: string; items: { p: Project; line: string; featured: boolean }[] }) {
  return (
    <Split
      head={
        <>
          <PageTitle title={title} />
          <p className="mt-4 text-[11pt] leading-[1.7] text-muted">{lead}</p>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        {items.map(({ p, line }) => {
          const img = p.cover ?? p.coverPhones?.[0];
          return (
            <div key={p.slug} className="grid grid-cols-[30mm_1fr] items-center gap-4 rounded-xl border border-line p-3.5">
              {img ? (
                <div className="flex h-[30mm] items-center justify-center rounded-lg bg-surface-2 p-1.5">
                  <img src={img} alt="" className="max-h-full max-w-full rounded border border-line object-contain" />
                </div>
              ) : (
                <span />
              )}
              <div>
                <div className="text-[12pt] font-bold whitespace-nowrap">{p.name}</div>
                <div className="mt-0.5 font-mono text-[8pt] text-accent">{p.period}</div>
                <p className="mt-1.5 text-[9.5pt] leading-[1.45] font-semibold">{p.headline}</p>
                <p className="mt-1 text-[8.5pt] leading-[1.5] text-muted">{p.team}</p>
                {p.cardAward && <p className="mt-1 text-[8.5pt] font-semibold text-accent">{p.cardAward}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </Split>
  );
}

/** First page of a project: what it is, who did what, a screen, and what the following pages cover. */
export function ProjectIntro({ no, p, what, did, team, next }: { no: number; p: Project; what: string; did: string; team?: string; next: { title: string; note: string }[] }) {
  const phones = p.gallery?.filter((g) => g.phone).slice(0, 3) ?? [];
  const shot = p.gallery?.find((g) => !g.phone);
  // The video poster shows the operating screen and the real machine side by side; prefer it when there is one.
  const wide = p.video ? { src: p.video.poster, caption: "왼쪽은 웹 운전 화면, 오른쪽은 같은 시각에 찍은 실제 장비입니다." } : shot;
  const meta = [
    { k: "기간", v: p.cardAward ? `${p.period} · ${p.cardAward}` : p.period },
    { k: "팀", v: team ?? p.team },
    { k: "한 일", v: did },
    { k: "기술", v: p.stack.slice(0, 9).join(" · ") },
  ];
  return (
    <Split
      head={
        <>
          <span className="text-[10pt] text-faint">프로젝트 0{no}</span>
          <h1 className="mt-4 text-[26pt] leading-none font-bold tracking-tight">{p.name}</h1>
          <p className="mt-3 text-[12pt] leading-snug font-medium">{p.headline}</p>
          <p className="mt-5 text-[10.5pt] leading-[1.75] text-muted">{what}</p>
        </>
      }
      foot={
        <div className="space-y-2">
          <p className="text-[8.5pt] font-medium text-faint">이어지는 쪽</p>
          {next.map((c, i) => (
            <div key={c.title} className={`rounded-xl px-4 py-3 ${i === 0 ? "bg-fg text-white" : "bg-surface-2"}`}>
              <div className="text-[10.5pt] font-bold">{c.title}</div>
              <div className={`mt-1 text-[8.5pt] leading-[1.5] ${i === 0 ? "text-white/75" : "text-muted"}`}>{c.note}</div>
            </div>
          ))}
        </div>
      }
    >
      <div className="space-y-6">
        {phones.length > 0 ? (
          <div className="flex justify-center gap-5 rounded-2xl bg-surface-2 py-5">
            {phones.map((s) => (
              <Phone key={s.src} src={s.src} alt={s.caption} className="w-[31mm]" />
            ))}
          </div>
        ) : (
          wide && (
            <figure>
              <div className="flex justify-center rounded-2xl bg-surface-2 p-4">
                <img src={wide.src} alt={wide.caption} className="max-h-[78mm] w-auto max-w-full rounded-lg border border-line" />
              </div>
              <figcaption className="mt-1.5 text-[8.5pt] text-faint">{wide.caption}</figcaption>
            </figure>
          )
        )}
        <dl className="divide-y divide-line border-y border-line text-[10pt]">
          {meta.map((m) => (
            <div key={m.k} className="grid grid-cols-[20mm_1fr] gap-4 py-2.5">
              <dt className="text-faint">{m.k}</dt>
              <dd>{m.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Split>
  );
}

const plain = (s: string) => s.replace(/\*\*/g, "");

/** One page for the work that is not told at length: other cases with their result, then a short list. */
export function Summary({ p, cases, also, limit = 8 }: { p: Project; cases: Case[]; also?: string[]; limit?: number }) {
  const rest = (also ?? p.alsoDid).slice(0, limit);
  return (
    <Full
      kicker={p.name}
      title="그 밖에 한 일"
      lead="길게 적지 않은 작업입니다. 전체 목록과 PR 번호는 사이트에 있습니다."
      foot={
        <p className="text-[9pt] text-faint">
          전체: <a href={`${SITE}/projects/${p.slug}/`} className="text-accent">{`ricky00-dev.github.io/projects/${p.slug}`}</a>
        </p>
      }
    >
      <div className="space-y-5">
        {cases.length > 0 && (
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(cases.length, 4)}, minmax(0, 1fr))` }}>
            {cases.map((c) => (
              <div key={c.title} className="rounded-xl border border-line p-5">
                <div className="font-mono text-[7.5pt] text-faint">{c.refs}</div>
                <div className="mt-1.5 text-[12.5pt] leading-snug font-bold">{c.title}</div>
                <p className="mt-2.5 text-[10.5pt] leading-[1.65] text-muted">{plain(c.result)}</p>
              </div>
            ))}
          </div>
        )}
        {rest.length > 0 && (
          <Panel>
            <ul className="columns-3 gap-10 text-[10.5pt] leading-[1.6] text-muted [&>li]:mb-2 [&>li]:break-inside-avoid">
              {rest.map((t) => (
                <li key={t} className="flex gap-1.5">
                  <span className="text-faint">·</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </Full>
  );
}

export function Retro({ p, closing }: { p: Project; closing: string }) {
  return (
    <Slide kicker={p.name} title="돌아보면" lead="잘된 것보다, 다시 한다면 다르게 할 것을 적었습니다." closing={closing}>
      <div className={`grid gap-3 ${p.retro.length > 2 ? "grid-cols-1" : "grid-cols-2"}`}>
        {p.retro.map((r) => (
          <Card key={r.title} title={r.title}>
            {r.body}
          </Card>
        ))}
      </div>
    </Slide>
  );
}

/** A case from projects.ts on one page, for cases that have no hand-made deck. */
export function CaseSlide({ kicker, c, why, cost, cond }: { kicker: string; c: Case; why?: string; cost?: string; cond?: string }) {
  return (
    <Slide kicker={kicker} title={c.title} lead={c.problem} closing={plain(c.result)} cond={cond}>
      {c.diff && (
        <Panel label="바뀐 것">
          <div className="space-y-2">
            {c.diff.map((d) => (
              <div key={d.label} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-3 text-[10pt]">
                <span className="font-semibold">{d.label}</span>
                <span className="rounded-lg bg-del-bg px-3 py-2 font-mono text-[9.5pt] text-del-fg">{d.before}</span>
                <span className="rounded-lg bg-add-bg px-3 py-2 font-mono text-[9.5pt] font-semibold text-add-fg">{d.after}</span>
              </div>
            ))}
          </div>
        </Panel>
      )}
      {why && (
        <div className="rounded-xl border-l-4 border-fg bg-surface-2 px-5 py-4">
          <p className="text-[8.5pt] font-medium text-faint">판단</p>
          <p className="mt-1 text-[10.5pt] leading-[1.65]">{why}</p>
        </div>
      )}
      <Panel label="한 일">
        <Bullets items={c.solution} />
      </Panel>
      {cost && (
        <p className="text-[9.5pt] leading-[1.6] text-muted">
          <span className="mr-2 font-semibold text-fg">대가</span>
          {cost}
        </p>
      )}
    </Slide>
  );
}

/** A whole project on one page, for editions where it is background. */
export function BriefProject({ p, points }: { p: Project; points: ReactNode[] }) {
  const wide = p.gallery?.find((g) => !g.phone);
  return (
    <Full
      kicker="그 밖의 프로젝트"
      title={p.name}
      lead={`${p.headline}. ${p.tagline}.`}
      foot={
        <p className="text-[9pt] text-faint">
          자세히: <a href={`${SITE}/projects/${p.slug}/`} className="text-accent">{`ricky00-dev.github.io/projects/${p.slug}`}</a>
        </p>
      }
    >
      <div className="grid grid-cols-[0.9fr_1fr_1.15fr] items-start gap-8">
        {wide && (
          <div className="flex justify-center rounded-xl bg-surface-2 p-3">
            <img src={wide.src} alt={wide.caption} className="max-h-[70mm] w-auto max-w-full rounded-lg border border-line" />
          </div>
        )}
        <dl className="divide-y divide-line border-y border-line text-[10pt]">
          {[
            { k: "기간", v: p.period },
            { k: "팀", v: p.team },
            { k: "담당", v: p.contribution },
            { k: "성과", v: <Rich text={p.outcome} /> },
          ].map((m) => (
            <div key={m.k} className="grid grid-cols-[14mm_1fr] gap-3 py-2.5">
              <dt className="text-faint">{m.k}</dt>
              <dd className="leading-[1.6]">{m.v}</dd>
            </div>
          ))}
        </dl>
        <Panel label="주요 작업">
          <Bullets items={points} />
        </Panel>
      </div>
    </Full>
  );
}

export function Closing({ stack, awards, credentials }: { stack: { group: string; items: string }[]; awards: { name: string; note: string; date: string }[]; credentials: { name: string; issuer: string; date: string }[] }) {
  return (
    <Full
      title="기술 · 수상 · 자격"
      foot={
        <div className="flex items-baseline justify-between gap-6 rounded-xl bg-surface-2 px-5 py-4">
          <p className="text-[12pt] font-bold">읽어 주셔서 감사합니다.</p>
          <div className="flex flex-wrap gap-x-6 text-[10.5pt]">
            <a href="mailto:comicricky20@gmail.com" className="text-accent">comicricky20@gmail.com</a>
            <a href="https://github.com/ricky00-dev" className="text-accent">github.com/ricky00-dev</a>
            <a href={SITE} className="text-accent">ricky00-dev.github.io</a>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-[1.25fr_1fr_1fr] gap-10">
        <div>
          <p className="mb-2 text-[9.5pt] font-medium text-faint">기술</p>
          <dl className="divide-y divide-line border-y border-line text-[10pt]">
            {stack.map((s) => (
              <div key={s.group} className="grid grid-cols-[30mm_1fr] gap-3 py-2">
                <dt className="text-faint">{s.group}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <p className="mb-2 text-[9.5pt] font-medium text-faint">수상</p>
          <div className="divide-y divide-line border-y border-line">
            {awards.map((a) => (
              <div key={a.name} className="py-3">
                <div className="font-mono text-[8.5pt] text-accent">{a.date}</div>
                <div className="mt-1 text-[11pt] leading-snug font-semibold">{a.name}</div>
                <div className="mt-1 text-[9.5pt] text-muted">{a.note}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-[9.5pt] font-medium text-faint">자격증 · 어학</p>
          <div className="divide-y divide-line border-y border-line">
            {credentials.map((c) => (
              <div key={c.name} className="flex items-baseline justify-between gap-3 py-3">
                <span>
                  <span className="text-[11pt] font-semibold">{c.name}</span>
                  <span className="block text-[9pt] text-faint">{c.issuer}</span>
                </span>
                <span className="shrink-0 font-mono text-[8.5pt] text-faint">{c.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Full>
  );
}
