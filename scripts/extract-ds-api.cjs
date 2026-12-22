#!/usr/bin/env node
// Portfolio-only, read-only copy of the design system's JSDoc contract.
// Reads  <DS repo>/ds-rules/ds.api.json  (machine-extracted JSDoc, the source /ds-fix judges by)
// Writes src/a5/dsApi.json  — per component: layer, one-line summary, props with first-paragraph docs.
// The DS repository is never written to. Internal notes (incident logs ★, contract § refs, client names) are dropped.
// usage: node scripts/extract-ds-api.cjs [path/to/ds.api.json]

const fs = require("fs");
const path = require("path");

const SRC = process.argv[2] || "/Users/woojungyang/프로젝트/dowhat/dowhat_desgin-system/ds-rules/ds.api.json";
const OUT = path.join(__dirname, "..", "src", "a5", "dsApi.json");
const LAYERS = ["primitives", "atoms", "molecules", "organisms", "templates"];
const PRIVATE = require("./private-names.cjs").privateNames();

const api = JSON.parse(fs.readFileSync(SRC, "utf8"));

/** First paragraph, without markdown noise, internal refs or incident notes. */
function clean(text) {
  if (!text) return "";
  const para = text.split(/\n\s*\n/)[0];
  const lines = para
    .split("\n")
    .filter((l) => !/^\s*(★|⚠|@example|@see|\[사용규칙\]|舊)/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, "").trim())
    .filter(Boolean);
  let s = lines.join(" ");
  s = s
    .replace(/\(?\s*§[\w.\-]+[^)]*\)?/g, "")
    .replace(/\d{2}-[a-z-]+(\.md)?\s*§[\w.]+/gi, "")
    .replace(/\(\s*\d{4}-\d{2}-\d{2}[^)]*\)/g, "")
    .replace(/\*\*/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (PRIVATE.test(s)) return "";
  return s.length > 220 ? s.slice(0, 217).trimEnd() + "…" : s;
}

const summaryOf = (name, header) => clean(header).replace(new RegExp(`^${name}\\s*[—-]\\s*`), "");

const components = [];
for (const [file, info] of Object.entries(api.files)) {
  const m = file.match(/^(primitives|atoms|molecules|organisms|templates)\/([A-Za-z]+)\/\2\.d\.ts$/);
  if (!m) continue;
  const [, layer, name] = m;
  const comp = api.symbols[name];
  const propsSym = api.symbols[`${name}Props`] || (comp && comp.propsRef && api.symbols[comp.propsRef]);
  const header = info.header || (comp && comp.doc) || (propsSym && propsSym.doc) || "";
  const props = Object.entries((propsSym && propsSym.members) || {})
    .map(([prop, doc]) => ({ name: prop, doc: clean(doc) }))
    .filter((p) => p.doc);
  components.push({ layer, name, file, summary: summaryOf(name, header), props });
}

components.sort((a, b) => LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer) || a.name.localeCompare(b.name));

const out = {
  source: "@dowhat/design-system ds-rules/ds.api.json (JSDoc, ts-morph extract)",
  extractedAt: api._freshness && Object.values(api._freshness)[0],
  symbolCount: api.symbolCount,
  fileCount: api.fileCount,
  components,
};
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + "\n");

const by = LAYERS.map((l) => `${l} ${components.filter((c) => c.layer === l).length}`).join(" · ");
const withSummary = components.filter((c) => c.summary).length;
const propCount = components.reduce((n, c) => n + c.props.length, 0);
console.log(`components ${components.length} (${by}) · with summary ${withSummary} · documented props ${propCount}`);
console.log(`symbols ${api.symbolCount} · files ${api.fileCount} → ${path.relative(process.cwd(), OUT)}`);
