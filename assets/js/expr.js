// free signals: https://194-242-56-10.sslip.io/m/gh
/* =======================================================================
   A small expression engine for the labs: parse, evaluate, differentiate,
   and print as LaTeX.
   ======================================================================= */
(function (global) {
  "use strict";

  /* ------------------------------------------------------------- lexer */
  const FUNCS = {
    sin: 1, cos: 1, tan: 1, asin: 1, acos: 1, atan: 1,
    exp: 1, log: 1, ln: 1, sqrt: 1, abs: 1, sign: 1,
    floor: 1, ceil: 1, round: 1, min: 2, max: 2, pow: 2
  };
  const CONSTS = { pi: Math.PI, e: Math.E, tau: Math.PI * 2 };

  function lex(src) {
    const toks = [];
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (/[0-9.]/.test(c)) {
        let j = i;
        while (j < src.length && /[0-9.]/.test(src[j])) j++;
        toks.push({ t: "num", v: parseFloat(src.slice(i, j)) });
        i = j; continue;
      }
      if (/[a-zA-Z]/.test(c)) {
        let j = i;
        while (j < src.length && /[a-zA-Z]/.test(src[j])) j++;
        toks.push({ t: "id", v: src.slice(i, j) });
        i = j; continue;
      }
      if ("+-*/^(),".indexOf(c) >= 0) { toks.push({ t: c }); i++; continue; }
      throw new Error("Unexpected character “" + c + "”");
    }
    return toks;
  }

  /* ------------------------------------------------------------ parser */
  function parse(src) {
    const toks = lex(src);
    let p = 0;
    const peek = () => toks[p];
    const eat = (t) => {
      if (toks[p] && toks[p].t === t) { p++; return true; }
      return false;
    };

    function parseExpr() { return parseAdd(); }

    function parseAdd() {
      let left = parseMul();
      for (;;) {
        if (eat("+")) left = { k: "add", a: left, b: parseMul() };
        else if (eat("-")) left = { k: "sub", a: left, b: parseMul() };
        else return left;
      }
    }

    function parseMul() {
      let left = parseUnary();
      for (;;) {
        if (eat("*")) left = { k: "mul", a: left, b: parseUnary() };
        else if (eat("/")) left = { k: "div", a: left, b: parseUnary() };
        else if (peek() && (peek().t === "num" || peek().t === "id" ||
               peek().t === "(")) {
          left = { k: "mul", a: left, b: parseUnary() };   // implicit
        } else return left;
      }
    }

    function parseUnary() {
      if (eat("-")) return { k: "neg", a: parseUnary() };
      if (eat("+")) return parseUnary();
      return parsePow();
    }

    function parsePow() {
      const base = parseAtom();
      if (eat("^")) return { k: "pow", a: base, b: parseUnary() };
      return base;
    }

    function parseAtom() {
      const t = peek();
      if (!t) throw new Error("Unexpected end of expression");
      if (t.t === "num") { p++; return { k: "num", v: t.v }; }
      if (t.t === "(") {
        p++;
        const e = parseExpr();
        if (!eat(")")) throw new Error("Missing closing parenthesis");
        return e;
      }
      if (t.t === "id") {
        p++;
        const name = t.v;
        if (FUNCS[name] === 2) {
          if (!eat("(")) throw new Error(name + " needs two arguments");
          const a = parseExpr();
          if (!eat(",")) throw new Error(name + " needs two arguments");
          const b = parseExpr();
          if (!eat(")")) throw new Error("Missing closing parenthesis");
          return { k: "fn", name: name, args: [a, b] };
        }
        if (FUNCS[name]) {
          if (!eat("(")) throw new Error(name + " needs an argument");
          const a = parseExpr();
          if (!eat(")")) throw new Error("Missing closing parenthesis");
          return { k: "fn", name: name, args: [a] };
        }
        if (name in CONSTS) return { k: "num", v: CONSTS[name] };
        if (name === "x") return { k: "var" };
        throw new Error("Unknown name “" + name + "”");
      }
      throw new Error("Unexpected token “" + t.t + "”");
    }

    const ast = parseExpr();
    if (p < toks.length) throw new Error("Unexpected trailing input");
    return ast;
  }

  /* ---------------------------------------------------------- evaluate */
  function evaluate(node, x) {
    switch (node.k) {
      case "num": return node.v;
      case "var": return x;
      case "add": return evaluate(node.a, x) + evaluate(node.b, x);
      case "sub": return evaluate(node.a, x) - evaluate(node.b, x);
      case "mul": return evaluate(node.a, x) * evaluate(node.b, x);
      case "div": return evaluate(node.a, x) / evaluate(node.b, x);
      case "neg": return -evaluate(node.a, x);
      case "pow": return Math.pow(evaluate(node.a, x), evaluate(node.b, x));
      case "fn": {
        const a = node.args.map(function (g) { return evaluate(g, x); });
        switch (node.name) {
          case "sin": return Math.sin(a[0]);
          case "cos": return Math.cos(a[0]);
          case "tan": return Math.tan(a[0]);
          case "asin": return Math.asin(a[0]);
          case "acos": return Math.acos(a[0]);
          case "atan": return Math.atan(a[0]);
          case "exp": return Math.exp(a[0]);
          case "log": return Math.log10(a[0]);
          case "ln": return Math.log(a[0]);
          case "sqrt": return Math.sqrt(a[0]);
          case "abs": return Math.abs(a[0]);
          case "sign": return Math.sign(a[0]);
          case "floor": return Math.floor(a[0]);
          case "ceil": return Math.ceil(a[0]);
          case "round": return Math.round(a[0]);
          case "min": return Math.min(a[0], a[1]);
          case "max": return Math.max(a[0], a[1]);
          case "pow": return Math.pow(a[0], a[1]);
        }
        return NaN;
      }
    }
    return NaN;
  }

  /* ------------------------------------------------------ differentiate */
  function differentiate(node) {
    switch (node.k) {
      case "num": return { k: "num", v: 0 };
      case "var": return { k: "num", v: 1 };
      case "add": return { k: "add", a: differentiate(node.a), b: differentiate(node.b) };
      case "sub": return { k: "sub", a: differentiate(node.a), b: differentiate(node.b) };
      case "neg": return { k: "neg", a: differentiate(node.a) };
      case "mul":
        return { k: "add",
          a: { k: "mul", a: differentiate(node.a), b: node.b },
          b: { k: "mul", a: node.a, b: differentiate(node.b) } };
      case "div": {
        const u = node.a, v = node.b;
        return { k: "div",
          a: { k: "sub",
            a: { k: "mul", a: differentiate(u), b: v },
            b: { k: "mul", a: u, b: differentiate(v) } },
          b: { k: "pow", a: v, b: { k: "num", v: 2 } } };
      }
      case "pow": {
        const u = node.a, v = node.b;
        if (v.k === "num") {
          return { k: "mul",
            a: { k: "mul", a: { k: "num", v: v.v }, b: { k: "pow", a: u, b: { k: "num", v: v.v - 1 } } },
            b: differentiate(u) };
        }
        // u^v = e^(v ln u):  (u^v)' = u^v (v' ln u + v u'/u)
        return { k: "mul", a: node,
          b: { k: "add",
            a: { k: "mul", a: differentiate(v), b: { k: "fn", name: "ln", args: [u] } },
            b: { k: "div", a: { k: "mul", a: v, b: differentiate(u) }, b: u } } };
      }
      case "fn": {
        const a = node.args[0];
        const da = differentiate(a);
        const u = { k: "fn", name: node.name, args: [a] };
        switch (node.name) {
          case "sin": return { k: "mul", a: { k: "fn", name: "cos", args: [a] }, b: da };
          case "cos": return { k: "neg", a: { k: "mul", a: { k: "fn", name: "sin", args: [a] }, b: da } };
          case "tan":
            return { k: "div",
              a: da,
              b: { k: "pow", a: { k: "fn", name: "cos", args: [a] }, b: { k: "num", v: 2 } } };
          case "exp": return { k: "mul", a: u, b: da };
          case "ln": return { k: "div", a: da, b: a };
          case "log": return { k: "div", a: da, b: { k: "mul", a: a, b: { k: "num", v: Math.LN10 } } };
          case "sqrt": return { k: "div", a: da, b: { k: "mul", a: { k: "num", v: 2 }, b: { k: "fn", name: "sqrt", args: [a] } } };
          case "abs": return { k: "mul", a: { k: "fn", name: "sign", args: [a] }, b: da };
          case "asin": case "acos": {
            const d = { k: "div", a: da, b: { k: "fn", name: "sqrt", args: [{ k: "sub", a: { k: "num", v: 1 }, b: { k: "pow", a: a, b: { k: "num", v: 2 } } }] } };
            return node.name === "asin" ? d : { k: "neg", a: d };
          }
          case "atan": return { k: "div", a: da, b: { k: "add", a: { k: "num", v: 1 }, b: { k: "pow", a: a, b: { k: "num", v: 2 } } } };
          case "pow": return differentiate({ k: "pow", a: node.args[0], b: node.args[1] });
          case "min": case "max": { // whichever argument is the active one
            const g = { k: "fn", name: "sign", args: [{ k: "sub", a: node.args[0], b: node.args[1] }] }, half = { k: "num", v: 0.5 }, db = differentiate(node.args[1]);
            const diff = { k: "mul", a: g, b: { k: "sub", a: da, b: db } };
            return { k: "mul", a: half, b: { k: node.name === "max" ? "add" : "sub", a: { k: "add", a: da, b: db }, b: diff } };
          }
          default: return { k: "num", v: 0 }; // floor, ceil, round, sign
        }
      }
    }
    return { k: "num", v: 0 };
  }

  /* ---------------------------------------------------------- simplify */
  function simplify(node) {
    if (!node) return node;
    const s = (n) => simplify(n);
    switch (node.k) {
      case "add": {
        const a = s(node.a), b = s(node.b);
        if (a.k === "num" && a.v === 0) return b;
        if (b.k === "num" && b.v === 0) return a;
        if (b.k === "neg") return s({ k: "sub", a: a, b: b.a });
        if (a.k === "num" && b.k === "num") return { k: "num", v: a.v + b.v };
        return { k: "add", a: a, b: b };
      }
      case "sub": {
        const a = s(node.a), b = s(node.b);
        if (b.k === "num" && b.v === 0) return a;
        if (a.k === "num" && a.v === 0) return { k: "neg", a: b };
        if (b.k === "neg") return s({ k: "add", a: a, b: b.a });
        if (a.k === "num" && b.k === "num") return { k: "num", v: a.v - b.v };
        return { k: "sub", a: a, b: b };
      }
      case "neg": {
        const a = s(node.a);
        if (a.k === "num") return { k: "num", v: -a.v };
        if (a.k === "neg") return a.a;
        return { k: "neg", a: a };
      }
      case "mul": {
        const a = s(node.a), b = s(node.b);
        if ((a.k === "num" && a.v === 0) || (b.k === "num" && b.v === 0)) {
          return { k: "num", v: 0 };
        }
        if (a.k === "num" && a.v === 1) return b;
        if (b.k === "num" && b.v === 1) return a;
        if (a.k === "num" && b.k === "num") return { k: "num", v: a.v * b.v };
        if (a.k === "neg") return s({ k: "neg", a: { k: "mul", a: a.a, b: b } });
        if (b.k === "neg") return s({ k: "neg", a: { k: "mul", a: a, b: b.a } });
        if (b.k === "num") return s({ k: "mul", a: b, b: a });
        if (a.k === "num" && b.k === "mul" && b.a.k === "num") return s({ k: "mul", a: { k: "num", v: a.v * b.a.v }, b: b.b });
        if (b.k === "mul" && b.a.k === "num") return s({ k: "mul", a: b.a, b: { k: "mul", a: a, b: b.b } });
        if (a.k === "num" && b.k === "div" && b.a.k === "num") return s({ k: "div", a: { k: "num", v: a.v * b.a.v }, b: b.b });
        if (a.k === "div") return s({ k: "div", a: { k: "mul", a: a.a, b: b }, b: a.b });
        if (b.k === "div") return s({ k: "div", a: { k: "mul", a: a, b: b.a }, b: b.b });
        return { k: "mul", a: a, b: b };
      }
      case "div": {
        const a = s(node.a), b = s(node.b);
        if (a.k === "num" && a.v === 0) return { k: "num", v: 0 };
        if (b.k === "num" && b.v === 1) return a;
        if (a.k === "num" && b.k === "num") return { k: "num", v: a.v / b.v };
        return { k: "div", a: a, b: b };
      }
      case "pow": {
        const a = s(node.a), b = s(node.b);
        if (b.k === "num" && b.v === 1) return a;
        if (b.k === "num" && b.v === 0) return { k: "num", v: 1 };
        if (a.k === "num" && b.k === "num") return { k: "num", v: Math.pow(a.v, b.v) };
        return { k: "pow", a: a, b: b };
      }
      case "fn": {
        const args = node.args.map(s);
        if (args.every(function (g) { return g.k === "num"; })) {
          const v = evaluate({ k: "fn", name: node.name, args: args }, 0);
          if (isFinite(v)) return { k: "num", v: v };
        }
        return { k: "fn", name: node.name, args: args };
      }
      default:
        return node;
    }
  }

  /* ---------------------------------------------------------- stringify */
  const PREC = { add: 1, sub: 1, mul: 2, div: 2, neg: 3, pow: 4, atom: 6 };

  function toString(node, parentPrec) {
    parentPrec = parentPrec || 0;
    const p = PREC[node.k] || 6;
    let body;
    switch (node.k) {
      case "num":
        body = (Number.isInteger(node.v))
          ? String(node.v)
          : String(parseFloat(node.v.toFixed(6)));
        break;
      case "var": body = "x"; break;
      case "add":
        body = toString(node.a, p) + " + " + toString(node.b, p + 1); break;
      case "sub":
        body = toString(node.a, p + 1) + " − " + toString(node.b, p + 1); break;
      case "mul":
        body = toString(node.a, p) + " · " + toString(node.b, p + 1); break;
      case "div":
        body = toString(node.a, p + 1) + " / " + toString(node.b, p + 1); break;
      case "neg": body = "−" + toString(node.a, p); break;
      case "pow":
        body = toString(node.a, p + 1) + "^" + toString(node.b, p); break;
      case "fn": {
        const n = node.name;
        if (n === "sqrt") body = "√(" + toString(node.args[0], 0) + ")";
        else if (n === "ln") body = "ln(" + toString(node.args[0], 0) + ")";
        else if (n === "abs") body = "|" + toString(node.args[0], 0) + "|";
        else body = n + "(" + node.args.map(function (g) {
          return toString(g, 0);
        }).join(", ") + ")";
        break;
      }
      default: body = "?";
    }
    return p < parentPrec ? "(" + body + ")" : body;
  }

  /* ------------------------------------------------------------ LaTeX
     For printing, an expression is put in canonical form: a sum of terms,
     each a coefficient times powers of distinct bases. That collects like
     terms, cancels common factors and never expands brackets. */
  const RANK = (b) => b.k === "var" ? 0 : b.k === "sum" ? 1 : b.k === "pow" ? 2 : b.k === "fn" && b.name === "exp" ? 3 : 4;
  const one = (base) => ({ c: 1, f: { [base.key]: { base: base, e: 1 } } });
  const keyOf = (t) => Object.keys(t.f).sort().map((k) => k + "^" + t.f[k].e).join("*");
  function times(p, q, s) { // p * q^s
    const f = {};
    for (const k in p.f) f[k] = { base: p.f[k].base, e: p.f[k].e };
    for (const k in q.f) { const e = (f[k] ? f[k].e : 0) + s * q.f[k].e; if (e) f[k] = { base: q.f[k].base, e: e }; else delete f[k]; }
    return { c: p.c * Math.pow(q.c, s), f: f };
  }
  function toSum(n) {
    let t;
    if (n.k === "add" || n.k === "sub") t = toSum(n.a).concat(toSum(n.b).map((x) => ({ c: n.k === "sub" ? -x.c : x.c, f: x.f })));
    else if (n.k === "neg") t = toSum(n.a).map((x) => ({ c: -x.c, f: x.f }));
    else {
      const p = toProd(n), ks = Object.keys(p.f);
      t = ks.length === 1 && Math.abs(p.c) === 1 && p.f[ks[0]].e === 1 && p.f[ks[0]].base.k === "sum" ? p.f[ks[0]].base.terms.map((x) => ({ c: p.c * x.c, f: x.f })) : [p];
    }
    const out = [], at = {};
    t.forEach((x) => { const k = keyOf(x); if (k in at) out[at[k]] = { c: out[at[k]].c + x.c, f: x.f }; else { at[k] = out.length; out.push(x); } });
    return out.filter((x) => Math.abs(x.c) > 1e-14);
  }
  function fromSum(t) {
    if (!t.length) return { c: 0, f: {} };
    if (t.length === 1) return t[0];
    return one({ k: "sum", terms: t, key: "(" + t.map((x) => x.c + "*" + keyOf(x)).sort().join("+") + ")" });
  }
  function toProd(n) {
    switch (n.k) {
      case "num": return { c: n.v, f: {} };
      case "var": return one({ k: "var", key: "x" });
      case "neg": { const p = toProd(n.a); return { c: -p.c, f: p.f }; }
      case "mul": return times(toProd(n.a), toProd(n.b), 1);
      case "div": return times(toProd(n.a), toProd(n.b), -1);
      case "add": case "sub": return fromSum(toSum(n));
      case "pow": {
        const b = toSum(n.b);
        if (n.a.k === "num" && n.a.v === Math.E) return one({ k: "fn", name: "exp", args: [b], key: "exp(" + fromKey(b) + ")" });
        if (!b.length) return { c: 1, f: {} };
        if (b.length === 1 && !Object.keys(b[0].f).length) {
          const e = b[0].c, p = toProd(n.a);
          if (Number.isInteger(e) || p.c === 1) { const f = {}; for (const k in p.f) f[k] = { base: p.f[k].base, e: p.f[k].e * e }; return { c: Math.pow(p.c, e), f: f }; }
        }
        const a = toSum(n.a); return one({ k: "pow", a: a, b: b, key: "[" + fromKey(a) + "]^[" + fromKey(b) + "]" });
      }
      case "fn": {
        if (n.name === "sqrt") return toProd({ k: "pow", a: n.args[0], b: { k: "num", v: 0.5 } });
        if (n.name === "pow") return toProd({ k: "pow", a: n.args[0], b: n.args[1] });
        const a = n.args.map(toSum); return one({ k: "fn", name: n.name, args: a, key: n.name + "(" + a.map(fromKey).join(",") + ")" });
      }
    }
  }
  const fromKey = (t) => t.map((x) => x.c + "*" + keyOf(x)).join("+");

  const NAME = { sin: "\\sin", cos: "\\cos", tan: "\\tan", asin: "\\arcsin", acos: "\\arccos", atan: "\\arctan", ln: "\\ln", log: "\\log_{10}", sign: "\\operatorname{sgn}", round: "\\operatorname{round}" };
  function ratio(c) { // c = p/q with small q, possibly times pi, or a named constant
    for (const [v, t] of [[1, ""], [Math.PI, "\\pi "], [Math.LN10, "\\ln 10"], [Math.LN2, "\\ln 2"]]) {
      for (let q = 1; q <= 64; q++) { const p = c * q / v; if (p > 0.5 && Math.abs(p - Math.round(p)) < 1e-10 * q) return [Math.round(p) === 1 && t ? "" : String(Math.round(p)), q, t]; }
      const r = 1 / (c * v); if (t && r > 0.5 && Math.abs(r - Math.round(r)) < 1e-10) return ["1", Math.round(r) === 1 ? t : Math.round(r) + t, ""];
    }
    return [String(parseFloat(c.toPrecision(4))), 1, ""];
  }
  const half = (e) => Number.isInteger(e) ? String(e) : Number.isInteger(e * 2) ? e * 2 + "/2" : String(parseFloat(e.toFixed(3)));
  function texBase(b, e, alone) {
    if (e === 0.5) return "\\sqrt{" + texSum(b.k === "sum" ? b.terms : [one(b)]) + "}";
    const up = e === 1 ? "" : "^{" + half(e) + "}";
    if (b.k === "var") return "x" + up;
    if (b.k === "sum") return alone && e === 1 ? texSum(b.terms) : "(" + texSum(b.terms) + ")" + up;
    if (b.k === "pow") {
      const simple = b.a.length === 1 && b.a[0].c > 0 && Object.keys(b.a[0].f).length === (b.a[0].c === 1 ? 1 : 0), t = (simple ? texSum(b.a) : "(" + texSum(b.a) + ")") + "^{" + texSum(b.b, true) + "}";
      return e === 1 ? t : "(" + t + ")" + up;
    }
    const a = b.args, n = b.name;
    if (n === "exp") return e === 1 ? "e^{" + texSum(a[0], true) + "}" : "e^{" + texSum(a[0].map((x) => ({ c: x.c * e, f: x.f })), true) + "}";
    if (n === "abs") return "\\left|" + texSum(a[0]) + "\\right|" + up;
    if (n === "floor" || n === "ceil") return "\\l" + n + " " + texSum(a[0]) + "\\r" + n + up;
    if (n === "min" || n === "max") return "\\" + n + up + "(" + a.map((q) => texSum(q)).join(",\\,") + ")";
    // sin x and sin 2x need no brackets; anything longer does
    const t = a[0], bare = t.length === 1 && t[0].c > 0 && Number.isInteger(t[0].c) && Object.keys(t[0].f).join() === "x" && t[0].f.x.e === 1;
    return NAME[n] + up + (bare ? " " + texSum(t) : /\\frac/.test(texSum(t)) ? "\\left(" + texSum(t) + "\\right)" : "(" + texSum(t) + ")");
  }
  function texTerm(t, small) { // |c| times the factors
    const ks = Object.keys(t.f).sort((a, b) => RANK(t.f[a].base) - RANK(t.f[b].base));
    const [p, q, cn] = ratio(Math.abs(t.c)), up = ks.filter((k) => t.f[k].e > 0), dn = ks.filter((k) => t.f[k].e < 0);
    const join = (list, s, lead) => {
      let out = lead;
      list.forEach((k) => {
        const x = texBase(t.f[k].base, Math.abs(t.f[k].e), list.length === 1 && !lead);
        out += (/[0-9]$/.test(out) && /^[0-9]/.test(x) ? "\\cdot " : /^\\(sin|cos|tan|arc|ln|log|op|sqrt|m[ai])/.test(x) && out ? "\\," : /[0-9a-z]$/.test(out) && /\\[a-z]+ [^\\]*$/.test(out) && !/^\\/.test(x) ? "\\," : "") + x;
      });
      return out;
    };
    const log = /ln/.test(cn); // 2^x ln 2, but 2 pi x
    let num = (p === "1" && (up.length || cn) ? "" : p) + (log ? "" : cn);
    num = (join(up, 1, num) + (log ? "\\," + cn : "")).replace(/^\\,/, "") || "1";
    if (!dn.length && q === 1) return num;
    const den = /ln/.test(q) && dn.length ? join(dn, -1, "") + "\\," + q : join(dn, -1, q === 1 ? "" : String(q));
    return small ? (up.length > 1 || (num.match(/[a-z]/g) || []).length > 1 && !/^x\^\{\d+\}$/.test(num) ? "(" + num + ")" : num) + "/" + (/^(\d+|x)$/.test(den) ? den : "(" + den + ")") : "\\frac{" + num + "}{" + den + "}";
  }
  function texSum(t, small) {
    if (!t.length) return "0";
    // lead with a positive term if there is one
    const i = t[0].c < 0 && t.length > 1 ? t.findIndex((x) => x.c > 0) : 0, list = i > 0 ? [t[i]].concat(t.slice(0, i), t.slice(i + 1)) : t;
    return list.map((x, j) => (x.c < 0 ? "-" : j ? "+" : "") + texTerm(x, small)).join("");
  }

  global.Expr = {
    parse: parse,
    evaluate: evaluate,
    differentiate: function (n) { return simplify(differentiate(n)); },
    simplify: simplify,
    toString: toString,
    toTeX: function (n) { return texSum(toSum(n)); },
    CONSTS: CONSTS
  };
})(window);
