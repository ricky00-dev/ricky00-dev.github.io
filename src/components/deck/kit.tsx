// Building blocks for the slide-style PDF: one decision per A4 page.
// Sizes are in print units; the page that hosts these sets `.slide { break-after: page }`.
import type { ReactNode } from "react";

/**
 * One A4 page: small case label + big title, a short lead, the body, and a conclusion bar.
 * `hero` puts one big number top-left next to the lead. `results` turns the bar into a row of numbers.
 */
export function Slide({
  kicker,
  title,
  lead,
  hero,
  children,
  closing,
  results,
  cond,
}: {
  kicker: string;
  title: string;
  lead?: ReactNode;
  hero?: { value: string; label: string; before?: string };
  children: ReactNode;
  closing?: string;
  results?: { value: string; label: string }[];
  cond?: ReactNode;
}) {
  return (
    <section className="slide flex flex-col">
      <div className="slide-head">
      <div className="slide-title flex items-baseline gap-3">
        <span className="shrink-0 text-[10pt] text-faint">{kicker}</span>
        <h2 className="text-[16pt] leading-tight font-bold tracking-tight">{title}</h2>
      </div>
      {hero ? (
        <div className="slide-hero mt-5 flex items-stretch gap-5">
          <div className="shrink-0">
            {hero.before && <div className="font-mono text-[9.5pt] text-faint line-through decoration-faint/60">{hero.before}</div>}
            <div className="text-[20pt] leading-none font-bold tracking-tight whitespace-nowrap">{hero.value}</div>
            <div className="mt-1.5 text-[8.5pt] text-faint">{hero.label}</div>
          </div>
          {lead && <p className="slide-lead self-center border-l-2 border-fg pl-5 text-[11pt] leading-[1.7] text-muted">{lead}</p>}
        </div>
      ) : (
        lead && <p className="slide-lead-plain mt-4 max-w-[158mm] text-[11pt] leading-[1.7] text-muted">{lead}</p>
      )}
      </div>
      <div className="slide-body mt-7 flex-1 space-y-5">{children}</div>
      <div className="slide-foot">
      {results ? (
        <div className="mt-6 rounded-xl bg-fg px-5 py-4 text-white">
          <div className="slide-results grid gap-4" data-n={results.length} style={{ gridTemplateColumns: `repeat(${results.length}, minmax(0, 1fr))` }}>
            {results.map((r) => (
              <div key={r.label}>
                <div className="text-[13pt] leading-tight font-bold tracking-tight">{r.value}</div>
                <div className="mt-1 text-[8.5pt] leading-[1.45] text-white/65">{r.label}</div>
              </div>
            ))}
          </div>
          {closing && <p className="mt-3.5 border-t border-white/15 pt-3 text-[10pt] font-medium text-white/90">{closing}</p>}
        </div>
      ) : (
        closing && <p className="mt-6 rounded-xl bg-fg px-5 py-4 text-[11pt] font-semibold text-white">{closing}</p>
      )}
      {cond && (
        <p className="mt-2.5 text-[8pt] leading-[1.6] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>
          {cond}
        </p>
      )}
      </div>
    </section>
  );
}

/** Gray panel that groups a diagram or a list. */
export function Panel({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-surface-2 p-5">
      {label && <p className="mb-3 text-[8.5pt] font-medium text-faint">{label}</p>}
      {children}
    </div>
  );
}

/** White outlined card, for reasons or findings that stand next to each other. */
export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <div className="text-[11pt] font-bold">{title}</div>
      <div className="mt-1.5 text-[9.5pt] leading-[1.55] text-muted">{children}</div>
    </div>
  );
}

export type Tone = "plain" | "dark" | "mine" | "other" | "bad" | "info";

/** A box in a diagram. mine = built by me (green), other = teammate's (dashed), dark = the point of the page, bad = the problem state (red), info = a neutral highlight (blue). */
export function Node({ name, note, tone = "plain" }: { name: string; note?: ReactNode; tone?: Tone }) {
  const cls = {
    plain: "bg-white border border-line",
    dark: "bg-fg text-white border border-fg",
    mine: "bg-accent-soft border border-accent/50",
    other: "bg-white border border-dashed border-line",
    bad: "bg-del-bg border border-del-fg/25",
    info: "bg-info-soft border border-info/40",
  }[tone];
  return (
    <div className={`rounded-lg px-3.5 py-3 ${cls}`}>
      <div className="text-[10pt] font-semibold">{name}</div>
      {note && <div className={`mt-0.5 text-[8.5pt] leading-[1.45] ${tone === "dark" ? "text-white/70" : "text-muted"}`}>{note}</div>}
    </div>
  );
}

