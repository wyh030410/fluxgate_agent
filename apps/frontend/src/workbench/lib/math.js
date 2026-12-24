// Formulas in replies: LaTeX ($...$, $$...$$, \(...\), \[...\]) becomes MathML, which the app's own browser engine
// draws. Covers what models write; a formula with an unknown command stays as its source.
const pairs = (text) => Object.fromEntries(text.trim().split(/\s+/).map((item) => { const i = item.indexOf(":"); return [item.slice(0, i), item.slice(i + 1)]; }));
const words = (text) => new Set(text.trim().split(/\s+/));

const LETTERS = pairs(`alpha:α beta:β gamma:γ delta:δ epsilon:ϵ varepsilon:ε zeta:ζ eta:η theta:θ vartheta:ϑ iota:ι kappa:κ lambda:λ mu:μ nu:ν xi:ξ omicron:ο pi:π varpi:ϖ rho:ρ varrho:ϱ sigma:σ varsigma:ς tau:τ upsilon:υ phi:ϕ varphi:φ chi:χ psi:ψ omega:ω
  ell:ℓ hbar:ℏ imath:ı jmath:ȷ partial:∂`);
const UPRIGHT = pairs(`Gamma:Γ Delta:Δ Theta:Θ Lambda:Λ Xi:Ξ Pi:Π Sigma:Σ Upsilon:Υ Phi:Φ Psi:Ψ Omega:Ω infty:∞ emptyset:∅ varnothing:∅ nabla:∇ aleph:ℵ Re:ℜ Im:ℑ wp:℘ angle:∠ triangle:△ top:⊤ bot:⊥ square:□ Box:□ blacksquare:■ checkmark:✓ degree:° dagger:† prime:′ ldots:… dots:… dotsc:… cdots:⋯ dotsb:⋯ vdots:⋮ ddots:⋱ clubsuit:♣ heartsuit:♡ spadesuit:♠ diamondsuit:♢ $:$ %:% #:# &:& _:_ pounds:£ copyright:©`);
const OPERATORS = pairs(`times:× div:÷ cdot:⋅ pm:± mp:∓ ast:∗ star:⋆ circ:∘ bullet:∙ oplus:⊕ ominus:⊖ otimes:⊗ oslash:⊘ odot:⊙ cap:∩ cup:∪ sqcap:⊓ sqcup:⊔ uplus:⊎ wedge:∧ land:∧ vee:∨ lor:∨ setminus:∖ smallsetminus:∖ amalg:⨿
  le:≤ leq:≤ leqslant:⩽ ge:≥ geq:≥ geqslant:⩾ ne:≠ neq:≠ equiv:≡ sim:∼ simeq:≃ approx:≈ cong:≅ propto:∝ ll:≪ gg:≫ prec:≺ succ:≻ preceq:⪯ succeq:⪰ asymp:≍ doteq:≐ triangleq:≜ coloneqq:≔ models:⊨ vdash:⊢ dashv:⊣ vDash:⊨ perp:⊥ parallel:∥ mid:∣ nmid:∤ lt:< gt:>
  in:∈ notin:∉ ni:∋ subset:⊂ supset:⊃ subseteq:⊆ supseteq:⊇ subsetneq:⊊ supsetneq:⊋ forall:∀ exists:∃ nexists:∄ neg:¬ lnot:¬ therefore:∴ because:∵
  to:→ rightarrow:→ longrightarrow:⟶ gets:← leftarrow:← longleftarrow:⟵ leftrightarrow:↔ longleftrightarrow:⟷ Rightarrow:⇒ Longrightarrow:⟹ implies:⟹ Leftarrow:⇐ impliedby:⟸ Leftrightarrow:⇔ Longleftrightarrow:⟺ iff:⟺ mapsto:↦ longmapsto:⟼ uparrow:↑ downarrow:↓ updownarrow:↕ Uparrow:⇑ Downarrow:⇓ nearrow:↗ searrow:↘ swarrow:↙ nwarrow:↖ hookrightarrow:↪ hookleftarrow:↩ rightharpoonup:⇀ leftharpoonup:↼ rightleftharpoons:⇌ leadsto:⇝ rightsquigarrow:⇝ colon::`);
