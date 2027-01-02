// WOOTEEK demo for act 2: the search page asks the fake server for items. Left, the search result page of
// src/pages/Search.js drawn small (keyword, page and sort in the address bar through useQueryString and
// usePageQueryString, 품절 제외 in useState(true), `if (isLoading) return <LoadingLayer />`, the filters and the list only
// when items.total > 0). Right, the handler of src/mocks/getItems.js, step by step, with axios-mock-adapter's
// delayResponse of 1000ms (src/mocks/index.js). The list is kept per request key the way React Query 3 keeps it: a key
// seen before is drawn at once while the same request goes out again behind it.
// Facts kept from the repo (react-shopping-mall, develop): a fresh search navigates to /search?keyword=…, and the default
// effects of useQueryString leave the address as keyword, page, sort in that order; the sort buttons call changeSort and
// keep the page; 품절 제외 never reaches the address. The handler below is getItems.js line for line (the collection is
// copied per request; with a keyword, as here, the original sorts a filtered copy too). Changed for the demo, and said so
// in the caption: 48 items instead of faker's 100 to 500, 8 a page instead of 20, three of the four sort buttons (the
// fourth sends "heighPrice", which the handler has no branch for). Names, brands and prices copy the shape of faker's
// commerce and company data and are made up; prices use the handler's ranges (100 to 9000, list price 9100 to 10000).
// Once on screen it presses 품절 제외, page 2, searches "silk" (no result), searches "cotton", clears 품절 제외 and
// presses 낮은가격순, which is where it started. Any press hands it to the reader.
import { useEffect, useRef, useState } from "react";
import { Held, tap, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./wooteekMock.module.css";

type Item = { id: number; itemName: string; brandName: string; price: number; originalPrice: number; isSoldOut: boolean; SalesQuantity: number };
type Row = [string, string, number, number, 0 | 1, number];

// [itemName, brandName, price, originalPrice, isSoldOut, SalesQuantity]
const COTTON: Row[] = [
  ["Sleek Cotton Shirt", "Hoppe Inc", 4210, 9580, 0, 412], ["Rustic Cotton Hat", "Kuhn - Rath", 7350, 9120, 1, 88],
  ["Small Cotton Towels", "Wiza LLC", 1890, 9740, 0, 903], ["Handmade Cotton Pants", "Rau Group", 6120, 9910, 0, 255],
  ["Generic Cotton Gloves", "Bode and Sons", 3480, 9260, 1, 640], ["Modern Cotton Shoes", "Ortiz Inc", 8640, 9870, 0, 71],
  ["Refined Cotton Shirt", "Lind Group", 2570, 9430, 1, 518], ["Elegant Cotton Hat", "Haag LLC", 5190, 9650, 0, 797],
  ["Practical Cotton Towels", "Hoppe Inc", 960, 9310, 0, 334], ["Awesome Cotton Pants", "Wiza LLC", 7980, 9990, 1, 46],
  ["Licensed Cotton Gloves", "Rau Group", 4430, 9170, 0, 689], ["Unbranded Cotton Ball", "Kuhn - Rath", 2210, 9540, 1, 120],
  ["Fantastic Cotton Shirt", "Ortiz Inc", 6870, 9720, 0, 958], ["Gorgeous Cotton Hat", "Bode and Sons", 1340, 9140, 1, 273],
  ["Bespoke Cotton Shoes", "Haag LLC", 8120, 9390, 0, 585], ["Recycled Cotton Towels", "Lind Group", 3760, 9820, 0, 860],
  ["Incredible Cotton Pants", "Hoppe Inc", 5540, 9460, 1, 199], ["Oriental Cotton Gloves", "Wiza LLC", 2890, 9600, 0, 731],
  ["Ergonomic Cotton Chair", "Rau Group", 8990, 9950, 1, 15], ["Luxurious Cotton Shirt", "Kuhn - Rath", 610, 9210, 1, 467],
];
const OTHER: Row[] = [
  ["Rustic Steel Chair", "Haag LLC", 5320, 9440, 1, 301], ["Small Wooden Table", "Ortiz Inc", 2480, 9700, 0, 522],
  ["Sleek Rubber Shoes", "Lind Group", 6910, 9330, 1, 144], ["Generic Granite Ball", "Hoppe Inc", 730, 9160, 0, 877],
  ["Handcrafted Plastic Keyboard", "Wiza LLC", 8450, 9890, 1, 63], ["Modern Metal Bike", "Rau Group", 3070, 9520, 0, 415],
  ["Awesome Bronze Mouse", "Kuhn - Rath", 4690, 9610, 1, 238], ["Refined Concrete Table", "Bode and Sons", 1560, 9270, 0, 706],
  ["Elegant Soft Gloves", "Haag LLC", 7240, 9810, 0, 92], ["Licensed Wooden Chair", "Ortiz Inc", 3910, 9150, 1, 559],
  ["Practical Steel Hat", "Lind Group", 5870, 9930, 0, 347], ["Intelligent Rubber Shirt", "Hoppe Inc", 2030, 9480, 1, 681],
  ["Gorgeous Metal Towels", "Wiza LLC", 6450, 9360, 0, 29], ["Fantastic Plastic Pants", "Rau Group", 1170, 9740, 1, 812],
  ["Bespoke Granite Soap", "Kuhn - Rath", 8770, 9590, 0, 176], ["Incredible Bronze Bike", "Bode and Sons", 4050, 9210, 1, 944],
  ["Oriental Wooden Shoes", "Haag LLC", 2760, 9670, 0, 388], ["Recycled Steel Gloves", "Ortiz Inc", 7610, 9840, 1, 57],
  ["Unbranded Soft Hat", "Lind Group", 350, 9120, 0, 623], ["Handmade Rubber Ball", "Hoppe Inc", 5060, 9550, 1, 281],
  ["Ergonomic Metal Chair", "Wiza LLC", 8230, 9960, 0, 734], ["Luxurious Concrete Keyboard", "Rau Group", 3390, 9410, 1, 108],
  ["Small Plastic Shirt", "Kuhn - Rath", 6280, 9730, 0, 495], ["Tasty Fresh Salad", "Bode and Sons", 1720, 9290, 1, 366],
  ["Sleek Granite Table", "Haag LLC", 4870, 9620, 0, 652], ["Rustic Frozen Cheese", "Ortiz Inc", 2340, 9180, 1, 21],
  ["Modern Bronze Pants", "Lind Group", 7090, 9900, 0, 789], ["Awesome Wooden Mouse", "Hoppe Inc", 980, 9380, 1, 450],
];
// made in one order, as faker fills its array once when the module loads: the cotton items in their order, the others between them
const COLLECTION: Item[] = COTTON.flatMap((c, i) => [c, ...OTHER.slice(Math.round((i * OTHER.length) / COTTON.length), Math.round(((i + 1) * OTHER.length) / COTTON.length))])
  .map(([itemName, brandName, price, originalPrice, sold, SalesQuantity], i) => ({ id: i + 1, itemName, brandName, price, originalPrice, isSoldOut: sold === 1, SalesQuantity }));

const LIMIT = 8, DELAY = 1000;
const SORTS = [["신상품순", "new"], ["판매순", "sale"], ["낮은가격순", "lowPrice"]] as const;
const SORT_SAY: Record<string, string> = { new: "\"new\" 분기 없음", sale: "판매량 많은 순", lowPrice: "가격 낮은 순" };

type Params = { offset: number; limit: number; sort: string; keyword: string; excludingSoldOut: boolean };
type Trace = { all: number; sold: number; kw: number; total: number; sent: number };
type Resp = { total: number; data: Item[]; trace: Trace };

/** src/mocks/getItems.js, the reply for GET /api/v1/items (category is not sent by the search page) */
function getItems(p: Params): Resp {
  const collection = COLLECTION.slice();
  const data = { total: collection.length, data: collection };
  const offset = p.offset || 0, limit = p.limit || 15;
  const keyword = p.keyword || "", sort = p.sort || "", excludingSoldOut = p.excludingSoldOut;
  if (excludingSoldOut) data.data = data.data.filter((x) => !x.isSoldOut);
  else data.data = collection;
  const sold = data.data.length;
  if (!!keyword) data.data = data.data.filter((x) => x.itemName.toLowerCase().includes(keyword));
  const kw = data.data.length;
  if (sort === "sale") data.data = data.data.sort((a, b) => b.SalesQuantity - a.SalesQuantity);
  else if (sort === "lowPrice") data.data = data.data.sort((a, b) => a.price - b.price);
  else if (sort === "highPrice") data.data = data.data.sort((a, b) => b.price - a.price);
  data.total = data.data.length;
  data.data = data.data.slice(offset, offset + limit);
  return { total: data.total, data: data.data, trace: { all: collection.length, sold, kw, total: data.total, sent: data.data.length } };
}

/** the address's query string, in order: URLSearchParams.set keeps a key where it is and adds a new one at the end */
type Q = [string, string][];
const get = (q: Q, k: string) => q.find(([x]) => x === k)?.[1] ?? null;
const put = (q: Q, k: string, v: string): Q => (q.some(([x]) => x === k) ? q.map(([x, y]) => [x, x === k ? v : y] as [string, string]) : [...q, [k, v]]);
/** what the page asks for: usePageQueryString("page", 20) and useQueryString("sort", "new"), the page size cut to 8 */
function paramsOf(q: Q, excl: boolean): Params {
  const raw = get(q, "page") ?? "1";
  const page = isNaN(parseInt(raw)) ? 1 : parseInt(raw);
  return { offset: (page - 1) * LIMIT, limit: LIMIT, sort: get(q, "sort") || "new", keyword: get(q, "keyword") || "", excludingSoldOut: excl };
}
const keyOf = (p: Params) => JSON.stringify(p);
const won = (n: number) => n.toLocaleString() + "원";
const off = (it: Item) => Math.round(((it.originalPrice - it.price) / it.originalPrice) * 100);

const START_Q: Q = [["keyword", "cotton"], ["page", "1"], ["sort", "lowPrice"]];
const START_EXCL = false;
const START_P = paramsOf(START_Q, START_EXCL);

const SAY = {
  start: "주소의 keyword, page, sort 와 품절 제외 체크가 요청의 params 가 돼요.",
  excl: "품절 제외는 주소에 없는 state 라서, 주소는 그대로고 params 만 바뀌어요.",
  page: "page 가 주소에 들어가고, 요청의 offset 이 그 페이지의 시작으로 바뀌어요.",
  sort: "sort 가 주소에 들어가고, 가짜 서버가 그 순서로 세운 뒤 잘라서 보내요.",
  search: "새로 검색하면 주소에 keyword 만 남고, page 와 sort 는 기본값으로 다시 채워져요.",
  empty: "가짜 서버가 total 0 을 돌려줘서, 필터와 목록 없이 결과 수만 보여요.",
  cached: "받아 둔 적 있는 조합이라 목록을 바로 그리고, 같은 요청은 뒤에서 다시 보내요.",
  blank: "검색어가 비어 있으면 이동하지 않아요.",
};
const SAY_ALL = Object.values(SAY);

type Req = { key: string; p: Params; n: number; done: boolean; bg: boolean };

export function MockDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState<Q>(START_Q);
  const [excl, setExcl] = useState(START_EXCL);
  const [input, setInput] = useState("cotton");
  const [cache, setCache] = useState<Record<string, Resp>>(() => ({ [keyOf(START_P)]: getItems(START_P) }));
  const [req, setReq] = useState<Req>({ key: keyOf(START_P), p: START_P, n: 0, done: true, bg: false });
  const [flash, setFlash] = useState<{ keys: string[]; n: number }>({ keys: [], n: 0 });
  const [say, setSay] = useState(SAY.start);
  const cacheRef = useRef(cache);
  cacheRef.current = cache;
  const lastKey = useRef(keyOf(START_P));
  const seq = useRef(0);
  const fetches = useRef<number[]>([]);
  const typing = useRef<number[]>([]);

  const p = paramsOf(q, excl);
  const key = keyOf(p);
  const shown = cache[key];
  const loading = !shown;

  // React Query: a new key is fetched; a key already kept is drawn at once and fetched again behind it
  useEffect(() => {
    if (key === lastKey.current) return;
    lastKey.current = key;
    const bg = !!cacheRef.current[key];
    const n = ++seq.current;
    const asked = paramsOf(q, excl);
    setReq({ key, p: asked, n, done: false, bg });
    if (bg) setSay(SAY.cached);
    fetches.current.push(window.setTimeout(() => {
      const r = getItems(asked);
      setCache((c) => ({ ...c, [key]: r }));
      setReq((cur) => (cur.n === n ? { ...cur, done: true } : cur));
      if (r.total === 0 && key === lastKey.current) setSay(SAY.empty);
    }, DELAY));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => {
    fetches.current.forEach((t) => window.clearTimeout(t));
    typing.current.forEach((t) => window.clearTimeout(t));
  }, []);
  // a press by the reader stops the typing the replay was doing
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const heard = (ev: Event) => {
      if (!ev.isTrusted) return;
      typing.current.forEach((t) => window.clearTimeout(t));
      typing.current = [];
    };
    el.addEventListener("pointerdown", heard, true);
    el.addEventListener("keydown", heard, true);
    return () => { el.removeEventListener("pointerdown", heard, true); el.removeEventListener("keydown", heard, true); };
  }, []);

  const mark = (keys: string[]) => setFlash((f) => ({ keys, n: f.n + 1 }));
  const search = (word: string) => {
    if (!word) { setSay(SAY.blank); return; }
    // navigation(`/search?keyword=${searchValue}`), then the default effects of sort and page refill the address
    setQ([["keyword", word], ["page", "1"], ["sort", "new"]]);
    mark(["keyword", "page", "sort"]);
    setSay(SAY.search);
  };
  const changeSort = (v: string) => { setQ((cur) => put(cur, "sort", v)); mark(["sort"]); setSay(SAY.sort); };
  const changePage = (n: number) => { setQ((cur) => put(cur, "page", String(n))); mark(["page"]); setSay(SAY.page); };
  const toggle = () => { setExcl((x) => !x); mark([]); setSay(SAY.excl); };

  // ---- the replay: presses on the real controls ----
  const el = <T extends HTMLElement>(sel: string) => {
    const x = root.current?.querySelector<T>(sel);
    return x && !x.closest('[aria-hidden="true"]') ? x : null;
  };
  const press = (sel: string) => () => {
    const b = el<HTMLButtonElement>(sel);
    if (!b) return false;
    tap(b, () => b.click());
  };
  const typeIn = (word: string) => () => {
    const box = el<HTMLInputElement>("[data-input]");
    if (!box || loading) return false;
    tap(box, () => {
      setInput("");
      const at = (ms: number, fn: () => void) => typing.current.push(window.setTimeout(fn, ms));
      word.split("").forEach((_, i) => at(90 + i * 85, () => setInput(word.slice(0, i + 1))));
      at(90 + word.length * 85 + 260, () => {
        const go = el<HTMLButtonElement>("[data-enter]");
        if (go) tap(go, () => search(word));
      });
    });
  };
  useAutoplay(root, [
    [press("[data-soldout]"), 3000],
    [press('[data-page="2"]'), 3000],
    [typeIn("silk"), 3900],
    [typeIn("cotton"), 4100],
    [press("[data-soldout]"), 3000],
    [press('[data-sort="lowPrice"]'), 2600],
  ], { first: 400, loop: false });

  const res = shown;
  const pages = res ? Math.ceil(res.total / LIMIT) : 0;
  const page = p.offset / LIMIT + 1;
  const empty = !!res && res.total === 0;
  const done = cache[req.key];
  const t = req.done && done ? done.trace : null;
  const rp = req.p;

  return (
    <div className={`${e.demo} ${s.md}`} ref={root} data-stage="">
      <div className={s.head}>
        <b>검색 화면이 가짜 서버에 묻는 순서</b>
      </div>

      <div className={s.cols}>
        <div className={s.screen} role="group" aria-label="검색 결과 화면">
          <p className={s.addr}>
            <span className={s.path}>/search?</span>
            {q.map(([k, v], i) => (
              <span key={k} className={s.qp}>
                {i > 0 && "&"}
                <span className={s.qk}>
                  {flash.keys.includes(k) && <i key={flash.n} className={s.hl} aria-hidden="true" />}
                  {k}={v}
                </span>
              </span>
            ))}
          </p>

          <div className={s.page} data-loading={loading || undefined}>
            <div className={s.pageIn} aria-hidden={loading || undefined}>
              <form className={s.search} onSubmit={(ev) => { ev.preventDefault(); search(input); }}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 0 1 5.2 10.4l4.2 4.2-1.4 1.4-4.2-4.2A6.5 6.5 0 1 1 10.5 4Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z" /></svg>
                <input data-input="" value={input} onChange={(ev) => setInput(ev.target.value)} placeholder="검색어를 입력해 주세요." aria-label="검색어" spellCheck={false} />
                <button type="submit" data-enter="" aria-label="검색">Enter</button>
              </form>
              <p className={s.count}>총 <b>{res ? res.total.toLocaleString() : 0}</b>개의 상품이 검색되었습니다</p>

              <div className={s.body} aria-hidden={empty || undefined} data-off={empty || undefined}>
                <div className={s.filters}>
                  <button type="button" className={s.check} data-soldout="" role="checkbox" aria-checked={excl} onClick={toggle}>
                    <i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg></i>
                    품절 제외
                  </button>
                  <div className={s.sorts} role="group" aria-label="정렬">
                    {SORTS.map(([label, v]) => (
                      <button type="button" key={v} data-sort={v} aria-pressed={p.sort === v} onClick={() => changeSort(v)}>{label}</button>
                    ))}
                  </div>
                </div>
                {/* always eight slots: an empty slot is laid out like a card and hidden, so the grid keeps its height */}
                <ul className={s.grid} key={key}>
                  {Array.from({ length: LIMIT }, (_, i) => {
                    const it = res?.data[i];
                    const x = it ?? COLLECTION[0];
                    return (
                      <li key={it ? it.id : "slot" + i} className={s.card} style={{ ["--i" as string]: i }} data-slot={it ? undefined : ""} aria-hidden={it ? undefined : true}>
                        <i className={s.tile} style={{ ["--h" as string]: (x.id * 47) % 360 }} aria-hidden="true" />
                        <span className={s.info}>
                          <b>{x.brandName}</b>
                          <span className={s.name}>{x.itemName}</span>
                          <span className={s.price}>{won(x.price)}<em>{off(x)}%</em></span>
                        </span>
                        {it?.isSoldOut && <span className={s.sold}><span>sold out</span></span>}
                      </li>
                    );
                  })}
                </ul>
                <nav className={s.pager} aria-label="페이지">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button type="button" key={n} data-page={n} aria-current={n === page ? "page" : undefined} onClick={() => changePage(n)}>{n}</button>
                  ))}
                </nav>
              </div>
            </div>
            {loading && (
              <div className={s.loader} role="status" aria-label="불러오는 중">
                <i />
                <span>LoadingLayer</span>
              </div>
            )}
          </div>
        </div>

        <div className={s.server} role="group" aria-label="가짜 서버">
          <p className={s.sHead}>
            <b>가짜 서버</b>
            {req.bg ? <em key={req.n}>화면은 저장된 목록</em> : <code>mocks/getItems.js</code>}
          </p>
          <div className={s.reqLine} data-done={req.done || undefined}>
            <code><span>GET</span> /api/v1/items</code>
            <span className={s.bar}><i key={req.n} /></span>
            <span className={s.waitText}>
              <Held show={req.done ? "응답 도착" : "지연 1000ms"} all={["지연 1000ms", "응답 도착"]} />
            </span>
          </div>
          <dl className={s.params}>
            <div><dt>offset</dt><dd>{rp.offset}</dd></div>
            <div><dt>limit</dt><dd>{rp.limit}</dd></div>
            <div><dt>sort</dt><dd>"{rp.sort}"</dd></div>
            <div><dt>keyword</dt><dd>"{rp.keyword}"</dd></div>
            <div data-wide=""><dt>excludingSoldOut</dt><dd>{String(rp.excludingSoldOut)}</dd></div>
          </dl>
          <ol className={s.pipe} key={req.n + (req.done ? "d" : "w")} data-done={req.done || undefined}>
            <li><code>collection</code><span>{t ? `${t.all}개` : ""}</span></li>
            <li><code>excludingSoldOut</code><span>{t ? (rp.excludingSoldOut ? `품절 빼고 ${t.sold}개` : `false, ${t.sold}개 그대로`) : ""}</span></li>
            <li><code>keyword</code><span>{t ? `"${rp.keyword}" 포함 ${t.kw}개` : ""}</span></li>
            <li><code>sort</code><span>{t ? SORT_SAY[rp.sort] ?? "분기 없음" : ""}</span></li>
            <li><code>slice({rp.offset}, {rp.offset + rp.limit})</code><span>{t ? `${t.sent}개` : ""}</span></li>
          </ol>
          <p className={s.resp} data-done={req.done || undefined}>
            <code>{t ? `[200, { total: ${t.total}, data: [${t.sent}개] }]` : "응답 기다리는 중"}</code>
          </p>
        </div>
      </div>

      <p className={s.say} aria-live="polite">
        <Held show={say} all={SAY_ALL} className={s.swap} />
      </p>
    </div>
  );
}
