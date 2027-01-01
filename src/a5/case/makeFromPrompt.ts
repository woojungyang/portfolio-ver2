// "Try it" for visitors: reads a one-line screen request the way /ds-make's scribe step does
// (filters, columns, row → detail), picks components, and checks each against the real JSDoc contract.
// It is a rule-based simulation — no model is called — but every contract line shown is real JSDoc.
import api from "../dsApi.json";
import type { Trace, TraceLine } from "./traces";

export type Filter = { kind: "search" | "date" | "select"; label: string; options?: string[] };
export type Spec = {
  title: string;
  entity: string;
  filters: Filter[];
  columns: string[];
  detail: boolean;
  create: boolean;
};

type Comp = { layer: string; name: string; summary: string };
// the library's own page-type ids ("PT-01 …") are dropped from the summaries shown on the page; the rest is the JSDoc as written
const clean = (t: string) => (t ? t.replace(/\b[A-Z]{1,4}-\d{1,4}\s*/g, "").trim() : t);
const COMPONENTS = (api.components as Comp[]).map((c) => ({ ...c, summary: clean(c.summary) }));
const find = (name: string) => COMPONENTS.find((c) => c.name === name);

const SPLIT = /\s*(?:·|,|、|\/|\s및\s|\s그리고\s)\s*/;

export function parsePrompt(raw: string): Spec {
  const text = raw.replace(/\s+/g, " ").trim();
  const head = text.split(/[:：]/)[0].replace(/\s*(을|를)?\s*(보여\s*줘|만들어\s*줘|만들어\s*주세요|해\s*줘|주세요)\s*$/, "").trim();
  const title = head.length <= 24 ? head : head.slice(0, 24);
  const entity = title.replace(/\s*(관리|목록|리스트|화면|페이지)\s*/g, " ").trim().split(" ")[0] || "항목";

  const filters: Filter[] = [];
  if (/기간|날짜|일자|기한/.test(text)) {
    const m = text.match(/([가-힣A-Za-z]+(?:일|일자|날짜))\s*(?:기간)?/);
    filters.push({ kind: "date", label: m ? m[1] : "기간" });
  }
  const statusMatch = text.match(/상태\s*\(([^)]+)\)/);
  if (statusMatch) filters.push({ kind: "select", label: "상태", options: statusMatch[1].split(SPLIT).filter(Boolean) });
  else if (/상태\s*(필터|별)/.test(text)) filters.push({ kind: "select", label: "상태", options: ["진행", "완료", "취소"] });
  for (const m of Array.from(text.matchAll(/([가-힣A-Za-z]+)\s*필터/g))) {
    const label = m[1];
    if (!/상태|기간|날짜|일자/.test(label) && !filters.some((f) => f.label === label)) filters.push({ kind: "select", label });
  }
  if (/검색|키워드|찾기/.test(text)) filters.push({ kind: "search", label: "검색" });

  let columns: string[] = [];
  const colMatch = text.match(/(?:컬럼|열|칼럼|항목)\s*(?:은|는|:)?\s*([^,.]*?)(?:,|\.|행 |$)/) || text.match(/([^:]*?)\s*(?:컬럼|열|칼럼)/);
  if (colMatch) {
    columns = colMatch[1]
      .split(SPLIT)
      .map((c) => c.replace(/(?:컬럼|열|칼럼|은|는|이고|으로|로)$/g, "").trim())
      .filter((c) => c && c.length <= 12);
  }
  if (!columns.length) columns = ["이름", "상태", "등록일"];
  if (columns.length > 7) columns = columns.slice(0, 7);

  return {
    title: title || "새 화면",
    entity,
    filters,
    columns,
    detail: /상세|클릭|drawer|드로어|열면|열기/i.test(text),
    create: /등록|추가|생성|만들기/.test(text),
  };
}

export function componentsFor(spec: Spec): string[] {
  const names = ["ListPageTemplate", "PagePanel"];
  if (spec.filters.length) names.push("DataFilter");
  if (spec.create) names.push("Button");
  names.push("DataTable", "EmptyState");
  if (spec.columns.some((c) => /상태/.test(c))) names.push("Tag");
  if (spec.detail) names.push("Drawer", "DataList");
  return names;
}

// Korean entity names don't make file names; the generated files use a neutral "Item" prefix.
const FILE = "Item";
const short = (t: string) => (t.length > 64 ? `${t.slice(0, 63)}…` : t);

