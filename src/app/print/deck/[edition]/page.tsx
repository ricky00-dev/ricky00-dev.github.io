// Slide-style A4 editions: one decision per page. Rendered to PDF by scripts/pdf.mjs. Not linked from the site.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { D, type Deck } from "@/components/deck";
import { wideStyles } from "@/components/deck/kit";
import { Fit } from "@/components/deck/Fit";
import { BriefProject, Closing, Contents, Cover, type CoverShot, ProjectIntro, Summary, Strengths, Timeline, type ContentsGroup, type Strength } from "@/components/deck/parts";
import { getProject, type Project } from "@/content/projects";

export const metadata: Metadata = { title: "조성빈 · 포트폴리오", robots: { index: false } };
export const dynamicParams = false;

// What the service is, in words a reader outside the team follows. Facts are from projects.ts and the long-form cases.
const ABOUT: Record<string, { what: string; did: string; team?: string }> = {
  "bull-and-bear": {
    what: "같은 종목, 같은 데이터를 두고 매수 AI와 매도 AI가 토론합니다. 사용자는 중재자 AI의 판정을 보기 전에 먼저 매수·보류·매도를 고르고, 3·7거래일 뒤 실제 주가로 AI와 같은 규칙에 따라 채점받습니다. 근거를 읽고 스스로 판단하는 눈을 기르는 서비스입니다.",
    did: "토론 형식과 판정·채점 규칙, 서버 구조와 계약을 설계하고 첫 토론 파이프라인부터 운영 배포까지 구현",
    team: "2명 (본인: 서비스 설계, Spring API, 웹, 배포·운영 / 팀원: 토론 엔진)",
  },
  keepsa: {
    what: "SNS와 AI로 장소를 발견하고 동선을 기록·공유하는 위치 기반 서비스입니다. 비어 있던 API를 구현하는 것으로 시작해 검색 성능, 음성 리뷰, 운영 콘솔 보안, 모더레이션, 배포·모니터링까지 맡았습니다. 버그는 테스트로 먼저 재현하고, 원인을 고친 뒤 회귀 테스트를 남겼습니다.",
    did: "백엔드 API 구현, 검색 성능·품질 개선, 운영 콘솔 인증·권한·모더레이션, 배포 관문과 모니터링 보완, 앱 QA 결함 수정",
  },
  "mask-aligner": {
    what: "카메라로 마스크 키와 웨이퍼 키의 위치·각도를 재고, 그 차이를 모터 명령으로 바꿔 웨이퍼를 정렬하는 장비 소프트웨어입니다. 장비에 연결할 수 있는 노트북이 한 대뿐이라, SW 3명이 함께 코드를 짜고 바로 실장비에 올려 확인하며 만들었습니다.",
    did: "SW 3인이 함께 개발: 서브픽셀 키 측정, θ·X·Y 폐루프 정렬과 키 2쌍 정렬, 실장비 프레임 YOLO 학습, Arduino 통합 펌웨어, 시뮬레이터, 운전 화면",
  },
};

type Block = { slug: string; decks: Deck[]; summary?: boolean } | { slug: string; brief: string[] };

type Edition = {
  slug: string;
  role: string;
  lead: [string, string, string];
  intro: string;
  highlights: { value: string; label: string }[];
  shots: CoverShot[];
  strengthsLead: string;
  strengths: Strength[];
  core: string;
  used: string;
  timeline: boolean;
  blocks: Block[];
};

