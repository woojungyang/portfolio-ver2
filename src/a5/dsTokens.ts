// Real values from @dowhat/design-system (src/styles/theme.scss, src/tokens/*) — copied, not invented.
// Source lines: gray 23–36, blue 43–52, purple 55–64, green 67–76, yellow 79–88, red 91–100,
// light semantic 126–203, dark [data-theme='dark'] 752–787, space 467–481, radius 492–500, shadow 532–536.

export type Swatch = { stop: string; hex: string };
export type Scale = { name: string; role: string; swatches: Swatch[] };

const s = (pairs: [string, string][]): Swatch[] => pairs.map(([stop, hex]) => ({ stop, hex }));

export const SCALES: Scale[] = [
  {
    name: "gray",
    role: "면 · 글자 · 경계",
    swatches: s([
      ["25", "#fafbfc"], ["50", "#f7f8fa"], ["100", "#eef0f4"], ["150", "#e6e9ef"], ["175", "#dfe3e8"],
      ["200", "#d4d8e0"], ["250", "#c2c6d0"], ["300", "#b6bac4"], ["400", "#8b909c"], ["500", "#555c6b"],
      ["600", "#383e4a"], ["700", "#1c1c1e"], ["800", "#131519"], ["900", "#0a0b0f"],
    ]),
  },
  {
    name: "blue",
    role: "accent · link",
    swatches: s([
      ["50", "#e8f1ff"], ["100", "#c5dcff"], ["200", "#99c4ff"], ["300", "#64a8ff"], ["400", "#409cff"],
      ["500", "#007aff"], ["600", "#0066d6"], ["700", "#0055b3"], ["800", "#003d80"], ["900", "#00264d"],
    ]),
  },
  {
    name: "green",
    role: "success",
    swatches: s([
      ["50", "#e8faf0"], ["100", "#c2f0d7"], ["200", "#8ce4b3"], ["300", "#5bd892"], ["400", "#3dcf78"],
      ["500", "#34c759"], ["600", "#2aad49"], ["700", "#20923a"], ["800", "#16772b"], ["900", "#0d5c1d"],
    ]),
  },
  {
    name: "yellow",
    role: "warning",
    swatches: s([
      ["50", "#fff8e6"], ["100", "#ffecb3"], ["200", "#ffdf80"], ["300", "#ffd24d"], ["400", "#ffc926"],
      ["500", "#ffcc00"], ["600", "#e6b800"], ["700", "#b38f00"], ["800", "#806600"], ["900", "#4d3d00"],
    ]),
  },
  {
    name: "red",
    role: "danger",
    swatches: s([
      ["50", "#fff0f0"], ["100", "#ffd4d4"], ["200", "#ffadad"], ["300", "#ff8585"], ["400", "#ff6363"],
      ["500", "#ff3b30"], ["600", "#d63228"], ["700", "#b32921"], ["800", "#8c2019"], ["900", "#661712"],
    ]),
  },
  {
    name: "purple",
    role: "data-viz · tag",
    swatches: s([
      ["50", "#f5edff"], ["100", "#e8d5ff"], ["200", "#d4b0ff"], ["300", "#bf8aff"], ["400", "#af6eff"],
      ["500", "#af52de"], ["600", "#9340b8"], ["700", "#782d96"], ["800", "#5a2071"], ["900", "#3d154d"],
    ]),
  },
];

/** Semantic layer — the only colours components may touch. [token, light, dark] */
export const SEMANTIC: { group: string; rows: [string, string, string][] }[] = [
  {
    group: "bg",
    rows: [
      ["--ds-bg-page", "#f2f4f7", "#000000"],
      ["--ds-bg-default", "#ffffff", "#1c1c1e"],
      ["--ds-bg-subtle", "#f5f6f8", "#2c2c2e"],
      ["--ds-bg-muted", "#eeeef1", "#3a3a3c"],
      ["--ds-bg-emphasis", "#0a0b0f", "#f7f8fa"],
    ],
  },
  {
    group: "text",
    rows: [
      ["--ds-text-primary", "#1c1c1e", "#f5f5f7"],
      ["--ds-text-secondary", "#555c6b", "#98989d"],
      ["--ds-text-muted", "#8b909c", "#8e8e93"],
      ["--ds-text-link", "#007aff", "#64a8ff"],
    ],
  },
  {
    group: "border",
    rows: [
      ["--ds-border-subtle", "rgba(0,0,0,.06)", "rgba(255,255,255,.06)"],
      ["--ds-border-default", "rgba(0,0,0,.08)", "rgba(255,255,255,.10)"],
      ["--ds-border-strong", "rgba(0,0,0,.12)", "rgba(255,255,255,.16)"],
    ],
  },
  {
    group: "accent",
    rows: [
      ["--ds-accent-bg", "#007aff", "#409cff"],
      ["--ds-accent-bg-hover", "#0066d6", "#64a8ff"],
      ["--ds-accent-bg-subtle", "#e8f1ff", "rgba(0,122,255,.16)"],
    ],
  },
];

