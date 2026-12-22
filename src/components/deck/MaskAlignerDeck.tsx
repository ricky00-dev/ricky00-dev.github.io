// Mask Aligner · 정렬 자동화: measurement, θ rotation, YOLO retraining and two-pair alignment, one decision per page.
// Facts are the same as the "mask-aligner" project in content/projects.ts and its whys/costs/conds in content/variants.ts
// (commit 4166799, PR #1, #3, #4). SW 3인이 함께 개발한 프로젝트라 개인 몫으로 쓰지 않습니다.
import { Bars, Bullets, Card, Flow, Node, Panel, Slide, Stats } from "./kit";

const K = "정렬 자동화";

export function MaskAlignerDeck() {
  return (
    <>
      <Slide
        kicker={K}
        title="정수 픽셀을 서브픽셀로"
        hero={{ before: "132px", value: "0.37px", label: "실장비 X·Y 자동 정렬 오차" }}
        lead="기존 키 측정은 윤곽선 꼭짓점과 템플릿 매칭 최고점을 정수 픽셀로 읽었습니다. 정렬 기준이 축별 0.5px라, 기준 안에 들어왔는지부터 판단할 수 없었습니다."
        closing="제어를 손보기 전에 측정 해상도를 먼저 올렸습니다."
        cond="합성 이미지 벤치마크와 2026-10-02 실장비 기록(commit 4166799). SW 3인이 함께 개발했고, X·Y 스테이지와 이송 레일, Z축은 HW팀이 제작했습니다. 오차는 화면 픽셀로만 쟀습니다."
      >
        <Panel label="측정 방법">
          <Flow
            items={[
              { name: "경계", note: "모서리에 수직인 방향의 밝기 기울기를 포물선으로 보간해 소수점 픽셀로 찾음", grow: 1.3 },
              { name: "직선", note: "모서리마다 직선을 맞춤. 마스크 사각형에 가려진 구간은 뺌", grow: 1.2 },
              { name: "중심", note: "교점으로 계산. 웨이퍼 십자는 팔 양쪽 모서리의 중심선 교점", tone: "dark", grow: 1.2 },
            ]}
          />
          <p className="mt-3 text-[9.5pt] leading-[1.55] text-muted">
            실장비에서는 정답 좌표를 알 수 없어, 정답을 아는 합성 이미지로 측정 방법끼리 먼저 비교한 뒤 장비에 올렸습니다.
          </p>
        </Panel>
        <Panel label="합성 이미지 중심 오차 중간값">
          <Bars
            items={[
              { label: "정수 픽셀", value: 0.456, display: "0.456px", tone: "bad" },
              { label: "서브픽셀", value: 0.079, display: "0.079px", note: "5.8배", tone: "good" },
            ]}
          />
        </Panel>
        <Stats
          items={[
            { value: "40초", label: "실장비 정렬에 걸린 시간" },
            { value: "14회", label: "실장비 정렬의 모터 명령 횟수" },
          ]}
        />
      </Slide>

      <Slide
        kicker={K}
        title="θ 회전까지 자동으로"
        hero={{ before: "172px", value: "0.49px", label: "θ 포함 전체 정렬의 XY 오차" }}
        lead="X·Y만 자동이라 마스크 방향은 사람이 손으로 맞춰야 했습니다. 회전용 서보는 방향과 시간만큼 도는 연속 회전 서보여서, 계산한 각도를 그대로 명령할 수 없었습니다."
        results={[
          { value: "29.6초", label: "θ 포함 전체 정렬에 걸린 시간" },
          { value: "0.18px", label: "가장 좋은 실행의 XY 오차 (전 64.6px)" },
          { value: "60ms", label: "서보 최소 펄스 (전 20ms)" },
        ]}
        closing="한 번에 맞추지 않고, 움직인 뒤 다시 재서 보정하는 것을 기준 안에 들어올 때까지 반복합니다."
        cond="2026-10-12 실장비에서 θ + XY 전체 정렬 3회(PR #1). 키가 겹친 상태에서는 측정이 약 ±2px 튀어 완료 직전에 맴도는 경우가 있었고, 이후 겹침 대응 작업으로 보완했습니다."
      >
        <div className="grid grid-cols-3 gap-3">
          <Card title="회전량을 카메라로 측정">펌웨어에 θ 명령(방향·시간)을 추가하고, 키 각도 변화로 펄스당 회전량을 재는 도구를 만들었습니다.</Card>
          <Card title="약 46ms 이하에는 무반응">측정해 보니 약 46ms 이하 펄스에는 서보가 반응하지 않아 최소 펄스를 올렸습니다.</Card>
          <Card title="키를 화면 전체에서 검색">θ가 돌면 웨이퍼 키가 마스크에서 멀어질 수 있기 때문입니다.</Card>
        </div>
        <Panel label="실장비 θ">
          <Bars
            items={[
              { label: "정렬 전", value: 11.5, display: "11.5°", tone: "bad" },
              { label: "정렬 후", value: 3.5, display: "3.5°", tone: "good" },
            ]}
          />
        </Panel>
      </Slide>

      <Slide
        kicker={K}
        title="실장비 프레임으로 다시 학습"
        hero={{ before: "27.4%", value: "97.7%", label: "두 키 모두 검출 (383프레임)" }}
        lead="합성 이미지로 학습한 YOLO는 실제 장비 영상에서 두 키를 모두 찾는 비율이 27.4%에 그쳤습니다."
        closing="최종 정렬 좌표는 YOLO 박스가 아니라 원본 경계를 다시 재서 정합니다. 모델은 키를 놓치지 않게 하는 역할입니다."
        cond="녹화한 정지 프레임 383장의 오프라인 평가. 자동 라벨의 정답은 규칙 기반 검출 결과입니다(PR #3 · weights-v1). 학습한 가중치는 Release로 배포하고, 팀원이 같은 파일을 받도록 해시와 설치 경로를 적었습니다."
      >
        <Panel label="학습 데이터를 만든 순서">
          <Flow
            items={[
              { name: "녹화", note: "정렬하는 동안 프레임 저장. 모터가 움직이던 프레임은 뺌" },
              { name: "자동 라벨", note: "실장비에서 검증한 규칙 기반 + 서브픽셀 검출로 생성", tone: "dark", grow: 1.2 },
              { name: "시간 구간 분할", note: "0.5초 간격 프레임이 거의 같아 무작위로 나누면 검증 점수가 부풀려짐", grow: 1.3 },
              { name: "학습", note: "1,863장, YOLO11n, 50 epoch" },
            ]}
          />
        </Panel>
        <Panel label="두 키 모두 검출한 비율">
          <Bars
            items={[
              { label: "합성 이미지 학습", value: 27.4, display: "27.4%", tone: "bad" },
              { label: "실장비 프레임 학습", value: 97.7, display: "97.7%", tone: "good" },
            ]}
            unit="97.7%는 규칙 기반 검출과 같은 수준입니다."
          />
        </Panel>
        <Stats
          items={[
            { value: "52ms", label: "프레임당 처리 시간" },
            { value: "p95 0.36px", label: "규칙 기반 측정과의 중심 차이" },
          ]}
        />
      </Slide>

      <Slide
        kicker={K}
        title="키 두 쌍을 동시에 맞추기"
        lead="마스크 키 2묶음과 웨이퍼 십자 2개를 한 카메라로 동시에 맞춰야 했습니다."
        closing="실제로 정렬이 이뤄지는 높이, 즉 마스크를 내린 상태에서 재도록 순서를 바꿨습니다."
        cond="2026-11-20 실장비에서 ALIGN FINISH. 쌍별 오차 (+1.8, −0.5)px, (−0.4, +2.4)px(PR #4). 정렬할 때마다 마스크를 내리고 올리는 시간이 각 5초씩 더 듭니다."
      >
        <div className="grid grid-cols-2 gap-3">
          <Node name="마스크가 검은 판 위에 있을 때" note="YOLO가 키를 하나도 못 찾았습니다." tone="bad" />
          <Node name="마스크를 올린 채로 잴 때" note="키 간격이 15% 크게 보여 두 쌍이 동시에 맞지 않았습니다." tone="bad" />
        </div>
        <Panel label="바꾼 정렬 순서">
          <Flow
            items={[
              { name: "START" },
              { name: "키 확인", note: "안 보이면 알리고 멈춤" },
              { name: "Z 내림", note: "마스크를 내림", tone: "dark" },
              { name: "θ · X · Y", note: "다시 재며 보정" },
              { name: "Z 올림" },
            ]}
          />
          <p className="mt-4 mb-3 text-[8.5pt] font-medium text-faint">화면에 보이는 키 간격</p>
          <Bars
            items={[
              { label: "마스크를 올린 채", value: 82.5, display: "82.5px", tone: "bad" },
              { label: "마스크를 내린 상태", value: 71.4, display: "71.4px", tone: "good" },
            ]}
          />
        </Panel>
        <Bullets
          items={[
            <><span className="font-semibold text-fg">모양 기반 검색.</span> YOLO가 놓쳐도 2×2 사각형 두 묶음의 배치로 키를 찾습니다(8/8 검출).</>,
            <><span className="font-semibold text-fg">추정해서 움직이지 않음.</span> START 때 키가 안 보이거나 정렬 중 5초 이상 사라지면 어느 키인지 알리고 모터를 멈춥니다.</>,
            <><span className="font-semibold text-fg">펌웨어 자동 인식.</span> 보드 펌웨어를 알아보고 명령을 바꿔 보내, 다른 펌웨어가 올라간 보드도 그대로 씁니다.</>,
          ]}
        />
        <Stats
          items={[
            { value: "1.2px 이하", label: "녹화 재생에서 마스크 중심 흔들림" },
            { value: "−0.12 · 0.97px", label: "최신 시연의 중심 오차 dx · dy" },
          ]}
        />
      </Slide>

      <Slide
        kicker={K}
        title="이루지 못한 것"
        lead="오차를 화면 픽셀로만 쟀습니다. 픽셀을 실제 길이로 바꾸는 교정을 하지 못해, 장비 기준의 μm 정확도는 말할 수 없습니다."
        results={[
          { value: "0.37px", label: "실장비 X·Y 정렬 오차 (전 132px)" },
          { value: "0.49px", label: "θ 포함 전체 정렬의 XY 오차 (전 172px)" },
          { value: "97.7%", label: "두 키 모두 검출 (전 27.4%)" },
        ]}
        closing="θ를 먼저 맞추고 X·Y를 맞춘 뒤 새 영상으로 다시 재는 반복으로 얻은 값입니다. μm 단위 정확도는 말할 수 없습니다."
        cond="Lab-Linked 캡스톤, SW 3인 + HW팀. 장비에 연결할 수 있는 노트북이 한 대뿐이라 SW 3명이 함께 코드를 짜고 바로 실장비에 올려 확인하며 만들었습니다. 캡스톤디자인 경진대회 은상."
      >
        <div className="grid grid-cols-3 gap-3">
          <Card title="인식률과 정렬 정확도는 다릅니다">YOLO 검출률이 올라도 정렬 좌표는 원본 경계를 다시 재서 정합니다. 정밀도는 측정 단계에서 나온다는 것을 실험으로 확인했습니다.</Card>
          <Card title="겹친 키에서 ±2px">키가 겹치면 측정이 약 ±2px 튀어 완료 직전에 맴도는 경우가 있었습니다. 이후 겹침 대응 작업으로 보완했습니다.</Card>
          <Card title="정렬마다 5초씩">마스크를 내린 상태에서 재기 때문에, 내리고 올리는 시간이 각 5초씩 더 듭니다.</Card>
        </div>
        <Panel label="누가 무엇을 만들었나">
          <div className="grid grid-cols-4 gap-2.5">
            <Node name="Vision" note="서브픽셀 측정, YOLO 파인튜닝, SAM2 연동" tone="mine" />
            <Node name="App" note="정렬 상태 머신, 운전 화면, 통합 스테이션" tone="mine" />
            <Node name="Firmware" note="Arduino 통합 펌웨어, θ 서보 제어, 가상 장비 시뮬레이터" tone="mine" />
            <Node name="Hardware" note="X·Y 스테이지, 이송 레일, Z축" tone="other" />
          </div>
          <p className="mt-3 text-[8.5pt] text-faint">
            초록: SW 3인이 함께 개발 · 점선: HW팀 제작. HW팀 펌웨어(이송 레일, Z축, 전자석, 레이저 거리 센서)는 정렬 펌웨어와 하나로 통합했습니다.
          </p>
        </Panel>
      </Slide>
    </>
  );
}