const S = {
  compare: {
    title: "원인을 확인하고, 방법을 비교해 고릅니다",
    body: "두 글자 검색이 느린 원인을 운영 DB의 실행 계획으로 확인하고, 세 가지 방법을 같은 평가 세트로 비교해 골랐습니다. 부하 테스트에서 서버가 멈췄을 때는 GC와 스왑 두 가설을 기록과 대조해 하나를 기각했습니다.",
    where: "Keepsa 두 글자 검색 · 불앤베어 부하 테스트",
  },
  slow: {
    title: "느린 작업을 기다리지 않게 설계합니다",
    body: "수십 초 걸리는 음성 리뷰는 접수와 처리를 나눠 바로 응답하고 완료를 알립니다. 1~2분 걸리는 AI 토론은 입력 데이터가 같으면 다시 만들지 않고, 진행 중에 끊겨도 이어 볼 수 있게 했습니다.",
    where: "Keepsa 음성 리뷰 · 불앤베어 서비스 설계, 토론 재사용",
  },
  auth: {
    title: "인증과 권한을 직접 구현했습니다",
    body: "비밀번호 하나로 열리던 운영 콘솔에 TOTP 2단계 인증과 역할별 권한, 운영 기록을 넣었습니다. 같은 초에 두 번 갱신하면 뚫리던 토큰 재사용 탐지도 테스트로 재현해 고쳤습니다.",
    where: "Keepsa 운영과 보안",
  },
  operate: {
    title: "운영 서버를 재고, 원인을 기록으로 확인합니다",
    body: "전시 전에 운영 서버에 동시 100명 부하를 걸어 p95 0.48초를 확인했습니다. 통과한 결과에 남은 멈춤은 GC와 스왑 두 가설을 기록과 대조해 원인을 좁혔습니다.",
    where: "불앤베어 부하 테스트",
  },
  measure: {
    title: "실장비에서 재서 검증합니다",
    body: "정수 픽셀이던 키 측정을 서브픽셀로 바꾸고 θ·X·Y를 다시 재며 맞추는 폐루프로 실장비 X·Y 오차를 132px에서 0.37px로 줄였습니다. 실장비 영상으로 다시 학습해 키 인식률을 27.4%에서 97.7%로 올렸습니다.",
    where: "Mask Aligner 정렬 자동화",
  },
} satisfies Record<string, Strength>;

const SHOT = {
  keepsaMap: { src: "/images/keepsa/map.jpg", phone: true, caption: "Keepsa 지도 홈" },
  keepsaSearch: { src: "/images/keepsa/search.jpg", phone: true, caption: "Keepsa 초성 검색" },
  keepsaAdmin: { src: "/images/keepsa/admin-reports.jpg", caption: "Keepsa 운영 콘솔 신고 처리" },
  bnbHome: { src: "/images/bnb/home.jpg", phone: true, caption: "불앤베어 홈" },
  bnbDebate: { src: "/images/bnb/debate.jpg", phone: true, caption: "불앤베어 토론" },
  mask: { src: "/images/mask/process-poster.jpg", caption: "Mask Aligner 운전 화면과 실제 장비", right: true },
} satisfies Record<string, CoverShot>;

const CORE = "Java · Spring Boot · Python · FastAPI · PostgreSQL · Redis · Docker · AWS";

