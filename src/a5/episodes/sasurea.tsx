// 사수래 (경력기술서 v3.1). Topic: the shared input component (DefaultInput) the author built and moved the forms of the four
// role apps onto, so that a wrong field is shown the same way everywhere. Four read-only repositories: sasureaMentee,
// sasureaMentor, sasureaEnterprise, sasureaSuper. Every DefaultInput, PasswordInput and color-constant commit named here is
// the author's (git log %an); other people are "다른 개발자" or "퍼블리셔".
//   Mentor 9dbf624 (2023-09-08): the first DefaultInput; the email change modal moved to it (before: the code box painted
//     borderColor 'red' and a span colored 'red'; that modal's earlier code is by other developers).
//   Enterprise 7629b68 (09-11): DefaultInput and input.scss; the email modal moved to it (before: '1px  solid #F35959' written
//     inline). 9857438 (09-12) login and password find. 8f0b57c (09-13) defaultOption, PasswordInput, notice writing with a
//     per-field error (before: one line '제목과 내용은 필수입니다.'). d544ca9 (09-20) ERROR_COLOR and ERROR_BORDER in
//     src/constants/color.js, 12 files.
//   Mentor d78589a, 9b4b274, 439d211, e3c489d, d2be3d0 (09-11 to 09-15), ERROR_COLOR from e3c489d; Super 30bebbd, e2c446c
//     (09-14); Mentee df701d8 (09-15); Mentee 2aabc36 (12-21) placeholder and button label passed through t() in DefaultInput.
//   Enterprise user info settings (approval and notApproved) pass defaultOption={false} for the inputs inside table cells.
//   The publisher's later commits (Mentee c40416c, 05ff788, Mentor 1d75cf1, 2023-10-13; Enterprise 7a54b04, 10-17; Super
//     c9460b0, 10-18) add the 1:1 inquiry pages; their 8 writing pages draw the title field with DefaultInput. The author's
//     commits add the title and content checks on those pages (Mentee 777c1c8, 19beec4; Enterprise c8488ba; Mentor 95e662b;
//     Super 4dfb182; 10-30 to 11-02).
//   Files rendering <DefaultInput at each repo's HEAD: Super 14, Enterprise 12, Mentor 9, Mentee 6 (git grep -l, counted
//     again for the act 4 list). For 33 of them the first commit that put <DefaultInput in the file is the author's; the
//     other 8 are the publisher's contact/writing.js pages (sasureaScreens.tsx lists them all).
//   Before the moves (act 1): the mentor and enterprise login, password find and sign-up pages set borderColor 'red'
//     inline; the enterprise notice writing showed '제목과 내용은 필수입니다.' and the enterprise user info page
//     '필수 입력값을 모두 입력해 주세요.' (8f0b57c^), no field marked. The enterprise email modal (7629b68^, code from the
//     author's earlier 0a100b8) set errorBorder to true, so its {errorBorder?.email && '불일치'} never rendered; the
//     mentor one (9dbf624^, 0bb7034 by another developer) showed '불일치' in red (sasureaEmail.tsx).
// Code excerpts keep only the lines that show the point; indentation and line breaks are adjusted.
import type { Episode } from "./EpisodeCase";
import { SasureaInput } from "./sasureaInput";
import { SasureaEmail } from "./sasureaEmail";
import { SasureaVariants } from "./sasureaVariants";
import { SasureaScreens } from "./sasureaScreens";

