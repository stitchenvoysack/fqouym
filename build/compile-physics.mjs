#!/usr/bin/env node
/* content/physics/*.md  ->  assets/data/physics-treatise.js and physics-glossary.js
 *
 *   node build/compile-physics.mjs [--check]
 *
 * One file per chapter, in the format described in textbook.mjs.
 *
 * Problem solutions live in Appendix A (A.md) and are attached to the problem
 * with the same number when it has no solution of its own. The original book
 * numbered them by an older chapter scheme; A.md uses the real problem numbers. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import textbook from "./textbook.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), SRC = path.join(ROOT, "content/physics");
const meta = JSON.parse(fs.readFileSync(path.join(SRC, "meta.json"), "utf8"));

const book = textbook({ figures: meta.figures }), { parse, inline, math, problems } = book;

/* page numbers of the PDF, written by build/pdf.py */
const pdf = JSON.parse(fs.readFileSync(path.join(SRC, "pdf.json"), "utf8"));

const chapters = [], missing = [];
for (const c of meta.chapters) {
  const f = path.join(SRC, (typeof c.num === "number" ? String(c.num).padStart(2, "0") : c.num) + ".md");
  if (!fs.existsSync(f)) { missing.push(c.num); continue; }
  chapters.push(Object.assign({ num: c.num, title: c.title, part: c.part, page: pdf.chapters[c.num] }, c.level ? { level: c.level } : {}, parse(c.num, fs.readFileSync(f, "utf8"))));
}

/* attach Appendix A solutions to their problems, and give the appendix the problem statements */
const A = chapters.find((c) => c.num === "A"), sols = {};
if (A) A.sections.forEach((s) => s.blocks.forEach((b) => { if (b.type === "problem") sols[b.num] = b; }));
/* solutions written for this edition, for problems the book leaves unsolved */
const extra = {}, EX = path.join(SRC, "added-solutions.md");
if (fs.existsSync(EX)) parse("added-solutions", fs.readFileSync(EX, "utf8")).sections.forEach((s) => s.blocks.forEach((b) => { extra[b.num] = b; }));
let attached = 0, written = 0; const bare = [];
chapters.forEach((c) => { if (c !== A) c.sections.forEach((s) => s.blocks.forEach((b) => {
  if (b.type !== "problem" || b.children.length > b.leadCount) return;
  const a = sols[b.num], e = extra[b.num];
  if (a) { a.home = 1; a.statement = b.statement; const own = a.children.slice(a.leadCount); a.children = b.children.concat(own); a.leadCount = b.leadCount; b.children = b.children.concat(own); attached++; }
  else if (e) { e.home = 1; b.children = b.children.concat(e.children.slice(e.leadCount)); written++; }
  else bare.push(b.num);
})); });

const n = (t) => chapters.reduce((a, c) => a + (c.num === "A" ? 0 : c.sections.reduce((x, s) => x + s.blocks.filter((b) => b.type === t).length, 0)), 0);
const stats = { chapters: chapters.filter((c) => typeof c.num === "number").length, appendices: chapters.filter((c) => typeof c.num === "string").length, parts: meta.parts.length, sections: chapters.reduce((a, c) => a + c.sections.length, 0), examples: n("example"), problems: n("problem"), laws: n("law"), pitfalls: n("pitfall"), figures: n("figure"), pages: pdf.pages };
console.log(JSON.stringify(stats), "\nmath spans:", book.count(), " solutions attached:", attached, "+", written, "written for the web", bare.length ? "\nproblems without a solution: " + bare.join(", ") : "", missing.length ? "\nmissing chapters: " + missing.join(", ") : "");
meta.figures.forEach((f) => f.panels.forEach((_, i) => { const p = "assets/img/fig/" + f.file + "abc"[i] + ".svg"; if (!fs.existsSync(path.join(ROOT, p))) problems.push("missing file " + p); }));
const orphan = Object.values(sols).concat(Object.values(extra)).filter((s) => !s.home).map((s) => s.num);
if (orphan.length) console.log("appendix solutions with no matching problem:", orphan.join(", "));
if (problems.length) { console.log("\n" + problems.length + " problems:\n  " + problems.slice(0, 40).join("\n  ")); process.exitCode = 1; }

