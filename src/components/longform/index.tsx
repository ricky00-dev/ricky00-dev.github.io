import { ArchitectureCase } from "./ArchitectureCase";
import { DebateCase } from "./DebateCase";
import { Flagship } from "./LoadTestCase";
import { SearchFlagship } from "./SearchCase";
import { VoiceFlagship } from "./VoiceCase";

// Cases told at length. `titles` are the entries in projects.ts that a long form replaces.
export const longforms = [
  { titles: ["판정 전에는 AI 판정이 새지 않게", "끊겨도 이어 보는 토론 중계"], Component: ArchitectureCase },
  { titles: ["같은 데이터면 토론을 다시 돌리지 않기", "LLM 비용 상한"], Component: DebateCase },
  { titles: ["전시 관람객 100명 동시 접속 대비", "서버가 멈춘 원인은 GC가 아니라 스왑이었다"], Component: Flagship },
  { titles: ["두 글자 검색어가 표 전체를 읽던 문제"], Component: SearchFlagship },
  { titles: ["음성 리뷰 비동기 처리와 완료 알림"], Component: VoiceFlagship },
];

/**
 * Splits a list of case titles into the long forms that apply (every one of their titles is listed)
 * and a test for the titles they cover. Long forms come back in the order their first title appears.
 */
export function pickLongforms(titles: string[]) {
  const picked = longforms
    .filter((l) => l.titles.every((t) => titles.includes(t)))
    .sort((a, b) => titles.indexOf(a.titles[0]) - titles.indexOf(b.titles[0]));
  const covered = new Set(picked.flatMap((l) => l.titles));
  return { picked, covered };
}
