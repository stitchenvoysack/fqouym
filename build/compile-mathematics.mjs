#!/usr/bin/env node
/* content/mathematics/*.md  ->  assets/data/treatise.js
 *
 *   node build/compile-mathematics.mjs [--check]
 *
 * One file per chapter, in the format described in textbook.mjs. Titles,
 * volumes and figure captions are in meta.json, definitions and formulas in
 * glossary.md and the video list in videos.json. They become treatise.js,
 * glossary.js and curriculum.js in assets/data. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import textbook from "./textbook.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), SRC = path.join(ROOT, "content/mathematics");
const meta = JSON.parse(fs.readFileSync(path.join(SRC, "meta.json"), "utf8"));
const book = textbook({ figures: meta.figures, titled: true }), { inline, problems } = book;

const chapters = meta.chapters.map((c) => ({
  num: c.num, title: book.title(c.title), volume: meta.volumes.find((v) => v.chapters.includes(c.num)).id,
  ...book.parse(c.num, fs.readFileSync(path.join(SRC, String(c.num).padStart(2, "0") + ".md"), "utf8"))
}));

const seen = new Set(), n = {};
chapters.forEach((c) => c.sections.forEach((s) => {
  if (!String(s.num).startsWith(c.num + ".")) problems.push(`${c.num}.md: section ${s.num} is in the wrong chapter`);
  s.blocks.forEach((b) => {
    n[b.type] = (n[b.type] || 0) + 1;
    if (!["theorem", "example", "problem", "exam"].includes(b.type)) return;
    const id = b.type + " " + b.num;
    if (seen.has(id)) problems.push("duplicate " + id);
    seen.add(id);
    if (b.type !== "theorem" && b.children.length === b.leadCount) problems.push(id + " has no solution");
    if (b.type !== "theorem" && !b.statement.length && !b.leadCount) problems.push(id + " has no statement");
  });
}));
const used = new Set(chapters.flatMap((c) => c.sections.flatMap((s) => s.blocks.filter((b) => b.type === "figure").map((b) => b.num))));
meta.figures.forEach((f) => { if (!used.has(f.num)) problems.push("figure " + f.num + " is never used"); f.panels.forEach((_, i) => { const p = "assets/img/fig/" + f.file + "abc"[i] + ".svg"; if (!fs.existsSync(path.join(ROOT, p))) problems.push("missing file " + p); }); });

/* the glossary: "Term @chapter: text", grouped under ## headings, definitions first and formulas second */
const glossary = { core: [], formulas: [] };
{
  let list = null, group = "";
  book.at("glossary");
  fs.readFileSync(path.join(SRC, "glossary.md"), "utf8").split("\n").forEach((line, i) => {
    if (!line.trim()) return;
    if (line.startsWith("## ")) { group = line.slice(3); return; }
    if (line.startsWith("# ")) { list = line === "# Formulas" ? glossary.formulas : glossary.core; return; }
    const m = line.match(/^(.+?) @(\d+): (.+)$/);
    if (!m || !chapters.some((c) => c.num === +m[2])) { problems.push("glossary line " + (i + 1) + ": " + line.slice(0, 60)); return; }
    if (list === glossary.core) { inline(m[3]); list.push({ t: m[1], c: group, ch: +m[2], d: m[3] }); }
    else { inline("$" + m[3] + "$"); list.push({ t: m[1], cat: group, ch: +m[2], l: m[3] }); }
  });
}

/* the list of video lectures */
const videos = JSON.parse(fs.readFileSync(path.join(SRC, "videos.json"), "utf8"));
{
  book.at("videos");
  const inBook = (a, id) => (a || []).forEach((c) => { if (!chapters.some((x) => x.num === c)) problems.push("videos " + id + ": no chapter " + c); });
  videos.stages.forEach((s) => s.subtopics.forEach((x) => {
    inline(x.scope); inBook(x.chapters, x.id);
    x.lectures.concat(x.practice).forEach((v) => { if (!v.title || !/^https:\/\/www\.youtube\.com\/(watch\?v=|playlist\?list=)[\w-]+/.test(v.url)) problems.push("videos " + x.id + ": bad entry " + JSON.stringify(v)); });
  }));
  videos.synthesis.forEach((r) => { inline(r.ai); inline(r.quant); inBook(r.chapters, r.pillar); });
}

/* page numbers of the PDF, written by build/pdf.py */
const pdf = JSON.parse(fs.readFileSync(path.join(SRC, "pdf.json"), "utf8"));
const stats = { chapters: chapters.length, sections: chapters.reduce((a, c) => a + c.sections.length, 0), theorems: n.theorem, examples: n.example, problems: n.problem + n.exam, walkthroughs: n.walkthrough, figures: n.figure, pages: pdf.pages };
chapters.forEach((c) => { c.page = pdf.chapters[c.num]; });
console.log(JSON.stringify(stats), "\nmath spans:", book.count());
if (problems.length) { console.log("\n" + problems.length + " problems:\n  " + problems.slice(0, 40).join("\n  ")); process.exit(1); }
if (!process.argv.includes("--check")) {
  fs.writeFileSync(path.join(ROOT, "assets/data/treatise.js"), "window.TREATISE = " + JSON.stringify({ meta: { title: meta.meta.title, source: meta.meta.source, stats }, volumes: meta.volumes, chapters }) + ";\n");
  console.log("wrote assets/data/treatise.js");
  fs.writeFileSync(path.join(ROOT, "assets/data/glossary.js"), "window.GLOSSARY = " + JSON.stringify(glossary) + ";\n");
  console.log(`wrote assets/data/glossary.js (${glossary.core.length} definitions, ${glossary.formulas.length} formulas)`);
  fs.writeFileSync(path.join(ROOT, "assets/data/curriculum.js"), "window.CURRICULUM = " + JSON.stringify(videos) + ";\n");
  console.log("wrote assets/data/curriculum.js");
}
