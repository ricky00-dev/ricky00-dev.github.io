/* eslint-disable @next/next/no-img-element */
import type { Project } from "@/content/projects";
import { CoverVideo } from "./CoverVideo";
import { Phone } from "./Shots";

export function ProjectCover({ p }: { p: Project }) {
  if (p.coverPhones) {
    return (
      <div className="grid-bg relative h-full w-full overflow-hidden bg-surface-2">
        {/* Both phones are shown whole. */}
        <div className="absolute inset-0 flex items-center justify-center gap-4">
          {p.coverPhones.map((src) => (
            <Phone key={src} src={src} alt="" className="w-28 lg:w-36" />
          ))}
        </div>
      </div>
    );
  }
  if (p.coverVideo && p.video) {
    return (
      <div className="flex h-full w-full items-center bg-zinc-950">
        <div className="aspect-video w-full">
          <CoverVideo src={p.coverVideo} poster={p.video.poster} label={`${p.name} 시연 영상`} />
        </div>
      </div>
    );
  }
  if (p.cover) {
    return (
      <div className="grid-bg flex h-full w-full items-center justify-center bg-surface-2 p-5">
        <img src={p.cover} alt={`${p.name} 화면`} className="max-h-full w-full rounded-lg border border-line object-contain shadow-sm" />
      </div>
    );
  }
  return <div className="grid-bg h-full w-full bg-surface-2" />;
}
