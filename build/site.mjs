#!/usr/bin/env node
/* Writes the ten HTML pages, the search index and the sitemap.
 *
 *   node build/site.mjs
 *
 * Page text lives here and chapter content in assets/data. Nothing here
 * needs npm. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { thumbs } from "./thumbs.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const write = (f, s) => { fs.writeFileSync(path.join(ROOT, f), s); console.log("wrote", f, (s.length / 1024).toFixed(0) + " KB"); };
const box = { window: {} };
vm.createContext(box);
for (const f of ["treatise", "glossary", "curriculum", "physics-treatise", "physics-glossary"]) vm.runInContext(read(`assets/data/${f}.js`), box);
const { TREATISE: MT, GLOSSARY, CURRICULUM, PHYSICS_TREATISE: PT, PHYSICS_GLOSSARY: PG } = box.window;

const SITE = "https://pratyush-n.github.io/education-should-be-free/";
const CHAI = "https://www.buymeachai.in/pratyush";
const MATH_PDF = "assets/pdf/TheUnabridgedEncyclopediaofMathematics.pdf";
const PHYS_PDF = "assets/pdf/TheCompleteCompendiumofPhysicsZerotoHero.pdf";

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tex = (s) => String(s || "").split(/(\$[^$]+\$)/g).map((p) => p.length > 2 && p[0] === "$" ? `<span class="mx" data-tex="${esc(p.slice(1, -1))}"></span>` : esc(p)).join("");
const runs = (rs) => (rs || []).map((r) => r.k === "math" ? `<span class="mx" data-tex="${esc(r.latex)}"></span>` : r.b ? `<strong>${esc(r.v)}</strong>` : esc(r.v)).join("");
const mb = (f) => (fs.statSync(path.join(ROOT, f)).size / 1048576).toFixed(1) + " MB";
const chLabel = (n) => typeof n === "number" ? "Chapter " + n : "Appendix " + n;
const secId = (ch, sec) => `ch${ch}-${String(sec).replace(/\./g, "-")}`;

/* ------------------------------------------------------------ counting */
const count = (T, types) => T.chapters.filter((c) => c.num !== "A").reduce((a, c) => a + c.sections.reduce((b, s) => b + s.blocks.filter((x) => types.includes(x.type)).length, 0), 0);
const N = {
  mCh: MT.chapters.length,
  mWorked: count(MT, ["example", "problem", "exam"]),
  mThm: count(MT, ["theorem"]),
  mFig: count(MT, ["figure"]),
  pCh: PT.chapters.filter((c) => typeof c.num === "number").length,
  pEx: count(PT, ["example"]),
  pProb: count(PT, ["problem"]),
  pFig: count(PT, ["figure"]),
  mPages: MT.meta.stats.pages, pPages: PT.meta.stats.pages,
  videos: CURRICULUM.stages.reduce((a, t) => a + t.subtopics.reduce((x, u) => x + u.lectures.length + u.practice.length, 0), 0)
};

/* --------------------------------------------------------------- shell */
const SUBNAV = {
  math: [["mathematics.html", "Contents"], ["reader.html", "Read"], ["lab.html", "Lab"], ["curriculum.html", "Videos"], ["glossary.html", "Glossary and formulas"]],
  phys: [["physics.html", "Contents"], ["physics-reader.html", "Read"], ["physics-lab.html", "Lab"], ["physics-glossary.html", "Reference tables"]]
};
const PDF = { math: MATH_PDF, phys: PHYS_PDF };
/* build/pdf.py notes which text it printed. Say so when the text has moved on. */
for (const b of ["mathematics", "physics"]) {
  const dir = path.join(ROOT, "content", b), h = crypto.createHash("sha256");
  fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort().forEach((f) => h.update(fs.readFileSync(path.join(dir, f))));
  if (h.digest("hex").slice(0, 16) !== JSON.parse(fs.readFileSync(path.join(dir, "pdf.json"), "utf8")).source) console.warn(`NOTE: the ${b} text has changed since its PDF was made. Run: python3 build/pdf.py ${b}`);
}

