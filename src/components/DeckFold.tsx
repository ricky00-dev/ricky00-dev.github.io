"use client";

import { useRef, useState, type ReactNode } from "react";

// Shows the first slide of a case and unfolds the rest on demand.
// Opening leaves the scroll position alone; closing brings the top of the case back into view,
// because the slides that were on screen are gone.
export function DeckFold({ count, children }: { count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const toggle = () => {
    const closing = open;
    setOpen(!open);
    if (!closing) return;
    // After the slides are hidden, put the top of the case just under the site header.
    requestAnimationFrame(() => {
      const el = ref.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: "instant" });
    });
  };

  return (
    <div ref={ref} className={`deck-web mt-6 scroll-mt-24 ${open ? "open" : ""}`}>
      <div className="deck-slides">{children}</div>
      {count > 1 && (
        <button type="button" onClick={toggle} aria-expanded={open} className="deck-more">
          {open ? "접기 ↑" : `나머지 ${count - 1}장 펼치기 ↓`}
        </button>
      )}
    </div>
  );
}
