// The biza hero, a moving diagram after Stately's state chart (hero build v4, option B): the way one token's name goes
// from the list to the withdraw screen's label, in the case's own words and code (biza.tsx):
//   목록 카드       "카드를 누르면 /token/ 뒤에 토큰 이름을 붙인 주소로 가요" (list page, 581d0b6)
//   주소            /token/BIZAMHK/withdraw: the list's /token/${name}, and the withdraw screen under it as the route
//                   demo draws the address (bizaRoutes.tsx, url with the sub screen)
//   허용 목록       "router.query.token == 'BIZAMHK' ||" (the BIZAMHK commit); "목록에 없는 이름은 404 화면을 받아요"
//   [token]/withdraw.js   pages/token/[token]/withdraw.js, the name in router.query.token
//   표의 칸         "{ name: 'BIZAMHK', … amount: t('wallet.withdrawbizamhk') }" (infoText, 46ab292 and 6cea41f)
//   출금 화면       "withdrawbizamhk": "보유 BIZAMHK 수량 :" (languages/ko.json)
// One yellow ring goes from box to box; the boxes it has passed keep their value in ink. The branch to 404 stays grey:
// the one name that walks the way here is on the list. No wallet or contract address, no host.
import { Frame, useLoop, type HeroProps } from "./core";
import s from "./biza.module.css";

const NAME = "BIZAMHK";
const BOXES: { t: string; v: string[]; code?: boolean; file?: boolean }[] = [
  { t: "목록 카드", v: [NAME] },
  { t: "주소", v: [`/token/${NAME}`, "/withdraw"], code: true },
  { t: "허용 목록", v: [`'${NAME}'`], code: true },
  { t: "[token]/withdraw.js", v: ["router.query.token"], code: true, file: true },
  { t: "표의 칸", v: [`name: '${NAME}'`], code: true },
];

/*  step  the ring is on                                          ms
    0     목록 카드                                              1200
    1     주소                                                   1200
    2     허용 목록                                              1200
    3     [token]/withdraw.js                                    1200
    4     표의 칸, and the withdraw label under it (end scene)   3000 */
const MS = [1200, 1200, 1200, 1200, 3000];
const END = MS.length - 1;

const Arrow = ({ at, dir = "r", lit, wait }: { at: string; dir?: "r" | "d"; lit?: boolean; wait?: boolean }) => (
  <i className={s.arrow} data-at={at} data-dir={dir} data-lit={lit || undefined} data-wait={wait || undefined} aria-hidden="true">
    <svg viewBox="0 0 24 12" preserveAspectRatio="none"><path d="M0 6H22" /><path d="M17 1.5 22 6l-5 4.5" /></svg>
  </i>
);

function Scene() {
  const step = useLoop(MS);
  return (
    <div className={s.bz} data-step={step} aria-hidden="true">
      {BOXES.map((b, i) => (
        <div key={b.t} className={s.box} data-at={`b${i}`} data-on={step === i || undefined} data-past={step > i || undefined}>
          <span className={s.t} data-file={b.file || undefined}>{b.file ? <code>{b.t}</code> : b.t}</span>
          <span className={s.v} data-code={b.code || undefined}>{b.v.map((x) => <span key={x}>{b.code ? <code>{x}</code> : x}</span>)}</span>
        </div>
      ))}
      {[0, 1, 2, 3].map((i) => <Arrow key={i} at={`a${i}`} lit={step > i} />)}
      {/* the allow list's other way out */}
      <Arrow at="d2" dir="d" />
      <div className={s.miss} data-at="m">
        <span className={s.t}>목록에 없는 이름</span>
        <span className={s.v} data-code=""><code>404</code></span>
      </div>
      {/* the withdraw screen's label, once the name has found its row */}
      <Arrow at="d4" dir="d" lit={step === END} wait={step !== END} />
      <div className={s.out} data-at="o" data-in={step === END || undefined}>
        <span className={s.t}>출금 화면</span>
        <span className={s.v}>보유 {NAME} 수량 :</span>
      </div>
    </div>
  );
}

export default function BizaHero(p: HeroProps) {
  return (
    <Frame
      p={p}
      size="wide"
      label={`토큰 이름 ${NAME} 이 목록 카드에서 주소, 허용 목록, [token]/withdraw.js, 표의 칸을 차례로 지나 출금 화면의 라벨 ‘보유 ${NAME} 수량 :’이 돼요. 허용 목록에 없는 이름은 404 로 가요.`}
      scene={<Scene />}
    />
  );
}
