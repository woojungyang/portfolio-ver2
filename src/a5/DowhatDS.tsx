// /case/dowhat/ds — design-system docs in the SEED Design docs layout. Foundations from the real theme
// tokens; a component overview grid; one page per component with its own Storybook stories rendered
// from the design system (public/ds-shots/sb, captured by .claude/qa/sb-shots.cjs) and JSDoc props.
import s from "./case/case.module.css";
import { COMPONENT_DOCS } from "./case/componentDocs";
import { DOC_BY_KEY, DOC_BY_NAME, Doc, DocShell, Header, Live, Preview, PropsList, Section, activeProps, type DocPage } from "./case/DocShell";
import { DS_COMPONENTS, slugOf, type StoryComp } from "./case/dsComponents";
import { ColorScales, SemanticTable, SpaceRadiusShadow } from "./case/Foundations";

const LAYERS = Array.from(new Set(DS_COMPONENTS.map((c) => c.layer)));

const PAGES: DocPage[] = [
  { section: "foundations", group: "", id: "colors", label: "Color" },
  { section: "foundations", group: "", id: "tokens", label: "Design Token" },
  { section: "components", group: "", id: "components", label: "Overview" },
  ...DS_COMPONENTS.map((c) => ({ section: "components" as const, group: c.layer, id: slugOf(c), label: c.name })),
];

const jsdocFor = (c: StoryComp) => DOC_BY_KEY.get(`${c.layer.toLowerCase()}/${c.name}`) ?? DOC_BY_NAME.get(c.name);
const handFor = (c: StoryComp) => COMPONENT_DOCS.find((d) => d.api.includes(c.name) || d.title === c.name);
const leadFor = (c: StoryComp) => {
  const hand = handFor(c);
  if (hand) return hand.lead;
  const sum = jsdocFor(c)?.summary;
  return sum ? <Doc text={sum} /> : `${c.layer} 층 컴포넌트입니다.`;
};

function Colors() {
  return (
    <>
      <Header title="Color" lead="원시 스케일 6개를 시멘틱 토큰이 가리키는 2계층 구조입니다. 컴포넌트는 시멘틱 토큰만 씁니다." />
      <Section title="Palette" desc="gray 는 면 · 글자 · 경계에 두루 쓰여 14단계, 나머지는 50–900 10단계입니다. 칩을 누르면 값이 복사됩니다.">
        <ColorScales />
      </Section>
    </>
  );
}

function Tokens() {
  return (
    <>
      <Header title="Design Token" lead="컴포넌트가 쓸 수 있는 값의 전부입니다. 같은 이름이 라이트 · 다크에서 다른 값을 가집니다." />
      <Section title="Semantic Color" desc="면 · 글자 · 경계 · 강조. data-theme 속성만 바꾸면 이 값들이 함께 바뀝니다.">
        <SemanticTable />
      </Section>
      <Section title="Spacing · Radius · Elevation">
        <SpaceRadiusShadow />
      </Section>
    </>
  );
}

function Overview() {
  return (
    <>
      <Header title="Components" lead={`디자인 시스템의 컴포넌트 ${DS_COMPONENTS.length}개입니다. 썸네일은 디자인 시스템 Storybook 을 그대로 렌더한 화면입니다.`} />
      {LAYERS.map((layer) => (
        <Section key={layer} title={layer}>
          <ul className={s.thumbs}>
            {DS_COMPONENTS.filter((c) => c.layer === layer).map((c) => (
              <li key={c.title}>
                <a href={`#/${slugOf(c)}`}>
                  <span className={s.thumb}>
                    <img
                      src={`/ds-shots/sb/${c.stories[0].file}`}
                      alt=""
                      loading="lazy"
                      onLoad={(e) => {
                        // fixed scale (not fit-to-box): wide stories crop instead of shrinking to nothing
                        const img = e.currentTarget;
                        const css = img.naturalWidth / 1.5;
                        const box = img.parentElement?.clientWidth ?? 280;
                        const wide = css * 0.7 > box;
                        img.style.width = `${wide ? css * 0.7 : Math.min(box * 0.8, css * 1.4)}px`;
                        // wide stories start at the left edge — show their start, not a cut-out middle
                        if (wide) {
                          img.style.justifySelf = "start";
                          img.style.alignSelf = "start";
                          img.style.margin = "12px 0 0 0";
                        }
                      }}
                    />
                  </span>
                  <b>{c.name}</b>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  );
}

function ComponentPage({ comp }: { comp: StoryComp }) {
  const jsdoc = jsdocFor(comp);
  const hand = handFor(comp);
  const [hero, ...rest] = comp.stories;
  const badges = [`Storybook 스토리 ${comp.stories.length}`, ...(jsdoc ? [`JSDoc props ${activeProps(jsdoc).length}`] : [])];
  return (
    <>
      <Header title={comp.name} lead={leadFor(comp)} badges={badges} />
      <div className={s.hero}>
        <Live id={hero.id} title={`${comp.name} — ${hero.name}`} />
      </div>

      {hand && (
        <Section title="Guidelines">
          {hand.sections.map((sec) => (
            <Section key={sec.title} sub title={sec.title} desc={sec.desc}>
              <Preview shot={sec.shot} code={sec.code} alt={`${comp.name} — ${sec.title}`} />
            </Section>
          ))}
          {hand.when && (
            <Section sub title="쓰는 법">
              <p className={s.body}>{hand.when}</p>
            </Section>
          )}
        </Section>
      )}

      {rest.length > 0 && (
        <Section title="Examples" desc={`디자인 시스템 Storybook 의 ${comp.title} 스토리입니다.`}>
          {rest.map((st) => (
            <Section key={st.id} sub title={st.name}>
              <Live id={st.id} title={`${comp.name} — ${st.name}`} />
            </Section>
          ))}
        </Section>
      )}

      {jsdoc && <PropsList doc={jsdoc} />}
    </>
  );
}

export default function DowhatDS() {
  return (
    <DocShell
      pages={PAGES}
      render={(page) => {
        if (page === "colors") return <Colors />;
        if (page === "tokens") return <Tokens />;
        const comp = DS_COMPONENTS.find((c) => slugOf(c) === page);
        if (comp) return <ComponentPage comp={comp} />;
        return <Overview />;
      }}
    />
  );
}
