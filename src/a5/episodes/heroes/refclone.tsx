// The refclone hero, one working part (hero options v4, "3편 refclone" D; reference: ImageColorPicker, where a loupe over
// a picture enlarges its pixels and the picked colour's values show beside it).
// The case's act 2: after the kits were picked, colours were not chosen by the agent but read from the kit images' pixels
// by a script, and each token keeps where it was read (refclone.tsx:98). The list on the right is the three tokens the case
// quotes from checkin.html (refclone.tsx:102-118; checkin.html:23, :32, :33): the brand blue and the danger red were read
// at (150,50) of crop s15-c4-r2 and (295,160) of crop s23-c4-r2, the danger tint is derived, not read. The comments keep
// the crop and point and drop the role words, whose middle dot the hero's text rules ban.
// The kit's own images cannot be shown, so the loupe sits on the screen those tokens built instead: the guest web app's
// lookup screen in its not-found state (checkin.html:622-634, state "lookup-error"), drawn here in code in the kit's
// light theme (the file's :root; the page opens in its navy theme by default). It shows all three colours: the app bar
// in brand blue, the field border in danger red, the alert behind the message in the derived tint.
// The loupe enlarges a copy of the same screen, moved with the same transform timing as the loupe, so what it shows is
// always the pixels under its centre.
import { Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./refclone.module.css";

const TOKENS = [
  { name: "--color-bg-brand", hex: "#235DFF", cmt: "/* s15-c4-r2 (150,50) */", d: 480 },
  { name: "--color-bg-danger", hex: "#F4524D", cmt: "/* s23-c4-r2 (295,160) */", d: 780 },
  { name: "--color-bg-danger-subtle", hex: "#FEEEED", cmt: "/* derived: danger tint */", d: 160 },
];
/* where the loupe reads, in px of the 300 x 300 screen: the app bar left of its title, the top border of the phone field */
const AT = [{ x: 64, y: 34 }, { x: 204, y: 251 }];

/* 0 rest; 1 the loupe lands on the app bar, the brand line writes; 2 it moves to the field border, the danger line
   writes; 3 the derived line writes without a reading; 4 the end scene */
const MS = [700, 1300, 1300, 1200, 3000];

/** the lookup screen of the guest web app, not found (checkin.html lookup-error), cropped under the first field */
function Screen() {
  return (
    <div className={s.screen}>
      <div className={s.bar}>
        <b>예약 조회</b>
        <span className={s.lang}>KO<svg viewBox="0 0 18 18"><path d="m5.5 7.5 3.5 3.5 3.5-3.5" /></svg></span>
      </div>
      <div className={s.body}>
        <p className={s.cap}>Mobile check-in</p>
        <p className={s.h}>예약 정보를 입력해 주세요</p>
        <div className={s.alert}>
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" /><path d="M12 7.5V13M12 16.3v.1" /></svg>
          <span>입력한 정보로 예약을 찾지 못했어요. 휴대폰 번호, 객실 번호, 인증번호를 다시 확인해 주세요.</span>
        </div>
        <p className={s.lab}>휴대폰 번호</p>
        <div className={s.field}>010-0000-0102</div>
      </div>
    </div>
  );
}

function Scene() {
  const i = useLoop(MS);
  const at = AT[i >= 2 ? 1 : 0];
  return (
    <div className={s.stage} aria-hidden="true">
      <div className={s.shot}>
        <Screen />
        <div className={s.mag} data-hide={i === 0 || undefined} style={vars({ "--x": at.x, "--y": at.y })}>
          <div className={s.zoom}><Screen /></div>
          <i className={s.px} />
          <i className={s.ring} />
          <i className={s.pix} />
        </div>
      </div>
      <div className={s.code}>
        <code className={s.brace}>:root {"{"}</code>
        <ol className={s.rows}>
          {TOKENS.map((t, k) => (
            <li key={t.name} data-on={i >= k + 1 || undefined} style={vars({ "--d": `${t.d}ms` })}>
              <i style={vars({ background: t.hex })} />
              <code>{t.name}:<b>{t.hex}</b>;</code>
              <code className={s.cmt}>{t.cmt}</code>
            </li>
          ))}
        </ol>
        <code className={s.brace}>{"}"}</code>
      </div>
    </div>
  );
}

const Refclone = (p: HeroProps) => (
  <Frame
    p={p}
    size="narrow"
    label="돋보기가 호텔 셀프 체크인 화면의 앱 바와 입력칸 테두리 색을 읽자 색 토큰 줄이 하나씩 생기고, 마지막 연한 빨강은 읽은 색으로 만든 derived 값으로 생기는 장면"
    note="돋보기 아래는 그 토큰으로 만든 호텔 셀프 체크인 화면이고, 괄호 안은 키트 이미지에서 색을 읽은 좌표예요."
    scene={<Scene />}
  />
);
export default Refclone;
