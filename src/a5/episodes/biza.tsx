// BIZA SWAP (경력기술서 v3.1). One topic: a wallet that copied four screens per coin became one set of screens plus tables
// looked up by the token's name, and the tokens after that came in as new rows, not new screens.
// Story: the opening scene is the BIZA withdraw screen showing the MATIC label (all three copied withdraw.js used the MATIC
// key); act 1 the copies, act 2 the [token] route and the ternary's last else turned into a table, act 3 BIZAMHK and QTCON.
// Sources, all own commits in biza-swap-front: the tree before at 3fab72e (pages/wallet/{bizauto,polygon,observer}/*, four
// files each, created in e3847ad, 0318e2c, 40f0096, d3ad257); 581d0b6 (list page); dfc2ca7, 375ede5, b525232
// (pages/token/[token]); 98afd5f (the twelve per-coin files deleted, 835 lines); 46ab292 (fourth token, the withdraw and
// swap ternaries to the infoText table, no new file); 7ca13e6 (header background by name); 1783541, 6cea41f, 3ed69b1
// (BIZAMHK); 30b38e5 (QTCON, no new screen file; the rest of its withdraw.js diff is semicolons and arrow parens).
// Line counts from git show --numstat and a script that counts the added lines holding the token's name.
import type { Episode } from "./EpisodeCase";
import { BeforeAfter, LabelDemo, RouteDemo } from "./bizaRoutes";

