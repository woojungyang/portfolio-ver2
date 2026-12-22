// The component inventory, read from the design system's own JSDoc (src/a5/dsApi.json).
// Layer tabs + search; a row opens its props, each with the JSDoc sentence the /ds-fix judge reads.
import { useMemo, useState } from "react";
import s from "./case.module.css";
import api from "../dsApi.json";
import { LAYERS, PATTERN_COUNT } from "../dsTokens";

type Doc = { layer: string; name: string; summary: string; props: { name: string; doc: string }[] };
const DOCS = new Map<string, Doc>((api.components as Doc[]).map((c) => [`${c.layer}/${c.name}`, c]));
const ALL = "All";

const Code = ({ text }: { text: string }) => (
  <>{text.split(/`([^`]+)`/g).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>))}</>
);

/** Components that are not deprecated — the number shown everywhere on the case page. */
export const ACTIVE_TOTAL = LAYERS.flatMap((l) => l.items.map((n) => DOCS.get(`${l.name.toLowerCase()}/${n}`))).filter(
  (d) => !d?.summary.startsWith("@deprecated"),
).length;

export default function ComponentIndex({ query, onQuery }: { query: string; onQuery: (q: string) => void }) {
  const [layer, setLayer] = useState(ALL);
  const [open, setOpen] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LAYERS.flatMap((l) =>
      l.items.map((name) => ({ layer: l.name, name, doc: DOCS.get(`${l.name.toLowerCase()}/${name}`) })),
    ).filter(
      (r) =>
        !(r.doc?.summary ?? "").startsWith("@deprecated") &&
        (layer === ALL || r.layer === layer) &&
        (!q || r.name.toLowerCase().includes(q) || (r.doc?.summary ?? "").toLowerCase().includes(q)),
    );
  }, [layer, query]);

  const total = ACTIVE_TOTAL;

  return (
    <div>
      <div className={s.idxBar}>
        <div className={s.seg} role="tablist" aria-label="층">
          {[ALL, ...LAYERS.map((l) => l.name)].map((name) => {
            const count =
              name === ALL
                ? total
                : LAYERS.find((l) => l.name === name)!.items.filter((n) => !DOCS.get(`${name.toLowerCase()}/${n}`)?.summary.startsWith("@deprecated")).length;
            return (
              <button key={name} type="button" role="tab" aria-selected={layer === name} onClick={() => setLayer(name)}>
                {name} <span>{count}</span>
              </button>
            );
          })}
        </div>
        <input
          className={s.search}
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="컴포넌트 검색"
          aria-label="컴포넌트 검색"
        />
      </div>

      <ul className={s.idx}>
        {rows.map((r) => {
          const id = `${r.layer}/${r.name}`;
          const isOpen = open === id;
          const props = r.doc?.props ?? [];
          return (
            <li key={id} data-open={isOpen || undefined}>
              <button
                type="button"
                className={s.idxRow}
                aria-expanded={props.length ? isOpen : undefined}
                disabled={!props.length}
                onClick={() => setOpen(isOpen ? null : id)}
              >
                <code>{r.name}</code>
                <span className={s.idxLayer}>{r.layer}</span>
                <span className={s.idxSummary}>{r.doc?.summary ? <Code text={r.doc.summary} /> : "설명 없음"}</span>
                <span className={s.idxCount}>{props.length ? `${props.length} props` : ""}</span>
              </button>
              {isOpen && (
                <table className={s.props}>
                  <tbody>
                    {props.map((p) => (
                      <tr key={p.name}>
                        <th scope="row"><code>{p.name}</code></th>
                        <td><Code text={p.doc} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </li>
          );
        })}
        {!rows.length && <li className={s.idxEmpty}>“{query}”에 맞는 컴포넌트가 없습니다.</li>}
      </ul>
      <p className={s.fine}>
        설명과 props 는 디자인 시스템 JSDoc 원문({api.symbolCount}개 심볼 · {api.fileCount}개 파일)에서 추출했습니다. 이 위에 조립된 화면 패턴 {PATTERN_COUNT}개는 고객사 화면이라 이름을 싣지 않습니다.
      </p>
    </div>
  );
}
