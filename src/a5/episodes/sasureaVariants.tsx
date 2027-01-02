// 사수래 act 3 demo: one error value, three kinds of field, one red. All three are the enterprise app's code at HEAD
// (sasureaEnterprise), drawn at their own sizes:
//   the plain field: DefaultInput with defaultOption true, as the notice writing screen uses it
//     (src/page/approval/community/notice/writing.js, placeholder 제목을 입력해 주세요.). When inputOptions.error is set the
//     container takes the class error_border (outline 1px #f35959, input.scss) and the inline outlineColor ERROR_COLOR.
//   the field in a table: DefaultInput with defaultOption={false} in 이용자 정보 (src/page/approval/set/userInfo/userInfo.js,
//     rows 기업명* and 대표자명*, placeholders 기업명 and 대표자명). No container is drawn; the .input itself (30px, 1px
//     #b5b7bf, 4px corners) takes borderColor ERROR_COLOR. The table is .table-bordered in .set.user-info: 50px rows, th on
//     #f1f4f9 in #b5b7bf 13px, lines #e3e6eb.
//   the password field: PasswordInput in the password change modal (src/components/modal/userInfoModal/password.js, labels
//     기존 비밀번호 and 비밀번호, placeholder 비밀번호). .from-wrap .input-box (42px, padding 10px 25px, 1px #e3e6eb) holds the
//     title, the field and the eye icon (MdOutlineVisibilityOff / MdOutlineVisibility, 22px #B5B7BF); with an error the
//     box takes style ERROR_BORDER ({ borderColor: ERROR_COLOR }).
//   ERROR_COLOR is '#f35959' in src/constants/color.js.
// The error toggle stands in for each screen's own check (the notice's 등록하기, the table's 저장, the modal's 초기 비밀번호
// 설정), which sets error on the first wrong field. The name in the table is made up.
// Once on screen it plays by itself: error: true, then error: false, again. The reader's first press stops it.
import { useEffect, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import d from "./demos.module.css";
import s from "./sasureaVariants.module.css";

const ERROR_COLOR = "#f35959";
const ERROR_BORDER = { borderColor: ERROR_COLOR };
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** DefaultInput (src/components/txt/DefaultInput.js), the parts these screens use: inputOptions and defaultOption */
function DefaultInput({ inputOptions, defaultOption = true }: {
  inputOptions: { placeholder: string; name: string; value: string; error: boolean; onChange: (v: string) => void };
  defaultOption?: boolean;
}) {
  const cls = [defaultOption ? s.dic : "", inputOptions.error && defaultOption ? s.errorBorder : ""].filter(Boolean).join(" ");
  return (
    <div className={cls || undefined} style={{ outlineColor: defaultOption && inputOptions.error ? ERROR_COLOR : "" }}>
      <input
        className={`${s.input} ${defaultOption ? s.inDic : s.inCell}`}
        autoComplete="off"
        type="text"
        name={inputOptions.name}
        placeholder={inputOptions.placeholder}
        value={inputOptions.value}
        onChange={(ev) => inputOptions.onChange(ev.target.value)}
        style={{ borderWidth: 1, borderColor: !defaultOption && inputOptions.error ? ERROR_COLOR : "" }}
      />
    </div>
  );
}

const Eye = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3.2" />
    {!open && <path d="M4 4l16 16" />}
  </svg>
);

/** PasswordInput (src/components/txt/PasswordInput.js) */
function PasswordInput({ inputOptions, buttonOptions }: {
  inputOptions: { label: string; placeholder: string; name: string; value: string; error: boolean; onChange: (v: string) => void };
  buttonOptions: { show: boolean; onClick: (name: string) => void };
}) {
  return (
    <div className={s.inputBox} style={inputOptions.error ? ERROR_BORDER : {}}>
      <span className={s.tit}>{inputOptions.label}</span>
      <input
        style={{ width: "145px" }}
        className={s.pwInput}
        placeholder={inputOptions.placeholder}
        name={inputOptions.name}
        value={inputOptions.value}
        type={buttonOptions.show ? "text" : "password"}
        autoComplete="off"
        onChange={(ev) => inputOptions.onChange(ev.target.value)}
      />
      <button type="button" className={s.iconBox} aria-label={buttonOptions.show ? "비밀번호 가리기" : "비밀번호 보기"} onClick={() => buttonOptions.onClick(inputOptions.name)}>
        <Eye open={buttonOptions.show} />
      </button>
    </div>
  );
}