export const Arrow = ({ label }: { label?: string }) => (
  <div className="flex flex-col items-center justify-center px-1 text-faint">
    {label && <span className="mb-0.5 text-[7.5pt] whitespace-nowrap">{label}</span>}
    <span className="text-[12pt] leading-none">→</span>
  </div>
);

/** Nodes in a row joined by arrows. `grow` gives relative widths. */
export function Flow({ items }: { items: { name: string; note?: ReactNode; tone?: Tone; grow?: number; arrow?: string }[] }) {
  return (
    <div className="flex items-stretch gap-1">
      {items.map((it, i) => (
        <div key={it.name + i} className="contents">
          {i > 0 && <Arrow label={it.arrow} />}
          <div style={{ flex: it.grow ?? 1 }} className="min-w-0 [&>div]:h-full">
            <Node name={it.name} note={it.note} tone={it.tone} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Bulleted list in body size. */
export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2 text-[10pt] leading-[1.55] text-muted">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-faint">·</span>
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Option comparison: criteria down the side, options across; the chosen column is outlined. Cell text starts with ✓, ✕ or –. */
export function Compare({
  columns,
  chosen,
  rows,
}: {
  columns: string[];
  chosen: number;
  rows: { criterion: string; cells: string[] }[];
}) {
  return (
    <div
      className="grid gap-2 text-[9pt] leading-[1.45]"
      style={{ gridTemplateColumns: `30mm repeat(${columns.length}, minmax(0, 1fr))` }}
    >
      <span />
      {columns.map((n, i) => (
        <div key={n} className={`rounded-lg px-2.5 py-2 text-center font-semibold ${i === chosen ? "bg-fg text-white" : ""}`}>
          {n}
        </div>
      ))}
      {rows.map((r) => (
        <div key={r.criterion} className="contents">
          <span className="self-center font-semibold">{r.criterion}</span>
          {r.cells.map((t, i) => (
            <div key={i} className={`rounded-lg bg-white px-2.5 py-2 ${i === chosen ? "border-2 border-fg" : "border border-line"}`}>
              <Mark text={t} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Colors a leading ✓ green and a leading ✕ red. */
function Mark({ text }: { text: string }) {
  const c = text[0];
  if (c !== "✓" && c !== "✕") return <>{text}</>;
  return (
    <>
      <span className={`mr-0.5 font-bold ${c === "✓" ? "text-accent" : "text-del-fg"}`}>{c}</span>
      {text.slice(1)}
    </>
  );
}

/**
 * Horizontal bars for comparing a few measured values. `value` sets the length, `display` is the text shown.
 * tone: bad = the problem (red), good = the result (green), plain = gray.
 */
export function Bars({ items, unit }: { items: { label: string; value: number; display: string; note?: string; tone?: "bad" | "good" | "plain" }[]; unit?: string }) {
  const max = Math.max(...items.map((i) => i.value));
  return (
    <div className="space-y-2.5">
      {items.map((it) => (
        <div key={it.label} className="grid grid-cols-[34mm_1fr] items-center gap-3 text-[9.5pt]">
          <span className="leading-[1.35] font-semibold">{it.label}</span>
          <div className="flex items-center gap-2.5">
            <div
              className={`h-[7mm] rounded-md ${{ bad: "bg-del-fg/75", good: "bg-accent", plain: "bg-fg/25" }[it.tone ?? "plain"]}`}
              style={{ width: `${Math.max(1.5, (it.value / max) * 78)}%` }}
            />
            <span className="font-mono text-[10pt] font-semibold whitespace-nowrap">{it.display}</span>
            {it.note && <span className="text-[8.5pt] text-faint">{it.note}</span>}
          </div>
        </div>
      ))}
      {unit && <p className="text-[8pt] text-faint">{unit}</p>}
    </div>
  );
}

/** A time line: dots on a rule with a date, a title and a short note under each. `point` marks the turning step. */
export function Steps({ items }: { items: { when: string; title: string; note?: string; point?: boolean }[] }) {
  return (
    <div className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((it, i) => (
        <div key={it.when + it.title} className="relative pr-3">
          <div className="flex items-center">
            <span className={`h-[3.2mm] w-[3.2mm] shrink-0 rounded-full ${it.point ? "bg-accent" : "border-2 border-fg bg-white"}`} />
            {i < items.length - 1 && <span className="h-[1.5px] flex-1 bg-line" />}
          </div>
          <div className="mt-2 font-mono text-[8.5pt] text-accent">{it.when}</div>
          <div className="mt-0.5 text-[10pt] leading-[1.35] font-semibold">{it.title}</div>
          {it.note && <div className="mt-1 text-[8.5pt] leading-[1.45] text-muted">{it.note}</div>}
        </div>
      ))}
    </div>
  );
}

/** Big numbers in a row, for results. `after` is shown in the accent color. */
export function Stats({ items }: { items: { value: string; label: string; before?: string }[] }) {
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((s) => (
        <div key={s.label} className="rounded-xl border border-line p-4">
          {s.before && <div className="font-mono text-[9pt] text-faint line-through decoration-faint/60">{s.before}</div>}
          <div className="text-[14pt] leading-tight font-bold text-accent">{s.value}</div>
          <div className="mt-1 text-[9pt] leading-[1.45] text-muted">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

/** Before/after table. */
export function BeforeAfter({ rows, head = ["전", "후"] }: { rows: { k: string; a: string; b: string }[]; head?: [string, string] }) {
  return (
    <table className="w-full text-[10pt]">
      <thead>
        <tr className="text-[8.5pt] text-faint">
          <th className="pb-1.5 text-left font-normal" />
          <th className="pb-1.5 text-right font-normal">{head[0]}</th>
          <th className="pb-1.5 text-right font-normal">{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.k} className="border-t border-line">
            <td className="py-2 text-muted">{r.k}</td>
            <td className="py-2 text-right font-mono">{r.a}</td>
            <td className="py-2 text-right font-mono font-semibold text-accent">{r.b}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Label + explanation rows, for "what we decided and why". */
export function Rows({ items }: { items: { k: string; v: ReactNode }[] }) {
  return (
    <div className="space-y-2.5">
      {items.map((r) => (
        <div key={r.k} className="grid grid-cols-[34mm_1fr] gap-4 border-t border-line pt-2.5 text-[10pt] leading-[1.55] first:border-t-0 first:pt-0">
          <span className="font-semibold">{r.k}</span>
          <span className="text-muted">{r.v}</span>
        </div>
      ))}
    </div>
  );
}

/** Print rules shared by every page that hosts slides. */
export const deckStyles = `
  @page { size: A4; margin: 18mm 14mm 16mm; }
  body > header, body > footer { display: none !important; }
  html, body { background: white !important; }
  .print-doc { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .print-doc * { box-shadow: none !important; filter: none !important; }
  /* Everything is drawn 1.14x so a page is filled; sizes inside are in pre-zoom units (182mm / 1.14 wide, 258mm / 1.14 tall). */
  .print-doc { zoom: 1.14; max-width: 159.6mm; }
  .slide { break-after: page; min-height: 225mm; }
  .print-doc > .slide:last-child { break-after: auto; }
`;

/** Landscape 16:9 pages: title, number, lead and conclusion in a left column, the diagrams on the right. */
export const wideStyles = `
  @page { size: 338.67mm 190.5mm; margin: 12mm 14mm 13mm; }
  body > header, body > footer { display: none !important; }
  html, body { background: white !important; }
  /* The site wrapper would keep 25mm side margins; the page margin is enough. */
  body > div { max-width: none !important; padding: 0 !important; }
  .print-doc { -webkit-print-color-adjust: exact; print-color-adjust: exact; max-width: none; }
  .print-doc * { box-shadow: none !important; filter: none !important; }
  .slide { display: grid !important; grid-template-columns: 86mm minmax(0, 1fr); grid-template-rows: auto 1fr; column-gap: 12mm; height: 164mm; break-after: page; overflow: hidden; }
  .print-doc > .slide:last-child { break-after: auto; }
  .slide-head { grid-column: 1; grid-row: 1; }
  .slide-foot { grid-column: 1; grid-row: 2; align-self: end; }
  .slide-body { grid-column: 2; grid-row: 1 / span 2; margin-top: 0 !important; align-self: center; min-width: 0; }
  .slide-title { flex-direction: column; align-items: flex-start !important; gap: 2mm !important; }
  .slide-title h2 { font-size: 19pt; line-height: 1.3; }
  .slide-hero { flex-direction: column; gap: 4mm !important; margin-top: 9mm !important; }
  .slide-hero > div:first-child > div:nth-last-child(2) { font-size: 26pt; }
  .slide-lead { align-self: stretch !important; border-left: 0 !important; padding-left: 0 !important; }
  .slide-lead-plain { margin-top: 7mm !important; }
  /* In the narrow left column the result numbers read better as rows: number, then what it is. */
  .slide-results { grid-template-columns: 1fr !important; row-gap: 2.5mm; }
  .slide-results > div { display: grid; grid-template-columns: 27mm minmax(0, 1fr); column-gap: 3mm; align-items: baseline; }
  .slide-results > div > div:last-child { margin-top: 0; }
  .slide.full { display: flex !important; flex-direction: column; }
  .slide.cover { grid-template-columns: minmax(0, 1fr) 132mm; }
  .slide.cover .slide-body { align-self: stretch; }
`;
