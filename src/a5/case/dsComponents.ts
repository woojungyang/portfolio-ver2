// The component list shown in the DS docs: Storybook stories captured from the design system
// (src/a5/dsStories.json), minus internal regression stories and deprecated components.
import api from "../dsApi.json";
import stories from "../dsStories.json";

export type StoryComp = { title: string; layer: string; name: string; stories: { id: string; name: string; file: string }[] };

const INTERNAL = /playground|accessibility|row class name|안정성|all cases|visuallyhidden|^portal$|^slot$|closeOnNavigate/i;
// stories whose sample data names real companies — never shown
const PRIVATE_STORIES = new Set([
  "molecules-panelheader--title-with-search-and-action",
  "organisms-datafilter--default",
  "organisms-dataview--default",
  "organisms-dataview--board",
  "organisms-dataview--grid",
  "organisms-dataview--all-views",
]);
const LAYER_ORDER = ["Primitives", "Atoms", "Semantic", "Molecules", "Organisms", "Templates"];
const DEPRECATED = new Set(
  (api.components as { layer: string; name: string; summary: string }[])
    .filter((c) => c.summary.startsWith("@deprecated"))
    .map((c) => `${c.layer}/${c.name}`),
);

export const slugOf = (c: StoryComp) => `${c.layer}-${c.name}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const DS_COMPONENTS: StoryComp[] = (stories.components as StoryComp[])
  .filter((c) => c.name && !DEPRECATED.has(`${c.layer.toLowerCase()}/${c.name}`))
  .map((c) => ({ ...c, stories: c.stories.filter((st) => !INTERNAL.test(st.name) && !PRIVATE_STORIES.has(st.id)) }))
  .filter((c) => c.stories.length > 0)
  .sort((a, b) => LAYER_ORDER.indexOf(a.layer) - LAYER_ORDER.indexOf(b.layer) || a.name.localeCompare(b.name));