const editions: Edition[] = [
  {
    slug: "base",
    role: "Backend · Product Engineer",
    lead: ["만든 서비스를 ", "운영까지 책임지는", " 백엔드 개발자입니다."],
    intro:
      "Spring Boot와 FastAPI 백엔드를 중심으로, 웹과 앱 화면, 배포와 운영까지 직접 만들어 왔습니다. 위치 기반 서비스 Keepsa에 원년멤버로 합류해 백엔드를 맡고 있습니다.",
    highlights: [
      { value: "1.2s → 178ms", label: "두 글자 검색 응답 (Keepsa 운영)" },
      { value: "p95 0.48s", label: "운영 서버 동시 100명 부하 테스트 (불앤베어)" },
      { value: "132px → 0.37px", label: "실장비 X·Y 정렬 오차 (Mask Aligner)" },
    ],
    shots: [SHOT.keepsaMap, SHOT.bnbDebate, SHOT.mask],
    strengthsLead: "서버를 만들고, 실기기로 확인하고, 운영하며 고칩니다.",
    strengths: [S.compare, S.slow],
    core: CORE,
    used: "React · TypeScript · Flutter · OpenCV · YOLO · Arduino · GitHub Actions · Testcontainers",
    timeline: false,
    blocks: [
      { slug: "keepsa", decks: [D.search], summary: true },
      { slug: "bull-and-bear", decks: [D.architecture], summary: true },
      { slug: "mask-aligner", decks: [D.mask] },
      { slug: "union", brief: ["JWT 인증과 Auth 도메인", "한글 자모 분해 검색", "Redis ZSET 인기 검색어와 차등 캐시", "FCM 푸시와 인박스 알림"] },
    ],
  },
  {
    slug: "backend",
    role: "Backend Engineer",
    lead: ["만든 서비스를 ", "운영까지 책임지는", " 백엔드 개발자입니다."],
    intro:
      "Spring Boot와 FastAPI로 API를 만들고, 운영 서버에 올려 직접 운영했습니다. 위치 기반 서비스 Keepsa에 원년멤버로 합류해 백엔드를 맡고 있고, 졸업 전시 프로젝트 불앤베어로 캡스톤 페스티벌 장려상을 받았습니다.",
    highlights: [
      { value: "p95 0.48s", label: "운영 서버 동시 100명 부하 테스트 (불앤베어)" },
      { value: "1.2s → 178ms", label: "두 글자 검색 응답 (Keepsa 운영)" },
      { value: "6 → 1건", label: "같은 종목 동시 요청의 토론 생성 (불앤베어)" },
    ],
    shots: [SHOT.bnbHome, SHOT.bnbDebate, SHOT.keepsaMap, SHOT.keepsaSearch],
    strengthsLead: "서버를 만들고, 실기기로 확인하고, 운영하며 고칩니다.",
    strengths: [S.compare, S.slow],
    core: CORE,
    used: "React · TypeScript · Flutter · GitHub Actions · Testcontainers · Flyway · Nginx · Caddy",
    timeline: false,
    blocks: [
      { slug: "bull-and-bear", decks: [D.architecture, D.debateShort], summary: true },
      { slug: "keepsa", decks: [D.search, D.voice], summary: true },
      { slug: "union", brief: ["JWT 인증과 Auth 도메인", "한글 자모 분해 검색", "Redis ZSET 인기 검색어와 차등 캐시", "FCM 푸시와 인박스 알림"] },
    ],
  },
  {
    slug: "security",
    role: "IT Infra · Security",
    lead: ["만든 서비스를 직접 운영하며 ", "인증 · 권한 · 배포 · 장애 대응", "을 다뤘습니다."],
    intro:
      "서비스를 만들어 운영 서버에 올리고 직접 운영했습니다. 운영 콘솔의 인증과 권한, 배포 관문과 모니터링, 부하 테스트와 장애 원인 추적을 맡았습니다.",
    highlights: [
      { value: "TOTP 2FA", label: "운영 콘솔 2단계 인증 · 권한 분리 · 운영 기록" },
      { value: "p95 0.48s", label: "운영 서버 동시 100명 부하 테스트" },
      { value: "정보처리기사", label: "2026.12 취득 · SQLD 보유" },
    ],
    shots: [SHOT.keepsaAdmin, SHOT.bnbHome],
    strengthsLead: "만든 서비스를 직접 운영하며, 막아야 할 것과 재야 할 것을 다뤘습니다.",
    strengths: [S.auth, S.operate],
    core: "Spring Security · JWT · TOTP · Docker · Nginx · Caddy · AWS EC2 · GitHub Actions",
    used: "Java · Spring Boot · Python · FastAPI · PostgreSQL · Redis · k6",
    timeline: false,
    blocks: [
      { slug: "keepsa", decks: [D.security], summary: true },
      { slug: "bull-and-bear", decks: [D.load], summary: true },
    ],
  },
  {
    slug: "equipment",
    role: "Vision · Equipment Software",
    lead: ["카메라로 재고 모터로 맞추는 장비 소프트웨어를 ", "실장비에서 검증", "했습니다."],
    intro:
      "웨이퍼를 정렬하는 반도체 장비 소프트웨어를 SW 3인이 함께 만들어 캡스톤디자인 경진대회 은상을 받았습니다. 서비스 쪽에서는 운영 서버를 재고 장애 원인을 기록으로 확인했습니다.",
    highlights: [
      { value: "132px → 0.37px", label: "실장비 X·Y 정렬 오차 (Mask Aligner)" },
      { value: "27.4% → 97.7%", label: "실장비 영상 키 인식률" },
      { value: "은상", label: "2026 캡스톤디자인 경진대회" },
    ],
    shots: [SHOT.mask, SHOT.bnbDebate],
    strengthsLead: "재서 확인한 것만 됐다고 말합니다.",
    strengths: [S.measure, S.operate],
    core: "Python · OpenCV · YOLO · PyTorch · Arduino · 폐루프 제어",
    used: "Java · Spring Boot · PostgreSQL · Docker · AWS EC2 · k6",
    timeline: false,
    blocks: [
      { slug: "mask-aligner", decks: [D.mask] },
      { slug: "bull-and-bear", decks: [D.load], summary: true },
    ],
  },
];

