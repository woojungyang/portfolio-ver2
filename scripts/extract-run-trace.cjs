#!/usr/bin/env node
// Turns a real Claude Code session transcript (/ds-make or /ds-fix run) into a replayable trace for the case page.
// Keeps only: the user prompt, each tool call's one-line description (or Read/Edit/Write target), and the final report.
// usage: node scripts/extract-run-trace.cjs <session.jsonl> <out.json>
const fs = require("fs");
const [src, out] = process.argv.slice(2);
const rows = fs.readFileSync(src, "utf8").split("\n").filter(Boolean).map((l) => {
  try { return JSON.parse(l); } catch { return null; }
}).filter(Boolean);

const rel = (p) => String(p || "").replace(/^.*?\/packages\/modules\/housekeeping\//, "").replace(/^.*?\/ds-skill-test\/[^/]+\//, "");
const steps = [];
let prompt = "";
let report = "";
let t0 = null;
for (const r of rows) {
  if (!r.message) continue;
  const ts = r.timestamp ? Date.parse(r.timestamp) : null;
  if (ts && t0 == null) t0 = ts;
  const content = Array.isArray(r.message.content) ? r.message.content : [];
  if (r.type === "user" && !prompt && typeof r.message.content === "string") prompt = r.message.content;
  for (const c of content) {
    if (r.type === "user" && !prompt && c.type === "text") prompt = c.text;
    if (r.type !== "assistant") continue;
    if (c.type === "tool_use") {
      const i = c.input || {};
      let line = "";
      if (c.name === "Bash") line = i.description || String(i.command || "").split("\n")[0];
      else if (c.name === "Read") line = `Read ${rel(i.file_path)}`;
      else if (c.name === "Write") line = `Write ${rel(i.file_path)}`;
      else if (c.name === "Edit") line = `Edit ${rel(i.file_path)}`;
      else if (c.name === "Agent" || c.name === "Task") line = `Agent · ${i.description || ""}`;
      else line = c.name;
      line = line.replace(/\/Users\/[^\s]+/g, "…").slice(0, 110);
      if (line) steps.push({ tool: c.name, line, at: ts && t0 ? Math.round((ts - t0) / 1000) : null });
    }
    if (c.type === "text" && c.text && c.text.length > 200) report = c.text;
  }
}
prompt = prompt.replace(/<[^>]+>/g, "").trim();
fs.writeFileSync(out, JSON.stringify({ prompt, durationSec: steps.length ? steps[steps.length - 1].at : null, steps, report }, null, 1) + "\n");
console.log(`prompt: ${prompt.slice(0, 80)}… · steps ${steps.length} · duration ${steps.at(-1)?.at}s · report ${report.length} chars`);
