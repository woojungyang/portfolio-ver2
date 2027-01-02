// The refclone hero, a collection that narrows (hero options, "3편 refclone" B; reference: Recent, the gallery
// godly.website now forwards to, where site thumbnails fill cells of a dense grid).
// The case's act 2: the agent gathers, the author picks. One small grey cell per kit candidate the search script
// gathered: 73 admin screens and 64 apps (earlier body, commit ca3b1e4 refclone.tsx:88). First the 13 admin candidates
// that stayed blocked fade (same line). Then, one group at a time, every cell but five goes and the five grow into the
// board's thumbnails: five per product (refclone.tsx:27, :88), lettered A to E and F to J as on the board
// (refcloneBoard.tsx:14-27). Last, only A, C and F take a blue border and the answer
// ‘백오피스에서 A, C, 고객용은 F’ (refclone.tsx:88) is added under them.
// Thumbnails keep the cells' shape (wide for the back office, tall for the guest app). Inside is a grey sketch of each
// kit's layout from the board's one-line description (refcloneBoard.tsx:15-26), not the kits' images.
// Every box is laid out twice in design units, side by side (desktop) and stacked (720px and below), and placed in % of
// its group box, so the scene scales with its column. A kept candidate is one element the size of its thumbnail: in the
// grid it is moved onto its cell and scaled down to it, and it grows by dropping that transform.
import { Frame, Stack, useLoop, vars, type HeroProps } from "./core";
import s from "./refclone.module.css";

/** x, y, width, height in % of a thumbnail */
type Rect = [number, number, number, number];
/** a kit on the board: its letter, the candidate cell it was, and a grey sketch of its layout */
type Kit = { k: string; at: number; sketch: Rect[] };

/* the back office board (refcloneBoard.tsx:15-19): 3-column widgets, bordered cards, a slide-over panel, a table under
   a KPI band, row cards beside a filter panel */
/* (every shape stays inside the thumbnail's edge, so each thumbnail keeps the cell's outline) */
const BACK: Kit[] = [
  { k: "A", at: 7, sketch: [[5, 8, 12, 84], [22, 12, 22, 18], [47, 12, 22, 18], [72, 12, 22, 18], [22, 40, 72, 9], [22, 56, 72, 9], [22, 72, 72, 9]] },
  { k: "B", at: 22, sketch: [[5, 8, 12, 84], [22, 12, 34, 34], [60, 12, 34, 34], [22, 56, 72, 9], [22, 72, 72, 9]] },
  { k: "C", at: 40, sketch: [[5, 8, 10, 84], [20, 14, 34, 8], [20, 30, 34, 8], [20, 46, 34, 8], [20, 62, 34, 8], [58, 8, 37, 84]] },
  { k: "D", at: 53, sketch: [[5, 8, 12, 84], [22, 10, 72, 14], [22, 32, 72, 7], [22, 44, 72, 7], [22, 56, 72, 7], [22, 68, 72, 7], [22, 80, 72, 7]] },
  { k: "E", at: 68, sketch: [[5, 8, 20, 84], [30, 10, 64, 22], [30, 39, 64, 22], [30, 68, 64, 22]] },
];
/* the guest web app board (refcloneBoard.tsx:22-26): forms, stacked round cards, thin rows, photo cards, a resort image */
const GUEST: Kit[] = [
  { k: "F", at: 4, sketch: [[10, 5, 80, 10], [10, 22, 80, 10], [10, 37, 80, 10], [10, 52, 80, 10], [10, 82, 80, 10]] },
  { k: "G", at: 19, sketch: [[10, 6, 80, 30], [10, 41, 80, 30], [10, 82, 80, 10]] },
  { k: "H", at: 30, sketch: [[10, 10, 80, 5], [10, 23, 80, 5], [10, 36, 80, 5], [10, 49, 80, 5], [10, 62, 80, 5], [10, 82, 80, 10]] },
  { k: "I", at: 45, sketch: [[10, 6, 80, 40], [10, 53, 80, 8], [10, 65, 58, 8], [10, 82, 80, 10]] },
  { k: "J", at: 58, sketch: [[10, 5, 80, 52], [10, 64, 60, 7], [10, 82, 80, 10]] },
];
/* the 13 admin candidates that stayed blocked (which ones is not recorded; spread over the group) */
const BLOCKED = [2, 11, 15, 26, 31, 35, 44, 48, 57, 60, 64, 70, 72];
const PICK = ["A", "C", "F"];

