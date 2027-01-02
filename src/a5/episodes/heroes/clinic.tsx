// The clinic hero, picture first (hero options v4, clinic E; reference samwho.dev, whose drawing stands above the title).
// Five addresses of the first clinic site side by side, each with the preview card a messenger made from its <head>.
// Before the per-route layouts (f4954c5, ce0f774) only app/layout.tsx exported metadata, so all five start as the same
// home card; then, left to right, the four other cards turn into their own page's card. The home address keeps the home
// card: it was right all along.
// Card text is clinicDemos' example data (SITE and ROUTES, lines 20-27) without the clinic name: the home card's title is
// the demo's home description and its description is the demo's SITE description; the four pages keep their titles
// before the " | " and their descriptions. The address is
// written as the case writes it. The body's PreviewDemo pastes one address at a time next to its HTML; this hero has no
// HTML, no switch and no pasting, only the five cards at once.
import { Frame, Stack, useLoop, type HeroProps } from "./core";
import s from "./clinic.module.css";

const HOME = { title: "우리 아이 미래를 키우는 성장 파트너", desc: "성장 검사부터 상담까지, 우리 아이 성장 단계에 맞춘 진료" };
const ROUTES = [
  { path: "/", ...HOME },
  { path: "/introduce", title: "병원 소개", desc: "작은 발걸음이 큰 꿈을 키우는 곳" },
  { path: "/clinic", title: "진료 안내", desc: "아이 성장을 위한 맞춤 솔루션" },
  { path: "/questionnaire", title: "저성장 셀프진단", desc: "우리 아이 키, 체크리스트로 점검해보세요." },
  { path: "/event", title: "소식&이벤트", desc: "새로운소식과 다양한 이벤트를 만나보세요" },
];
// 0 five same cards | 1-3 one more card turns into its own page's | 4 the last one turns, end scene
const MS = [2000, 1200, 1200, 1200, 3000];

export default function Clinic(p: HeroProps) {
  const step = useLoop(MS);
  return (
    <Frame
      p={p}
      size="full"
      layout="band"
      big
      label="병원 사이트 주소 다섯 개의 미리보기 카드가 처음에는 모두 홈 카드로 같다가, 왼쪽부터 한 장씩 주소에 맞는 카드로 바뀌어요."
      scene={
        <ol className={s.row} aria-hidden="true">
          {ROUTES.map((r, i) => {
            const own = i > 0 && step >= i;
            return (
              <li key={r.path} className={s.item} data-own={own || undefined}>
                <p className={s.url}>
                  <span>https://병원-주소</span>
                  <b>{r.path}</b>
                </p>
                <div className={s.card}>
                  <b className={s.t}><Stack at={own ? 1 : 0} items={[HOME.title, r.title]} /></b>
                  <span className={s.d}><Stack at={own ? 1 : 0} items={[HOME.desc, r.desc]} /></span>
                </div>
              </li>
            );
          })}
        </ol>
      }
    />
  );
}
