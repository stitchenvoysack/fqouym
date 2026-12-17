#!/usr/bin/env node
/* Checks every internal link of the built site without a browser.
 *
 *   node build/check-links.mjs
 *
 * Covers href and src in the pages, the hashes that point into the readers and
 * labs, the search index, the theorem list, and the figures the books use. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const box = { window: {} };
vm.createContext(box);
for (const f of ["treatise", "physics-treatise", "theorems", "search-index"]) vm.runInContext(read(`assets/data/${f}.js`), box);
const W = box.window, bad = [];

/* ids each page offers */
const ids = {}, pages = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html"));
for (const p of pages) ids[p] = new Set([...read(p).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
for (const [page, T] of [["reader.html", W.TREATISE], ["physics-reader.html", W.PHYSICS_TREATISE]]) {
  const at = ids[page];
  T.chapters.forEach((c) => {
    at.add("ch" + c.num);
    c.sections.forEach((s) => {
      at.add(`ch${c.num}-${String(s.num).replace(/\./g, "-")}`);
      s.blocks.forEach((b) => {
        if (b.num && ["theorem", "example", "problem", "exam"].includes(b.type)) at.add(`ch${c.num}-${b.type}-${String(b.num).replace(/\./g, "-")}`);
        if (b.type === "figure") b.panels.forEach((_, i) => { const f = `assets/img/fig/${b.file}${"abc"[i]}.svg`; if (!fs.existsSync(path.join(ROOT, f))) bad.push(`${page}: missing ${f}`); });
      });
    });
  });
}
for (const [page, src] of [["lab.html", "lab"], ["physics-lab.html", "physics-lab"]])
  for (const m of read(`assets/js/${src}.js`).matchAll(/\bid: "([a-z]+)"/g)) ids[page].add(m[1]);

let n = 0;
function check(from, href) {
  if (/^(https?:|mailto:|data:|tel:)/.test(href)) return;
  n++;
  const [file, hash] = href.replace(/&amp;/g, "&").split("#"), page = file || from;
  if (file && !fs.existsSync(path.join(ROOT, file.split("?")[0]))) { bad.push(`${from}: no file ${href}`); return; }
  if (hash && ids[page] && !ids[page].has(decodeURIComponent(hash))) bad.push(`${from}: no target ${href}`);
}
for (const p of pages) for (const m of read(p).matchAll(/\b(?:href|src|data-plate)="([^"]*)"/g)) check(p, m[1]);
W.SEARCH_INDEX.forEach((e) => check("search index", e[3]));
(W.THEOREMS || []).forEach((t) => check("theorem list", `reader.html#ch${t.ch}-theorem-${String(t.num).replace(/\./g, "-")}`));
/* files named in the stylesheet and scripts */
for (const m of read("assets/css/site.css").matchAll(/url\(["']?([^"')]+)/g)) if (!m[1].startsWith("data:") && !fs.existsSync(path.join(ROOT, "assets/css", m[1]))) bad.push("site.css: no file " + m[1]);
for (const p of pages) for (const m of read(p).matchAll(/content="(https:\/\/pratyush-n\.github\.io\/education-should-be-free\/[^"]*)"/g)) { const f = m[1].split("/education-should-be-free/")[1]; if (f && !fs.existsSync(path.join(ROOT, f))) bad.push(`${p}: no file ${f}`); }

console.log(`${n} links in ${pages.length} pages, ${bad.length} broken`);
if (bad.length) { console.log("  " + [...new Set(bad)].slice(0, 40).join("\n  ")); process.exit(1); }