/** one grid: columns, cell size and gap in design px, the scale of a cell to its thumbnail, the gap between thumbnails */
type Spec = { cols: number; cw: number; ch: number; gap: number; s: number; tgap: number };
/* room under a thumbnail for its letter */
const LETTER = 18;
/* the stacked layout's column in design px (a 390 screen): a narrower group keeps its share of it */
const COLUMN = 310;

function layout(n: number, kits: Kit[], g: Spec) {
  const rows = Math.ceil(n / g.cols);
  const gw = g.cols * g.cw + (g.cols - 1) * g.gap;
  const gh = rows * g.ch + (rows - 1) * g.gap;
  const tw = g.cw / g.s;
  const th = g.ch / g.s;
  const W = Math.max(gw, 5 * tw + 4 * g.tgap);
  const H = Math.max(gh, th + LETTER);
  const gy = (H - gh) / 2;
  const ty = (H - th - LETTER) / 2;
  const px = (v: number) => `${((v / W) * 100).toFixed(3)}%`;
  const py = (v: number) => `${((v / H) * 100).toFixed(3)}%`;
  const at = (i: number) => ({ x: (i % g.cols) * (g.cw + g.gap), y: gy + Math.floor(i / g.cols) * (g.ch + g.gap) });
  return {
    box: { w: `${Math.min(100, (W / COLUMN) * 100).toFixed(3)}%`, ar: (W / H).toFixed(4), cw: px(g.cw), ch: py(g.ch), tw: px(tw), th: py(th), s: g.s.toFixed(5) },
    cells: Array.from({ length: n }, (_, i) => ({ x: px(at(i).x), y: py(at(i).y) })),
    thumbs: kits.map((k, j) => {
      const c = at(k.at);
      const tx = j * (tw + g.tgap);
      return { x: px(tx), y: py(ty), ly: py(ty + th + 5), dx: `${(((c.x - tx) / tw) * 100).toFixed(3)}%`, dy: `${(((c.y - ty) / th) * 100).toFixed(3)}%` };
    }),
  };
}

/* desktop: both groups in one row at 4 rows of cells, thumbnails 73.5 high; stacked: each group the column's width */
const GROUPS = [
  { name: "백오피스", n: 73, kits: BACK, blocked: BLOCKED, d: { cols: 19, cw: 25, ch: 17.5, gap: 6, s: 25 / 105, tgap: 12 }, m: { cols: 15, cw: 16, ch: 11.2, gap: 5, s: 16 / 55.6, tgap: 8 } },
  { name: "고객 웹앱", n: 64, kits: GUEST, blocked: [] as number[], d: { cols: 16, cw: 11, ch: 17.5, gap: 6, s: 25 / 105, tgap: 12 }, m: { cols: 16, cw: 10.3, ch: 16.4, gap: 4, s: 10.3 / 40, tgap: 8 } },
].map((g) => ({ ...g, D: layout(g.n, g.kits, g.d), M: layout(g.n, g.kits, g.m) }));
type Group = (typeof GROUPS)[number];

function Cells({ g, block, grow }: { g: Group; block: boolean; grow: boolean }) {
  const kept = new Set(g.kits.map((k) => k.at));
  const { D, M } = g;
  return (
    <div className={s.group} data-block={block || undefined} data-grow={grow || undefined}>
      <div
        className={s.box}
        style={vars({
          "--ar": D.box.ar, "--cw": D.box.cw, "--ch": D.box.ch, "--tw": D.box.tw, "--th": D.box.th, "--s": D.box.s,
          "--mw": M.box.w, "--mar": M.box.ar, "--mcw": M.box.cw, "--mch": M.box.ch, "--mtw": M.box.tw, "--mth": M.box.th, "--ms": M.box.s,
        })}
      >
        {D.cells.map((c, i) =>
          kept.has(i) ? null : (
            <i
              key={i}
              className={s.cell}
              data-b={g.blocked.includes(i) || undefined}
              style={vars({ "--x": c.x, "--y": c.y, "--mx": M.cells[i].x, "--my": M.cells[i].y, "--k": Math.max(0, g.blocked.indexOf(i)), "--r": `${((i * 37) % 11) * 14}ms` })}
            />
          ),
        )}
        {g.kits.map((k, j) => {
          const t = D.thumbs[j];
          const m = M.thumbs[j];
          const pick = PICK.indexOf(k.k);
          return (
            <span
              key={k.k}
              className={s.thumb}
              data-pick={pick >= 0 || undefined}
              style={vars({ "--x": t.x, "--y": t.y, "--dx": t.dx, "--dy": t.dy, "--mx": m.x, "--my": m.y, "--mdx": m.dx, "--mdy": m.dy, "--j": j, "--p": Math.max(0, pick) })}
            >
              <span className={s.sketch}>
                {k.sketch.map(([x, y, w, h], n) => <i key={n} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />)}
              </span>
            </span>
          );
        })}
        {g.kits.map((k, j) => (
          <b key={k.k} className={s.letter} style={vars({ "--x": D.thumbs[j].x, "--y": D.thumbs[j].ly, "--mx": M.thumbs[j].x, "--my": M.thumbs[j].ly, "--j": j })}>{k.k}</b>
        ))}
      </div>
      <p className={s.name}>{g.name}</p>
    </div>
  );
}

