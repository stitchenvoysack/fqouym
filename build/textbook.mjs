/* The small text format both books are written in, and its parser.
 *
 *   ~ text                 intuition (the chapter's opener, or a section's)
 *   # 1.1 Title            section
 *   text                   paragraph, with $inline$ math, **bold** and *italic*
 *   $$ ... $$ (1.3)        display equation on one line, optional number
 *   - item / 1. item       lists
 *   [ex 1.1] Title         worked example: statement, then "=>", then solution
 *   [prob 1.1 B] ...       problem, same "=>" rule; the tier letter is optional
 *   [exam 22.1] Title      exam problem
 *   [law] [pit] [sum] [app]  boxes; a pitfall needs no title
 *   [thm 1.1] Title        theorem; [proof] what it proves ... [/proof]
 *   [walk] Title           numbered walkthrough
 *   [tier] Title           heading inside a problem set
 *   [why]                  the "why this matters" box at the top of a chapter
 *   [symbols]              then | symbol | meaning | example | rows
 *   [fig 1.1]              figure; its panels and captions are in meta.json
 *   [table] Caption        then | cell | cell | rows, first row is the header
 *   [/]                    closes a box (the next tag does too)
 *   % text                 comment
 *
 * Every formula goes through KaTeX here, so a broken one stops the build. */
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const katex = createRequire(import.meta.url)(path.join(path.dirname(fileURLToPath(import.meta.url)), "../assets/katex/katex.min.js"));

/* Shorthand used in the sources, expanded here so the published (and copied)
   LaTeX is standard. */
function braces(s, i) { // s[i] === "{" -> index after the matching brace
  let d = 0;
  for (let j = i; j < s.length; j++) { if (s[j] === "\\") { j++; continue; } if (s[j] === "{") d++; else if (s[j] === "}" && --d === 0) return j + 1; }
  throw new Error("unbalanced braces: " + s.slice(i, i + 60));
}
const ARGS = {
  v: [1, (a) => `\\mathbf{${a}}`], h: [1, (a) => `\\hat{\\mathbf{${a}}}`], g: [1, (a) => `\\boldsymbol{${a}}`],
  u: [1, (a) => `\\,\\mathrm{${a}}`], r: [1, (a) => `\\mathrm{${a}}`], c: [1, (a) => `\\mathcal{${a}}`],
  pp: [2, (a, b) => `\\frac{\\partial ${a}}{\\partial ${b}}`], dv: [2, (a, b) => `\\frac{\\mathrm{d}${a}}{\\mathrm{d}${b}}`],
  avg: [1, (a) => `\\langle ${a}\\rangle`], abs: [1, (a) => `\\left|${a}\\right|`], ev: [1, (a) => `\\left\\langle ${a}\\right\\rangle`],
  sl: [1, (a) => `\\mathrlap{\\kern${{ p: ".08", D: ".22", k: ".08", q: ".06" }[a] || (/partial/.test(a) ? ".1" : ".08")}em/}${a}`],
  op: [1, (a) => `\\operatorname{${a}}`], ddd: [1, (a) => `\\overset{\\dots}{${a}}`]
};
const WORDS = { dd: "\\mathrm{d}", R: "\\mathbb{R}", C: "\\mathbb{C}", Z: "\\mathbb{Z}", eps: "\\varepsilon", kB: "k_{\\mathrm{B}}", half: "\\tfrac{1}{2}", Tr: "\\operatorname{Tr}", L: "\\mathcal{L}", H: "\\mathcal{H}", M: "\\mathcal{M}", O: "\\mathcal{O}", sech: "\\operatorname{sech}", hc: "\\mathrm{h.c.}", dn: "\\mathrm{dn}" };
function expand(t) {
  let out = "";
  // never let a control word run into the letter that follows it: \\pi + k -> \\pi k
  const put = (x) => { out += (/\\[a-zA-Z]+$/.test(out) && /^[a-zA-Z]/.test(x) ? " " : "") + x; };
  for (let i = 0; i < t.length;) {
    const m = /^\\([a-zA-Z]+)/.exec(t.slice(i));
    if (!m) { if (t[i] === "\\") { out += t.slice(i, i + 2); i += 2; } else out += t[i++]; continue; }
    const w = m[1]; i += m[0].length;
    if (ARGS[w] && (t[i] === "{" || (ARGS[w][0] === 2 && t[i]))) {
      const [n, f] = ARGS[w], a = [];
      for (let k = 0; k < n; k++) {
        while (t[i] === " ") i++;
        if (t[i] !== "{") { const one = /^\\[a-zA-Z]+|^./.exec(t.slice(i))[0]; a.push(expand(one)); i += one.length; continue; }
        const e = braces(t, i); a.push(expand(t.slice(i + 1, e - 1))); i = e;
      }
      put(f(...a));
    } else if (w in WORDS) {
      put(WORDS[w]);
      if (/\\[a-zA-Z]+$/.test(out) && /[a-zA-Z]/.test(t[i] || "")) out += " ";
    } else out += "\\" + w;
  }
  return out;
}

