"use client";

import { useEffect } from "react";

// Landscape pages have a fixed height. Content that is shorter than its page leaves empty bands,
// so each block is enlarged (CSS zoom) to the largest size that still fits its area.
// Runs once in the print layout; the PDF script waits for `data-fitted` on <html>.
const MM = 96 / 25.4;

function grow(els: HTMLElement[], fits: () => boolean, max: number) {
  const set = (z: number) => els.forEach((e) => (e.style.zoom = String(z)));
  set(max);
  if (fits()) return;
  let lo = 0.8;
  let hi = max;
  for (let i = 0; i < 12; i++) {
    const mid = (lo + hi) / 2;
    set(mid);
    if (fits()) lo = mid;
    else hi = mid;
  }
  set(lo);
}

const h = (e: Element) => e.getBoundingClientRect().height;
const wide = (e: HTMLElement) => e.scrollWidth > e.clientWidth + 1;

export function Fit() {
  useEffect(() => {
    const run = () => {
      document.querySelectorAll<HTMLElement>(".slide").forEach((slide) => {
        const page = h(slide);
        if (!slide.classList.contains("full")) {
          const head = slide.querySelector<HTMLElement>(":scope > .slide-head");
          const foot = slide.querySelector<HTMLElement>(":scope > .slide-foot");
          const body = slide.querySelector<HTMLElement>(":scope > .slide-body");
          if (head && foot) grow([head, foot], () => h(head) + h(foot) + 5 * MM <= page && !wide(head) && !wide(foot), 1.2);
          if (body && !slide.classList.contains("cover")) grow([body], () => h(body) <= page && !wide(body), 1.35);
        }
        slide.querySelectorAll<HTMLElement>("[data-fit]").forEach((el) => {
          const box = el.parentElement!;
          const cs = getComputedStyle(box);
          const availH = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
          const availW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          grow([el], () => h(el) <= availH && el.getBoundingClientRect().width <= availW + 1 && !wide(el), 1.25);
        });
      });
      document.documentElement.dataset.fitted = "1";
    };
    document.fonts.ready.then(() => {
      // Phone screenshots are lazy-loaded; off-screen ones would never load and never report a size.
      const imgs = [...document.images];
      imgs.forEach((i) => (i.loading = "eager"));
      const loaded = Promise.all(
        imgs.filter((i) => !i.complete).map((i) => new Promise((r) => (i.addEventListener("load", r, { once: true }), i.addEventListener("error", r, { once: true })))),
      );
      Promise.race([loaded, new Promise((r) => setTimeout(r, 8000))]).then(run);
    });
  }, []);
  return null;
}
