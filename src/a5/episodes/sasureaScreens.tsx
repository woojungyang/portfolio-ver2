// 사수래 act 4 demo: every file that renders <DefaultInput at the HEAD of the four repositories (git grep -l "<DefaultInput"
// HEAD: sasureaMentee 6, sasureaMentor 9, sasureaEnterprise 12, sasureaSuper 14, 41 in all), named by the screen it draws.
// For each file, the first commit that put <DefaultInput in it (git log -S "<DefaultInput" --reverse):
//   33 are the author's (mentee df701d8; mentor 9dbf624, 471d4a6, 9b4b274, 439d211, e3c489d; enterprise 7629b68, 9857438,
//   8f0b57c; super 30bebbd, e2c446c), each moving a form that was already there.
//   8 are the 1:1 inquiry writing pages (contact/writing.js) the publisher added later, with the title field drawn by
//   DefaultInput from their first commit (mentee c40416c, 05ff788; mentor 1d75cf1; enterprise 7a54b04; super c9460b0).
// Screen names come from each file's own title (main-title, title-box, the modal's title) or its route; 승인 and 미승인
// are the approval and notApproved page trees of the enterprise and mentee apps; 결제 기업 and 체험 기업 are the super
// admin's approval and unapproved company pages. The file path is each row's tooltip.
// Once on screen it plays by itself: the four apps' moved screens light up app by app, then the 8 later pages, then it
// clears. The reader's first press stops it; the app names and the buttons stay theirs to press.
import { useEffect, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./sasureaScreens.module.css";

type Screen = { name: string; tag?: string; path: string };
type App = { key: string; name: string; moved: Screen[]; later: Screen[] };

const APPS: App[] = [
  {
    key: "mentee", name: "멘티 앱",
    moved: [
      { name: "멘티 회원가입", path: "src/page/account/signup/signup.js" },
      { name: "회원 정보 인증 창", path: "src/components/modal/userPopup/emailPopup.js" },
      { name: "이메일 변경 창", path: "src/components/modal/change/email.js" },
      { name: "전화번호 변경 창", path: "src/components/modal/change/number.js" },
    ],
    later: [
      { name: "1:1 문의 작성", tag: "승인", path: "src/page/approval/community/contact/writing.js" },
      { name: "1:1 문의 작성", tag: "미승인", path: "src/page/notApproved/community/contact/writing.js" },
    ],
  },
  {
    key: "mentor", name: "멘토 앱",
    moved: [
      { name: "로그인", path: "src/page/account/login/login.js" },
      { name: "비밀번호 찾기", path: "src/page/account/password/passwordFind.js" },
      { name: "멘토 회원가입", path: "src/page/account/signup/mentoSigup/mentoInfo.js" },
      { name: "기업 회원가입", path: "src/page/account/signup/enterpriseSigup/companySignup.js" },
      { name: "멘토 신청", path: "src/page/account/signup/mentoApplication/mentoInfo.js" },
      { name: "회원 정보 인증 창", path: "src/components/modal/userPopup/emailPopup.js" },
      { name: "이메일 변경 창", path: "src/components/modal/change/email.js" },
      { name: "전화번호 변경 창", path: "src/components/modal/change/number.js" },
    ],
    later: [{ name: "1:1 문의 작성", path: "src/page/main/community/contact/writing.js" }],
  },
  {
    key: "ent", name: "기업 앱",
    moved: [
      { name: "로그인", path: "src/page/account/login/login.js" },
      { name: "비밀번호 찾기", path: "src/page/account/password/passwordFind.js" },
      { name: "기업 회원가입", path: "src/page/account/signup/enterpriseSigup/companySignup.js" },
      { name: "회원 정보 인증 창", path: "src/components/modal/userPopup/emailPopup.js" },
      { name: "이메일 변경 창", path: "src/components/modal/userInfoModal/email.js" },
      { name: "전화번호 변경 창", path: "src/components/modal/userInfoModal/number.js" },
      { name: "공지사항 작성", tag: "승인", path: "src/page/approval/community/notice/writing.js" },
      { name: "공지사항 작성", tag: "미승인", path: "src/page/notApproved/community/notice/writing.js" },
      { name: "이용자 정보", tag: "승인", path: "src/page/approval/set/userInfo/userInfo.js" },
      { name: "이용자 정보", tag: "미승인", path: "src/page/notApproved/set/userInfo/userInfo.js" },
    ],
    later: [
      { name: "1:1 문의 작성", tag: "승인", path: "src/page/approval/community/contact/writing.js" },
      { name: "1:1 문의 작성", tag: "미승인", path: "src/page/notApproved/community/contact/writing.js" },
    ],
  },
  {
    key: "super", name: "슈퍼관리자 앱",
    moved: [
      { name: "공지사항 작성", path: "src/page/admin/community/notice/writing.js" },
      { name: "결제 기업 공지사항 작성", path: "src/page/admin/companyManagement/approval/companyPage/notice/writing.js" },
      { name: "체험 기업 공지사항 작성", path: "src/page/admin/companyManagement/unapproved/companyPage/notice/writing.js" },
      { name: "결제 기업 이용자 정보", path: "src/page/admin/companyManagement/approval/companyPage/set/userInfo.js" },
      { name: "체험 기업 이용자 정보", path: "src/page/admin/companyManagement/unapproved/companyPage/set/userInfo.js" },
      { name: "쿠폰 관리", path: "src/page/admin/coupon/coupon.js" },
      { name: "메인 관리자 상세", path: "src/page/admin/userManagement/adminDetil/admin.js" },
      { name: "관리자 상세", path: "src/page/admin/userManagement/adminDetil/main.js" },
      { name: "신규 추가, 슈퍼관리자", path: "src/page/admin/userManagement/userAdd/admin.js" },
      { name: "신규 추가, 기업", path: "src/page/admin/userManagement/userAdd/company.js" },
      { name: "신규 추가, 멘토", path: "src/page/admin/userManagement/userAdd/mentor.js" },
    ],
    later: [
      { name: "결제 기업 1:1 문의 작성", path: "src/page/admin/companyManagement/approval/companyPage/contact/writing.js" },
      { name: "체험 기업 1:1 문의 작성", path: "src/page/admin/companyManagement/unapproved/companyPage/contact/writing.js" },
      { name: "승인 멘토 1:1 문의 작성", path: "src/page/admin/mentorManagement/approval/mentorPage/contact/writing.js" },
    ],
  },
];
const TOTAL = APPS.reduce((n, a) => n + a.moved.length + a.later.length, 0);
const LATER = APPS.reduce((n, a) => n + a.later.length, 0);
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const numbers = (max: number) => Array.from({ length: max + 1 }, (_, i) => String(i));

export function SasureaScreens() {
  const root = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState<string[]>([]);
  const [later, setLater] = useState(false);
  const toggle = (k: string) => setLit((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));
  const clear = () => { setLit([]); setLater(false); };

  useAutoplay(root, [
    ['[data-app="mentee"]', 800], ['[data-app="mentor"]', 800], ['[data-app="ent"]', 800], ['[data-app="super"]', 1500],
    ["[data-later]", 3000], ["[data-clear]", 1000],
  ], { first: 900 });
  // with reduced motion nothing plays: every row is on
  useEffect(() => { if (reduced()) { setLit(APPS.map((a) => a.key)); setLater(true); } }, []);

  const on = APPS.reduce((n, a) => n + (lit.includes(a.key) ? a.moved.length : 0) + (later ? a.later.length : 0), 0);

  return (
    <div className={`${e.demo} ${s.card}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>DefaultInput 으로 칸을 그리는 화면</span>
        <p className={s.total} aria-live="polite">
          <b><Held show={String(on)} all={numbers(TOTAL)} /></b> / {TOTAL}
        </p>
      </div>

      <div className={s.apps}>
        {APPS.map((a) => {
          const mine = lit.includes(a.key);
          const n = (mine ? a.moved.length : 0) + (later ? a.later.length : 0);
          return (
            <div key={a.key} className={s.app}>
              <button type="button" className={s.head} data-app={a.key} aria-pressed={mine} onClick={() => toggle(a.key)}>
                <b>{a.name}</b>
                <span className={s.count}><Held show={String(n)} all={numbers(a.moved.length + a.later.length)} /> / {a.moved.length + a.later.length}</span>
              </button>
              <ul className={s.list} aria-label={`${a.name}에서 제가 옮긴 화면`}>
                {a.moved.map((x, i) => (
                  <li key={x.path} data-on={mine || undefined} style={{ ["--i" as string]: i }}>
                    <i aria-hidden="true" />{x.name}{x.tag && <small>{x.tag}</small>}
                  </li>
                ))}
              </ul>
              <p className={s.split}>나중에 생긴 화면</p>
              <ul className={`${s.list} ${s.later}`} aria-label={`${a.name}에 퍼블리셔가 나중에 만든 화면`}>
                {a.later.map((x, i) => (
                  <li key={x.path} data-on={later || undefined} style={{ ["--i" as string]: i }}>
                    <i aria-hidden="true" />{x.name}{x.tag && <small>{x.tag}</small>}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <div className={s.foot}>
        <button type="button" className={s.laterBtn} data-later="" aria-pressed={later} onClick={() => setLater((x) => !x)}>
          <i aria-hidden="true" />퍼블리셔가 나중에 만든 1:1 문의 작성 {LATER}개
        </button>
        <button type="button" className={s.clear} data-clear="" onClick={clear}>처음으로</button>
      </div>
      <p className={s.legend}>
        <span><i data-k="moved" aria-hidden="true" />제가 폼을 옮긴 화면 {TOTAL - LATER}개</span>
        <span><i data-k="later" aria-hidden="true" />퍼블리셔가 처음부터 DefaultInput 으로 만든 화면 {LATER}개</span>
      </p>
      <p className={`${e.note} ${s.note}`}>
        앱 이름을 누르면 그 앱에서 제가 옮긴 화면이 켜져요. 화면 이름은 파일에 적힌 제목이나 경로에서 가져왔어요. 승인과 미승인은 계정이 승인됐는지에 따라 따로 있는 화면이에요.
      </p>
    </div>
  );
}
