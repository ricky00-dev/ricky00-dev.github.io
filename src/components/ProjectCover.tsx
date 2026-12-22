/* eslint-disable @next/next/no-img-element */
import type { Project } from "@/content/projects";
import { CoverVideo } from "./CoverVideo";
import { Phone } from "./Shots";

export function ProjectCover({ p }: { p: Project }) {
  if (p.coverPhones) {
    return (
      <div className="grid-bg relative h-full w-full overflow-hidden bg-surface-2">
        {/* Anchored to the top so a tall card is filled; the bottom of the phones is cut off by the card. */}
        <div className="absolute inset-x-0 top-8 flex justify-center gap-4 lg:top-10">
          {p.coverPhones.map((src, i) => (
            <Phone key={src} src={src} alt="" className={`w-32 sm:w-36 lg:w-40 ${i === 1 ? "translate-y-8" : ""}`} />
          ))}
        </div>
      </div>
    );
  }
  if (p.coverVideo && p.video) {
    return <CoverVideo src={p.coverVideo} poster={p.video.poster} label={`${p.name} 시연 영상`} />;
  }
  if (p.cover) {
    return <img src={p.cover} alt={`${p.name} 화면`} className="h-full w-full object-cover object-top" />;
  }
  return <div className="grid-bg h-full w-full bg-surface-2" />;
}