const LARGE = pairs("sum:∑ prod:∏ coprod:∐ bigcap:⋂ bigcup:⋃ bigvee:⋁ bigwedge:⋀ bigoplus:⨁ bigotimes:⨂ bigodot:⨀ bigsqcup:⨆ biguplus:⨄");
const INTEGRALS = pairs("int:∫ iint:∬ iiint:∭ oint:∮");
const DELIMITERS = pairs("lparen:( rparen:) lbrace:{ rbrace:} {:{ }:} lbrack:[ rbrack:] langle:⟨ rangle:⟩ lfloor:⌊ rfloor:⌋ lceil:⌈ rceil:⌉ vert:| lvert:| rvert:| |:‖ Vert:‖ lVert:‖ rVert:‖ backslash:\\ uparrow:↑ downarrow:↓");
const FUNCTIONS = words("sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh coth exp log ln lg deg dim hom ker arg gcd det Pr");
const LIMITS = words("lim limsup liminf max min sup inf argmax argmin");
const ACCENTS = pairs("hat:^ widehat:^ check:ˇ bar:‾ overline:‾ tilde:~ widetilde:~ vec:→ overrightarrow:→ overleftarrow:← dot:˙ ddot:¨ dddot:⃛ acute:´ grave:` breve:˘ mathring:˚ overbrace:⏞");
const UNDER = pairs("underline:_ underbrace:⏟");
const SPACES = { ",": 0.17, ":": 0.22, ">": 0.22, ";": 0.28, "!": -0.17, " ": 0.25, quad: 1, qquad: 2, thinspace: 0.17, medspace: 0.22, thickspace: 0.28, enspace: 0.5, nobreakspace: 0.25 };
const FENCES = { matrix: ["", ""], smallmatrix: ["", ""], pmatrix: ["(", ")"], bmatrix: ["[", "]"], Bmatrix: ["{", "}"], vmatrix: ["|", "|"], Vmatrix: ["‖", "‖"], cases: ["{", ""], dcases: ["{", ""], rcases: ["", "}"], array: ["", ""] };
const ALIGNED = words("aligned align align* alignat alignat* split gathered gather gather* equation equation* eqnarray eqnarray* multline multline*");
const SIZES = /^(?:big|Big|bigg|Bigg)[lrm]?$/;
const ALPHABETS = { mathbf: [0x1d400, 0x1d41a, 0x1d7ce], boldsymbol: [0x1d468, 0x1d482, 0x1d7ce], bm: [0x1d468, 0x1d482, 0x1d7ce], pmb: [0x1d468, 0x1d482, 0x1d7ce], mathcal: [0x1d49c, 0x1d4b6], mathscr: [0x1d49c, 0x1d4b6], mathfrak: [0x1d504, 0x1d51e], mathbb: [0x1d538, 0x1d552, 0x1d7d8], mathsf: [0x1d5a0, 0x1d5ba, 0x1d7e2], mathtt: [0x1d670, 0x1d68a, 0x1d7f6] };
const EXCEPTIONS = { mathcal: pairs("B:ℬ E:ℰ F:ℱ H:ℋ I:ℐ L:ℒ M:ℳ R:ℛ e:ℯ g:ℊ o:ℴ"), mathfrak: pairs("C:ℭ H:ℌ I:ℑ R:ℜ Z:ℨ"), mathbb: pairs("C:ℂ H:ℍ N:ℕ P:ℙ Q:ℚ R:ℝ Z:ℤ"), boldsymbol: {} };
EXCEPTIONS.mathscr = EXCEPTIONS.mathcal;
const BOLD_GREEK = 0x1d6c2, GREEK = "αβγδεζηθικλμνξοπρςστυφχψω";

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (text) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]);
const MAX_LENGTH = 6000, MAX_DEPTH = 60;
const own = (map, key) => (Object.hasOwn(map, key) ? map[key] : undefined);
const mo = (text, attributes = "") => `<mo${attributes}>${esc(text)}</mo>`;
const row = (nodes) => (nodes.length === 1 ? nodes[0] : `<mrow>${nodes.join("")}</mrow>`);
const space = (em) => `<mspace width="${em}em"></mspace>`;
const fence = (text) => (text ? mo(text, ' stretchy="true" fence="true"') : "");

