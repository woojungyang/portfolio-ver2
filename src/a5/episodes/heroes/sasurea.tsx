// The sasurea hero, written to the approved board pick B (reference WorkOS AuthKit: a large centred two-line title, then a
// 400px card rises and, about a second later, two cards slide out from behind it to the left and right and stop half
// hidden). The middle card is the shared input component with one verification-code field: #F35959 outline, '불일치' and
// '인증하기' inside it on the right (DefaultInput: .button_wrapper holds the comment, then the button). The side cards are
// the email change modals of the mentor and enterprise apps before the move, whose buttons sat outside the field:
//   mentor (sasureaMentor src/components/modal/change/email.js before 9dbf624): the box and the '불일치' span take the CSS
//   name red (138, 150).
//   enterprise (sasureaEnterprise src/components/modal/userInfoModal/email.js before 7629b68): the box takes
//   '1px solid #F35959' (157). Its '불일치' span (176-183, top 30%, right 3%) is written as {errorBorder?.email && …} while
//   the error path sets errorBorder to true (85), so it never showed; the card draws the outline and the <Err> line with
//   the server's err.message (its text is unknown, so it reads err.message, as in the act 1 demo).
// Timeline (ms): 0 the middle card rises (0.5s) | 1000 the side cards slide out (0.5s) | 2800 the left field turns into
// the middle one | 3200 the right one | 3600 three same fields for 3s | 6600 fade 0.3s, back to the start.
import { Frame, useLoop, type HeroProps } from "./core";
import s from "./sasurea.module.css";

const MS = [1000, 1800, 400, 400, 3000, 300];
const END = 4;

/** the shared component's field: the value, then '불일치' and '인증하기' inside the box on the right */
function After() {
  return (
    <span className={s.box} data-kind="after">
      <span className={s.val}>1234</span>
      <span className={s.end}><span className={s.bad}>불일치</span><span className={s.btn}>인증하기</span></span>
    </span>
  );
}

/** one side card: the modal's title, the code field before the move and after it, and the value under it */
function Side({ side, app, before, was, msg, done }: { side: "l" | "r"; app: string; before: JSX.Element; was: string; msg?: string; done: boolean }) {
  return (
    <div className={s.side} data-side={side} data-done={done || undefined}>
      <div className={s.in}>
        <p className={s.title}>{app} 이메일 변경 창</p>
        <p className={s.label}>인증번호</p>
        <span className={s.swap}>
          {before}
          <After />
        </span>
        <span className={s.code}>
          <span data-kind="before">{msg && <code className={s.msg}>{msg}</code>}<code>{was}</code></span>
          <span data-kind="after"><code>error: true</code></span>
        </span>
      </div>
    </div>
  );
}

function Scene() {
  const step = useLoop(MS, END);
  return (
    <div className={s.stage} data-step={step} aria-hidden="true">
      <Side
        side="l"
        app="멘토 앱"
        was="borderColor: 'red'"
        done={step >= 2}
        before={<span className={s.box} data-kind="before" data-app="mentor"><span className={s.val}>1234</span><span className={s.end}><span className={s.red}>불일치</span></span></span>}
      />
      <Side
        side="r"
        app="기업 앱"
        was="1px solid #F35959"
        msg="err.message"
        done={step >= 3}
        before={<span className={s.box} data-kind="before" data-app="company"><span className={s.val}>1234</span></span>}
      />
      <div className={s.mid}>
        <p className={s.midTitle}>공통 입력 컴포넌트</p>
        <p className={s.label}>인증번호</p>
        <After />
      </div>
    </div>
  );
}

const Sasurea = (p: HeroProps) => (
  <Frame
    p={p}
    layout="center"
    size="narrow"
    className={s.frame}
    label="가운데에 공통 입력 컴포넌트 카드가 떠오르고, 그 뒤에서 멘토 앱과 기업 앱의 옮기기 전 이메일 변경 창이 양옆으로 나와요. 멘토 칸은 red 테두리와 불일치, 기업 칸은 #F35959 테두리와 서버가 보낸 문구예요. 두 칸이 차례로 가운데 칸과 같은 모양이 되고, 아래 글자는 error: true 로 바뀌어요."
    scene={<Scene />}
  />
);
export default Sasurea;