if (!process.argv.includes("--check") && !missing.length && !problems.length) {
  if (A) A.sections.forEach((s) => s.blocks.forEach((b) => { delete b.home; }));
  const data = { meta: { ...meta.meta, stats }, parts: meta.parts, chapters };
  fs.writeFileSync(path.join(ROOT, "assets/data/physics-treatise.js"), "window.PHYSICS_TREATISE = " + JSON.stringify(data) + ";\n");
  console.log("wrote assets/data/physics-treatise.js");
  const g = glossary();
  if (problems.length) { console.log(problems.join("\n")); process.exitCode = 1; } else {
    fs.writeFileSync(path.join(ROOT, "assets/data/physics-glossary.js"), "window.PHYSICS_GLOSSARY = " + JSON.stringify(g) + ";\n");
    console.log(`wrote assets/data/physics-glossary.js (${g.concepts.length} definitions, ${g.formulas.length} formulas, ${g.experiments.length} experiments)`);
  }
}

/* the reference page is assembled from chapters 45 and 60 to 63 and Appendix B */
function glossary() {
  book.at("glossary");
  const G = JSON.parse(fs.readFileSync(path.join(SRC, "glossary.json"), "utf8"));
  const ch = (k) => chapters.find((c) => c.num === k);
  const tables = (k) => ch(k).sections.flatMap((s) => s.blocks.filter((b) => b.type === "table"));
  const txt = (r) => r.map((x) => x.v || "").join("").trim();
  const concepts = ch(61).sections.flatMap((s) => s.blocks).filter((b) => b.type === "bullet").map((b) => {
    let i = 0; while (i < b.runs.length && (b.runs[i].b || (b.runs[i].k === "math" && b.runs.slice(i + 1).some((r) => r.b && /^\)/.test(r.v || ""))))) i++;
    const t = b.runs.slice(0, i).map((r) => (r.k === "math" ? r : { k: "text", v: r.v })), key = txt(t).replace(/\s*\(.*$/, "");
    const n = G.conceptChapters[key]; if (!n) problems.push("no chapter for concept " + key);
    return { t, key, ch: n, runs: b.runs.slice(i) };
  });
  const cats = ["Classical, thermal, electromagnetism and optics", "Relativity, quantum, matter, gravity and fields"];
  const formulas = tables(45).flatMap((t, k) => t.rows.map((r) => { const name = txt(r[0]), n = G.formulaChapters[name]; if (!n) problems.push("no chapter for formula " + name); return { cat: cats[k], t: name, l: r[1].map((x) => x.latex || x.v).join(" "), note: r[2], ch: n }; }))
    .concat(G.extraFormulas.map((f) => ({ cat: "Special topics", t: f[0], l: math(f[1], true), note: inline(f[2]), ch: f[3] })));
  const [special, greens, dimensionless] = tables(62), B = ch("B");
  const list = ch(63).sections;
  return {
    concepts, formulas, constants: tables("B")[0], special, greens, dimensionless,
    operators: B.sections.slice(1).map((s) => ({ title: s.title, blocks: s.blocks })),
    experiments: tables(60).map((t, k) => ({ title: ["1589 to 1900", "1909 to the present"][k], rows: t.rows })),
    ladder: list[0].blocks.find((b) => b.type === "table"),
    rules: list[1].blocks.filter((b) => b.type === "number").map((b) => b.runs),
    checklist: meta.parts.map((p, i) => ({ part: p.roman, name: p.name, chapters: [p.chapters[0], p.chapters[p.chapters.length - 1]], ask: (list[2].blocks.filter((b) => b.type === "bullet")[i] || { runs: [] }).runs.filter((r) => !r.b) }))
  };
}