export function traceFor(raw: string, spec: Spec): Trace {
  const comps = componentsFor(spec);
  const file = FILE;
  const lines: TraceLine[] = [
    { kind: "step", text: "서기: 요구를 그대로 기록", detail: `${spec.filters.length}개 필터, ${spec.columns.length}개 컬럼${spec.detail ? ", 상세" : ""}` },
    { kind: "step", text: "시안: 4가지 페이지 유형 중 선택", detail: "ListPage (정본 story: patterns/ListPage)" },
    { kind: "step", text: "계약 packet: 쓸 컴포넌트만 JSDoc 회수" },
    ...comps.map<TraceLine>((n) => {
      const c = find(n);
      return c
        ? { kind: "ok", text: n, detail: c.summary ? short(c.summary) : undefined }
        : { kind: "note", text: `${n}: 계약에 없음, 시안에서 제외` };
    }),
    { kind: "write", text: `pages/${file}Page.tsx` },
    ...(spec.filters.length ? [{ kind: "write", text: `ui/${file}Toolbar.tsx` } as TraceLine] : []),
    { kind: "write", text: `ui/${file}Table.tsx` },
    ...(spec.detail ? [{ kind: "write", text: `ui/${file}Drawer.tsx` } as TraceLine] : []),
    { kind: "step", text: "게이트: 인라인 style, 계약 밖 컴포넌트, 범위" },
  ];
  return {
    command: "/ds-make",
    prompt: raw.trim(),
    lines,
    gates: [
      ["계약 밖 컴포넌트", "0"],
      ["인라인 style={{", "0"],
      ["하드코딩 색", "0 (토큰만)"],
      ["실제 tsc, 스캔", "체험판에선 실행 안 함"],
    ],
    summary: `${comps.length}개 컴포넌트로 조립, 결과는 화면, 생성 코드, 사용한 계약 탭에서 볼 수 있어요`,
  };
}

/** Contract lines for the chosen components, verbatim JSDoc summaries. */
export function contractFor(spec: Spec) {
  return componentsFor(spec)
    .map((n) => find(n))
    .filter((c): c is Comp => !!c)
    .map((c) => ({ name: c.name, layer: c.layer, summary: c.summary }));
}

export function codeFor(spec: Spec): string {
  const f = spec.filters;
  const filterLines = f
    .map((x) =>
      x.kind === "search"
        ? `        { type: "search", key: "keyword", placeholder: "${x.label}" },`
        : x.kind === "date"
          ? `        { type: "date-range", key: "period", label: "${x.label}" },`
          : `        { type: "select", key: "${x.label}", label: "${x.label}", options: ${JSON.stringify(x.options ?? [])} },`,
    )
    .join("\n");
  const cols = spec.columns.map((c) => `    { label: "${c}", render: (r) => r["${c}"] },`).join("\n");
  return `import { ListPageTemplate, PagePanel, DataFilter, DataTable, EmptyState${spec.detail ? ", Drawer, DataList" : ""} } from "@dowhat/design-system";

export default function ItemPage() {
  const { rows, loading, pagination, onPageChange } = useItemList();
  const [selected, setSelected] = useState<Row | null>(null);

  return (
    <ListPageTemplate>
      <PagePanel
        header={
          <DataFilter
            title="${spec.title}"
            fields={[
${filterLines || "        // 필터 없음"}
            ]}
          />
        }
      >
        <DataTable<Row>
          list={rows}
          columns={columns}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          onPageChange={onPageChange}${spec.detail ? "\n          rowClick={setSelected}" : ""}
          empty={{ content: <EmptyState size="sm" title="데이터가 없습니다" /> }}
        />
      </PagePanel>${spec.detail ? `
      <Drawer open={!!selected} onOpenChange={() => setSelected(null)} title="${spec.entity} 상세">
        {selected && <DataList items={toItems(selected)} />}
      </Drawer>` : ""}
    </ListPageTemplate>
  );
}

const columns: DataTableColumn<Row>[] = [
${cols}
];`;
}

const NAMES = ["김하늘", "박서준", "이수인", "최민재", "정다은", "한지우"];
const PLACES = ["로비", "3층 복도", "주차장", "레스토랑", "피트니스", "객실"];

/** Plausible sample cells by column name — clearly sample data in the preview. */
const ITEMS = ["검정 장우산", "갈색 가죽 지갑", "무선 이어폰 케이스", "객실 카드키", "뿔테 안경", "노트북 충전기", "회색 머플러", "손목시계", "아이 운동화", "여권 지갑", "텀블러", "보조 배터리", "선글라스", "책 1권"];
const TITLES = ["연말 피트니스 운영 시간 안내", "주차장 도장 공사 안내", "조식 메뉴 변경", "객실 정기 점검 일정", "수영장 휴장 안내", "시스템 점검 공지"];

export function sampleRows(spec: Spec, n = 6): Record<string, string>[] {
  const status = spec.filters.find((f) => /상태/.test(f.label))?.options ?? ["진행", "완료", "취소"];
  return Array.from({ length: n }, (_, i) => {
    const row: Record<string, string> = { id: String(i + 1) };
    for (const c of spec.columns) {
      if (/상태/.test(c)) row[c] = status[i % status.length];
      else if (/일|날짜|일자|기간/.test(c)) row[c] = `2026.12.${String(Math.max(1, 19 - i)).padStart(2, "0")}`;
      else if (/금액|가격|매출|비용/.test(c)) row[c] = `${((i + 3) * 12400).toLocaleString("ko-KR")}원`;
      else if (/번호|ID|코드/i.test(c)) row[c] = `#${20410 + i * 7}`;
      else if (/이름|고객|담당|작성자|회원/.test(c)) row[c] = NAMES[i % NAMES.length];
      else if (/물품|품목|상품/.test(c)) row[c] = ITEMS[i % ITEMS.length];
      else if (/제목/.test(c)) row[c] = TITLES[i % TITLES.length];
      else if (/장소|위치/.test(c)) row[c] = PLACES[i % PLACES.length];
      else if (/객실|호실/.test(c)) row[c] = String(1201 + i * 3);
      else if (/수량|개수/.test(c)) row[c] = String((i + 1) * 3);
      else row[c] = `${c} ${i + 1}`;
    }
    return row;
  });
}