export default function textbook({ figures = [], titled = false } = {}) {
const problems = [];
let where = "", nMath = 0;
function math(t, display) {
  nMath++;
  let x;
  try { x = expand(t.trim()); katex.renderToString(x, { throwOnError: true, strict: (c) => c === "unicodeTextInMathMode" ? "ignore" : "ignore", displayMode: display }); } catch (e) { problems.push(where + ": " + e.message.slice(0, 160) + "\n      " + t); x = x || t; }
  return x;
}
function inline(s) {
  const out = [];
  let bold = false;
  for (let part of s.replace(/\\\$/g, "\u0001").split(/(\$[^$]+\$)/g)) { // \$ is a dollar sign
    if (!part) continue;
    const isMath = part[0] === "$" && part.length > 2;
    if (!isMath && part.includes("$")) problems.push(where + ": stray $ in: " + s.slice(0, 120));
    part = part.replace(/\u0001/g, isMath ? "\\$" : "$");
    if (isMath) { out.push({ k: "math", latex: math(part.slice(1, -1), false) }); continue; }
    part.split("**").forEach((t, i) => {
      if (i) bold = !bold;
      t.split(/(\*[^*]+\*)/).forEach((w) => {
        if (!w) return;
        const r = { k: "text", v: w };
        if (/^\*[^*]+\*$/.test(w)) { r.v = w.slice(1, -1); r.i = 1; }
        if (bold) r.b = 1;
        out.push(r);
      });
    });
  }
  if (bold) problems.push(where + ": unclosed ** in: " + s.slice(0, 120));
  return out;
}

// titles stay plain strings; the pages typeset any $...$ in them
function title(s) { (s.match(/\$[^$]+\$/g) || []).forEach((x) => math(x.slice(1, -1), false)); return s; }

const CARD = { example: 1, problem: 1, exam: 1 };
const TIER = { B: "Basic", U: "Undergraduate", G: "Graduate" };
function parse(num, text) {
  const ch = { num, sections: [] };
  let sec = null, box = null, sol = false;
  const add = (b) => {
    if (!sec && !box) { sec = { num: num + ".0", title: "Overview", blocks: [] }; ch.sections.push(sec); }
    if (!box) { sec.blocks.push(b); return; }
    if (CARD[box.type] && !sol) {
      if (b.type === "para" && !box.statement.length && !box.children.length) { box.statement = b.runs; return; }
      box.leadCount++;
    } else if (!sol && b.type === "para" && !box.runs && !box.children.length && !CARD[box.type]) { box.runs = b.runs; return; }
    box.children.push(b);
  };
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    where = `${num}.md:${i + 1}`;
    let m;
    if (!l || l.startsWith("%")) continue;
    if (l.startsWith("~ ")) { const b = { type: "intuition", runs: inline(l.slice(2)) }; box = null; if (sec) add(b); else ch.intuitionBox = b; continue; }
    if ((m = /^# (\S+) (.+)$/.exec(l))) { box = null; sec = { num: m[1], title: title(m[2]), blocks: [] }; ch.sections.push(sec); continue; }
    if (l === "[/]") { box = null; continue; }
    if (l === "[why]") { box = ch.introBox = { type: "why", runs: null, children: [] }; sol = false; continue; }
    if (l === "[symbols]") {
      const rows = [];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) { where = `${num}.md:${++i + 1}`; rows.push(cells(lines[i].trim())); }
      rows.forEach((r, k) => { if (r.length !== rows[0].length) problems.push(`${num}.md: symbol row ${k} has ${r.length} cells`); });
      ch.symbolTable = { columns: rows[0], rows: rows.slice(1).map((r) => r.map(inline)) }; box = null; continue;
    }
    if ((m = /^\[thm ([\w.]+)\]\s*(.*)$/.exec(l))) { box = null; const b = { type: "theorem", num: m[1], title: title(m[2]), children: [] }; add(b); box = b; sol = true; continue; }
    if ((m = /^\[proof\]\s*(.*)$/.exec(l))) { const t = box && box.type === "proof" ? box.up : box; box = null; const b = { type: "proof", title: title(m[1]), children: [] }; if (t && t.type === "theorem") { t.children.push(b); Object.defineProperty(b, "up", { value: t }); } else add(b); box = b; sol = true; continue; }
    if (l === "[/proof]") { box = box && box.up || null; continue; }
    if ((m = /^\[walk\]\s*(.*)$/.exec(l))) { box = null; const b = { type: "walkthrough", title: title(m[1]), children: [] }; add(b); box = b; sol = true; continue; }
    if ((m = /^\[tier\]\s*(.*)$/.exec(l))) { box = null; add({ type: "tier", title: title(m[1]) }); continue; }
    if (l === "=>") { if (!box) problems.push(where + ": => outside a box"); sol = true; continue; }
    if ((m = /^\[(law|pit|sum|app)\]\s*(.*)$/.exec(l))) { box = null; const b = { type: { law: "law", pit: "pitfall", sum: "summary", app: "application" }[m[1]], title: m[2], children: [] }; add(b); box = b; sol = false; continue; }
    if ((m = /^\[(ex|prob|exam) ([\w.]+)(?: ([BUG]))?\]\s*(.*)$/.exec(l))) {
      box = null;
      const b = { type: { ex: "example", prob: "problem", exam: "exam" }[m[1]], num: m[2], title: "", statement: [], children: [], leadCount: 0 };
      if (m[3]) b.tier = TIER[m[3]];
      add(b); box = b; sol = false;
      if (m[1] !== "prob" || titled) b.title = title(m[4]); else if (m[4]) b.statement = inline(m[4]);
      continue;
    }
    if ((m = /^\[fig ([\w.]+)\]$/.exec(l))) { box = null; const f = figures.find((x) => x.num === m[1]); if (!f) problems.push(where + ": no figure " + m[1]); else add({ type: "figure", num: f.num, file: f.file, panels: f.panels.map(inline) }); continue; }
    if ((m = /^\[table\]\s*(.*)$/.exec(l))) {
      const rows = [];
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) { where = `${num}.md:${++i + 1}`; rows.push(cells(lines[i].trim())); }
      const w = rows[0].length;
      rows.forEach((r, k) => { if (r.length !== w) problems.push(`${num}.md: table row ${k} has ${r.length} cells, header has ${w}`); });
      add({ type: "table", caption: inline(m[1]), headers: rows[0].map(inline), rows: rows.slice(1).map((r) => r.map(inline)) });
      continue;
    }
    if (l.startsWith("[")) { if (/^\[\w+( |\])/.test(l)) problems.push(where + ": unknown tag " + l.slice(0, 40)); }
    if ((m = /^\$\$(.+)\$\$\s*(?:\(([\w.]+)\))?$/.exec(l))) { add({ type: "display", runs: [{ k: "math", latex: math(m[1] + (m[2] ? ` \\tag{${m[2]}}` : ""), true) }] }); continue; }
    if (l.startsWith("- ")) { add({ type: "bullet", runs: inline(l.slice(2)) }); continue; }
    if ((m = /^(\d+\.|\([a-z0-9]+\)) (.+)$/.exec(l))) { add({ type: "number", n: m[1], runs: inline(m[2]) }); continue; }
    add({ type: "para", runs: inline(l) });
  }
  return ch;
}
// split a table row on | but not inside $...$
function cells(l) {
  const out = [""]; let d = false;
  for (const c of l.replace(/^\|/, "").replace(/\|$/, "")) { if (c === "$") d = !d; if (c === "|" && !d) out.push(""); else out[out.length - 1] += c; }
  return out.map((s) => s.trim());
}
return { parse, inline, math, cells, title, problems, at: (w) => { where = w; }, count: () => nMath };
}
