// The told-at-length cases, shared by the PDF editions and the site's project pages.
import type { ReactNode } from "react";
import { ArchitectureDeck } from "./ArchitectureDeck";
import { DebateDeck, DebateDeckShort } from "./DebateDeck";
import { LoadTestDeck } from "./LoadTestDeck";
import { MaskAlignerDeck } from "./MaskAlignerDeck";
import { SearchDeck } from "./SearchDeck";
import { SecurityDeck } from "./SecurityDeck";
import { VoiceDeck } from "./VoiceDeck";

// A told-at-length case: the pages, the name shown in the contents, and the cases in projects.ts it replaces.
// `count` is the number of slides, shown on the site where all but the first are folded.
export type Deck = { name: string; note: string; pages: ReactNode; covers: string[]; count: number };

export const D = {
  architecture: {
    name: "서비스 설계",
    note: "AI보다 먼저 판정하게 만드는 흐름과 서버 구조",
    pages: <ArchitectureDeck />,
    count: 5,
    covers: ["판정 전에는 AI 판정이 새지 않게", "끊겨도 이어 보는 토론 중계", "퀴즈 정답이 응답으로 새지 않게"],
  },
  debate: {
    name: "토론 재사용과 비용",
    note: "같은 종목 동시 요청 6건을 토론 1건으로",
    pages: <DebateDeck />,
    count: 6,
    covers: ["같은 데이터면 토론을 다시 돌리지 않기", "LLM 비용 상한"],
  },
  debateShort: {
    name: "토론 재사용과 비용",
    note: "같은 종목 동시 요청 6건을 토론 1건으로",
    pages: <DebateDeckShort />,
    count: 3,
    covers: ["같은 데이터면 토론을 다시 돌리지 않기", "LLM 비용 상한"],
  },
  load: {
    name: "부하 테스트",
    note: "동시 100명 p95 0.48초, 멈춤의 원인 추적",
    pages: <LoadTestDeck />,
    count: 5,
    covers: ["전시 관람객 100명 동시 접속 대비", "서버가 멈춘 원인은 GC가 아니라 스왑이었다"],
  },
  search: {
    name: "두 글자 검색",
    note: "운영 응답 1.2초를 178ms로",
    pages: <SearchDeck />,
    count: 6,
    covers: ["두 글자 검색어가 표 전체를 읽던 문제"],
  },
  voice: {
    name: "음성 리뷰",
    note: "10~21초 걸리는 처리를 기다리지 않게",
    pages: <VoiceDeck />,
    count: 6,
    covers: ["음성 리뷰 비동기 처리와 완료 알림"],
  },
  security: {
    name: "운영과 보안",
    note: "2단계 인증, 모더레이션, 토큰, 배포 관문",
    pages: <SecurityDeck />,
    count: 5,
    covers: ["운영 콘솔 2단계 인증과 권한 분리", "신고가 실제 조치로 이어지도록 모더레이션 재설계", "배포 관문과 모니터링의 거짓 경보 줄이기"],
  },
  mask: {
    name: "정렬 자동화",
    note: "실장비 X·Y 오차 132px을 0.37px로",
    pages: <MaskAlignerDeck />,
    count: 5,
    covers: ["정수 픽셀 측정을 서브픽셀로", "θ 회전까지 자동으로", "실장비 프레임으로 YOLO 다시 학습", "키 두 쌍을 동시에 맞추기"],
  },
} satisfies Record<string, Deck>;


/** Decks shown on each project's page of the site, in reading order. */
export const siteDecks: Record<string, Deck[]> = {
  keepsa: [D.search, D.voice, D.security],
  "bull-and-bear": [D.architecture, D.debate, D.load],
  "mask-aligner": [D.mask],
};
