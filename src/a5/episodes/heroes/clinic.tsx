// The clinic hero, one product screen: a messenger on a phone. Five addresses of the first clinic site arrive one after
// another and every one carries the home card (before the fix only app/layout.tsx exported metadata); then, top first,
// each card turns into its own page's card (after each folder got its own layout.tsx). Card titles and descriptions are
// clinicDemos' SITE and ROUTES, copied here because that file does not export them; the clinic name is the case's
// placeholder and the address is written as the case writes it.
import { Frame, Stack, useLoop, type HeroProps } from "./core";
import s from "./clinic.module.css";

const NAME = "성장클리닉";
const SITE = { title: NAME, desc: "성장 검사부터 상담까지, 우리 아이 성장 단계에 맞춘 진료" };
const ROUTES = [
  { path: "", title: NAME, desc: "우리 아이 미래를 키우는 성장 파트너" },
  { path: "/introduce", title: `병원 소개 | ${NAME}`, desc: "작은 발걸음이 큰 꿈을 키우는 곳" },
  { path: "/clinic", title: `진료 안내 | ${NAME}`, desc: "아이 성장을 위한 맞춤 솔루션" },
  { path: "/questionnaire", title: `저성장 셀프진단 | ${NAME}`, desc: "우리 아이 키, 체크리스트로 점검해보세요." },
  { path: "/event", title: `소식&이벤트 | ${NAME}`, desc: "새로운소식과 다양한 이벤트를 만나보세요" },
];
// 0 empty chat, 1-5 one address each (5 holds on five same cards), 6-10 one card each turns into its own, 10 end scene
const MS = [500, 500, 500, 500, 500, 1100, 350, 350, 350, 350, 3000];

export default function Clinic(p: HeroProps) {
  const step = useLoop(MS);
  const own = step - 5; // cards above this index show their own page
  return (
    <Frame
      p={p}
      size="wide"
      label="메신저에 보낸 병원 사이트 주소 다섯 개와 미리보기 카드"
      scene={
        <div className={s.field} data-step={step} aria-hidden="true">
          <div className={s.phone}>
            <i className={s.island} />
            <ul className={s.chat}>
              {ROUTES.map((r, i) => {
                const mine = own > i;
                return (
                  <li key={r.path} data-on={step > i || undefined} data-own={mine || undefined}>
                    <p className={s.url}>https://병원-주소<b>{r.path}</b></p>
                    <div className={s.card}>
                      <b className={s.t}><Stack at={mine ? 1 : 0} items={[SITE.title, r.title]} className={s.one} /></b>
                      <span className={s.d}><Stack at={mine ? 1 : 0} items={[SITE.desc, r.desc]} className={s.one} /></span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      }
      note={<Stack at={step >= 6 ? 1 : 0} items={["고치기 전에는 어느 주소를 보내도 홈 카드가 붙었어요.", "주소마다 메타데이터를 내보내는 파일을 두자 카드가 달라졌어요."]} />}
    />
  );
}
