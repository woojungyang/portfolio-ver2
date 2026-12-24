// Onemove — the 0.5px border story (경력기술서 v3.1). Code: together-training-reservation-admin-client
// commit 1183da2 (2024-11-26, "border 0.5px shadow 로 변경 작업") and onemove-reservation-admin-client
// (border-*-[0.5px] still in 20 places). The demo measures the line on the reader's own screen.
import { useEffect, useRef, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const WAYS: { key: string; label: string; style: React.CSSProperties; code: string }[] = [
  { key: "border", label: "border 0.5px", style: { borderBottom: "0.5px solid #191f28" }, code: "border-b-[0.5px]" },
  { key: "shadow", label: "shadow 0.5px", style: { boxShadow: "0 0.5px 0 #191f28" }, code: "shadow-[0_0.5px_0_#ACACAC]" },
  { key: "one", label: "border 1px", style: { borderBottom: "1px solid #191f28" }, code: "border-b" },
];

function HairlineDemo() {
  const [dpr, setDpr] = useState(1);
  const [zoom, setZoom] = useState(1);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [measured, setMeasured] = useState<string[]>([]);
  useEffect(() => {
    const read = () => {
      setDpr(window.devicePixelRatio || 1);
      setMeasured(refs.current.map((el, i) => {
        if (!el) return "";
        const cs = getComputedStyle(el);
        return i === 1 ? "그림자 (두께 계산 없음)" : cs.borderBottomWidth;
      }));
    };
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return (
    <div className={e.demoLight}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>지금 이 화면에서 그려지는 선</span>
        <div className={e.seg} role="group" aria-label="확대">
          {[1, 4, 8].map((z) => (
            <button key={z} type="button" aria-pressed={zoom === z} onClick={() => setZoom(z)}>{z}배 확대</button>
          ))}
        </div>
      </div>
      <div className={d.hairRows}>
        {WAYS.map((w, i) => (
          <div key={w.key} className={d.hairRow}>
            <div className={d.hairLabel}>
              <b>{w.label}</b>
              <code>{w.code}</code>
            </div>
            <div className={d.hairStage}>
              <div className={d.hairZoom} style={{ transform: `scale(${zoom})` }}>
                <div ref={(el) => { refs.current[i] = el; }} className={d.hairLine} style={w.style} />
              </div>
            </div>
            <span className={d.hairMeasure}>{measured[i]}</span>
          </div>
        ))}
      </div>
      <p className={e.note}>
        이 화면의 기기 픽셀 비율은 <b>{dpr}</b> 입니다. 비율이 1인 일반 모니터에서는 0.5px 테두리가 1px로 계산돼 그려지고, 2 이상인 레티나
        화면에서야 실제 반 픽셀이 됩니다. 확대는 CSS 변형이라 계산값은 그대로이고, 모양만 키워 보여 줍니다. 그림자로 흉내 낸 선은 확대할수록
        흐린 띠로 번집니다.
      </p>
    </div>
  );
}

export const onemove: Episode = {
  slug: "onemove",
  company: "아멕스지 코리아",
  name: "Onemove",
  period: "2025.01.24 – 2025.02.28",
  title: ["디자이너는 0.5px을 원했고,", "브라우저는 1px을 그렸다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "Tailwind CSS", "react-query", "shadcn/ui", "react-big-calendar"],
  intro: [
    "먼저 아래 선 세 개를 봐 주세요. 셋 다 기획서대로 ‘0.5px 구분선’을 만들려던 코드예요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <HairlineDemo />, cap: "실제로 계산된 두께를 이 페이지가 직접 읽어 표시합니다." },
    {
      t: "p",
      c: (
        <>
          Onemove 는 운동센터의 지점 운영 · 수업 · 회원 관리 백오피스예요. 먼저 만든 <b>같이운동</b> 어드민과 같은 구조를, 다른 브랜드와 디자인
          가이드에 맞춰 다시 구축했습니다. 프론트엔드 2명, 백엔드 1명이 한 달 남짓 만에 지점관리 · 매출 · 일정 · 회원 · 강사 · 수강권 · 메시지 ·
          설정 화면을 만들어야 했어요.
        </>
      ),
    },
    { t: "h2", c: "“적용했다”와 “적용됐다”는 달랐어요" },
    {
      t: "p",
      c: (
        <>
          기획서의 섹션 구분선은 모두 0.5px 이었습니다. Tailwind 로 <code>border-b-[0.5px]</code> 를 넣고 끝난 줄 알았는데, 크롬 개발자 도구로
          확인하니 실제로는 1px 로 그려지고 있었어요. 인라인 스타일로 바꿔도, className 우선순위를 조정해도 그대로였습니다.
        </>
      ),
    },
    { t: "p", c: "우선순위 문제가 아니었어요. 원인은 브라우저 쪽에 있었습니다." },
    {
      t: "causes",
      items: [
        <>일반 모니터(기기 픽셀 비율 1)에서는 브라우저가 테두리를 최소 1px 로 그립니다. 0.5px 을 직접 그릴 방법이 없어요.</>,
        <>그림자(shadow)로 흉내 내면 보통 배율에서는 얇아 보이지만, 확대하면 선이 흐린 띠로 드러나 디자인 의도와 맞지 않았어요.</>,
      ],
    },
    { t: "h2", c: "그림자로 바꿔 봤어요" },
    {
      t: "p",
      c: "같은 구조인 같이운동 코드에 그 시도가 남아 있어요. 2024년 11월 26일, 구분선을 전부 0.5px 그림자로 바꾼 커밋입니다.",
    },
    {
      t: "diff",
      title: "",
      labels: ["border 0.5px", "shadow 0.5px"],
      before: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px] pb-[30px]" },
        { t: "  border-b-[0.5px] border-b-[#ACACAC] mb-[30px]\">", m: "del" },
      ],
      after: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px] pb-[30px]" },
        { t: "  mb-[30px] shadow-[0_0.5px_0_#ACACAC]\">", m: "add" },
      ],
      cap: "같이운동 커밋 1183da2 (14개 파일). 위 데모의 두 번째 줄이 이 방식이에요.",
    },
    {
      t: "p",
      c: "확대해 보면 바로 보입니다. 그림자는 선이 아니라 번진 띠라서, 화면을 키울수록 경계가 흐려졌어요. 결국 이 방법은 버렸습니다.",
    },
    { t: "h2", c: "그래서 대안을 들고 기획자에게 갔어요" },
    {
      t: "chat",
      title: "기획 확인",
      who: ["나", "기획"],
      recon: true,
      bubbles: [
        { me: true, text: "0.5px 테두리는 일반 모니터에서 브라우저가 1px 로 그립니다. 그림자로 흉내 내 봤는데, 확대하면 선이 흐려져서 의도와 달라져요." },
        { me: true, text: "1px 로 가고, 대신 선 색을 더 옅게 해서 얇아 보이게 하는 건 어떨까요?" },
        { text: "그럼 1px 로 가고, 색은 기존 색을 유지할게요." },
      ],
    },
    {
      t: "p",
      c: (
        <>
          결정은 <b>1px + 기존 색 유지</b>였습니다. “안 됩니다”가 아니라 “이렇게 해 봤고, 여기서 막혔고, 그래서 이 안을 제안합니다”로
          가져갔어요.
        </>
      ),
    },
    { t: "quote", c: "디자인 요구와 기술 한계가 부딪히면, 대체안의 한계까지 확인한 뒤에 가져가야 결정이 빨리 난다." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["렌더링 결과를 도구로 확인한다", "코드에 값을 넣은 것과 화면에 그렇게 그려진 것은 다릅니다. 개발자 도구의 계산값으로 확인하는 습관이 생겼어요."],
        ["대체안은 한계까지 시험하고 가져간다", "‘안 됩니다’ 대신 ‘이렇게 해 봤고 여기서 막힙니다, 그래서 이 안을 제안합니다’로 가져가면 결정이 빨라요."],
        ["같은 구조, 다른 브랜드", "같이운동의 구조와 컴포넌트를 재사용해 한 달 남짓 만에 다른 브랜드의 백오피스를 구축했습니다."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1 · Onemove", "문제 · 원인 · 해결 · 결정 내용"],
        ["같이운동 저장소 · 커밋 1183da2 (2024-11-26)", "border 0.5px → shadow 0.5px 교체 시도"],
        ["Onemove 저장소 · src/**/*.tsx", "border-*-[0.5px] 20곳 (일반 모니터에서는 1px 로 그려짐)"],
      ],
    },
  ],
};