export const SPACE: [string, number][] = [
  ["xxxs", 2], ["xxs", 4], ["xs", 6], ["sm", 8], ["ms", 10], ["md", 12], ["lg", 16],
  ["xl", 24], ["xxl", 32], ["xxxl", 40], ["4xl", 48], ["5xl", 64], ["6xl", 80], ["7xl", 96],
];

export const RADIUS: [string, string][] = [
  ["xs", "4px"], ["sm", "6px"], ["ms", "8px"], ["md", "10px"], ["lg", "12px"], ["xl", "16px"], ["xxl", "20px"], ["full", "9999px"],
];

export const SHADOW: [string, string][] = [
  ["sm", "0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)"],
  ["md", "0 2px 8px rgba(0,0,0,.08), 0 1px 3px rgba(0,0,0,.06)"],
  ["lg", "0 8px 24px rgba(0,0,0,.12), 0 2px 8px rgba(0,0,0,.06)"],
  ["xl", "0 16px 48px rgba(0,0,0,.14), 0 4px 16px rgba(0,0,0,.08)"],
  ["card", "0 1px 4px rgba(0,0,0,.04), 0 2px 12px rgba(0,0,0,.03)"],
];

/** Component inventory by layer (src/primitives, atoms, molecules, organisms, templates). Patterns: count only. */
export const LAYERS: { name: string; items: string[] }[] = [
  { name: "Primitives", items: ["Box", "Grid", "Portal", "Slot", "Stack", "VisuallyHidden"] },
  {
    name: "Atoms",
    items: ["Accordion", "Avatar", "Box", "Button", "ButtonIcon", "Checkbox", "Code", "Dialog", "DialogAlert", "Divider",
      "Drawer", "DropdownMenu", "Fab", "Heading", "HelperText", "Input", "Kbd", "Label", "Link", "NumberInput",
      "Popover", "Progress", "Radio", "Separator", "Skeleton", "Slider", "Spinner", "Switch", "Table", "Tabs",
      "Tag", "Text", "Textarea", "Toast", "Tooltip", "TotalCount"],
  },
  {
    name: "Molecules",
    items: ["Accordion", "AppTabBar", "AppTopBar", "Avatar", "Breadcrumb", "BulkActionBar", "ButtonFile", "ButtonReload",
      "Calendar", "Callout", "Card", "DataList", "DiffField", "DrawerDepthIndicator", "DrawerNavigation", "DropdownMenu",
      "Empty", "EmptyState", "Field", "FormField", "Grid", "InputGroup", "InputOTP", "Item", "ItemList", "KpiCard",
      "NavList", "OptionCardGroup", "OptionChipGroup", "PagePanel", "Pagination", "PanelHeader", "RadioGroup",
      "SegmentedControl", "Sidebar", "Stack", "StatusStrip", "Stepper", "Tag", "Timeline"],
  },
  {
    name: "Organisms",
    items: ["Accordion", "Alert", "Autocomplete", "CardGrid", "Chart", "Command", "DataFilter", "DataTable", "DataView",
      "DatePicker", "Dialog", "DialogAlert", "DialogUpload", "Drawer", "DrawerDeck", "DropdownMenu", "Empty",
      "FileUpload", "KanbanBoard", "LocaleInput", "LocaleSwitcher", "Menu", "NavigationPanel", "PageHeader",
      "Popover", "Select", "Tabs", "TimePicker", "Tooltip"],
  },
  {
    name: "Templates",
    items: ["AdminShell", "AppLayout", "Article", "Aside", "DrawerFormTemplate", "Footer", "Header", "ListPageTemplate",
      "Main", "Nav", "Section", "SplitView"],
  },
];
export const PATTERN_COUNT = 44;