function page(o) {
  const url = SITE + (o.file === "index.html" ? "" : o.file);
  const ld = o.book ? {
    "@context": "https://schema.org", "@type": "Book", name: o.book === "math" ? "Mathematics" : "Physics", url, inLanguage: "en", isAccessibleForFree: true,
    numberOfPages: o.book === "math" ? N.mPages : N.pPages, description: o.desc, isPartOf: { "@type": "WebSite", name: "Education Should Be Free", url: SITE }
  } : { "@context": "https://schema.org", "@type": "WebSite", name: "Education Should Be Free", url, description: o.desc, inLanguage: "en" };
  const main = [["mathematics.html", "Mathematics", "math"], ["physics.html", "Physics", "phys"]];
  const links = main.map(([h, t, b]) => `<a href="${h}"${o.book === b ? ' aria-current="true"' : ""}>${t}</a>`).join("") + `<a href="index.html#labs">Labs</a>`;
  const sub = o.book ? `
<nav class="subnav" aria-label="${o.book === "math" ? "Mathematics" : "Physics"}">
  <div class="subnav-in">${o.reader ? `<button type="button" id="tocToggle" aria-controls="toc" aria-expanded="false" class="only-small">Chapters</button>` : ""}${SUBNAV[o.book].map(([h, t]) => `<a href="${h}"${h === o.file ? ' aria-current="page"' : ""}>${t}</a>`).join("")}<a class="push" href="${PDF[o.book]}" download>PDF</a></div>
</nav>` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="theme-color" content="#ffffff">
<meta name="google-site-verification" content="Qxw7-5E0NWfpiy3Khxi-ZcYpWDLisx03MhShbDnhLH8">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Education Should Be Free">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}assets/img/share.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>(function(){try{var t=localStorage.getItem("mathematica:theme")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)})()</script>
<link rel="preload" href="assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/newcm-book.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/katex/katex.min.css">
<link rel="stylesheet" href="assets/css/site.css">
<link rel="icon" href="assets/img/icon.svg" type="image/svg+xml">
</head>
<body class="${[o.book || "home", o.cls].filter(Boolean).join(" ")}">
<a class="skip" href="#main">Skip to the content</a>
<header class="nav">
  <div class="nav-in">
    <a class="brand" href="index.html">Education Should Be Free</a>
    <nav class="nav-links" aria-label="Site">${links}</nav>
    <div class="nav-tools">
      <button class="tool search-btn" type="button" data-search-open aria-label="Search both books"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span>Search</span><kbd>/</kbd></button>
      <button class="tool" type="button" data-theme-toggle aria-label="Switch theme"></button>
      <button class="tool menu-btn" type="button" data-menu-open aria-expanded="false" aria-controls="tray">Menu</button>
    </div>
  </div>
</header>${sub}
<div class="tray" id="tray">
  <div class="tray-top"><a class="brand" href="index.html">Education Should Be Free</a><button class="tool" type="button" data-menu-close>Close</button></div>
  <a href="mathematics.html">Mathematics</a>
  ${SUBNAV.math.slice(1).map(([h, t]) => `<a class="minor" href="${h}">${t}</a>`).join("")}
  <a href="physics.html">Physics</a>
  ${SUBNAV.phys.slice(1).map(([h, t]) => `<a class="minor" href="${h}">${t}</a>`).join("")}
</div>
<main id="main">
${o.body}
</main>
${o.noFooter ? "" : footer()}
<script src="assets/katex/katex.min.js"></script>
${(o.data || []).map((d) => `<script src="assets/data/${d}.js"></script>\n`).join("")}<script src="assets/js/app.js"></script>
${(o.js || []).map((d) => `<script src="assets/js/${d}.js"></script>`).join("\n")}
</body>
</html>
`;
}

function footer() {
  return `<footer class="footer">
  <div class="wrap foot">
    <div>
      <p class="chai">If a chapter helped you, you can <a class="link math" href="${CHAI}" target="_blank" rel="noopener noreferrer">buy Pratyush a chai</a>. The books stay free either way.</p>
      <small>No accounts, no ads, no tracking. The code is <a class="link math" href="https://github.com/pratyush-n/education-should-be-free">on GitHub</a> under the MIT license.</small>
    </div>
    <div><h2>Mathematics</h2><ul>${SUBNAV.math.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}<li><a href="${MATH_PDF}" download>PDF, ${N.mPages} pages</a></li></ul></div>
    <div><h2>Physics</h2><ul>${SUBNAV.phys.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}<li><a href="${PHYS_PDF}" download>PDF, ${N.pPages} pages</a></li></ul></div>
  </div>
</footer>`;
}

/* ------------------------------------------------------------ contents */
const byNum = (T, n) => T.chapters.find((c) => c.num === n);
const readHref = { math: "reader.html#ch", phys: "physics-reader.html#ch" };
const tocRow = (b, c) => `<a class="toc-row" data-book="${b}" data-ch="${c.num}" href="${readHref[b]}${c.num}"><span class="n">${c.num}</span><span>${tex(c.title)}</span></a>`;
const tocPart = (b, p, T, may) => `<div class="toc-part${may ? " may-break" : ""}"><h3><b>${p.roman}</b>${esc(p.name)}</h3>${p.chapters.map((n) => tocRow(b, byNum(T, n))).join("")}</div>`;
const appendices = PT.chapters.filter((c) => typeof c.num === "string");

const LABS = {
  math: [["plot", "Function plotter"], ["riemann", "Riemann sums"], ["descent", "Gradient descent"], ["option", "Black–Scholes"], ["prob", "Central limit theorem"], ["linalg", "2×2 matrices and SVD"], ["fourier", "Fourier epicycles"], ["gbm", "Random price paths"]],
  phys: [["projectile", "Projectiles with drag"], ["orbits", "Orbits and precession"], ["oscillator", "Damped oscillator"], ["optics", "Double slit"], ["fields", "Electric fields"], ["relativity", "Spacetime diagrams"], ["quantum", "Quantum states"], ["thermo", "Heat and speeds"]]
};
const tiles = (b) => `<div class="tiles ${b}">${LABS[b].map(([id, name]) => `<a class="tile" href="${b === "math" ? "lab" : "physics-lab"}.html#${id}"><svg viewBox="0 0 100 100" aria-hidden="true">${thumbs[id]()}</svg><strong>${name}</strong></a>`).join("")}</div>`;

const home = `<div class="wrap opening"><h1>Education should be&nbsp;free.</h1></div>
<div class="covers">
  <section class="cover math">
    <canvas id="coverMath" role="img" aria-label="Level curves of the modulus of a polynomial with four roots"></canvas>
    <p class="cover-note">Level curves of a polynomial. Drag a root.</p>
    <div class="cover-text on-field"><h2><span>Mathematics</span></h2><p class="cover-line"><span>${N.mCh} chapters, from fractions to Gödel</span></p><a class="btn" href="mathematics.html">Open the book</a></div>
  </section>
  <section class="cover phys">
    <canvas id="coverPhys" role="img" aria-label="Electric field lines of three point charges"></canvas>
    <p class="cover-note">Electric field of three charges. Drag one.</p>
    <div class="cover-text on-field"><h2><span>Physics</span></h2><p class="cover-line"><span>${N.pCh} chapters, from units to quantum gravity</span></p><a class="btn" href="physics.html">Open the book</a></div>
  </section>
</div>
<div class="wrap about">
  <p>These are two complete textbooks. Each one starts where a beginner starts, with arithmetic or with units, and carries on in the same voice until it reaches graduate work. Read them here in the browser, or download the PDFs and keep them. The PDFs have the same text and figures, with the solutions collected at the back. Nothing is for sale and there is no account to make.</p>
  <div class="about-side"><div class="resume" id="resume" hidden></div>
    <div><a class="take-row math" href="${MATH_PDF}" download><b>Mathematics, PDF</b><span>${N.mPages} pages, ${mb(MATH_PDF)}</span></a>
    <a class="take-row phys" href="${PHYS_PDF}" download><b>Physics, PDF</b><span>${N.pPages} pages, ${mb(PHYS_PDF)}</span></a></div>
    <p class="sub">Planned next: computer science, chemistry, biology and neuroscience, economics, electrical and aerospace engineering, and philosophy of science.</p></div>
</div>
<section class="section" id="contents">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Contents</h2></div>
    <div class="shelf">
      <div class="math"><h3 class="h3 shelf-h">Mathematics</h3>${MT.volumes.map((v) => tocPart("math", v, MT)).join("")}</div>
      <div class="phys"><h3 class="h3 shelf-h">Physics</h3><div class="shelf-2">${PT.parts.map((v) => tocPart("phys", v, PT)).join("")}<div class="toc-part"><h3>Appendices</h3>${appendices.map((c) => tocRow("phys", { num: c.num, title: c.title.replace(/^Appendix [AB]:\s*/, "") })).join("")}</div></div></div>
    </div>
  </div>
</section>
<section class="section" id="labs">
  <div class="wrap">
    <div class="section-head"><h2 class="h2">Labs</h2><p class="sub">Sixteen instruments that run in the browser. Move a slider and watch what the equation does.</p></div>
  </div>
  ${tiles("math")}${tiles("phys")}
</section>`;

/* -------------------------------------------------------- subject pages */
function figures(T) {
  const out = [];
  T.chapters.forEach((c) => c.sections.forEach((s) => s.blocks.forEach((b) => { if (b.type === "figure") out.push({ b, c, s }); })));
  return out;
}
const chRow = (book, c) => {
  const k = c.sections.reduce((a, s) => a + s.blocks.filter((b) => ["example", "problem", "exam"].includes(b.type)).length, 0);
  return `<a class="ch-row" data-book="${book}" data-ch="${c.num}" href="${readHref[book]}${c.num}"><span class="n">${c.num}</span><span>${tex(c.title.replace(/^Appendix [AB]:\s*/, ""))}</span><span class="m">${k > 1 ? k + " problems" : ""}</span></a>`;
};
function bookPage(b) {
  const T = b === "math" ? MT : PT, parts = b === "math" ? MT.volumes : PT.parts, word = b === "math" ? "Volume" : "Part";
  const surf = b === "math"
    ? [["modulus", "|z² + 1|"], ["saddle", "Saddle"], ["normal", "Normal density"], ["loss", "Loss surface"], ["enneper", "Enneper’s surface"]]
    : [["hole", "Black hole"], ["wells", "Gravity wells"], ["slits", "Two-slit waves"], ["orbital", "3d orbital"], ["higgs", "Higgs potential"]];
  const lead = b === "math"
    ? `Five volumes, ${N.mCh} chapters. It opens with fractions and the order of operations. It ends with algebraic topology, Gödel’s theorems, and the mathematics inside transformers and option pricing. All ${N.mWorked} examples and problems are worked in full.`
    : `Sixteen parts, ${N.pCh} chapters. It opens with units and free-body diagrams. It ends with Kerr black holes, quantum field theory and the Standard Model. There are ${N.pEx} worked examples and ${N.pProb} graded problems, with solutions.`;
  const first = b === "math" ? "0" : "1";
  const plates = figures(T);
  return `<section class="masthead"><div class="wrap masthead-in on-field">
  <div class="masthead-text"><h1>${b === "math" ? "Mathematics" : "Physics"}</h1>
    <div><p class="lead">${lead}</p>
    <div class="actions"><a class="btn" id="startBtn" data-book="${b}" href="${readHref[b]}${first}">Start at chapter ${first}</a><a class="btn is-quiet" href="${PDF[b]}" download>PDF, ${b === "math" ? N.mPages : N.pPages} pages</a></div></div></div>
  <div class="model"><canvas id="model" role="img" aria-label="A surface drawn as a wire mesh. Drag to turn it."></canvas>
    <div class="model-bar" role="group" aria-label="Choose a surface">${surf.map(([id, t], i) => `<button type="button" data-surface="${id}" aria-pressed="${i === 0}">${t}</button>`).join("")}</div></div>
</div></section>
<section class="section" id="contents" style="border-top:0"><div class="wrap">
  <div class="section-head"><h2 class="h2">Contents</h2></div>
  ${parts.map((p) => `<div class="vol" id="part-${p.id}"><div class="vol-side"><p class="kick"><b>${word} ${p.roman}</b></p><h3>${esc(p.name)}</h3></div><div>${p.chapters.map((n) => chRow(b, byNum(T, n))).join("")}</div></div>`).join("")}
  ${b === "phys" ? `<div class="vol" id="appendices"><div class="vol-side"><p class="kick"><b>Appendices</b></p><h3>Solutions and constants</h3></div><div>${appendices.map((c) => chRow("phys", c)).join("")}</div></div>` : ""}
</div></section>
<section class="section" id="labs"><div class="wrap"><div class="section-head"><h2 class="h2">Lab</h2><p class="sub">Eight instruments that go with the ${b === "math" ? "mathematics" : "physics"} chapters.</p></div></div>${tiles(b)}</section>
<section class="section" id="plates"><div class="wrap">
  <div class="section-head"><h2 class="h2">Figures</h2><p class="sub">All ${plates.length} figures from the book, panel by panel. Select one to see it large, with its caption.</p></div>
  <div class="plates">${plates.map(({ b: f }) => f.panels.map((c, i) => { const n = "Figure " + esc(f.num) + "abc"[i], src = `assets/img/fig/${f.file}${"abc"[i]}.svg`; return `<button class="plate" type="button" data-plate="${src}" data-title="${n}" aria-label="${n}"><img loading="lazy" src="${src}" width="288" height="220" alt=""><span class="no">${n}</span><span class="cap" hidden>${runs(c)}</span></button>`; }).join("")).join("")}</div>
</div></section>`;
}

/* ------------------------------------------------------------- readers */
const readerBody = `<div class="reader">
  <nav class="side" id="toc" aria-label="Chapters">
    <input type="search" id="tocFilter" placeholder="Find a chapter" aria-label="Find a chapter" autocomplete="off">
    <p class="side-note" id="tocProgress"></p>
    <div id="tocNav"></div>
  </nav>
  <article class="page"><div class="chapter" id="content" aria-live="off"></div></article>
</div>`;

/* ---------------------------------------------------------------- labs */
const labPage = (b) => `<div class="wrap">
  <div class="labhead"><h1>${b === "math" ? "Mathematics lab" : "Physics lab"}</h1></div>
  <div class="tabs" id="labTabs" role="tablist" aria-label="Instruments"></div>
  <div class="lab" id="lab"></div>
  <noscript><p>The lab needs JavaScript. The books do not need the lab.</p></noscript>
</div>`;

/* ------------------------------------------------- glossary and videos */
const tabbar = (attr, tabs, search) => `<div class="toolbar" role="group">${tabs.map(([k, t], i) => `<button class="tab chip-tab${i ? "" : " on"}" type="button" ${attr}="${k}" aria-pressed="${!i}">${t}</button>`).join("")}<input type="search" id="${search[0]}" class="g-search" placeholder="${search[1]}" aria-label="${search[1]}" autocomplete="off"></div>`;
const nTheorems = N.mThm;
const glossary = `<div class="wrap"><div class="pagehead"><h1>Glossary and formulas</h1><p class="sub">${GLOSSARY.core.length} definitions, ${GLOSSARY.formulas.length} formulas and all ${nTheorems} theorems in the mathematics book, each linked to the chapter it comes from.</p></div>
${tabbar("data-mode", [["terms", "Definitions"], ["formulas", "Formulas"], ["theorems", "Theorems"]], ["gSearch", "Filter this page"])}
<div id="gTerms"></div><div id="gFormulas" class="hide"></div><div id="gTheorems" class="hide"></div></div><div style="height:70px"></div>`;
const curriculum = `<div class="wrap"><div class="pagehead"><h1>Videos</h1><p class="sub">${N.videos} lectures on YouTube, arranged in seven stages to go with the mathematics book. For each topic, watch the lecture first and then the worked problems.</p><div id="currProgress"></div></div>
${tabbar("data-stage", [["all", "All stages"], ["1", "1 Trigonometry"], ["2", "2 Algebra"], ["3", "3 Calculus"], ["4", "4 Linear algebra"], ["5", "5 Probability"], ["6", "6 Optimization"], ["7", "7 Finance"], ["8", "Uses"]], ["cSearch", "Filter videos"]).replace('class="toolbar"', 'class="toolbar" id="stageFilters"')}
<div id="currStages"></div><div id="currSynthesis"></div></div><div style="height:70px"></div>`;
const physGloss = `<div class="wrap"><div class="pagehead"><h1>Reference tables</h1><p class="sub">Definitions, formulas, physical constants, important experiments and a study plan, collected from the physics book.</p></div>
${tabbar("data-pg-mode", [["concepts", "Definitions"], ["formulas", "Formulas"], ["constants", "Constants and operators"], ["experiments", "Experiments"], ["roadmap", "Study plan"]], ["pgSearch", "Filter this page"]).replace('class="toolbar"', 'class="toolbar" id="pgModeTabs"')}
<div id="pgConcepts"></div><div id="pgFormulas" class="hide"></div><div id="pgConstants" class="hide"></div><div id="pgExperiments" class="hide"></div><div id="pgRoadmap" class="hide"></div></div><div style="height:70px"></div>`;

/* --------------------------------------------------------------- write */
const P = [
  { file: "index.html", title: "Education Should Be Free: complete mathematics and physics textbooks", desc: `Two complete, free textbooks: mathematics (${N.mCh} chapters) and physics (${N.pCh} chapters), from the very beginning to graduate level, with worked solutions, 16 interactive labs and offline PDFs.`, body: home, js: ["covers", "home"] },
  { file: "mathematics.html", book: "math", title: "Mathematics: a free textbook from fractions to Gödel | Education Should Be Free", desc: `A free mathematics textbook in five volumes and ${N.mCh} chapters, from fractions to algebraic topology, with ${N.mWorked} fully worked examples and problems.`, body: bookPage("math"), js: ["surface", "home"] },
  { file: "physics.html", book: "phys", title: "Physics: a free textbook from units to quantum gravity | Education Should Be Free", desc: `A free physics textbook in sixteen parts and ${N.pCh} chapters, from units and free-body diagrams to general relativity and quantum field theory, with worked solutions and a ${N.pPages}-page PDF.`, body: bookPage("phys"), js: ["surface", "home"] },
  { file: "reader.html", book: "math", reader: true, cls: "is-reader", title: "Read Mathematics | Education Should Be Free", desc: `Read all ${N.mCh} chapters of the free mathematics textbook online: definitions, proofs, worked examples and graded problems with solutions.`, body: readerBody, data: ["treatise"], js: ["reader"], noFooter: true },
  { file: "physics-reader.html", book: "phys", reader: true, cls: "is-reader", title: "Read Physics | Education Should Be Free", desc: `Read all ${N.pCh} chapters of the free physics textbook online: laws, derivations, worked examples and graded problems with solutions.`, body: readerBody, data: ["physics-treatise"], js: ["reader"], noFooter: true },
  { file: "lab.html", book: "math", title: "Mathematics lab: eight interactive instruments | Education Should Be Free", desc: "Plot functions, sum Riemann rectangles, race optimizers, price options, test the central limit theorem, decompose matrices and build Fourier series in the browser.", body: labPage("math"), js: ["expr", "lab-kit", "lab"] },
  { file: "physics-lab.html", book: "phys", title: "Physics lab: eight interactive instruments | Education Should Be Free", desc: "Simulate projectiles with drag, relativistic orbits, damped oscillators, double-slit interference, electric fields, Lorentz boosts, quantum states and heat engines in the browser.", body: labPage("phys"), js: ["lab-kit", "physics-lab"] },
  { file: "curriculum.html", book: "math", title: "Mathematics video lectures in seven stages | Education Should Be Free", desc: `${N.videos} YouTube lectures arranged in seven stages, from trigonometry to stochastic calculus, matched to the chapters of the free mathematics textbook.`, body: curriculum, data: ["curriculum"], js: ["curriculum"] },
  { file: "glossary.html", book: "math", title: "Mathematics glossary, formulas and theorems | Education Should Be Free", desc: `${GLOSSARY.core.length} definitions, ${GLOSSARY.formulas.length} formulas and ${nTheorems} theorems, each linked to its chapter in the free mathematics textbook.`, body: glossary, data: ["theorems", "glossary"], js: ["glossary"] },
  { file: "physics-glossary.html", book: "phys", title: "Physics formulas, constants and experiments | Education Should Be Free", desc: "Physics definitions, formulas, CODATA constants, vector operators, important experiments and a study plan from the free physics textbook.", body: physGloss, data: ["physics-glossary"], js: ["physics-glossary"] }
];
P.forEach((o) => write(o.file, page(o)));

/* The glossary page only needs theorem titles, not the 1.6 MB book. */
const thm = [];
MT.chapters.forEach((c) => c.sections.forEach((s) => s.blocks.forEach((b) => { if (b.type === "theorem") thm.push({ ch: c.num, chTitle: c.title, sec: s.num, num: b.num, title: b.title }); })));
write("assets/data/theorems.js", "window.THEOREMS = " + JSON.stringify(thm) + ";\n");

/* -------------------------------------------------------- search index */
// Text keeps its formulas as $TeX$; the search dialog typesets them. A dollar
// that means money becomes U+E000 so the two cannot be confused.
const text = (x) => (typeof x === "string" ? x : (x || []).map((r) => r.k === "math" ? `$${r.latex.trim().replace(/\\\$/g, "\\char36 ")}$` : (r.v || "").replace(/\$/g, "\uE000")).join("")).replace(/\s+/g, " ").trim();
// Cut near n visible characters, between words and never inside a formula.
const cut = (s, n = 150) => {
  let out = "", len = 0;
  for (const p of s.match(/\$[^$]+\$[^\s$]*|[^\s$]+/g) || []) {
    const w = p[0] === "$" ? p.replace(/\\[a-zA-Z]+/g, "x").replace(/[{}$^_\s]/g, "").length : p.length;
    if (len && len + w > n) return out.trimEnd().replace(/[,;:]$/, "") + "…";
    const at = s.indexOf(p, out.length); out = s.slice(0, at + p.length); len += w + 1;
  }
  return out;
};
const idx = [];
const KIND = { theorem: "Theorem", example: "Example", problem: "Problem", exam: "Exam problem", law: "Law" };
for (const [bk, T, href] of [["m", MT, "reader.html"], ["p", PT, "physics-reader.html"]]) {
  T.chapters.forEach((c) => {
    const intro = c.intuitionBox || (c.introBox && c.introBox.runs ? c.introBox : null);
    idx.push([bk, chLabel(c.num), text(c.title.replace(/^Appendix [AB]:\s*/, "")), `${href}#ch${c.num}`, cut(intro ? text(intro.runs) : "")]);
    c.sections.forEach((s) => {
      if (/^(Worked Examples|Problems|Examples and Problems|Graded P.*)$/i.test(s.title)) { /* the cards below cover these */ }
      else { const first = s.blocks.find((b) => ["intuition", "para"].includes(b.type)); idx.push([bk, `Section ${s.num}`, text(s.title), `${href}#${secId(c.num, s.num)}`, cut(first ? text(first.runs) : "")]); }
      s.blocks.forEach((b) => {
        if (!KIND[b.type] || c.num === "A") return; /* the appendix repeats the chapters' problems */
        const body = cut(text((b.statement && b.statement.length) ? b.statement : b.runs), 130);
        if (!b.title && !body) return;
        idx.push([bk, `${KIND[b.type]}${b.num ? " " + b.num : ""}`, text(b.title) || cut(text((b.statement && b.statement.length) ? b.statement : b.runs), 110), `${href}#${b.num ? `ch${c.num}-${b.type}-${String(b.num).replace(/\./g, "-")}` : secId(c.num, s.num)}`, body]);
      });
    });
  });
}
LABS.math.forEach(([id, t]) => idx.push(["m", "Lab", t, `lab.html#${id}`, ""]));
LABS.phys.forEach(([id, t]) => idx.push(["p", "Lab", t, `physics-lab.html#${id}`, ""]));
GLOSSARY.core.forEach((g) => idx.push(["m", "Definition", text(g.t), g.ch != null ? `reader.html#ch${g.ch}` : "glossary.html", cut(text(g.d))]));
PG.concepts.forEach((g) => idx.push(["p", "Definition", text(g.t), `physics-reader.html#ch${g.ch}`, cut(text(g.runs))]));
for (const e of idx) for (const t of [e[2], e[4]]) if ((t.split("$").length - 1) % 2) throw new Error("search index: unpaired $ in " + e[3] + ": " + t);
write("assets/data/search-index.js", "window.SEARCH_INDEX = " + JSON.stringify(idx).replace(/\],\[/g, "],\n[") + ";\n");

write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${P.map((o) => `  <url><loc>${SITE}${o.file === "index.html" ? "" : o.file}</loc><priority>${o.file === "index.html" ? "1.0" : o.file.match(/^(mathematics|physics)\.html/) ? "0.9" : "0.7"}</priority></url>`).join("\n")}\n</urlset>\n`);
console.log(N);
