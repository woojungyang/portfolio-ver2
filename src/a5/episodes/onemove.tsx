// Onemove — the 0.5px border story (경력기술서 v3.1). Code: together-training-reservation-admin-client
// commit 1183da2 (2024-11-26, "border 0.5px shadow 로 변경 작업", 14 files). The demo measures the line on
// the reader's own screen: computed border width, device pixel ratio, and the drawn result.
import { useEffect, useRef, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const WAYS: { key: string; label: string; style: React.CSSProperties; code: string; pseudo?: boolean }[] = [
  { key: "border", label: "border 0.5px", style: { borderBottom: "0.5px solid #191f28" }, code: "border-b-[0.5px]" },
  { key: "shadow", label: "shadow 0.5px", style: { boxShadow: "0 0.5px 0 #191f28" }, code: "shadow-[0_0.5px_0_#ACACAC]" },
  { key: "scale", label: "1px 를 반으로 축소", style: {}, code: "::after { height:1px; transform:scaleY(.5) }", pseudo: true },
  { key: "light", label: "1px + 옅은 색", style: { borderBottom: "1px solid #b0b8c1" }, code: "border-b border-[#B0B8C1]" },
];

function HairlineDemo() {
  const [dpr, setDpr] = useState(1);
  const [zoom, setZoom] = useState(1);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [measured, setMeasured] = useState<string[]>([]);
  useEffect(() => {
    const read = () => {
      const r = window.devicePixelRatio || 1;
      setDpr(r);
      setMeasured(
        refs.current.map((el, i) => {
          if (!el) return "";
          if (WAYS[i].key === "shadow") return "두께 개념 없음 (그림자)";
          if (WAYS[i].pseudo) return `0.5px → 기기 픽셀 ${Math.max(0.5 * r, 0.5)}개 분량`;
          const w = parseFloat(getComputedStyle(el).borderBottomWidth);
          return `계산값 ${w}px · 기기 픽셀 ${Math.round(w * r * 100) / 100}개`;
        }),
      );
    };
    read();
    const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    mq.addEventListener?.("change", read);
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("resize", read);
      mq.removeEventListener?.("change", read);
    };
  }, []);
  return (
    <div className={e.demoLight}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>지금 이 화면에서 그려지는 선 · 기기 픽셀 비율 {dpr}</span>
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
                <div ref={(el) => { refs.current[i] = el; }} className={`${d.hairLine} ${w.pseudo ? d.hairScale : ""}`} style={w.style} />
              </div>
            </div>
            <span className={d.hairMeasure}>{measured[i]}</span>
          </div>
        ))}
      </div>
      <p className={e.note}>
        이 페이지가 브라우저의 계산값과 기기 픽셀 비율을 직접 읽어 표시해요. 비율 1 화면에서 0.5px 테두리는 기기 픽셀 1개(=1px)로 올림되어 그려지고, 2 이상인
        레티나 화면에서는 기기 픽셀 1개가 곧 0.5px 이라 그대로 그려집니다. 확대는 CSS 변형이라 계산값은 그대로이고 모양만 키워 보여 줘요.
      </p>
    </div>
  );
}