export function generateStaticParams() {
  return editions.map((e) => ({ edition: e.slug }));
}

const stack = [
  { group: "Backend", items: "Java, Spring Boot, Spring Security, JPA, Python, FastAPI, SQLAlchemy" },
  { group: "Frontend · App", items: "React, TypeScript, Next.js, Tailwind CSS, Flutter" },
  { group: "Database", items: "PostgreSQL, Redis, Flyway" },
  { group: "Infra", items: "Docker, Nginx, Caddy, AWS EC2 · S3 · SQS, Google Cloud, GitHub Actions" },
  { group: "Realtime", items: "SSE, WebSocket, Redis Pub/Sub, FCM" },
  { group: "Vision · Embedded", items: "OpenCV, YOLO, SAM2, PyTorch, Arduino" },
  { group: "Testing", items: "Pytest, JUnit, Testcontainers" },
];
const awards = [
  { name: "캡스톤디자인(종합설계) 경진대회 은상", note: "Mask Aligner · 단국대학교 공과대학장 수여", date: "2026.12" },
  { name: "캡스톤 페스티벌 장려상", note: "불앤베어 · SW중심대학사업단장 수여", date: "2026.11" },
];
const credentials = [
  { name: "정보처리기사", issuer: "한국산업인력공단", date: "2026.12" },
  { name: "SQL 개발자 (SQLD)", issuer: "Kdata", date: "2026.03" },
  { name: "데이터분석 준전문가 (ADsP)", issuer: "Kdata", date: "2026.03" },
  { name: "TOEIC Speaking IH (150)", issuer: "ETS", date: "2026.03" },
];

const need = (slug: string): Project => {
  const p = getProject(slug);
  if (!p) throw new Error(`unknown project ${slug}`);
  return p;
};

export default async function Page({ params }: { params: Promise<{ edition: string }> }) {
  const { edition } = await params;
  const e = editions.find((x) => x.slug === edition);
  if (!e) notFound();

  const groups: ContentsGroup[] = e.blocks.map((b) => {
    const p = need(b.slug);
    return {
      name: p.name,
      note: `${p.period} · ${p.team}`,
      items: "decks" in b ? b.decks.map((d) => ({ title: d.name, note: d.note })) : [{ title: p.headline, note: "한 쪽 요약" }],
    };
  });

  return (
    <div className="print-doc bg-white text-fg">
      <style>{wideStyles}</style>
      <Fit />
      <Cover role={e.role} lead={e.lead} intro={e.intro} highlights={e.highlights} shots={e.shots} />
      <Strengths lead={e.strengthsLead} items={e.strengths} core={e.core} used={e.used} />
      <Contents groups={groups} />
      {e.timeline && (
        <Timeline
          title="프로젝트"
          lead="네 프로젝트를 차례로 적었습니다."
          items={e.blocks.map((b) => ({ p: need(b.slug), line: need(b.slug).tagline, featured: false }))}
        />
      )}
      {e.blocks.map((b, i) => {
        const p = need(b.slug);
        if ("brief" in b) {
          const points = p.cases.filter((c) => b.brief.includes(c.title)).map((c) => `${c.title}. ${c.result.replace(/\*\*/g, "")}`);
          return <BriefProject key={p.slug} p={p} points={points} />;
        }
        const covered = new Set(b.decks.flatMap((d) => d.covers));
        const about = ABOUT[p.slug];
        return (
          <div key={p.slug} className="contents">
            <ProjectIntro no={i + 1} p={p} what={about.what} did={about.did} team={about.team} next={b.decks.map((d) => ({ title: d.name, note: d.note }))} />
            {b.decks.map((d) => (
              <div key={d.name} className="contents">
                {d.pages}
              </div>
            ))}
            {b.summary && <Summary p={p} cases={p.cases.filter((c) => !covered.has(c.title)).slice(0, 4)} limit={5} />}
          </div>
        );
      })}
      <Closing stack={stack} awards={awards} credentials={credentials} />
    </div>
  );
}