export const sasurea: Episode = {
  slug: "sasurea",
  company: "허그소프트",
  name: "사수래",
  period: "2023.02.21 – 2024.04.18",
  title: ["입력 컴포넌트 하나를 만들어", "네 앱이 틀린 칸을 똑같이 알린다"],
  crew: "퍼블리셔 1명, 프론트엔드 3명, 백엔드 1명",
  share: "35%",
  stack: ["React", "Redux", "react-query", "axios", "SCSS", "i18n", "CometChat", "ApexCharts"],
  intro: [
    "기업 담당자가 공지사항을 쓰다가 제목을 비운 채 등록을 누르면, 화면 아래에 ‘제목과 내용은 필수입니다.’ 한 줄이 떴어요. 어느 칸이 비었는지는 표시되지 않았어요. 이메일을 바꾸는 창은 인증번호가 틀리면 칸을 빨갛게 칠했지만, 그 빨강은 멘토 앱에서는 CSS 이름 red 였고 기업 앱에서는 #F35959 였어요.",
    "저는 입력칸, 칸 안에 붙는 단추, 단추 옆의 결과 문구를 옵션 세 묶음으로 받는 공통 입력 컴포넌트를 만들고, 네 역할 앱의 폼을 이 컴포넌트로 옮겼어요. 이제 틀린 칸은 어느 앱에서나 같은 빨간 테두리로 표시되고, 퍼블리셔가 나중에 새로 만든 1:1 문의 작성 화면 8개도 이 컴포넌트로 제목 칸을 그렸어요.",
    "사수래는 멘토와 멘티를 잇는 온라인 멘토링 플랫폼이에요. 멘티, 멘토, 기업, 슈퍼관리자 네 역할마다 앱과 저장소가 따로 있었고, 퍼블리싱된 화면에 프론트엔드 개발자가 기능을 붙이는 방식으로 일했어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "틀린 칸을 알리는 방식이 화면마다 달랐어요", log: "틀린 칸을 칠하는 빨강과 결과 문구가 창마다 달랐어요." },
    {
      t: "p",
      c: "사수래의 네 앱에는 입력칸이 있는 화면이 많았어요. 멘티와 멘토의 회원가입에는 이메일, 인증번호, 비밀번호, 비밀번호 확인 칸이 있고, 기업과 멘토의 로그인은 이메일과 비밀번호 칸을 받아요. 슈퍼관리자의 신규 추가 화면은 추가할 대상이 슈퍼관리자인지, 기업인지, 멘토인지에 따라 다른 폼을 보여 줘요. 틀린 칸을 알리는 코드는 이 화면들 안에 따로따로 적혀 있었어요. 로그인과 회원가입 화면은 틀린 칸에 borderColor 'red' 를 인라인 스타일로 넣었고, 기업 앱의 이메일 변경 창은 #F35959 테두리를 넣었어요. 기업 앱의 공지 작성과 이용자 정보 화면은 칸에 아무 표시도 하지 않았어요. 공지 작성은 ‘제목과 내용은 필수입니다.’, 이용자 정보는 ‘필수 입력값을 모두 입력해 주세요.’ 한 줄만 아래에 띄웠어요.",
    },
    {
      t: "p",
      c: "이메일 변경 창은 멘토 앱과 기업 앱에 같은 제목과 같은 칸으로 있었어요. 두 앱 모두 ‘인증하기’ 단추가 이메일 칸 밖 오른쪽에 따로 놓였고, 인증번호 칸은 테두리가 있는 상자가 감쌌어요. 인증번호가 틀리면 멘토 앱은 상자 테두리와 상자 안 ‘불일치’ 문구를 같은 CSS 색 이름 red 로 칠했어요. 기업 앱은 상자 테두리를 #F35959 로 칠했고, ‘불일치’ 문구의 위치를 상자 안 위에서 30%, 오른쪽에서 3% 로 직접 잡았어요. 그런데 그 문구는 errorBorder.email 이 참일 때만 나오게 적혀 있었고, 오류가 나면 errorBorder 에는 객체가 아니라 true 가 들어갔어요. 그래서 기업 앱에서는 같은 오류에도 ‘불일치’ 가 뜨지 않고, 상자 테두리와 아래의 서버 문구만 바뀌었어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <SasureaEmail />,
      cap: "멘토 앱과 기업 앱의 옮기기 전 이메일 변경 창이에요. 같은 틀린 인증번호에 멘토 앱은 상자 안에 빨간 ‘불일치’ 를 띄우고, 기업 앱은 상자 테두리만 바꾸고 아래에 서버 문구를 띄워요.",
    },
    {
      t: "p",
      c: "공지 등록이 안 된 기업 담당자는 ‘제목과 내용은 필수입니다.’ 를 읽고도 어느 칸을 고쳐야 하는지 다시 찾아야 했어요. 같은 인증번호 오류도 멘토 앱에서는 red 테두리와 ‘불일치’ 로, 기업 앱에서는 #F35959 테두리와 서버 문구로 보였어요. 새 폼을 만들 때마다 오류 state 와 테두리 스타일이 그 화면 안에 새로 적혔어요.",
    },
    { t: "act", n: 2, title: "칸, 단추, 문구를 옵션 세 묶음으로 나눴어요", log: "칸은 늘 그리고, 단추와 문구는 넘겼을 때만 그리는 공통 입력 컴포넌트예요." },
    {
      t: "p",
      c: "공통 입력 컴포넌트 DefaultInput 은 props 를 옵션 세 묶음으로 받아요. 네 앱은 저장소가 따로라서 같은 컴포넌트를 저장소마다 한 벌씩 두었고, 네 벌 모두 오류를 같은 #F35959 로 칠해요. inputOptions 에는 칸의 값, 안내 문구, 오류 여부, 입력 처리가 들어가고, buttonOptions 에는 칸 안에 붙는 단추의 문구와 동작이, commentOptions 에는 단추 옆에 띄울 결과 문구가 들어가요.",
    },
    {
      t: "code",
      title: "공통 입력 컴포넌트",
      src: "DefaultInput.js",
      lines: [
        { t: "const DefaultInput = ({ inputOptions, buttonOptions, commentOptions, defaultOption = true }) => {" },
        { t: "  return (" },
        { t: "    <div className={classNames({" },
        { t: "      error_border: inputOptions?.error && defaultOption,", m: "hit" },
        { t: "      default_input_container: defaultOption," },
        { t: "    })}>" },
        { t: "      <CFormInput value={inputOptions.value} onChange={inputOptions.onChange} … />" },
        { t: "      {buttonOptions && (", m: "hit" },
        { t: "        <div className=\"button_wrapper\">" },
        { t: "          {commentOptions && (", m: "hit" },
        { t: "            <p className={classNames('comment', {" },
        { t: "              error_comment: inputOptions?.error,", m: "hit" },
        { t: "              success_comment: !inputOptions?.error })}>" },
        { t: "              {commentOptions}" },
        { t: "            </p>" },
        { t: "          )}" },
        { t: "          <button disabled={buttonOptions.disabled} onClick={…}>{buttonOptions.label}</button>" },
        { t: "        </div>" },
        { t: "      )}" },
        { t: "    </div>" },
        { t: "  )" },
        { t: "}" },
      ],
      cap: "오류 여부 값 하나가 칸의 테두리와 결과 문구의 색을 같이 정하는 곳이에요.",
    },
    {
      t: "p",
      c: "세 묶음으로 나눈 건 폼마다 필요한 부분이 달라서예요. 공지 제목 칸은 inputOptions 하나만 넘기고, 이메일 칸은 단추까지, 인증번호 칸은 결과 문구까지 셋을 다 넘겨요. 단추는 칸 테두리 안쪽 오른쪽에 붙고, 결과 문구는 오류면 빨강, 아니면 파랑으로 나와요.",
    },
    {
      t: "diff",
      title: "멘토 앱 이메일 변경 창의 인증번호 칸",
      labels: ["옮기기 전", "옮긴 뒤"],
      before: [
        { t: "<div className=\"box\"" },
        { t: "  style={emailAuthStatus === '불일치'" },
        { t: "    ? { borderColor: 'red' } : {}}>", m: "del" },
        { t: "  <CFormInput type=\"number\"" },
        { t: "    placeholder=\"인증번호 입력\"" },
        { t: "    value={verificationCode} … />" },
        { t: "  <span style={emailAuthStatus === '불일치'" },
        { t: "    ? { color: 'red' } : {}}>", m: "del" },
        { t: "    {emailAuthStatus}" },
        { t: "  </span>" },
        { t: "</div>" },
      ],
      after: [
        { t: "<DefaultInput" },
        { t: "  inputOptions={{" },
        { t: "    placeholder: '인증번호 입력'," },
        { t: "    type: 'number'," },
        { t: "    value: verificationCode," },
        { t: "    error: errors.verificationCode,", m: "add" },
        { t: "  }}" },
        { t: "  buttonOptions={{ label: '인증하기'," },
        { t: "    onClick: onCheckVerification }}", m: "add" },
        { t: "  commentOptions={emailAuthStatus}", m: "add" },
        { t: "/>" },
      ],
      cap: "칸이 테두리와 문구 색을 직접 칠하던 코드가, 값과 오류 여부만 넘기는 코드로 바뀌는 곳이에요.",
    },
    {
      t: "p",
      c: "멘토가 인증번호를 잘못 넣으면 이제 칸 테두리가 빨갛게 바뀌고, 칸 안의 ‘인증하기’ 단추 옆에 빨간 ‘불일치’ 가 떠요. 맞으면 같은 곳에 파란 ‘인증 완료’ 가 뜨고 단추가 잠겨요. 기업 앱의 같은 창도 같은 컴포넌트로 옮겨서, 두 앱의 인증번호 칸이 같은 빨강과 같은 위치로 결과를 알려요.",
    },
    { t: "act", n: 3, title: "검사는 화면이, 표시는 컴포넌트가 맡아요", log: "확인 방법이 폼마다 달라서 컴포넌트는 error 값 하나만 받아요." },
    {
      t: "p",
      c: "컴포넌트는 무엇이 틀렸는지 판단하지 않아요. 인증번호가 맞는지는 서버에 물어봐야 알고, 이메일 형식은 정규식으로, 공지 제목은 비었는지로 확인해요. 이 확인은 그대로 화면에 두고, 화면이 결과를 error 값으로 넘기면 컴포넌트는 그 값대로 테두리와 문구 색만 바꿔요.",
    },
    {
      t: "diff",
      title: "기업 앱 공지 작성의 필수 칸 확인",
      labels: ["옮기기 전", "옮긴 뒤"],
      before: [
        { t: "if (inputs.title == '' || inputs.content == '')" },
        { t: "  setErrText('제목과 내용은 필수입니다.')", m: "del" },
        { t: "else requestSaveNotice()" },
        { t: "" },
        { t: "<CFormInput" },
        { t: "  className=\"input\"" },
        { t: "  value={inputs?.title}" },
        { t: "  name=\"title\"" },
        { t: "  onChange={updateInputs} />", m: "del" },
      ],
      after: [
        { t: "if (!inputs.title) {" },
        { t: "  setErrText('제목은 필수입니다.')" },
        { t: "  setErrors({ ...errors, title: true })", m: "add" },
        { t: "} else if (!inputs.content) {" },
        { t: "  setErrText('내용은 필수입니다.')" },
        { t: "  setErrors({ ...errors, content: true })", m: "add" },
        { t: "} else requestSaveNotice()" },
        { t: "" },
        { t: "<DefaultInput inputOptions={{" },
        { t: "  name: 'title', value: inputs?.title," },
        { t: "  error: errors?.title, onChange }} />", m: "add" },
      ],
      cap: "어느 칸이 틀렸는지는 화면이 확인해서 error 값으로 넘기는 곳이에요.",
    },
    {
      t: "p",
      c: "이제 기업 담당자가 제목을 비우고 등록을 누르면 제목 칸 테두리가 빨갛게 바뀌고 ‘제목은 필수입니다.’ 가 떠요. 제목을 다시 쓰기 시작하면 그 칸의 오류가 지워져 테두리가 원래대로 돌아와요.",
    },
    {
      t: "demo",
      wide: true,
      el: <SasureaInput />,
      cap: "위의 단추로 옮기기 전과 옮긴 뒤를 바꿔 볼 수 있어요. 옮기기 전에는 같은 동작에도 제목 칸은 그대로이고, 아래에 ‘제목과 내용은 필수입니다.’ 한 줄만 떠요.",
    },
    {
      t: "p",
      c: "모든 칸이 같은 모양일 수는 없었어요. 기업 앱 설정의 이용자 정보 화면은 표로 짜여 있어서, 기업명, 대표자명, 회사주소, 전화번호, 담당자 칸이 표의 칸 안에 들어 있어요. 이런 칸에는 defaultOption 을 false 로 넘겨요. 그러면 컴포넌트는 칸을 감싸는 40px 상자를 그리지 않고, 표 안의 30px 입력칸을 그대로 둔 채 오류일 때 그 입력칸의 테두리만 빨갛게 바꿔요. 저장을 누르면 화면이 기업명부터 차례로 확인해서, 처음 틀린 칸 하나에 error 를 넘기고 ‘기업명을 입력해주세요.’ 같은 문구를 띄워요.",
    },
    {
      t: "p",
      c: "비밀번호 칸은 칸 안 왼쪽에 ‘기존 비밀번호’ 같은 제목이 있고 오른쪽에 입력한 글자를 보이거나 가리는 눈 아이콘이 붙어서, PasswordInput 으로 따로 두었어요. 이 칸은 오류일 때 제목과 아이콘까지 감싼 상자의 테두리를 빨갛게 바꿔요.",
    },
    {
      t: "demo",
      wide: true,
      el: <SasureaVariants />,
      cap: "기업 앱의 세 가지 칸이에요. 위의 단추로 error 값을 바꾸면 기본 칸은 바깥 상자, 표 안의 칸은 입력칸, 비밀번호 칸은 제목까지 감싼 상자가 같은 빨강으로 바뀌어요.",
    },
    {
      t: "p",
      c: "세 칸의 빨강은 상수 ERROR_COLOR 하나에서 와요. 기업 앱에서는 두 입력 컴포넌트 말고도 공지 본문 글상자와 세금계산서 발급 정보 입력이, 멘토 앱에서는 날짜 선택과 정산 정보 입력이 이 상수로 오류 테두리를 칠해요.",
    },
    { t: "act", n: 4, title: "나중에 만든 화면도 같은 칸으로 시작했어요", log: "퍼블리셔가 새로 만든 문의 화면과 멘티 앱 번역도 입력 컴포넌트를 그대로 썼어요." },
    {
      t: "p",
      c: "지금 네 저장소에서 DefaultInput 으로 칸을 그리는 파일은 41개예요. 멘티 앱 6개, 멘토 앱 9개, 기업 앱 12개, 슈퍼관리자 앱 14개이고, 그중 33개는 제가 있던 폼을 옮긴 화면과 창이에요. 로그인, 비밀번호 찾기, 회원가입, 이메일 변경 창처럼 여러 앱에 같은 이름으로 있는 화면도 저장소가 달라서 앱마다 한 번씩 옮겼어요.",
    },
    {
      t: "p",
      c: "나머지 8개는 퍼블리셔가 나중에 네 앱에 새로 퍼블리싱한 1:1 문의 작성 화면이에요. 멘티 앱과 기업 앱에는 승인과 미승인 화면에 하나씩, 멘토 앱에는 하나, 슈퍼관리자 앱에는 결제 기업, 체험 기업, 승인 멘토 상세 안에 하나씩 있어요. 이 8개의 제목 칸은 처음부터 DefaultInput 이었어요. 그 화면에 기능을 붙일 때 저는 제목과 내용이 비었는지 확인해서 error 값을 넘겼고, 제목 칸의 빨간 테두리는 따로 만들지 않았어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <SasureaScreens />,
      cap: "네 저장소에서 DefaultInput 을 그리는 파일을 화면 이름으로 바꾼 목록이에요. 앱 이름을 누르면 제가 옮긴 화면이, 아래 단추를 누르면 퍼블리셔가 나중에 만든 1:1 문의 작성 8개가 켜져요.",
    },
    {
      t: "p",
      c: "멘티 앱에 한영 번역을 붙일 때도 입력칸은 한 곳에서 끝났어요. DefaultInput 안에서 칸의 안내 문구와 단추 문구를 번역 함수 t 로 한 번 감쌌고, 이 컴포넌트를 쓰는 화면의 안내 문구와 단추 문구는 그 두 줄을 거쳐 번역 파일을 따라요.",
    },
    {
      t: "p",
      c: "네 앱의 폼은 검사 규칙이 서로 달라요. 그래도 기업 담당자가 공지 제목을 비우든 멘토가 인증번호를 틀리든, 틀린 칸은 어느 화면에서나 같은 빨간 테두리와 같은 위치의 문구로 보여요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1, 사수래", "역할별 앱 구성, 투입 인원의 퍼블리셔 1명, 주요업무의 반복 입력 폼 공통 컴포넌트"],
        ["멘토 저장소 9dbf624, 2023-09-08", "DefaultInput 첫 커밋, 이메일 변경 창의 인증번호 칸을 옮김. 전에는 상자 테두리와 문구를 red 로 칠함"],
        ["기업 저장소 7629b68, 2023-09-11", "DefaultInput 과 입력 스타일, 이메일 변경 창을 옮김. 전에는 상자 테두리를 #F35959 로 칠함"],
        ["기업 저장소 7629b68 직전의 src/components/modal/userInfoModal/email.js", "오류 때 setErrorBorder(true), ‘불일치’ 는 errorBorder?.email 일 때만, 문구 위치 top 30%, right 3%"],
        ["멘토 저장소 9dbf624 직전의 src/components/modal/change/email.js", "emailAuthStatus 가 ‘불일치’ 이면 상자 borderColor 와 문구 color 를 red 로"],
        ["기업 저장소 8f0b57c 직전의 이용자 정보와 공지 작성", "‘필수 입력값을 모두 입력해 주세요.’, ‘제목과 내용은 필수입니다.’ 한 줄, 칸 표시 없음"],
        ["기업 저장소 9857438, 8f0b57c, 2023-09-12, 2023-09-13", "로그인, 비밀번호 찾기, 공지 작성, 이용자 정보를 옮김. defaultOption 과 PasswordInput 추가, 공지 작성의 칸별 오류"],
        ["기업 저장소 d544ca9, 2023-09-20", "ERROR_COLOR, ERROR_BORDER 상수, 파일 12개"],
        ["멘토 저장소 d78589a, 9b4b274, 439d211, e3c489d, d2be3d0, 2023-09-11 부터 2023-09-15 까지", "가입, 로그인, 비밀번호 찾기, 멘토 신청, 이용자 정보, ERROR_COLOR"],
        ["슈퍼관리자 저장소 30bebbd, e2c446c, 2023-09-14", "기업관리, 멘토관리, 이용자관리, 쿠폰관리의 입력칸"],
        ["멘티 저장소 df701d8, 2023-09-15, 2aabc36, 2023-12-21", "가입, 이용자 정보, 이메일과 전화번호 변경 창을 옮김. 컴포넌트 안의 번역 함수"],
        ["기업 저장소 src/page/approval/set/userInfo/userInfo.js", "표 안의 입력칸에 defaultOption={false}, 저장 때 칸마다 확인"],
        ["기업 저장소 src/components/txt/PasswordInput.js, src/constants/color.js", "input-box 에 ERROR_BORDER, ERROR_COLOR 는 '#f35959'"],
        ["퍼블리셔 커밋 c40416c, 05ff788, 1d75cf1, 7a54b04, c9460b0, 2023-10-13 부터 2023-10-18 까지", "네 앱의 1:1 문의 화면, 작성 화면 8개의 제목 칸이 DefaultInput"],
        ["멘티 777c1c8, 19beec4, 기업 d7925ef, c8488ba, 멘토 95e662b, 슈퍼관리자 4dfb182, 2023-10-30 부터 2023-11-02 까지", "네 앱의 1:1 문의 작성에 제목과 내용 확인, 오류 테두리를 붙임"],
        ["각 저장소 HEAD 의 <DefaultInput 사용 파일", "슈퍼관리자 14개, 기업 12개, 멘토 9개, 멘티 6개, 합계 41개. <DefaultInput 을 처음 넣은 커밋이 제 것인 파일 33개, 퍼블리셔의 1:1 문의 작성 8개"],
      ],
    },
  ],
  omitted: [
    "컨벤션 문서화와 온보딩: 문서 원본이 저장소에 없어 이 편의 주제로 쓰지 않음",
    "네 저장소에 같은 훅이 복사된 문제: 사후에 센 숫자가 제목이 되고 실패로 끝나는 구성이라 주제에서 뺌",
    "CometChat 실시간 채팅: 본인 작업이지만 연결 방식을 설명하면 운영 서비스의 보안 구성을 드러내게 되어 후보에서 뺌",
    "한영 i18n: 언어 선택 표시가 다른 개발자 커밋으로 주석 처리된 채 끝나 주제로 쓰지 않음",
  ],
};
