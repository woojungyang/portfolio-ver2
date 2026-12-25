// Shared docs shell for /case/dowhat/design-system (project + AI skills) and /case/dowhat/ds (foundations + components).
// Layout copied from the SEED Design docs (docs/refs/case-dowhat/seed/L_components_action_button-*.png):
// white page, top section nav, left list of the current section only, right "목차" from the page headings,
// section crumb above a large title, grey rounded preview boxes.
import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./case.module.css";
import api from "../dsApi.json";

export type SectionKey = "intro" | "foundations" | "components" | "ai";
export type DocPage = { id: string; label: string; group: string; section: SectionKey };

export const NAV: { key: SectionKey; label: string; href: string }[] = [
  { key: "intro", label: "소개", href: "/case/dowhat/design-system" },
  { key: "foundations", label: "Foundations", href: "/case/dowhat/ds#/colors" },
  { key: "components", label: "Components", href: "/case/dowhat/ds#/components" },
  { key: "ai", label: "AI 스킬", href: "/case/dowhat/design-system" },
];
const SECTION_LABEL: Record<SectionKey, string> = { intro: "소개", foundations: "Foundations", components: "Components", ai: "AI 스킬" };

const FONT_HREF = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css";

export function useHead() {
  useEffect(() => {
    const added: HTMLElement[] = [];
    if (!document.querySelector(`link[href="${FONT_HREF}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = FONT_HREF;
      document.head.appendChild(link);
      added.push(link);
    }
    // keep these pages out of search indexes and AI training sets
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow, noarchive, noai, noimageai";
    document.head.appendChild(meta);
    added.push(meta);
    // the portfolio's global body is black; these docs pages are white edge to edge
    const prevBg = document.body.style.background;
    document.body.style.background = "#fff";
    document.documentElement.style.background = "#fff";
    return () => {
      added.forEach((el) => el.remove());
      document.body.style.background = prevBg;
      document.documentElement.style.background = "";
    };
  }, []);
}

function useHashPage(pages: DocPage[]): string {
  const read = () => {
    const id = window.location.hash.replace(/^#\/?/, "");
    return pages.some((p) => p.id === id) ? id : pages[0].id;
  };
  const [page, setPage] = useState(read);
  useEffect(() => {
    const on = () => {
      setPage(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return page;
}

/** "목차" — h2/h3 of the current page, with the one in view marked. */
function Toc({ root, page }: { root: React.RefObject<HTMLElement | null>; page: string }) {
  const [items, setItems] = useState<{ id: string; text: string; level: number }[]>([]);
  const [active, setActive] = useState("");
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const heads = [...el.querySelectorAll<HTMLElement>("h2[data-toc], h3[data-toc]")];
    heads.forEach((h, i) => (h.id = `t-${i}`));
    setItems(heads.map((h) => ({ id: h.id, text: h.textContent ?? "", level: h.tagName === "H2" ? 2 : 3 })));
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target.id);
        if (seen.length) setActive(seen[0]);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    heads.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [root, page]);
  if (items.length < 2) return <aside className={s.toc} />;
  return (
    <aside className={s.toc} aria-label="목차">
      <p>목차</p>
      <ul>
        {items.map((it) => (
          <li key={it.id} data-level={it.level}>
            <a
              href={`#${it.id}`}
              aria-current={active === it.id || undefined}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(it.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
            >
              {it.text}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function DocShell({ pages, render }: { pages: DocPage[]; render: (page: string) => ReactNode }) {
  useHead();
  const page = useHashPage(pages);
  const [menu, setMenu] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => setMenu(false), [page]);
  const cur = pages.find((p) => p.id === page) ?? pages[0];
  const inSection = pages.filter((p) => p.section === cur.section);
  const idx = inSection.findIndex((p) => p.id === page);
  const prev = inSection[idx - 1];
  const next = inSection[idx + 1];
  const groups = Array.from(new Set(inSection.map((p) => p.group)));

  return (
    <div className={s.root}>
      <header className={s.top}>
        <a href="/case/dowhat/design-system" className={s.brand}>
          <span className={s.brandMark} aria-hidden="true" />
          Design System
        </a>
        <nav className={s.topNav} aria-label="섹션">
          {NAV.map((n) => (
            <a key={n.key} href={n.href} aria-current={n.key === cur.section ? "page" : undefined}>
              {n.label}
            </a>
          ))}
        </nav>
        <div className={s.topRight}>
          <a className={s.back} href="/work/dowhat">
            포트폴리오로
          </a>
          <button type="button" className={s.menuBtn} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            {menu ? "닫기" : "메뉴"}
          </button>
        </div>
      </header>

      <div className={s.frame}>
        <nav className={s.side} data-open={menu || undefined} aria-label={SECTION_LABEL[cur.section]}>
          <div className={s.sideNavPhone}>
            {NAV.map((n) => (
              <a key={n.key} href={n.href} aria-current={n.key === cur.section ? "page" : undefined}>
                {n.label}
              </a>
            ))}
          </div>
          {groups.map((g) => (
            <div key={g} className={s.sideGroup}>
              {g && <p>{g}</p>}
              {inSection
                .filter((p) => p.group === g)
                .map((p) => (
                  <a key={p.id} href={`#/${p.id}`} aria-current={page === p.id ? "page" : undefined} onClick={() => setMenu(false)}>
                    {p.label}
                  </a>
                ))}
            </div>
          ))}
        </nav>

        <main className={s.main} ref={mainRef}>
          <p className={s.crumb}>{cur.group && cur.section === "components" ? `Components · ${cur.group}` : SECTION_LABEL[cur.section]}</p>
          {render(page)}
          <footer className={s.pager}>
            {prev ? (
              <a href={`#/${prev.id}`}>
                <small>이전</small>
                {prev.label}
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a href={`#/${next.id}`} className={s.pagerNext}>
                <small>다음</small>
                {next.label}
              </a>
            ) : (
              <span />
            )}
          </footer>
          <p className={s.copy}>© 2026 양우정 · 코드와 문서의 무단 복제 · 수집 · AI 학습 이용을 금합니다.</p>
        </main>

        <Toc root={mainRef} page={page} />
      </div>
    </div>
  );
}

/* ---------------- building blocks ---------------- */
export function Header({ title, lead, badges }: { title: string; lead: ReactNode; badges?: string[] }) {
  return (
    <header className={s.pageHead}>
      <h1 className={s.h1}>{title}</h1>
      <p className={s.lead}>{lead}</p>
      {badges && badges.length > 0 && (
        <ul className={s.badges}>
          {badges.map((b) => (
            <li key={b}>
              <span aria-hidden="true">✓</span>
              {b}
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}

export function Section({ title, desc, children, sub }: { title: string; desc?: ReactNode; children?: ReactNode; sub?: boolean }) {
  return (
    <section className={sub ? s.subBlock : s.block}>
      {sub ? (
        <h3 className={s.h3} data-toc>
          {title}
        </h3>
      ) : (
        <h2 className={s.h2} data-toc>
          {title}
        </h2>
      )}
      {desc && <p className={s.body}>{desc}</p>}
      {children}
    </section>
  );
}

export function Steps({ items }: { items: [string, string][] }) {
  return (
    <ol className={s.flow}>
      {items.map(([b, t]) => (
        <li key={b}>
          <b>{b}</b>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}

/** A screenshot in a grey rounded box, shown at its CSS size (captures are taken at a higher pixel ratio). */
export function Shot({ src, alt, ratio = 2, fill = false }: { src: string; alt: string; ratio?: number; fill?: boolean }) {
  return (
    <div className={s.box} data-fill={fill || undefined}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={(e) => {
          if (fill) return;
          const img = e.currentTarget;
          img.style.width = `${img.naturalWidth / ratio}px`;
        }}
      />
    </div>
  );
}

export function Preview({ shot, code, alt }: { shot: string; code?: string; alt: string }) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  return (
    <div className={s.preview}>
      {code && (
        <div className={s.previewTabs} role="tablist">
          <button type="button" role="tab" aria-selected={tab === "preview"} onClick={() => setTab("preview")}>미리보기</button>
          <button type="button" role="tab" aria-selected={tab === "code"} onClick={() => setTab("code")}>코드</button>
        </div>
      )}
      {tab === "preview" || !code ? (
        <Shot src={`/ds-shots/${shot}-light.png`} alt={alt} />
      ) : (
        <pre className={s.previewCode}>
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}

/** A live design-system story (public/ds-live renders one Storybook story per ?id=), sized to its content. */
export function Live({ id, title, min = 96 }: { id: string; title: string; min?: number }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [h, setH] = useState(min);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source === ref.current?.contentWindow && e.data?.dsLive === id) setH(Math.max(min, Math.min(1400, e.data.h)));
    };
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [id, min]);
  return (
    <div className={s.box} data-live>
      <iframe ref={ref} src={`/ds-live/index.html?id=${id}`} title={title} loading="lazy" style={{ height: h }} />
    </div>
  );
}

/** JSDoc text with `code` spans rendered as code. */
export function Doc({ text }: { text: string }) {
  return (
    <>
      {text.split(/`([^`]+)`/g).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <span key={i}>{part}</span>))}
    </>
  );
}

export type ApiDoc = { name: string; layer: string; summary: string; props: { name: string; doc: string }[] };
export const DOC_BY_KEY = new Map((api.components as ApiDoc[]).map((c) => [`${c.layer}/${c.name}`, c]));
export const DOC_BY_NAME = new Map((api.components as ApiDoc[]).map((c) => [c.name, c]));

export const activeProps = (d: ApiDoc) => d.props.filter((p) => !p.doc.startsWith("@deprecated"));

export function PropsList({ doc: raw }: { doc: ApiDoc }) {
  const props = activeProps(raw);
  if (!props.length) return null;
  return (
    <Section title="Props" desc={`컴포넌트 JSDoc 원문입니다. /ds-make · /ds-fix 는 이 문장을 기준으로 판단합니다. 전체 ${props.length}개.`}>
      <dl className={s.propList}>
        <div className={s.propHead}>
          <dt>Prop</dt>
          <dd>설명 (JSDoc)</dd>
        </div>
        {props.map((p) => (
          <div key={p.name}>
            <dt>
              <code>{p.name}</code>
            </dt>
            <dd>
              <Doc text={p.doc} />
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