function letter(font, c) {
  const known = own(EXCEPTIONS[font] ?? {}, c), base = ALPHABETS[font];
  if (known) return known;
  const code = c.charCodeAt(0);
  if (code >= 65 && code <= 90) return String.fromCodePoint(base[0] + code - 65);
  if (code >= 97 && code <= 122) return String.fromCodePoint(base[1] + code - 97);
  if (code >= 48 && code <= 57 && base[2]) return String.fromCodePoint(base[2] + code - 48);
  const greek = /^(?:boldsymbol|bm|pmb|mathbf)$/.test(font) ? GREEK.indexOf(c) : -1;
  return greek >= 0 ? String.fromCodePoint(BOLD_GREEK + greek) : c;
}

class Reader {
  constructor(tex) {
    this.tokens = tex.match(/\\(?:[A-Za-z]+\*?|[\s\S])|\d+(?:[.,]\d+)*|\s+|[\s\S]/gu) ?? [];
    this.at = 0;
    this.depth = 0;
    this.font = null;
  }
  peek() { return this.tokens[this.at]; }
  skipSpace() { while (/^\s/.test(this.peek() ?? "")) this.at++; }
  next() { this.skipSpace(); const token = this.tokens[this.at++]; if (token === undefined) throw new Error("end of formula"); return token; }
  /** The raw text of a {group}. */
  raw() {
    if (this.next() !== "{") throw new Error("group expected");
    let text = "";
    for (let depth = 1; ;) {
      const token = this.tokens[this.at++];
      if (token === undefined) throw new Error("open group");
      if (token === "{") depth++;
      if (token === "}" && --depth === 0) return text;
      text += token;
    }
  }
  optional() {
    this.skipSpace();
    if (this.peek() !== "[") return null;
    this.at++;
    const nodes = this.row((token) => token === "]");
    this.at++;
    return row(nodes);
  }
  argument() {
    this.skipSpace();
    if (this.peek() === "{") return this.group();
    const token = this.peek();
    // "x^12" raises only the 1.
    if (/^\d{2,}/.test(token ?? "")) { this.tokens.splice(this.at, 1, token[0], token.slice(1)); }
    return this.atom().html;
  }
  group() {
    this.at++;
    const nodes = this.row((token) => token === "}");
    this.at++;
    return row(nodes);
  }
  /** Nodes up to (not including) the token that ends the row; with `openEnd`, the end of the formula too. */
  row(end = null, openEnd = !end) {
    if (++this.depth > MAX_DEPTH) throw new Error("too deep");
    const nodes = [];
    let unary = true;
    for (;;) {
      this.skipSpace();
      const token = this.peek();
      if (token === undefined) { if (!openEnd) throw new Error("open row"); break; }
      if (end?.(token)) break;
      if (token === "}" || token === "&" || token === "\\\\" || token === "\\right" || token === "\\end") throw new Error(`unexpected ${token}`);
      const node = this.scripts(this.atom(unary));
      if (node.html) nodes.push(node.html);
      unary = node.operator === true;
    }
    this.depth--;
    return nodes;
  }
  scripts(node) {
    let sub = null, sup = null, limits = node.limits === true;
    for (;;) {
      this.skipSpace();
      const token = this.peek();
      if (token === "\\limits" || token === "\\nolimits") { limits = token === "\\limits"; this.at++; continue; }
      if (token === "'") {
        let marks = "";
        while (this.peek() === "'") { marks += "′"; this.at++; }
        sup = (sup ?? "") + mo(marks, ' lspace="0" rspace="0"');
      } else if (token === "^") { this.at++; sup = (sup ?? "") + this.argument(); }
      else if (token === "_" && sub === null) { this.at++; sub = this.argument(); }
      else break;
    }
    if (sup !== null && !/^<(\w+)[^>]*>(?:(?!<\1\b)[\s\S])*<\/\1>$/.test(sup)) sup = `<mrow>${sup}</mrow>`;
    if (sub === null && sup === null) return node;
    const base = node.html || "<mrow></mrow>", kind = limits ? ["munder", "mover", "munderover"] : ["msub", "msup", "msubsup"];
    const tag = kind[sub !== null && sup !== null ? 2 : sup !== null ? 1 : 0];
    return { ...node, html: `<${tag}>${base}${sub ?? ""}${sup ?? ""}</${tag}>` };
  }
  identifier(text) {
    if (this.font === "text") return `<mtext>${esc(text)}</mtext>`;
    if (this.font === "normal") return `<mi mathvariant="normal">${esc(text)}</mi>`;
    return `<mi>${esc(this.font ? letter(this.font, text) : text)}</mi>`;
  }
  delimiter() {
    const token = this.next(), text = token.startsWith("\\") ? own(DELIMITERS, token.slice(1)) : token;
    if (text === undefined || !(token.startsWith("\\") || "()[]|/<>.".includes(token))) throw new Error(`delimiter ${token}`);
    return text === "." ? "" : text === "<" ? "⟨" : text === ">" ? "⟩" : text;
  }
  atom(unary = false) {
    const token = this.next();
    if (token === "{") { this.at--; return { html: this.group() }; }
    if (token.startsWith("\\")) return this.command(token.slice(1), unary);
    if (/^\d/.test(token)) return { html: `<mn>${this.font && ALPHABETS[this.font]?.[2] ? [...token].map((c) => letter(this.font, c)).join("") : token}</mn>` };
    if (/^\p{L}$/u.test(token)) return { html: this.identifier(token) };
    if (token === "^" || token === "_") { this.at--; return { html: "" }; }
    if (token === "~") return { html: space(0.25) };
    if (/^[([{]$/.test(token)) return { html: mo(token, ' stretchy="false"'), operator: true };
    if (/^[)\]|/]$/.test(token)) return { html: mo(token, ' stretchy="false"') };
    if (token === "%" || token === "#" || token === "$") throw new Error(`unexpected ${token}`);
    return this.operator(token === "-" ? "−" : token === "*" ? "∗" : token, unary);
  }
  operator(text, unary) {
    return { html: mo(text, unary && /^[−+±∓]$/.test(text) ? ' lspace="0" rspace="0"' : /^[∣:]$/.test(text) ? ' stretchy="false"' : ""), operator: true };
  }
  named(name, limits) {
    this.skipSpace();
    const next = this.peek(), gap = next === undefined || /^[([{^_}&]|^\\(?:\\|left|right|limits)/.test(next) ? "" : space(0.17);
    if (limits) return { html: `<mo lspace="0" rspace="0.17em">${esc(name)}</mo>`, limits: this.display };
    // The gap belongs after the scripts (\sin^2 x).
    return this.withGap(`<mi>${esc(name)}</mi>`, gap);
  }
  withGap(html, gap) {
    if (gap) return { html: `<mrow>${html}${gap}</mrow>` };
    const node = this.scripts({ html });
    this.skipSpace();
    return { html: node.html === html || /^[([{}&]|^\\(?:\\|left|right|end)/.test(this.peek() ?? "}") ? node.html : `<mrow>${node.html}${space(0.17)}</mrow>` };
  }
  withFont(font, read) {
    const before = this.font;
    this.font = font;
    try { return read(); } finally { this.font = before; }
  }
  command(name, unary) {
    let found;
    if ((found = own(LETTERS, name))) return { html: this.identifier(found) };
    if ((found = own(UPRIGHT, name))) return { html: /[…⋯⋮⋱]/.test(found) ? mo(found) : `<mi mathvariant="normal">${esc(found)}</mi>` };
    if ((found = own(OPERATORS, name))) return this.operator(found, unary);
    if ((found = own(LARGE, name))) return { html: mo(found, this.display ? ' largeop="true" movablelimits="false"' : ' movablelimits="true"'), limits: this.display, operator: true };
    if ((found = own(INTEGRALS, name))) return { html: mo(found, this.display ? ' largeop="true"' : ""), operator: true };
    if (own(SPACES, name) !== undefined) return { html: space(SPACES[name]), operator: unary };
    if (/^\s$/.test(name)) return { html: space(0.25), operator: unary };
    if (FUNCTIONS.has(name)) return this.named(name, false);
    if (LIMITS.has(name)) return this.named(name.replace(/^lim(sup|inf)$/, "lim $1").replace(/^arg(max|min)$/, "arg $1"), true);
    if ((found = own(ACCENTS, name))) {
      const wide = /^(?:over|wide)/.test(name);
      return { html: `<mover accent="true">${this.argument()}${mo(found, wide ? ' stretchy="true"' : ' stretchy="false"')}</mover>`, limits: name === "overbrace" };
    }
    if ((found = own(UNDER, name))) return { html: `<munder accentunder="true">${this.argument()}${mo(found, ' stretchy="true"')}</munder>`, limits: name === "underbrace" };
    if ((found = own(DELIMITERS, name))) return { html: mo(found, ' stretchy="false"'), operator: /^(?:\{|l|lang)/.test(name) };
    if (Object.hasOwn(ALPHABETS, name)) return { html: this.withFont(name, () => this.argument()) };
    if (SIZES.test(name)) {
      const size = { big: 1.2, Big: 1.8, bigg: 2.4, Bigg: 3 }[name.replace(/[lrm]$/, "")], text = this.delimiter();
      return { html: text ? mo(text, ` stretchy="true" minsize="${size}em" maxsize="${size}em"`) : "", operator: name.endsWith("l") };
    }
    switch (name) {
      case "frac": case "dfrac": case "tfrac": case "cfrac": {
        const display = this.display;
        this.display = name === "cfrac";
        const html = `<mfrac>${this.argument()}${this.argument()}</mfrac>`;
        this.display = display;
        return { html: name === "frac" ? html : `<mstyle displaystyle="${name !== "tfrac"}">${html}</mstyle>` };
      }
      case "binom": case "dbinom": case "tbinom": return { html: `<mrow>${fence("(")}<mfrac linethickness="0">${this.argument()}${this.argument()}</mfrac>${fence(")")}</mrow>` };
      case "sqrt": {
        const index = this.optional(), body = this.argument();
        return { html: index ? `<mroot>${body}${index}</mroot>` : `<msqrt>${body}</msqrt>` };
      }
      case "text": case "textrm": case "textit": case "textbf": case "textsf": case "texttt": case "mbox": case "textnormal": return { html: `<mtext>${esc(this.raw().replace(/\\([$%&#_{} ])/g, "$1").replace(/\$/g, "").replace(/^ | $/g, "\u00a0"))}</mtext>` };
      case "mathrm": case "operatorname": case "operatorname*": case "mathit": case "mathnormal": {
        const at = this.at, text = this.raw();
        if (name === "mathit" || name === "mathnormal" || /[\\{}^_]/.test(text.replace(/\\[,;: ]/g, ""))) { this.at = at; return { html: this.withFont(name === "mathit" || name === "mathnormal" ? null : "normal", () => this.argument()) }; }
        const shown = text.replace(/\\[,;: ]/g, "\u2009").trim();
        if (name === "mathrm") return { html: `<mi mathvariant="normal">${esc(shown)}</mi>` };
        return this.named(shown, name.endsWith("*"));
      }
      case "overset": case "stackrel": { const over = this.argument(); return { html: `<mover>${this.argument()}${over}</mover>`, operator: true }; }
      case "underset": { const under = this.argument(); return { html: `<munder>${this.argument()}${under}</munder>`, operator: true }; }
      case "xrightarrow": case "xleftarrow": { const under = this.optional(), over = this.argument(), arrow = mo(name === "xrightarrow" ? "→" : "←", ' stretchy="true"'); return { html: under ? `<munderover>${arrow}${under}${over}</munderover>` : `<mover>${arrow}${over}</mover>`, operator: true }; }
      case "boxed": case "fbox": return { html: `<mrow class="is-boxed">${this.argument()}</mrow>` };
      case "substack": { const inner = new Reader(this.raw()); return { html: inner.table("substack") }; }
      case "pmod": return { html: `<mrow>${space(0.5)}${mo("(", ' stretchy="false"')}<mi>mod</mi>${space(0.3)}${this.argument()}${mo(")", ' stretchy="false"')}</mrow>` };
      case "bmod": case "mod": return { html: '<mo lspace="0.28em" rspace="0.28em">mod</mo>', operator: true };
      case "not": { const node = this.atom(); return { ...node, html: node.html.replace(/(?=<\/m[oi]>$)/, "\u0338") }; }
      case "phantom": return { html: `<mphantom>${this.argument()}</mphantom>` };
      case "displaystyle": case "textstyle": case "scriptstyle": case "nonumber": case "notag": case "hline": case "allowbreak": return { html: "", operator: unary };
      case "tag": case "tag*": { const text = this.raw(); return { html: `${space(2)}<mtext>${name === "tag" ? `(${esc(text)})` : esc(text)}</mtext>` }; }
      case "label": this.raw(); return { html: "" };
      case "color": this.raw(); return { html: "" };
      case "textcolor": this.raw(); return { html: this.argument() };
      case "left": {
        const open = this.delimiter(), nodes = [fence(open)];
        for (;;) {
          nodes.push(...this.row((token) => token === "\\right" || token === "\\middle"));
          const end = this.next(), text = this.delimiter();
          nodes.push(fence(text));
          if (end === "\\right") return { html: `<mrow>${nodes.join("")}</mrow>` };
        }
      }
      case "begin": {
        const kind = this.raw();
        if (kind === "array" || kind.startsWith("alignat")) this.raw();
        const fences = own(FENCES, kind);
        if (!fences && !ALIGNED.has(kind)) throw new Error(`environment ${kind}`);
        const table = this.table(kind);
        if (this.next() !== "\\end" || this.raw() !== kind) throw new Error("environment not closed");
        return { html: fences ? `<mrow>${fence(fences[0])}${table}${fence(fences[1])}</mrow>` : table };
      }
      default: throw new Error(`unknown command ${name}`);
    }
  }
  table(kind) {
    // A \substack{...} has no \end: its last row stops at the end of the text.
    const rows = [[]], wide = ALIGNED.has(kind) || kind === "dcases", before = this.display;
    this.display = wide;
    const stops = (token) => token === "&" || token === "\\\\" || token === "\\end" || token === "\\cr";
    for (;;) {
      rows.at(-1).push(this.row(stops, kind === "substack").join(""));
      const token = this.peek();
      if (token === undefined || token === "\\end") break;
      this.at++;
      if (token === "&") continue;
      if (this.peek() === "[") this.optional();
      rows.push([]);
    }
    this.display = before;
    if (rows.length > 1 && rows.at(-1).every((cell) => !cell)) rows.pop();
    const look = /cases/.test(kind) ? "is-cases" : /^(?:align|split|eqnarray)/.test(kind) ? "is-aligned" : "is-matrix";
    return `<mtable class="${look}"${wide ? ' displaystyle="true"' : ""}>${rows.map((cells) => `<mtr>${cells.map((cell) => `<mtd>${cell}</mtd>`).join("")}</mtr>`).join("")}</mtable>`;
  }
}

/** MathML for a formula, or null when it holds something this does not know. */
export function texToMathml(tex, display = false) {
  if (!tex.trim() || tex.length > MAX_LENGTH) return null;
  try {
    const reader = new Reader(tex);
    reader.display = display;
    const nodes = reader.row();
    return `<math${display ? ' display="block"' : ""}><mrow>${nodes.join("")}</mrow></math>`;
  } catch {
    return null;
  }
}

// ── finding formulas in Markdown ─────────────────────────────────────────────

/** Whether the text between two single dollar signs reads as a formula and not as prices or shell variables. */
function looksLikeMath(text) {
  if (/^[A-Za-z]$|^\d+(?:\.\d+)?$/.test(text)) return true;
  if (/[`\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/.test(text.replace(/\\text\{[^}]*\}/g, ""))) return false;
  const rest = text.replace(/\\(?:text|mathrm|operatorname)\{[^}]*\}|\\[A-Za-z]+/g, " ").replace(/[_^]\{[^}]*\}/g, " ").replace(/\b(?:sin|cos|tan|log|ln|exp|max|min|lim|mod|det)\b/g, " ");
  if (/[A-Za-z]{3,}/.test(rest) || /^[A-Z_][A-Z0-9_]+$/.test(text)) return false;
  if (/\\[A-Za-z{},;!]|[_^{}=<>+*/|()[\]-]/.test(text)) return true;
  return /^[A-Za-z0-9]{1,2}(?:\s*,\s*[A-Za-z0-9]{1,2})*$/.test(text);
}

/** The formula at the start of `text`: { raw, tex, display } or null. */
export function formulaAt(text, { block = false } = {}) {
  let m = /^\$\$(?!\$)((?:[^$\\]|\\[\s\S]|\$(?!\$))+?)\$\$/.exec(text) ?? /^\\\[([\s\S]+?)\\\]/.exec(text);
  if (m) {
    if (!m[1].trim() || (block ? !/^[ \t]*(?:\n|$)/.test(text.slice(m[0].length)) : false)) return null;
    // A paragraph break ends an inline formula.
    if (!block && /\n[ \t]*\n/.test(m[1])) return null;
    return { raw: m[0], tex: m[1].trim(), display: true };
  }
  if (block) return null;
  m = /^\\\(((?:(?!\n[ \t]*\n)[\s\S])+?)\\\)/.exec(text);
  if (m) return { raw: m[0], tex: m[1].trim(), display: false };
  m = /^\$(?![\s$])((?:[^$\\\n]|\\[^\n])+?)\$(?![\w$])/.exec(text);
  return m && !/\s$/.test(m[1]) && looksLikeMath(m[1]) ? { raw: m[0], tex: m[1], display: false } : null;
}

function renderFormula({ raw, tex, display }) {
  const mathml = texToMathml(tex, display), source = esc(raw.trim());
  return mathml ? `<span class="wb-math${display ? " is-block" : ""}" data-tex="${source}">${mathml}</span>` : `<code class="wb-math-source">${source}</code>`;
}

/** Extensions for the Markdown parser (vendor/codemirror.js). Code spans and code blocks are not looked at. */
export const mathExtensions = [
  {
    name: "wbMathBlock", level: "block",
    start: (src) => { const m = /(?:^|\n)[ \t]{0,3}(?:\$\$|\\\[)/.exec(src); return m ? m.index + (src[m.index] === "\n" ? 1 : 0) : undefined; },
    tokenizer(src) {
      const indent = /^[ \t]{0,3}(?=\$\$|\\\[)/.exec(src);
      const found = indent && formulaAt(src.slice(indent[0].length), { block: true });
      return found ? { type: "wbMathBlock", ...found, raw: indent[0] + found.raw } : undefined;
    },
    renderer: (token) => `<p>${renderFormula(token)}</p>\n`,
  },
  {
    name: "wbMath", level: "inline",
    start: (src) => { const m = /(?<![\w$\\])\$|\\[(\[]/.exec(src); return m ? m.index : undefined; },
    tokenizer(src) {
      if (src[0] !== "$" && src[0] !== "\\") return undefined;
      const found = formulaAt(src);
      return found ? { type: "wbMath", ...found } : undefined;
    },
    renderer: renderFormula,
  },
];

/** The text of a selection with every formula as its LaTeX source, or null when it holds no formula. */
export function selectionWithFormulas(selection, document) {
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const range = selection.getRangeAt(0).cloneRange(), inside = (node) => (node.nodeType === 1 ? node : node.parentElement)?.closest?.(".wb-math");
  // Part of a formula stands for the whole of it.
  const first = inside(range.startContainer), last = inside(range.endContainer);
  if (first) range.setStartBefore(first);
  if (last) range.setEndAfter(last);
  const holder = document.createElement("div");
  holder.append(range.cloneContents());
  const formulas = holder.querySelectorAll(".wb-math");
  if (!formulas.length) return null;
  for (const formula of formulas) formula.replaceWith(document.createTextNode(formula.getAttribute("data-tex") ?? ""));
  holder.style.cssText = "position:fixed;left:-9999px;top:0;white-space:normal";
  document.body.append(holder);
  const text = holder.innerText, html = holder.innerHTML;
  holder.remove();
  return { text, html };
}

let installed = false;
/** Copying a part of a reply gives the LaTeX of its formulas. */
export function installFormulaCopy(document = globalThis.document) {
  if (installed || !document?.addEventListener) return;
  installed = true;
  document.addEventListener("copy", (event) => {
    if (event.defaultPrevented || event.target?.closest?.("input,textarea,[contenteditable='true']")) return;
    const copied = selectionWithFormulas(document.getSelection(), document);
    if (!copied || !event.clipboardData) return;
    event.clipboardData.setData("text/plain", copied.text);
    event.clipboardData.setData("text/html", copied.html);
    event.preventDefault();
  });
}
