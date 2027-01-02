// BIZA SWAP (경력기술서 v3.1). One topic: a wallet that copied four screens per coin became one set of screens plus tables
// looked up by the token's name; an unknown name gets a blank instead of another token's text, and the tokens after that
// came in as new rows, not new screens.
// Sources, all the author's commits in biza-swap-front (git log %an), unless marked:
//   the publishing-stage tree at 3fab72e: pages/wallet/{bizauto,polygon,observer}/{index,deposit,swap,withdraw}.js, made in
//     e3847ad, 0318e2c, 40f0096, d3ad257 (the author's publishing commits); every withdraw.js there wrote
//     t('wallet.withdrawplaceholder1') (the MATIC label) with a fixed 100.
//   581d0b6, ce0d2e2 (list page, components out of pages); dfc2ca7, 375ede5, b525232 (pages/token/[token], the name check and
//     404); 98afd5f (the twelve per-coin files deleted, 835 lines).
//   46ab292: fourth token BizAutoPolygon; the withdraw label ternaries (two) and the swap label ternary became the infoText
//     table; the swapAlert object keyed by name was folded into it. 7ca13e6: header background from an id array to a name
//     table. 6cea41f: the card underline from a ternary on v.id (last else '#BABABA') to a name table.
//   1783541 (two images), 6cea41f (BIZAMHK rows), 3ed69b1 (label key typo; the BIZAMHK excerpt writes the key as fixed
//     there). 30b38e5: QTCON (name Quiztok); the swap-only branch of the detail page it extends was added by another
//     developer (f6d27be), not named in the text.
//   At 30b38e5 the token pages are pages/token/index.js and pages/token/[token]/{index,deposit,withdraw}.js.
//   Name-line counts: added lines matching the token name, case-insensitive (BIZAMHK or mhk; QTCON or Quiztok).
// Code excerpts keep only the lines that show the point; indentation and line breaks are adjusted.
import type { Episode } from "./EpisodeCase";
import { BeforeAfter, LabelDemo, RouteDemo } from "./bizaRoutes";