const SAYS = {
  plain: ["className: error_border, outlineColor: ERROR_COLOR", "className 없음, outlineColor 없음"],
  cell: ["input 의 borderColor: ERROR_COLOR", "input 의 borderColor 없음"],
  pw: ["input-box 의 style: ERROR_BORDER", "input-box 의 style 없음"],
};

export function SasureaVariants() {
  const root = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [title, setTitle] = useState("");
  const [cell, setCell] = useState({ name: "", representative: "홍길동" });
  const [pw, setPw] = useState({ oldPassword: "", newPassword: "" });
  const [show, setShow] = useState({ oldPassword: false, newPassword: false });

  useAutoplay(root, [["error: true", 2800], ["error: false", 1500]], { first: 900 });
  // with reduced motion nothing plays: the three fields rest on the error
  useEffect(() => { if (reduced()) setError(true); }, []);

  const say = (k: keyof typeof SAYS) => (error ? SAYS[k][0] : SAYS[k][1]);
  const flip = (name: string) => setShow((x) => ({ ...x, [name]: !x[name as keyof typeof x] }));

  return (
    <div className={`${e.demo} ${s.card}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>같은 error 값을 받는 세 가지 칸</span>
        <div className={e.seg} role="group" aria-label="오류 여부">
          <button type="button" aria-pressed={!error} onClick={() => setError(false)}>error: false</button>
          <button type="button" aria-pressed={error} onClick={() => setError(true)}>error: true</button>
        </div>
      </div>

      <div className={s.grid}>
        <div className={s.col}>
          <p className={s.kind}><b>기본 칸</b><small>공지사항 작성</small></p>
          <div className={s.screen} data-ui="">
            <p className={s.label}>제목*</p>
            <DefaultInput inputOptions={{ placeholder: "제목을 입력해 주세요.", name: "title", value: title, error, onChange: setTitle }} />
          </div>
          <p className={s.says} data-on={error || undefined}><Held show={say("plain")} all={SAYS.plain} className={d.tx} /></p>
        </div>

        <div className={s.col}>
          <p className={s.kind}><b>표 안의 칸</b><small>이용자 정보, defaultOption false</small></p>
          <div className={`${s.screen} ${s.tableScreen}`} data-ui="">
            <table className={s.table}>
              <tbody>
                <tr>
                  <th>기업명*</th>
                  <td><DefaultInput defaultOption={false} inputOptions={{ placeholder: "기업명", name: "name", value: cell.name, error, onChange: (v) => setCell((x) => ({ ...x, name: v })) }} /></td>
                </tr>
                <tr>
                  <th>대표자명*</th>
                  <td><DefaultInput defaultOption={false} inputOptions={{ placeholder: "대표자명", name: "representative", value: cell.representative, error: false, onChange: (v) => setCell((x) => ({ ...x, representative: v })) }} /></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className={s.says} data-on={error || undefined}><Held show={say("cell")} all={SAYS.cell} className={d.tx} /></p>
        </div>

        <div className={s.col}>
          <p className={s.kind}><b>비밀번호 칸</b><small>비밀번호 변경 창, PasswordInput</small></p>
          <div className={`${s.screen} ${s.fromWrap}`} data-ui="">
            <PasswordInput
              inputOptions={{ label: "기존 비밀번호", placeholder: "비밀번호", name: "oldPassword", value: pw.oldPassword, error, onChange: (v) => setPw((x) => ({ ...x, oldPassword: v })) }}
              buttonOptions={{ onClick: flip, show: show.oldPassword }}
            />
            <PasswordInput
              inputOptions={{ label: "비밀번호", placeholder: "비밀번호", name: "newPassword", value: pw.newPassword, error: false, onChange: (v) => setPw((x) => ({ ...x, newPassword: v })) }}
              buttonOptions={{ onClick: flip, show: show.newPassword }}
            />
          </div>
          <p className={s.says} data-on={error || undefined}><Held show={say("pw")} all={SAYS.pw} className={d.tx} /></p>
        </div>
      </div>

      <p className={s.constant}>
        <i aria-hidden="true" />
        <code>ERROR_COLOR = &apos;#f35959&apos;</code>
        <span>세 칸의 빨강은 이 상수 하나에서 와요.</span>
      </p>
      <p className={`${e.note} ${s.note}`}>
        위의 단추는 화면마다 있는 확인 단계(공지의 등록하기, 표의 저장, 창의 초기 비밀번호 설정)를 대신해 첫 번째 틀린 칸에 error 를 넘겨요. 표의 대표자명은 데모용이에요.
      </p>
    </div>
  );
}
