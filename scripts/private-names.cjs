// Names that must never appear in the portfolio (clients, internal repos).
// The list itself is private: it lives in scripts/private-names.local.txt (git-ignored, one name per line).
// Without that file the extract scripts refuse to run, so nothing is written unfiltered.
const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "private-names.local.txt");

function privateNames() {
  if (!fs.existsSync(FILE)) throw new Error(`missing ${FILE} — create it (one private name per line) before extracting`);
  const names = fs.readFileSync(FILE, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
  const esc = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(esc.join("|"), "i");
}

module.exports = { privateNames };