/* the title's second half, from the case's act 3 (refclone.tsx:138-165 and the gate demo, refcloneBoard.tsx:298-320):
   the agent tries to end its turn, the Stop hook ui-gate.sh finds no verify/score.json and blocks it; verify.sh renders
   each screen, pairs it with the picked kit's image and writes score.json; the hook finds the file, the image and build
   file hashes matching, and the turn ends */
const VERDICTS = [
  <><i data-m="no">✗</i><b>‘다 했습니다’</b><span>ui-gate.sh 가 score.json 을 찾지 못해 턴이 막혀요</span></>,
  <><i data-m="run">$</i><code>verify.sh</code><span>화면을 렌더해 고른 키트 이미지와 비교하고 score.json 을 써요</span></>,
  <><i data-m="ok">✓</i><code>ui-gate.sh</code><span>score.json 과 빌드 파일 해시가 맞아 턴이 끝나요</span></>,
];

/* 0 every candidate; 1 the 13 blocked ones fade; 2 the back office keeps five and they grow into thumbnails; 3 the
   guest app does the same; 4 A, C and F take a blue border and the answer is added; 5 the agent says it is done and the
   Stop hook blocks the turn; 6 verify.sh runs; 7 the hook lets the turn end (end scene); 8 the scene fades out and
   everything returns to the grid unseen */
const MS = [1000, 1200, 1500, 1500, 2000, 1700, 1700, 2800, 400];

function Scene() {
  const i = useLoop(MS, 7);
  return (
    <div className={s.panel} aria-hidden="true">
      <div className={s.field} data-out={i === 8 || undefined} data-pick={i >= 4 || undefined}>
        <div className={s.groups}>
          {GROUPS.map((g, n) => <Cells key={g.name} g={g} block={i >= 1} grow={i >= 2 + n} />)}
        </div>
        {/* who decides what: the reference row is my answer, the done row is the scripts' verdict */}
        <div className={s.ledger}>
          <div className={s.row} data-on={i >= 4 || undefined}>
            <p className={s.key}>레퍼런스</p>
            <p className={s.said}>‘백오피스에서 A, C, 고객용은 F’<span className={s.by}>제가 고름</span></p>
          </div>
          <div className={s.row} data-on={i >= 5 || undefined} data-ok={i === 7 || undefined}>
            <p className={s.key}>완료</p>
            <Stack className={s.verdict} at={i >= 5 ? Math.min(i, 7) - 5 : -1} items={VERDICTS} />
          </div>
        </div>
      </div>
    </div>
  );
}

const Refclone = (p: HeroProps) => (
  <Frame
    p={p}
    size="full"
    big
    label="키트 후보 137칸 가운데 끝까지 막힌 13칸이 흐려지고, 무리마다 다섯 칸만 남아 보드 썸네일로 커진 뒤, A, C, F 세 장에 파란 테두리가 생기고 ‘백오피스에서 A, C, 고객용은 F’가 붙어요. 이어서 에이전트가 ‘다 했습니다’라고 하면 ui-gate.sh 가 score.json 이 없어 턴을 막고, verify.sh 가 고른 키트와 비교해 score.json 을 쓴 뒤에야 턴이 끝나는 장면"
    note="칸 하나는 스크립트가 모은 키트 후보 하나예요. 백오피스 73개, 고객 웹앱 64개이고 먼저 흐려지는 13칸은 끝까지 막힌 후보예요."
    scene={<Scene />}
  />
);
export default Refclone;
