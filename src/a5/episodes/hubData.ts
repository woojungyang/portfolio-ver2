// Numbers behind the Dowhat hub page. Counted from the author's own commits (author e-mail), extracted from
// the company machine on 2026-12-25: 21 repositories, one repository that is not written about left out.
// A commit that appears in two repositories with the same date and title is counted once.
// Repository names are replaced by what the screen is; client names are not used anywhere.

/** [month, written by hand, carrying a "Co-Authored-By: Claude" line] */
export const MONTHS: [string, number, number][] = [
  ["2025-10", 55, 0], ["2025-11", 34, 0], ["2025-12", 67, 0], ["2026-01", 53, 0],
  ["2026-02", 15, 31], ["2026-03", 28, 26], ["2026-04", 44, 57], ["2026-05", 108, 219],
  ["2026-06", 164, 518], ["2026-07", 17, 277], ["2026-08", 83, 522], ["2026-09", 102, 537],
  ["2026-10", 13, 422], ["2026-11", 9, 1274], ["2026-12", 10, 721],
];
export const TOTAL = { all: 5406, hand: 802, ai: 4604 };

export type Row = { key: string; name: string; n: number; c: number[]; chapter?: string; note?: string };
export type Group = { name: string; rows: Row[] };

/** Commits per month for each screen (one row can be several repositories of the same thing). */
export const GROUPS: Group[] = [
  {
    name: "화면을 만드는 쪽",
    rows: [
      { key: "ds", name: "디자인 시스템 패키지", n: 1119, c: [0, 0, 0, 0, 6, 0, 54, 255, 433, 105, 254, 12, 0, 0, 0], chapter: "design-system", note: "저장소 3곳, 세 세대" },
    ],
  },
  {
    name: "호텔 직원이 쓰는 화면",
    rows: [
      { key: "admin", name: "운영 어드민", n: 3273, c: [0, 0, 0, 0, 0, 0, 0, 23, 245, 184, 337, 427, 219, 1192, 646], chapter: "admin", note: "수분양 1,049 · 부킹엔진 778" },
      { key: "badmin", name: "예약 관리자", n: 112, c: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 26, 51, 35], chapter: "booking" },
      { key: "host", name: "웹 호스트 모노레포", n: 108, c: [0, 0, 0, 0, 0, 0, 65, 43, 0, 0, 0, 0, 0, 0, 0] },
      { key: "mgmt", name: "매니지먼트 · 리포트", n: 103, c: [0, 0, 31, 0, 3, 4, 4, 5, 4, 2, 7, 0, 40, 0, 3] },
      { key: "owner", name: "오너 매니저", n: 43, c: [14, 26, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
      { key: "lounge", name: "라운지 웹", n: 41, c: [41, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
      { key: "mgr2", name: "매니저 v2", n: 33, c: [0, 0, 0, 0, 0, 0, 33, 0, 0, 0, 0, 0, 0, 0, 0] },
    ],
  },
  {
    name: "투숙객이 쓰는 화면",
    rows: [
      { key: "guest", name: "게스트 웹", n: 252, c: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 198, 48, 0, 0] },
      { key: "bweb", name: "예약 웹", n: 137, c: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 69, 31, 37], chapter: "booking" },
      { key: "qr", name: "QR 고객 웹", n: 97, c: [0, 8, 33, 53, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
      { key: "waiting", name: "줄서기 웹", n: 81, c: [0, 0, 0, 0, 34, 39, 3, 0, 0, 3, 1, 1, 0, 0, 0], chapter: "waiting" },
      { key: "user", name: "투숙객 웹", n: 40, c: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 24, 9, 6] },
    ],
  },
];

/** Whether the author's commits in that app import the package. */
export const INSTALLS: { name: string; module: boolean; system: boolean; chapter?: string }[] = [
  { name: "매니저 v2", module: true, system: false },
  { name: "웹 호스트 모노레포", module: true, system: true },
  { name: "예약 관리자", module: true, system: false, chapter: "booking" },
  { name: "운영 어드민", module: false, system: true, chapter: "admin" },
  { name: "예약 웹", module: false, system: false, chapter: "booking" },
  { name: "줄서기 웹", module: false, system: false, chapter: "waiting" },
];

/** The four sentences the hub opens with: what the screen (or the tool) said, and what was true. */
export const LIES: { chapter: string; where: string; say: string; real: string; kind: "toast" | "result" | "notice" | "report" }[] = [
  { chapter: "admin", where: "운영 어드민 · 객실 한도 저장", say: "저장되었습니다", real: "서버로 나간 요청 0건", kind: "toast" },
  { chapter: "booking", where: "예약 웹 · 결제창이 닫힌 뒤", say: "사용자 취소", real: "서버에서는 예약 확정", kind: "result" },
  { chapter: "waiting", where: "줄서기 웹 · 닫힌 업장 안내", say: "온라인 줄서기가 가능합니다", real: "들어갈 문구는 ‘운영하지 않습니다’", kind: "notice" },
  { chapter: "design-system", where: "검사 도구 · 완료 보고", say: "위반 0건입니다", real: "넘겨받은 검사 자료가 비어 있었음", kind: "report" },
];
