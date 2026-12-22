// Building blocks for the slide-style PDF: one decision per A4 page.
// Sizes are in print units; the page that hosts these sets `.slide { break-after: page }`.
import type { ReactNode } from "react";

/** One A4 page: small case label + big title, a short lead, the body, and a one-line conclusion bar. */
export function Slide({
  kicker,
  title,
  lead,
  children,
  closing,
  cond,
}: {
  kicker: string;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
  closing?: string;
  cond?: ReactNode;
}) {
  return (
    <section className="slide flex flex-col">
      <div className="flex items-baseline gap-3">
        <span className="shrink-0 text-[10pt] text-faint">{kicker}</span>
        <h2 className="text-[20pt] leading-tight font-bold tracking-tight">{title}</h2>
      </div>
      {lead && <p className="mt-4 max-w-[158mm] text-[11pt] leading-[1.7] text-muted">{lead}</p>}
      <div className="mt-7 flex-1 space-y-5">{children}</div>
      {closing && <p className="mt-6 rounded-xl bg-fg px-5 py-4 text-[11pt] font-semibold text-white">{closing}</p>}
      {cond && (
        <p className="mt-2.5 text-[8pt] leading-[1.6] text-faint">
          <span className="mr-1.5 font-semibold text-muted">조건</span>
          {cond}
        </p>
      )}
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

export type Tone = "plain" | "dark" | "mine" | "other";

/** A box in a diagram. mine = built by me (green), other = teammate's (dashed), dark = the point of the page. */
export function Node({ name, note, tone = "plain" }: { name: string; note?: ReactNode; tone?: Tone }) {
  const cls = {
    plain: "bg-white border border-line",
    dark: "bg-fg text-white border border-fg",
    mine: "bg-accent-soft border border-accent/50",
    other: "bg-white border border-dashed border-line",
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
              {t}
            </div>
          ))}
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
          <div className="text-[19pt] leading-tight font-bold text-accent">{s.value}</div>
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