export const biza: Episode = {
  slug: "biza",
  company: "허그소프트",
  name: "BIZA SWAP",
  period: "2022.04.07 – 2022.06.29",
  title: ["코인별 화면을 한 벌로 합쳐", "토큰 여섯을 같은 화면이 그린다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["Next.js 12", "axios", "SCSS", "react-i18next", "decimal.js"],
  about: "BIZA 는 독자 암호화폐를 보관하고 다른 화폐로 바꾸거나 보낼 수 있는 개인 지갑 웹앱이에요. 초기 구조 설계와 API 연동은 제가 단독으로 맡았고, 이 저장소 커밋 195개 가운데 161개가 제 것이에요.",
  intro: [
    "BIZA 지갑에서 BIZA 코인의 출금 화면을 열어도 잔액 앞에는 ‘보유 MATIC 수량’ 이 적혀 있었어요. 처음 퍼블리싱할 때 저는 코인마다 폴더를 두고 화면 네 개를 한 벌씩 복사했는데, 출금 화면 세 벌이 모두 MATIC 의 문구를 그대로 쓰고 있었어요.",
    "저는 화면을 한 벌만 두고, 코인마다 다른 문구와 색은 토큰 이름으로 찾는 표로 옮겼어요. 표에 없는 토큰이 오면 다른 토큰의 문구 대신 빈칸이 나와요. 그 뒤 토큰이 셋에서 여섯이 되는 동안 화면 파일은 하나도 늘지 않았어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "코인을 더하려면 폴더를 복사해야 했어요", log: "파일 열두 개가 세 코인을 그렸고, 코인이 하나 늘면 파일 네 개가 더 필요했어요." },
    {
      t: "p",
      c: "코인별 폴더는 bizauto, polygon, observer 셋이었고, 폴더마다 잔액, 입금, 출금, 스왑 화면 파일이 하나씩 있었어요. 코인 이름과 잔액과 단위는 각 파일 안에 글자로 적었어요. 같은 화면이 코인 수만큼 있었던 거예요.",
    },
    {
      t: "p",
      c: "복사본에는 코인마다 바꿔야 할 값이 그대로 남기도 했어요. 출금 파일 세 벌은 모두 MATIC 의 문구 키를 쓰고 있어서, BIZA 와 OBSR 의 출금 화면에도 ‘보유 MATIC 수량’ 이 떴어요. 그 키는 번역 파일에 있는 값이라 화면은 오류 없이 틀린 문구를 보여 줬어요.",
    },
    {
      t: "p",
      c: "API 를 붙일 단계가 되자 구조를 다시 봐야 했어요. 서버는 토큰 목록을 배열로 줬고, 배열의 칸마다 토큰 번호, 이름, 심볼, 잔액, 카드 색, 이미지 주소가 들어 있었어요. 서버에 토큰이 하나 늘면 응답은 칸이 하나 늘 뿐인데, 코인별 폴더 구조에서는 화면 파일 네 개를 또 복사해야 했어요. BIZA 에 붙을 토큰은 그 뒤로도 계속 늘었어요.",
    },

    { t: "act", n: 2, title: "화면 한 벌이 주소의 토큰 이름을 읽어요", log: "코인별 폴더 셋을 [token] 폴더 하나로 합치고, 목록 화면이 주소에 이름을 붙여요." },
    {
      t: "p",
      c: "코인별 폴더 셋을 Next.js 동적 라우트인 [token] 폴더 하나로 합쳤어요. 폴더 이름을 대괄호로 감싸면 주소의 그 칸에 어떤 이름이 와도 같은 파일이 화면을 그리고, 그 이름은 router.query.token 으로 들어와요. 화면은 이 이름이 아는 토큰인지 먼저 확인하고, 모르는 이름이면 404 화면을 보여 줘요.",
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
      cap: "[token] 폴더의 파일 네 개가 코인별 파일 열두 개를 대신하는 곳이에요.",
    },
    {
      t: "p",
      c: "주소의 토큰 이름은 목록 화면이 붙여요. 목록 화면은 서버가 준 배열로 카드를 그리고, 카드를 누르면 /token/ 뒤에 그 토큰의 이름을 붙인 주소로 가요. 서버가 토큰을 하나 더 주면 목록에 카드가 하나 더 생기고, 그 카드도 같은 파일 네 개로 열려요.",
    },
    { t: "demo", wide: true, el: <RouteDemo /> },

    { t: "act", n: 3, title: "표에 없는 토큰에는 틀린 문구 대신 빈칸이 나와요", log: "삼항 연산자의 마지막 else 를 토큰 이름으로 찾는 표로 바꿨어요." },
    {
      t: "p",
      c: "한 파일이 된 출금 화면은 주소의 이름을 삼항 연산자로 비교해서 잔액 앞의 라벨 문구를 정했어요. 코인마다 제 문구가 나오면서 MATIC 문구는 사라졌지만, 어느 문구를 보일지는 여전히 화면 코드의 갈래가 정했어요.",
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
      cap: "이름이 BizAuto 도 polygon 도 아니면 모두 마지막 else 의 OBSR 문구로 가는 곳이에요.",
    },
    {
      t: "p",
      c: "이 코드는 BizAuto 와 polygon 이 아닌 이름에는 모두 OBSR 문구를 보여 줘요. 토큰이 셋일 때는 남는 이름이 Observer 하나라 맞는 문구가 나왔지만, 네 번째 토큰 BizAutoPolygon 도 이 코드에서는 ‘보유 OBSR 수량’ 을 받아요. 목록 카드의 밑줄 색도 같은 모양이었어요. 토큰 번호가 1 도 2 도 아니면 모두 Observer 의 밑줄 색 #BABABA 가 나왔어요.",
    },
    {
      t: "p",
      c: "네 번째 토큰을 붙이면서 갈래를 하나 더 다는 대신 표로 바꿨어요. 같은 파일의 경고 문구는 이미 토큰 이름을 키로 쓰는 객체였고, 라벨만 삼항 연산자였어요. 저는 토큰 하나의 경고 문구, 잔액 라벨, 전송 라벨을 표의 한 칸에 모으고, 화면은 주소의 이름과 같은 칸을 찾아 쓰게 했어요.",
    },
    {
      t: "code",
      title: "pages/token/[token]/withdraw.js",
      src: "네 번째 토큰을 붙인 뒤",
      lines: [
        { t: "const infoText = [" },
        { t: "  { name: 'BizAuto', alert: …, amount: t('wallet.withdrawplaceholder5'), transfer: … }," },
        { t: "  { name: 'polygon', alert: …, amount: t('wallet.withdrawplaceholder1'), transfer: … }," },
        { t: "  { name: 'Observer', alert: …, amount: t('wallet.withdrawplaceholder6'), transfer: … }," },
        { t: "  { name: 'BizAutoPolygon', alert: …, amount: t('wallet.withdrawbizaplg'), transfer: … },", m: "add" },
        { t: "]" },
        { t: "infoText.forEach((object) => {" },
        { t: "  if (object.name === router.query.token) setInfo(object)", m: "hit" },
        { t: "})" },
        { t: "" },
        { t: "<label>{info.amount} {balance}</label>", m: "hit" },
      ],
      cap: "표에 이름이 없으면 info 가 처음 값 그대로 남아 라벨이 비는 곳이에요.",
    },
    {
      t: "p",
      c: "표에 없는 이름이 오면 라벨은 비어 있고, 다른 토큰의 문구는 나오지 않아요. 돈을 보내는 화면에서 다른 코인의 이름이 붙은 잔액은 사용자가 그대로 믿을 수 있지만, 빈 라벨은 검수할 때 바로 눈에 띄어요. 출금 화면의 삼항 연산자 둘과 스왑 화면의 하나를 모두 이 표로 바꿨어요.",
    },
    { t: "demo", wide: true, el: <LabelDemo /> },
    {
      t: "p",
      c: "색도 같은 방식으로 옮겼어요. 상세 화면의 헤더 배경은 토큰 번호로 찾던 배열을, 목록 카드의 밑줄 색은 번호를 비교하던 삼항 연산자를 토큰 이름을 키로 쓰는 표로 바꿨어요. 표에 없는 토큰에는 배경 그림과 밑줄이 그려지지 않을 뿐, 다른 토큰의 색이 붙지 않아요.",
    },

    { t: "act", n: 4, title: "새 토큰은 서버의 한 칸과 프론트 표의 한 줄로 붙어요", log: "다섯 번째와 여섯 번째 토큰은 화면 파일 없이 표에 줄을 더해 붙였어요." },
    {
      t: "p",
      c: "토큰마다 다른 값은 서버의 토큰 목록과 프론트의 표, 두 곳에 있어요.",
    },
    {
      t: "pairs",
      head: ["담긴 값", "여기 둔 까닭"],
      rows: [
        ["서버의 토큰 목록", "이름, 심볼, 잔액, 카드 색, 카드 이미지 주소", "서버 응답의 칸마다 이미 들어 있던 값이에요. 토큰이 늘면 칸이 하나 늘어요."],
        ["프론트의 표", "잔액 라벨과 경고 문구의 번역 키, 상세 화면의 헤더 배경 class, 스왑 선택 상자의 아이콘, 밑줄 색, 소수 자릿수", "대부분 번역 파일, 이미지, 스타일처럼 프론트 저장소 안의 파일을 가리켜요. 새 토큰의 이미지와 문구를 올리는 커밋에서 표의 줄도 같이 더할 수 있어요."],
      ],
    },
    {
      t: "p",
      c: "그래서 서버가 새 토큰을 주면 목록 카드는 바로 그려지고, 프론트는 허용 목록과 표마다 줄을 하나씩 더하면 돼요. 다섯 번째 토큰 BIZAMHK 는 이미지 두 장을 올리고 여덟 파일에 줄을 더해 붙였어요. 새로 만든 화면 파일은 없어요.",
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
      cap: "BIZAMHK 한 토큰을 위해 표와 허용 목록, 번역 파일, 스타일에 더한 줄이에요.",
    },
    {
      t: "p",
      c: "여섯 번째 토큰 QTCON 도 같은 방식으로 붙였어요. 소수 자릿수 표에는 4자리를 적었고, QTCON 은 입금과 출금을 열지 않는 토큰이라 두 화면의 허용 목록에는 이름을 주석으로만 남겼어요. 상세 화면에는 입출금을 열지 않는 토큰에 스왑 단추만 보여 주는 분기가 있었고, 그 조건에 이 토큰의 이름 Quiztok 을 더했어요.",
    },
    { t: "demo", el: <BeforeAfter /> },
    {
      t: "p",
      c: "토큰이 셋에서 여섯이 되는 동안 지갑의 화면 파일은 하나도 늘지 않았어요. QTCON 을 붙였을 때 지갑 화면은 스왑이 들어간 목록, 상세, 입금, 출금 파일 네 개였고, 이 네 파일이 여섯 토큰을 모두 그렸어요.",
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
        ["3fab72e 의 pages/wallet/*/withdraw.js", "세 파일 모두 t('wallet.withdrawplaceholder1') 과 고정값 100"],
        ["46ab292 (2022-05-18)", "네 번째 토큰 BIZAPLG, 출금 라벨 삼항 연산자 둘과 스왑 라벨 삼항 연산자 하나를 infoText 표로, 경고 문구 객체 swapAlert 를 표에 합침, 새 파일 없음"],
        ["7ca13e6 (2022-05-19)", "헤더 배경을 토큰 번호 배열에서 토큰 이름 표로"],
        ["1783541, 6cea41f, 3ed69b1 (2022-05-23)", "BIZAMHK, 이미지 두 장, 토큰 이름이 든 줄 22개 (8개 파일), 목록 밑줄 색을 번호 삼항 연산자에서 이름 표로, 출금 문구 키 오타 수정"],
        ["30b38e5 (2022-07-22)", "QTCON, 토큰 이름이나 심볼이 든 줄 28개 (8개 파일, 대소문자 무시), 새 화면 파일 없음, 이때 지갑 화면 파일은 pages/token 의 네 개"],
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
    "복사본끼리의 다른 차이(컴포넌트 이름 BizautoDeposit, ObserverSwap 등): 주제와 먼 목록이라 본문에서 뺌",
    "표에 줄은 있는데 번역 키가 틀린 경우(BIZAMHK 의 키 오타, 바로 고침): 빈칸이 아니라 키 이름이 보이는 경우라 본문의 빈칸 설명에 넣지 않음",
  ],
};
