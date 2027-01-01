// The biza hero, a moving diagram as a folder tree (hero research 2027-01-01, "2. 움직이는 도식"; the case changed topic,
// facts from scratchpad/reports/biza-new.md and biza-swap-front, own commits only):
//   before  3fab72e: pages/wallet/{bizauto,polygon,observer}/, each with the balance screen, deposit, withdraw and swap
//           (index.js, deposit.js, withdraw.js, swap.js): twelve screens
//   after   one set of four under pages/token/: [token]/index.js, deposit.js, withdraw.js, swap.js from dfc2ca7, 375ede5
//           and 98afd5f; swap.js moved to components/swap.js and the /token page in 1438557, so at the sixth token the set
//           is still four screens, three of them files in [token]. The cells are screens, not files, for that reason.
//   tokens  BizAuto, polygon, Observer; BizAutoPolygon (46ab292), BIZAMHK (6cea41f), QTCON (30b38e5), named as the case
//           names them. None of the three commits adds a screen file.
// Screen words: 입금, 출금, 스왑 are languages/ko.json (wallet.deposit, withdraw, swap); 잔액 is the case's "잔액 화면".
import { Frame, Stack, useLoop, vars, type HeroComponent } from "./core";
import s from "./biza.module.css";

const COINS = ["bizauto/", "polygon/", "observer/"];
const SCREENS = ["잔액", "입금", "출금", "스왑"];
const TOKENS = ["BizAuto", "polygon", "Observer", "BizAutoPolygon", "BIZAMHK", "QTCON"];
// the state from which each token is there
const FROM = [1, 1, 1, 2, 3, 4];

// 0 the coin folders, 1 one set under pages/token/ and the three coins as tokens, 2 to 4 one token more each (4 the end)
const MS = [1500, 1600, 1000, 1000, 3200];
const END = MS.length - 1;

function Scene() {
  const step = useLoop(MS);
  const one = step >= 1;
  return (
    <div className={s.panel} data-one={one || undefined} aria-hidden="true">
      <div className={s.tree}>
        <p className={s.path}><code><Stack at={one ? 1 : 0} items={["pages/wallet/", "pages/token/"]} /></code></p>
        {COINS.map((c, i) => (
          <div key={c} className={s.row} style={{ ...vars({ "--i": i }), gridRow: i + 2 }} data-gone={(one && i > 0) || undefined}>
            <span className={s.lab}>{i === 0 ? <Stack at={one ? 1 : 0} items={[<code key="c">{c}</code>, "화면"]} /> : <code>{c}</code>}</span>
            <span className={s.set} data-lit={(i === 0 && step === END) || undefined}>
              {SCREENS.map((x) => <i key={x}>{x}</i>)}
            </span>
          </div>
        ))}
        <span className={s.tokLab} data-on={one || undefined}>토큰</span>
        <span className={s.toks}>
          {TOKENS.map((t, i) => (
            <code key={t} data-on={step >= FROM[i] || undefined} style={vars({ "--d": FROM[i] === 1 ? `${520 + i * 90}ms` : "0ms" })}>{t}</code>
          ))}
        </span>
        <p className={s.sum} data-on={one || undefined}>
          <Stack at={Math.max(step - 1, 0)} items={[3, 4, 5, 6].map((n) => `토큰 ${n}, 화면 한 벌(4개)`)} />
        </p>
      </div>
    </div>
  );
}

const hero: HeroComponent = (p) => (
  <Frame
    p={p}
    size="narrow"
    label="코인별 폴더 세 개의 화면 열두 개가 pages/token/ 의 화면 한 벌로 모이고, 토큰이 셋에서 여섯으로 느는 동안 화면은 네 개 그대로예요."
    scene={<Scene />}
  />
);
export default hero;