export const biza: Episode = {
  slug: "biza",
  company: "허그소프트",
  name: "BIZA SWAP",
  period: "2022.04.07 – 2022.06.29",
  title: ["토큰이 여섯이 되는 동안", "화면은 한 벌이었다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["Next.js 12", "axios", "SCSS", "react-i18next", "decimal.js"],
  intro: [
    "처음 퍼블리싱한 BIZA 지갑은 코인마다 화면 네 개를 복사해 두었고, 복사한 출금 화면이 모두 MATIC 문구를 써서 BIZA 출금 화면에도 ‘보유 MATIC 수량’이 떴어요.",
    "저는 화면을 한 벌만 두고 코인마다 다른 문구와 색은 토큰 이름으로 찾는 표에 모았고, 그 뒤 토큰 세 개가 더 붙는 동안 화면은 하나도 늘지 않았어요. 새 토큰은 화면을 만들지 않고 표에 칸을 더해서 붙였어요.",
    "BIZA 는 독자 암호화폐를 보관하고 다른 화폐로 바꾸거나 보낼 수 있는 개인 지갑 웹앱이에요. 프론트엔드 개발은 제가 맡았고, 이 저장소 커밋 195개 가운데 161개가 제 것이에요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "코인마다 복사한 화면", log: "같은 화면 네 개를 코인 수만큼 복사해 두었어요." },
    {
      t: "p",
      c: "퍼블리싱 단계의 지갑은 코인마다 폴더를 두고, 그 안에 잔액, 입금, 출금, 스왑 화면 파일을 하나씩 복사해 두었어요. 코인이 셋이라 같은 화면이 세 벌 있었어요.",
    },
    {
      t: "diff",
      title: "잔액 화면",
      labels: ["bizauto/index.js", "polygon/index.js"],
      before: [
        { t: "…" },
        { t: "<h1>BizAuto</h1>", m: "del" },
        { t: "…" },
        { t: "<WalletIcons", m: "del" },
        { t: "  title=\"bizauto\" value=\"0.2000\"", m: "del" },
        { t: "  unit=\"BIZA\" tokenid=\"1\" />", m: "del" },
        { t: "…" },
      ],
      after: [
        { t: "…" },
        { t: "<h1>Polygon</h1>", m: "add" },
        { t: "…" },
        { t: "<WalletIcons", m: "add" },
        { t: "  title=\"polygon\" value=\"100.2000\"", m: "add" },
        { t: "  unit=\"MATIC\" tokenid=\"2\" />", m: "add" },
        { t: "…" },
      ],
      cap: "두 파일은 71줄과 72줄이에요. 공백 차이를 빼면 다른 줄은 이 두 줄이고, 긴 줄은 나눠 적었어요.",
    },
    {
      t: "p",
      c: "잔액 화면과 출금 화면의 복사본은 값 몇 개만 달랐어요. 잔액 화면 두 벌은 코인 이름, 잔액, 단위, 토큰 번호 네 값만 다르고, 출금 파일 세 벌은 컴포넌트 이름 한 줄만 달랐어요.",
    },
    {
      t: "p",
      c: "달라야 할 값이 그대로 남은 곳도 있었어요. 출금 파일 세 벌이 모두 MATIC 의 문구 키를 써서, BIZA 와 OBSR 출금 화면에도 ‘보유 MATIC 수량’이 떴어요. 그 키는 번역 파일에 있는 값이라 어디에서도 오류가 나지 않았어요.",
    },
    {
      t: "p",
      c: "컴포넌트 이름도 복사한 그대로였어요. 입금 파일 세 벌의 컴포넌트 이름이 모두 BizautoDeposit 이었고, polygon 폴더의 스왑 파일은 ObserverSwap 이었어요.",
    },
    {
      t: "p",
      c: "서버는 토큰 목록을 배열로 줬어요. 배열의 칸마다 토큰 번호, 이름, 심볼, 잔액, 카드 색, 이미지 주소가 들어 있었어요. 토큰이 하나 늘면 서버 응답은 칸이 하나 늘 뿐인데, 화면은 폴더째 복사해야 했어요.",
    },
    { t: "p", c: "화면 한 벌로 코인 셋을 모두 그리려면, 화면이 지금 어느 코인을 그리는지 어딘가에서 받아야 했어요." },

    { t: "act", n: 2, title: "화면은 한 벌, 다른 값은 표에", log: "주소에 든 토큰 이름으로 화면을 그리고, 문구는 그 이름으로 표에서 찾았어요." },
    {
      t: "p",
      c: "코인별 폴더 셋을 Next.js 동적 라우트인 [token] 폴더 하나로 합쳤어요. 폴더 이름을 대괄호로 감싸면 주소의 그 칸에 어떤 이름이 와도 같은 파일이 화면을 그리고, 그 이름은 router.query.token 으로 들어와요.",
    },
    {
      t: "diff",
      title: "pages 폴더",
      labels: ["합치기 전", "합친 뒤"],
      before: [
        { t: "pages/wallet/index.js", m: "del" },
        { t: "pages/wallet/bizauto/index.js", m: "del" },
        { t: "pages/wallet/bizauto/deposit.js", m: "del" },
        { t: "pages/wallet/bizauto/swap.js", m: "del" },
        { t: "pages/wallet/bizauto/withdraw.js", m: "del" },
        { t: "pages/wallet/polygon/ 파일 4개", m: "del" },
        { t: "pages/wallet/observer/ 파일 4개", m: "del" },
      ],
      after: [
        { t: "pages/token/index.js", m: "add" },
        { t: "pages/token/[token]/index.js", m: "hit" },
        { t: "pages/token/[token]/deposit.js", m: "hit" },
        { t: "pages/token/[token]/swap.js", m: "hit" },
        { t: "pages/token/[token]/withdraw.js", m: "hit" },
      ],
      cap: "코인별 파일 열두 개, 835줄을 지우고 [token] 폴더의 파일 네 개만 남겼어요. polygon 과 observer 폴더는 한 줄로 줄여 적었어요.",
    },
    {
      t: "p",
      c: "주소의 토큰 이름은 목록 화면이 붙여요. 목록 화면은 서버가 준 배열로 카드를 그리고, 카드를 누르면 /token/ 뒤에 토큰 이름을 붙인 주소로 가요.",
    },
    { t: "demo", wide: true, el: <RouteDemo /> },
    {
      t: "p",
      c: "화면 파일은 한 벌이 됐지만 코인마다 다른 값은 아직 화면 코드 안에 있었어요. 출금 화면은 주소의 이름을 삼항 연산자로 비교해서 라벨 문구를 골랐어요.",
    },
    {
      t: "code",
      title: "pages/token/[token]/withdraw.js",
      src: "네 번째 토큰 전",
      lines: [
        { t: "<label>" },
        { t: "  {router.query.token == 'BizAuto'" },
        { t: "    ? t('wallet.withdrawplaceholder5')" },
        { t: "    : router.query.token == 'polygon'" },
        { t: "      ? t('wallet.withdrawplaceholder1')" },
        { t: "      : t('wallet.withdrawplaceholder6')}", m: "bad" },
        { t: "  {balance}" },
        { t: "</label>" },
      ],
      cap: "출금 화면에서 잔액 앞에 붙는 라벨이에요. placeholder5 는 BIZA, placeholder1 은 MATIC, placeholder6 은 OBSR 의 문구예요.",
    },
    {
      t: "p",
      c: "이 코드는 모르는 토큰이 와도 OBSR 문구를 오류 없이 띄워요. 이름이 BizAuto 도 polygon 도 아니면 모두 마지막 else 로 가기 때문이에요. 토큰이 셋일 때는 남는 이름이 Observer 하나라 맞는 문구가 나왔어요. 네 번째 토큰 BizAutoPolygon 을 허용 목록에만 더했다면, 출금 화면은 BIZAPLG 잔액 앞에 ‘보유 OBSR 수량’을 띄웠을 거예요.",
    },
    {
      t: "p",
      c: "그래서 네 번째 토큰을 붙이는 커밋에서 이 삼항 연산자를 토큰 이름으로 찾는 표로 바꿨어요. 표에는 토큰마다 칸 하나에 문구 키를 적고, 화면은 주소의 이름과 같은 칸을 찾아 그 문구를 써요. 표에 없는 이름이 오면 라벨이 비어 있을 뿐 다른 토큰의 문구는 나오지 않아요. 출금 화면의 삼항 연산자 둘과 스왑 화면의 하나를 이 커밋에서 모두 표로 바꿨어요.",
    },
    {
      t: "p",
      c: "색도 같은 표로 옮겼어요. 토큰 번호를 비교해 색을 고르던 상세 화면의 헤더 배경은 그다음 커밋에서, 목록 카드의 밑줄 색은 다섯 번째 토큰을 붙일 때 토큰 이름을 키로 쓰는 표로 바꿨어요.",
    },
    { t: "demo", wide: true, el: <LabelDemo /> },
    { t: "p", c: "표는 생겼지만, 새 토큰을 붙일 때 정말 새 화면 없이 표에 칸만 더하면 되는지는 다음 토큰이 들어와야 알 수 있었어요." },

    { t: "act", n: 3, title: "표에 칸을 더해 붙인 새 토큰", log: "다섯 번째와 여섯 번째 토큰은 새 화면 없이 줄만 더해서 붙였어요." },
    {
      t: "p",
      c: "다섯 번째 토큰 BIZAMHK 를 붙인 커밋은 화면 파일을 하나도 만들지 않았어요. 토큰 이름이 든 줄 22줄을 여덟 파일에 나눠 더했어요.",
    },
    {
      t: "code",
      title: "BIZAMHK 를 붙인 커밋",
      src: "토큰 이름이 든 줄",
      lines: [
        { t: "// pages/token/[token]/index.js" },
        { t: "BIZAMHK: styles.mhk_header_wrapper,", m: "add" },
        { t: "router.query.token == 'BIZAMHK' ||", m: "add" },
        { t: "" },
        { t: "// pages/token/[token]/withdraw.js" },
        { t: "{ name: 'BIZAMHK',", m: "add" },
        { t: "  alert: t('wallet.swapalertbizamhk'),", m: "add" },
        { t: "  amount: t('wallet.withdrawbizamhk'),", m: "add" },
        { t: "  transfer: t('wallet.withdrawbizamhk2') },", m: "add" },
        { t: "router.query.token == 'BIZAMHK' ||", m: "add" },
        { t: "" },
        { t: "// pages/token/index.js" },
        { t: "BIZAMHK: '#C8BF6E',", m: "add" },
        { t: "" },
        { t: "// languages/ko.json" },
        { t: "\"withdrawbizamhk\": \"보유 BIZAMHK 수량 :\",", m: "add" },
        { t: "" },
        { t: "// sass/Wallet.module.scss" },
        { t: ".mhk_header_wrapper {", m: "add" },
        { t: "  background-image: url('…/bg_bizamhk.png');", m: "add" },
        { t: "}" },
      ],
      cap: "여덟 파일 가운데 다섯 파일의 줄을 골랐어요. 주석은 이 글에서 붙였고, 출금 문구 키는 다음 커밋에서 오타를 고친 값으로 적었어요.",
    },
    {
      t: "p",
      c: "더한 줄은 표의 칸, 허용 목록의 이름, 한국어와 영어 문구 세 개씩, 헤더 배경 class 하나예요. 토큰 이미지 두 장은 바로 앞 커밋에서 올렸어요.",
    },
    {
      t: "p",
      c: "여섯 번째 토큰 QTCON 도 같은 방식으로 일곱 파일에 토큰 이름이 든 줄 25줄을 더해 붙였어요. 소수 자릿수 표에도 칸을 하나 더해 4자리를 적었어요. QTCON 은 입금과 출금을 열지 않는 토큰이라, 두 화면의 허용 목록에는 이름을 주석으로만 적었어요.",
    },
    { t: "demo", el: <BeforeAfter /> },
    {
      t: "p",
      c: "QTCON 까지 붙인 코드에서 토큰마다 다른 값은 두 곳에 있어요. 이름, 잔액, 카드 색, 이미지 주소는 서버가 주고, 헤더 배경, 밑줄 색, 아이콘, 소수 자릿수, 문구 키는 프론트의 표에 토큰 이름이나 심볼로 적혀 있어요. 화면 코드에 토큰 이름이 남은 곳은 주소로 들어온 이름을 확인하는 허용 목록이고, 목록에 없는 이름은 404 화면을 받아요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log --all, biza-swap-front", "커밋 195개 가운데 본인 161개 (병합 커밋 포함)"],
        ["3fab72e (2022-04-21)", "합치기 전 트리, pages/wallet 의 코인별 폴더 셋과 파일 열두 개"],
        ["581d0b6, ce0d2e2 (2022-04-22)", "pages/token 목록 화면, components 폴더를 pages 밖으로 옮김"],
        ["dfc2ca7, 375ede5 (2022-04-22)", "pages/token/[token] 동적 라우트, 허용 목록과 404"],
        ["98afd5f (2022-04-25)", "코인별 파일 열두 개 삭제, 835줄"],
        ["46ab292 (2022-05-18)", "네 번째 토큰 BIZAPLG, 출금과 스왑의 삼항 연산자를 infoText 표로, 새 파일 없음"],
        ["7ca13e6 (2022-05-19)", "헤더 배경을 토큰 이름 표로"],
        ["1783541, 6cea41f, 3ed69b1 (2022-05-23)", "BIZAMHK, 이미지 두 장과 토큰 이름이 든 줄 22개, 출금 문구 키 오타 수정"],
        ["30b38e5 (2022-07-22)", "QTCON, 토큰 이름이 든 줄 25개, 새 화면 파일 없음"],
        ["languages/ko.json", "출금 라벨 문구 withdrawplaceholder1, 5, 6, withdrawbizaplg, withdrawbizamhk"],
        ["경력기술서 v3.1, BIZA SWAP", "개요, 기간, 투입 인원, 기여도, 스택"],
        ["이 페이지의 데모", "코인별 폴더의 값은 그 파일 그대로, [token] 폴더의 잔액은 예시"],
      ],
    },
  ],
  omitted: [
    "실시간 환율 SSR: 저장소에 getServerSideProps 가 없어 쓰지 않음",
    "출금과 스왑의 수량 검사: 출금 비교를 Decimal 로 바꾼 건 다른 개발자의 커밋이고, 이 편의 주제(토큰 구조)와 달라 뺌",
    "BIZAMHK 입출금 임시 제거와 상세 화면의 BIZAMHK 분기: 다른 개발자의 커밋이라 본인 작업으로 쓰지 않음",
    "교환 비율 state 수정, 429 오류 처리, 입금 QR: 이 편의 주제와 달라 뺌",
  ],
};