export const onemove: Episode = {
  slug: "onemove",
  company: "아멕스지 코리아",
  name: "Onemove",
  period: "2025.01.24 – 2025.02.28",
  title: ["0.5px 선을 그었는데", "모니터는 1px을 그렸다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "Tailwind CSS", "react-query", "shadcn/ui", "react-big-calendar"],
  intro: [
    "Onemove 는 운동센터의 지점 운영 · 수업 · 회원 관리 백오피스예요. 먼저 만든 같이운동 어드민과 같은 구조를, 다른 브랜드와 디자인 가이드에 맞춰 한 달 남짓 만에 다시 구축했습니다.",
    "기획서의 섹션 구분선은 모두 0.5px 이었어요. 아래 네 줄은 그걸 만들려고 실제로 쓰거나 검토한 방법들이에요. 지금 보고 계신 화면에서 어떻게 그려지는지 보세요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <HairlineDemo /> },
    { t: "h2", c: "“적용했다”와 “적용됐다”는 달랐어요" },
    {
      t: "p",
      c: (
        <>
          Tailwind 로 <code>border-b-[0.5px]</code> 를 넣고 끝난 줄 알았어요. 그런데 크롬 개발자 도구의 Computed 탭을 보니 테두리가 1px 로 계산돼 있었습니다.
          인라인 스타일로 바꿔도, className 우선순위를 조정해도 그대로였어요. 우선순위 문제라면 값이 아예 안 먹어야 하는데, 값은 먹었고 숫자만 바뀌어 있었죠.
        </>
      ),
    },
    { t: "h2", c: "CSS 픽셀과 기기 픽셀" },
    {
      t: "p",
      c: (
        <>
          CSS 의 1px 은 화면의 물리적인 점 하나가 아니에요. 기기 픽셀 비율(devicePixelRatio)이 1인 일반 모니터에서는 1px = 점 1개, 레티나처럼 2인 화면에서는 1px =
          점 2개입니다. 그리고 브라우저는 테두리 두께를 <b>기기 픽셀 단위로 맞춰</b> 그려요. 0보다 크고 점 1개보다 얇은 테두리는 점 1개로 올림합니다.
        </>
      ),
    },
    {
      t: "lessons",
      items: [
        ["비율 1 (일반 모니터)", <>0.5px = 점 0.5개 → <b>점 1개로 올림</b>. 화면에는 1px 과 똑같이 그려져요. 개발자 도구에도 1px 로 찍힙니다.</>],
        ["비율 2 (레티나 · 대부분의 휴대폰)", <>0.5px = 점 1개 → <b>그대로</b>. 디자이너의 맥북에서는 시안대로 보였을 거예요.</>],
        ["비율 1.25 · 1.5 (윈도우 배율)", <>0.5px = 점 0.625 · 0.75개 → 역시 점 1개로 올림. 같은 0.5px 이 화면마다 다른 두께가 돼요.</>],
      ],
    },
    {
      t: "p",
      c: "그러니까 ‘0.5px 이 안 된다’는 말은 반만 맞아요. 레티나에서는 되고, 일반 모니터에서는 물리적으로 불가능했습니다. 관리자 화면은 일반 모니터에서도 쓰이는 화면이었어요.",
    },
    { t: "h2", c: "그럼 반 픽셀처럼 ‘보이게’ 하면 되지 않을까" },
    {
      t: "p",
      c: "먼저 그림자로 흉내 내 봤어요. 같은 구조인 같이운동 코드에 그 시도가 남아 있습니다. 구분선을 전부 0.5px 그림자로 바꾼 커밋이에요.",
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
      cap: "같이운동 커밋 1183da2 (2024-11-26, 14개 파일).",
    },
    {
      t: "p",
      c: (
        <>
          그림자는 테두리와 달리 기기 픽셀로 올림되지 않아요. 대신 점 하나를 반만 덮는 선은 <b>안티앨리어싱</b>으로 처리돼서, 점 1개 두께에 색이 절반쯤 옅어진 선으로
          그려집니다. 얼핏 얇아 보이는 이유예요. 하지만 화면을 확대하면 그 ‘옅은 1px’이 선이 아니라 번진 띠로 드러났고, 브라우저 · 배율마다 번지는 정도가 달랐어요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          흔히 쓰는 다른 방법, 1px 선을 <code>transform: scaleY(0.5)</code> 로 반 줄이는 것도 결과는 같아요. 비율 1 화면에서 점 반 개는 결국 안티앨리어싱으로 옅게
          칠해진 점 1개예요. 여기서 하나를 알게 됐어요. <b>일반 모니터에서 ‘0.5px 처럼 보이는’ 모든 방법은, 결국 ‘옅은 색의 1px’이다.</b>
        </>
      ),
    },
    { t: "h2", c: "그렇다면 색을 직접 고르는 게 정직하다" },
    {
      t: "p",
      c: "흉내 내는 기법은 브라우저가 대신 색을 옅게 만들고, 그 정도를 우리가 통제하지 못해요. 같은 효과를 원한다면 1px 로 그리고 색을 직접 정하는 편이 모든 화면에서 똑같이 보이고, 코드도 읽기 쉬워요. 이 근거를 들고 기획자에게 갔습니다.",
    },
    {
      t: "chat",
      title: "기획 확인",
      who: ["나", "기획"],
      recon: true,
      bubbles: [
        { me: true, text: "0.5px 테두리는 일반 모니터에서 브라우저가 1px 로 올려서 그립니다. 그림자로 흉내 내 봤는데, 확대하면 선이 번져 보여서 의도와 달라져요." },
        { me: true, text: "1px 로 가고, 얇아 보이게 하고 싶으시면 선 색을 옅게 조정하는 건 어떨까요?" },
        { text: "그럼 1px 로 가고, 색은 기존 색을 유지할게요." },
      ],
    },
    {
      t: "p",
      c: (
        <>
          결정은 <b>1px + 기존 색 유지</b>였어요. 제가 제안한 ‘옅은 색’은 채택되지 않았지만, 그건 디자인의 선택이고 저는 그 선택지를 정확히 보여 준 걸로 충분했어요.
          “안 됩니다”가 아니라 “이렇게 해 봤고, 여기서 막혔고, 그래서 이 안이 있습니다”로 가져갔어요.
        </>
      ),
    },
    { t: "quote", c: "디자인 요구와 기술 한계가 부딪히면, 대체안의 한계까지 확인한 뒤에 가져가야 결정이 빨리 난다." },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: (
        <>
          구분선 두께와 색을 화면마다 <code>border-b-[0.5px] border-b-[#ACACAC]</code> 처럼 직접 쓰지 않고, <code>border-divider</code> 같은 토큰 하나로 묶겠어요. 이번처럼
          ‘두께를 바꾼다 · 색을 바꾼다’가 결정될 때 14개 파일을 고치는 대신 한 줄만 바꾸면 됩니다. 그리고 디자이너와는 처음부터 ‘이 선은 어떤 화면에서 보는가’를
          같이 정하겠어요. 두께는 숫자가 아니라 보는 화면에 따라 정해지는 값이었으니까요.
        </>
      ),
    },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["렌더링 결과를 도구로 확인한다", "코드에 값을 넣은 것과 화면에 그렇게 그려진 것은 달라요. Computed 값과 기기 픽셀 비율까지 확인하는 습관이 생겼어요."],
        ["흉내 내는 기법의 실체를 안다", "비율 1 화면에서 반 픽셀 기법은 모두 ‘옅은 1px’이에요. 그걸 알면 통제할 수 있는 값(색)으로 바로 갈 수 있어요."],
        ["대체안은 한계까지 시험하고 가져간다", "‘해 봤고, 여기서 막혔고, 그래서 이 안’ — 이 순서면 결정이 빨라요."],
      ],
    },
    { t: "h2", c: "0.5px 은 커밋 하나, 2월엔 146개였어요" },
    { t: "p", c: "선 굵기 이야기는 하루짜리였어요. 이 저장소 커밋 169개 중 154개가 제 것이고, 그중 146개가 2월 한 달에 몰려 있어요. 같이운동과 같은 회사의 다음 프로젝트였고, 오픈 일정이 짧았습니다." },
    { t: "facts", items: [["2025-01 · 합류", "8"], ["2025-02 · 오픈 준비", "146"], ["메시지에 ‘퍼블리싱’", "32"]] },
    { t: "steps", items: [
      ["수강권 (17개 커밋)", "가장 많이 나오는 도메인이에요. 수강권 등록 조건과 분기 처리."],
      ["조건 · 필터링 · 분기 처리", "‘분기처리’ 13, ‘조건’ 11, ‘필터링’ 11. 상태마다 다른 버튼 · 목록을 보여 주는 일이 많았어요."],
      ["회원관리 · 예약회원 · 일정", "회원 목록과 예약 회원, 일정 화면. 같이운동에서 만든 구조를 많이 가져왔어요."],
      ["결제 · 로그 · 히스토리", "결제 내역과 변경 이력(로그 · 히스토리) 화면."],
      ["퍼블리싱 · 문구 · 이슈 수정", "32개가 퍼블리싱, 24개가 ‘이슈’. 오픈 직전의 디자인 QA가 이 정도였어요."],
    ] },
    { t: "p", c: "이렇게 바쁜 한 달 안에서 0.5px 을 붙잡고 원리까지 확인한 건, 같은 질문이 화면마다 다시 나오지 않게 하려는 거였어요. 한 번 정하면 남은 145개 커밋이 그 기준을 따라가니까요." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · onemove admin","본인 커밋 154/169 · 2025-01 8 · 2025-02 146 · 메시지로 영역 분류"],
        ["경력기술서 v3.1 · Onemove", "문제 · 원인 · 해결 · 결정 내용"],
        ["같이운동 저장소 · 커밋 1183da2 (2024-11-26)", "border 0.5px → shadow 0.5px 교체 시도 (14개 파일)"],
        ["이 페이지의 데모", "보고 있는 화면의 계산값 · 기기 픽셀 비율을 실시간으로 읽음"],
      ],
    },
  ],
};
