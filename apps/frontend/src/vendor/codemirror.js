import { fileLinkHref } from "@/workbench/lib/fileLinks.js";
import { highlightLight, lightLanguage } from "@/workbench/lib/highlight.js";
import { mathExtensions } from "@/workbench/lib/math.js";
import { ref } from "vue";

function fn_wt() {
  return {
    async: !1,
    breaks: !1,
    extensions: null,
    gfm: !0,
    hooks: null,
    pedantic: !1,
    renderer: null,
    silent: !1,
    tokenizer: null,
    walkTokens: null
  };
}

var const_te = fn_wt();

function fn_dn(arg) {
  const_te = arg;
}

var _backpedal = {
  exec: () => null
};

function fn_b(arg, arg2 = "") {
  let value = typeof arg == "string" ? arg : arg.source,
    value2 = {
      replace: (arg3, arg4) => {
        let value3 = typeof arg4 == "string" ? arg4 : arg4.source;
        return value3 = value3.replace(other.caret, "$1"), value = value.replace(arg3, value3), value2;
      },
      getRegex: () => new RegExp(value, arg2)
    };
  return value2;
}

var const_Xn = (() => {
  try {
    return !!new RegExp("(?<=1)(?<!1)");
  } catch {
    return !1;
  }
})();

var other = {
  codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
  outputLinkReplace: /\\([\[\]])/g,
  indentCodeCompensation: /^(\s+)(?:```)/,
  beginningSpace: /^\s+/,
  endingHash: /#$/,
  startingSpaceChar: /^ /,
  endingSpaceChar: / $/,
  nonSpaceChar: /[^ ]/,
  newLineCharGlobal: /\n/g,
  tabCharGlobal: /\t/g,
  multipleSpaceGlobal: /\s+/g,
  blankLine: /^[ \t]*$/,
  doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
  blockquoteStart: /^ {0,3}>/,
  blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
  blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
  listReplaceTabs: /^\t+/,
  listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
  listIsTask: /^\[[ xX]\] +\S/,
  listReplaceTask: /^\[[ xX]\] +/,
  listTaskCheckbox: /\[[ xX]\]/,
  anyLine: /\n.*\n/,
  hrefBrackets: /^<(.*)>$/,
  tableDelimiter: /[:|]/,
  tableAlignChars: /^\||\| *$/g,
  tableRowBlankLine: /\n[ \t]*$/,
  tableAlignRight: /^ *-+: *$/,
  tableAlignCenter: /^ *:-+: *$/,
  tableAlignLeft: /^ *:-+ *$/,
  startATag: /^<a /i,
  endATag: /^<\/a>/i,
  startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
  endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
  startAngleBracket: /^</,
  endAngleBracket: />$/,
  pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
  unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
  escapeTest: /[&<>"']/,
  escapeReplace: /[&<>"']/g,
  escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
  escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
  unescapeTest: /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig,
  caret: /(^|[^\[])\^/g,
  percentDecode: /%25/g,
  findPipe: /\|/g,
  splitPipe: / \|/,
  slashPipe: /\\\|/g,
  carriageReturn: /\r\n|\r/g,
  spaceLine: /^ +$/gm,
  notSpaceStart: /^\S*/,
  endingNewline: /\n$/,
  listItemRegex: arg => new RegExp(`^( {0,3}${arg})((?:[	 ][^\\n]*)?(?:\\n|$))`),
  nextBulletRegex: arg => new RegExp(`^ {0,${Math.min(3, arg - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
  hrRegex: arg => new RegExp(`^ {0,${Math.min(3, arg - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
  fencesBeginRegex: arg => new RegExp(`^ {0,${Math.min(3, arg - 1)}}(?:\`\`\`|~~~)`),
  headingBeginRegex: arg => new RegExp(`^ {0,${Math.min(3, arg - 1)}}#`),
  htmlBeginRegex: arg => new RegExp(`^ {0,${Math.min(3, arg - 1)}}<(?:[a-z].*>|!--)`, "i")
};

var newline = /^(?:[ \t]*(?:\n|$))+/;

var code = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;

var fences = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;

var hr = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;

var heading = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;

var const_Tt = /(?:[*+-]|\d{1,9}[.)])/;

var const_mn = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;

var regex = fn_b(const_mn).replace(/bull/g, const_Tt).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();

var regex2 = fn_b(const_mn).replace(/bull/g, const_Tt).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();

var const__t = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/;

var const_tr = /^[^\n]+/;

var const_At = /(?!\s*\])(?:\\[\s\S]|[^\[\]\\])+/;

var regex3 = fn_b(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", const_At).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();

var regex4 = fn_b(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, const_Tt).getRegex();

var const_He = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";

var const_Et = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;

var regex5 = fn_b("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))", "i").replace("comment", const_Et).replace("tag", const_He).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();

var regex6 = fn_b(const__t).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", const_He).getRegex();

var regex7 = fn_b(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", regex6).getRegex();

var normal = {
  blockquote: regex7,
  code,
  def: regex3,
  fences,
  heading,
  hr,
  html: regex5,
  lheading: regex,
  list: regex4,
  newline,
  paragraph: regex6,
  table: _backpedal,
  text: const_tr
};

var regex8 = fn_b("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", const_He).getRegex();

var gfm = {
  ...normal,
  lheading: regex2,
  table: regex8,
  paragraph: fn_b(const__t).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", regex8).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", const_He).getRegex()
};

var pedantic = {
  ...normal,
  html: fn_b(`^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`).replace("comment", const_Et).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
  def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
  heading: /^(#{1,6})(.*)(?:\n+|$)/,
  fences: _backpedal,
  lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
  paragraph: fn_b(const__t).replace("hr", hr).replace("heading", ` *#{1,6} *[^
]`).replace("lheading", regex).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
};

var escape2 = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;

var code2 = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;

var br = /^( {2,}|\\)\n(?!\s*$)/;

var const_ur = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;

var const_Ge = /[\p{P}\p{S}]/u;

var const_St = /[\s\p{P}\p{S}]/u;

var const_wn = /[^\s\p{P}\p{S}]/u;

var regex9 = fn_b(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, const_St).getRegex();

var const_Tn = /(?!~)[\p{P}\p{S}]/u;

var const_hr = /(?!~)[\s\p{P}\p{S}]/u;

var const_fr = /(?:[^\s\p{P}\p{S}]|~)/u;

var regex10 = fn_b(/link|precode-code|html/, "g").replace("link", /\[(?:[^\[\]`]|(?<a>`+)[^`]+\k<a>(?!`))*?\]\((?:\\[\s\S]|[^\\\(\)]|\((?:\\[\s\S]|[^\\\(\)])*\))*\)/).replace("precode-", const_Xn ? "(?<!`)()" : "(^^|[^`])").replace("code", /(?<b>`+)[^`]+\k<b>(?!`)/).replace("html", /<(?! )[^<>]*?>/).getRegex();

var const__n = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/;

var regex11 = fn_b(const__n, "u").replace(/punct/g, const_Ge).getRegex();

var regex12 = fn_b(const__n, "u").replace(/punct/g, const_Tn).getRegex();

var const_An = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";

var regex13 = fn_b(const_An, "gu").replace(/notPunctSpace/g, const_wn).replace(/punctSpace/g, const_St).replace(/punct/g, const_Ge).getRegex();

var regex14 = fn_b(const_An, "gu").replace(/notPunctSpace/g, const_fr).replace(/punctSpace/g, const_hr).replace(/punct/g, const_Tn).getRegex();

var regex15 = fn_b("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)", "gu").replace(/notPunctSpace/g, const_wn).replace(/punctSpace/g, const_St).replace(/punct/g, const_Ge).getRegex();

var regex16 = fn_b(/\\(punct)/, "gu").replace(/punct/g, const_Ge).getRegex();

var regex17 = fn_b(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();

var regex18 = fn_b(const_Et).replace("(?:-->|$)", "-->").getRegex();

var regex19 = fn_b("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment", regex18).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();

var const_Ue = /(?:\[(?:\\[\s\S]|[^\[\]\\])*\]|\\[\s\S]|`+[^`]*?`+(?!`)|[^\[\]\\`])*?/;

var regex20 = fn_b(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", const_Ue).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();

var regex21 = fn_b(/^!?\[(label)\]\[(ref)\]/).replace("label", const_Ue).replace("ref", const_At).getRegex();

var regex22 = fn_b(/^!?\[(ref)\](?:\[\])?/).replace("ref", const_At).getRegex();

var regex23 = fn_b("reflink|nolink(?!\\()", "g").replace("reflink", regex21).replace("nolink", regex22).getRegex();

var const_en = /[hH][tT][tT][pP][sS]?|[fF][tT][pP]/;

var normal2 = {
  _backpedal,
  anyPunctuation: regex16,
  autolink: regex17,
  blockSkip: regex10,
  br,
  code: code2,
  del: _backpedal,
  emStrongLDelim: regex11,
  emStrongRDelimAst: regex13,
  emStrongRDelimUnd: regex15,
  escape: escape2,
  link: regex20,
  nolink: regex22,
  punctuation: regex9,
  reflink: regex21,
  reflinkSearch: regex23,
  tag: regex19,
  text: const_ur,
  url: _backpedal
};

var pedantic2 = {
  ...normal2,
  link: fn_b(/^!?\[(label)\]\((.*?)\)/).replace("label", const_Ue).getRegex(),
  reflink: fn_b(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", const_Ue).getRegex()
};

var gfm2 = {
  ...normal2,
  emStrongRDelimAst: regex14,
  emStrongLDelim: regex12,
  url: fn_b(/^((?:protocol):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/).replace("protocol", const_en).replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
  _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
  del: /^(~~?)(?=[^\s~])((?:\\[\s\S]|[^\\])*?(?:\\[\s\S]|[^\s~\\]))\1(?=[^~]|$)/,
  text: fn_b(/^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|protocol:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/).replace("protocol", const_en).getRegex()
};

var breaks = {
  ...gfm2,
  br: fn_b(br).replace("{2,}", "*").getRegex(),
  text: fn_b(gfm2.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
};

var block = {
  normal,
  gfm,
  pedantic
};

var inline = {
  normal: normal2,
  gfm: gfm2,
  breaks,
  pedantic: pedantic2
};

var const_Lr = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

var fn_tn = arg => const_Lr[arg];

function fn_Q(arg, arg2) {
  if (arg2) {
    if (other.escapeTest.test(arg)) return arg.replace(other.escapeReplace, fn_tn);
  } else if (other.escapeTestNoEncode.test(arg)) return arg.replace(other.escapeReplaceNoEncode, fn_tn);
  return arg;
}

function fn_nn(arg) {
  try {
    arg = encodeURI(arg).replace(other.percentDecode, "%");
  } catch {
    return null;
  }
  return arg;
}

function fn_rn(arg, arg2) {
  let value = arg.replace(other.findPipe, (arg3, arg4, arg5) => {
      let value3 = !1,
        value4 = arg4;
      for (; --value4 >= 0 && arg5[value4] === "\\";) value3 = !value3;
      return value3 ? "|" : " |";
    }),
    value2 = value.split(other.splitPipe),
    count = 0;
  if (value2[0].trim() || value2.shift(), value2.length > 0 && !value2.at(-1)?.trim() && value2.pop(), arg2) if (value2.length > arg2) value2.splice(arg2);else for (; value2.length < arg2;) value2.push("");
  for (; count < value2.length; count++) value2[count] = value2[count].trim().replace(other.slashPipe, "|");
  return value2;
}

function fn_ge(arg, arg2, arg3) {
  let length = arg.length;
  if (length === 0) return "";
  let count = 0;
  for (; count < length && arg.charAt(length - count - 1) === arg2;) count++;
  return arg.slice(0, length - count);
}

function fn_Ir(arg, arg2) {
  if (arg.indexOf(arg2[1]) === -1) return -1;
  let count = 0;
  for (let count2 = 0; count2 < arg.length; count2++) if (arg[count2] === "\\") count2++;else if (arg[count2] === arg2[0]) count++;else if (arg[count2] === arg2[1] && (count--, count < 0)) return count2;
  return count > 0 ? -2 : -1;
}

function fn_sn(arg, arg2, raw, arg3, arg4) {
  let href = arg2.href,
    title = arg2.title || null,
    text = arg[1].replace(arg4.other.outputLinkReplace, "$1");
  arg3.state.inLink = !0;
  let value = {
    type: arg[0].charAt(0) === "!" ? "image" : "link",
    raw,
    href,
    title,
    text,
    tokens: arg3.inlineTokens(text)
  };
  return arg3.state.inLink = !1, value;
}

function fn_Dr(arg, arg2, arg3) {
  let value = arg.match(arg3.other.indentCodeCompensation);
  if (value === null) return arg2;
  let value2 = value[1];
  return arg2.split(`
`).map(item => {
    let value3 = item.match(arg3.other.beginningSpace);
    if (value3 === null) return item;
    let [value4] = value3;
    return value4.length >= value2.length ? item.slice(value2.length) : item;
  }).join(`
`);
}

var Class_Fe = class {
  options;
  rules;
  lexer;
  constructor(arg) {
    this.options = arg || const_te;
  }
  space(arg) {
    let value = this.rules.block.newline.exec(arg);
    if (value && value[0].length > 0) return {
      type: "space",
      raw: value[0]
    };
  }
  code(arg) {
    let value = this.rules.block.code.exec(arg);
    if (value) {
      let value2 = value[0].replace(this.rules.other.codeRemoveIndent, "");
      return {
        type: "code",
        raw: value[0],
        codeBlockStyle: "indented",
        text: this.options.pedantic ? value2 : fn_ge(value2, `
`)
      };
    }
  }
  fences(arg) {
    let value = this.rules.block.fences.exec(arg);
    if (value) {
      let raw = value[0],
        text = fn_Dr(raw, value[3] || "", this.rules);
      return {
        type: "code",
        raw,
        lang: value[2] ? value[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : value[2],
        text
      };
    }
  }
  heading(arg) {
    let value = this.rules.block.heading.exec(arg);
    if (value) {
      let text = value[2].trim();
      if (this.rules.other.endingHash.test(text)) {
        let value2 = fn_ge(text, "#");
        (this.options.pedantic || !value2 || this.rules.other.endingSpaceChar.test(value2)) && (text = value2.trim());
      }
      return {
        type: "heading",
        raw: value[0],
        depth: value[1].length,
        text,
        tokens: this.lexer.inline(text)
      };
    }
  }
  hr(arg) {
    let value = this.rules.block.hr.exec(arg);
    if (value) return {
      type: "hr",
      raw: fn_ge(value[0], `
`)
    };
  }
  blockquote(arg) {
    let value = this.rules.block.blockquote.exec(arg);
    if (value) {
      let value2 = fn_ge(value[0], `
`).split(`
`),
        raw = "",
        text = "",
        tokens = [];
      for (; value2.length > 0;) {
        let value3 = !1,
          list = [],
          value4;
        for (value4 = 0; value4 < value2.length; value4++) if (this.rules.other.blockquoteStart.test(value2[value4])) list.push(value2[value4]), value3 = !0;else if (!value3) list.push(value2[value4]);else break;
        value2 = value2.slice(value4);
        let value5 = list.join(`
`),
          value6 = value5.replace(this.rules.other.blockquoteSetextReplace, `
    $1`).replace(this.rules.other.blockquoteSetextReplace2, "");
        raw = raw ? `${raw}
${value5}` : value5, text = text ? `${text}
${value6}` : value6;
        let top = this.lexer.state.top;
        if (this.lexer.state.top = !0, this.lexer.blockTokens(value6, tokens, !0), this.lexer.state.top = top, value2.length === 0) break;
        let value7 = tokens.at(-1);
        if (value7?.type === "code") break;
        if (value7?.type === "blockquote") {
          let value8 = value7,
            value9 = value8.raw + `
` + value2.join(`
`),
            value10 = this.blockquote(value9);
          tokens[tokens.length - 1] = value10, raw = raw.substring(0, raw.length - value8.raw.length) + value10.raw, text = text.substring(0, text.length - value8.text.length) + value10.text;
          break;
        } else if (value7?.type === "list") {
          let value8 = value7,
            value9 = value8.raw + `
` + value2.join(`
`),
            value10 = this.list(value9);
          tokens[tokens.length - 1] = value10, raw = raw.substring(0, raw.length - value7.raw.length) + value10.raw, text = text.substring(0, text.length - value8.raw.length) + value10.raw, value2 = value9.substring(tokens.at(-1).raw.length).split(`
`);
          continue;
        }
      }
      return {
        type: "blockquote",
        raw,
        tokens,
        text
      };
    }
  }
  list(arg) {
    let value = this.rules.block.list.exec(arg);
    if (value) {
      let value2 = value[1].trim(),
        ordered = value2.length > 1,
        value3 = {
          type: "list",
          raw: "",
          ordered,
          start: ordered ? +value2.slice(0, -1) : "",
          loose: !1,
          items: []
        };
      value2 = ordered ? `\\d{1,9}\\${value2.slice(-1)}` : `\\${value2}`, this.options.pedantic && (value2 = ordered ? value2 : "[*+-]");
      let itemRegex = this.rules.other.listItemRegex(value2),
        value4 = !1;
      for (; arg;) {
        let value6 = !1,
          raw = "",
          text = "";
        if (!(value = itemRegex.exec(arg)) || this.rules.block.hr.test(arg)) break;
        raw = value[0], arg = arg.substring(raw.length);
        let value7 = value[2].split(`
`, 1)[0].replace(this.rules.other.listReplaceTabs, arg2 => " ".repeat(3 * arg2.length)),
          value8 = arg.split(`
`, 1)[0],
          value9 = !value7.trim(),
          searchResult = 0;
        if (this.options.pedantic ? (searchResult = 2, text = value7.trimStart()) : value9 ? searchResult = value[1].length + 1 : (searchResult = value[2].search(this.rules.other.nonSpaceChar), searchResult = searchResult > 4 ? 1 : searchResult, text = value7.slice(searchResult), searchResult += value[1].length), value9 && this.rules.other.blankLine.test(value8) && (raw += value8 + `
`, arg = arg.substring(value8.length + 1), value6 = !0), !value6) {
          let value10 = this.rules.other.nextBulletRegex(searchResult),
            value11 = this.rules.other.hrRegex(searchResult),
            value12 = this.rules.other.fencesBeginRegex(searchResult),
            value13 = this.rules.other.headingBeginRegex(searchResult),
            value14 = this.rules.other.htmlBeginRegex(searchResult);
          for (; arg;) {
            let value15 = arg.split(`
`, 1)[0],
              value16;
            if (value8 = value15, this.options.pedantic ? (value8 = value8.replace(this.rules.other.listReplaceNesting, "  "), value16 = value8) : value16 = value8.replace(this.rules.other.tabCharGlobal, "    "), value12.test(value8) || value13.test(value8) || value14.test(value8) || value10.test(value8) || value11.test(value8)) break;
            if (value16.search(this.rules.other.nonSpaceChar) >= searchResult || !value8.trim()) text += `
` + value16.slice(searchResult);else {
              if (value9 || value7.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4 || value12.test(value7) || value13.test(value7) || value11.test(value7)) break;
              text += `
` + value8;
            }
            !value9 && !value8.trim() && (value9 = !0), raw += value15 + `
`, arg = arg.substring(value15.length + 1), value7 = value16.slice(searchResult);
          }
        }
        value3.loose || (value4 ? value3.loose = !0 : this.rules.other.doubleBlankLine.test(raw) && (value4 = !0)), value3.items.push({
          type: "list_item",
          raw,
          task: !!this.options.gfm && this.rules.other.listIsTask.test(text),
          loose: !1,
          text,
          tokens: []
        }), value3.raw += raw;
      }
      let value5 = value3.items.at(-1);
      if (value5) value5.raw = value5.raw.trimEnd(), value5.text = value5.text.trimEnd();else return;
      value3.raw = value3.raw.trimEnd();
      for (let item of value3.items) {
        if (this.lexer.state.top = !1, item.tokens = this.lexer.blockTokens(item.text, []), item.task) {
          if (item.text = item.text.replace(this.rules.other.listReplaceTask, ""), item.tokens[0]?.type === "text" || item.tokens[0]?.type === "paragraph") {
            item.tokens[0].raw = item.tokens[0].raw.replace(this.rules.other.listReplaceTask, ""), item.tokens[0].text = item.tokens[0].text.replace(this.rules.other.listReplaceTask, "");
            for (let value7 = this.lexer.inlineQueue.length - 1; value7 >= 0; value7--) if (this.rules.other.listIsTask.test(this.lexer.inlineQueue[value7].src)) {
              this.lexer.inlineQueue[value7].src = this.lexer.inlineQueue[value7].src.replace(this.rules.other.listReplaceTask, "");
              break;
            }
          }
          let value6 = this.rules.other.listTaskCheckbox.exec(item.raw);
          if (value6) {
            let value7 = {
              type: "checkbox",
              raw: value6[0] + " ",
              checked: value6[0] !== "[ ]"
            };
            item.checked = value7.checked, value3.loose ? item.tokens[0] && ["paragraph", "text"].includes(item.tokens[0].type) && "tokens" in item.tokens[0] && item.tokens[0].tokens ? (item.tokens[0].raw = value7.raw + item.tokens[0].raw, item.tokens[0].text = value7.raw + item.tokens[0].text, item.tokens[0].tokens.unshift(value7)) : item.tokens.unshift({
              type: "paragraph",
              raw: value7.raw,
              text: value7.raw,
              tokens: [value7]
            }) : item.tokens.unshift(value7);
          }
        }
        if (!value3.loose) {
          let value6 = item.tokens.filter(token => token.type === "space"),
            loose = value6.length > 0 && value6.some(item2 => this.rules.other.anyLine.test(item2.raw));
          value3.loose = loose;
        }
      }
      if (value3.loose) for (let item of value3.items) {
        item.loose = !0;
        for (let token of item.tokens) token.type === "text" && (token.type = "paragraph");
      }
      return value3;
    }
  }
  html(arg) {
    let value = this.rules.block.html.exec(arg);
    if (value) return {
      type: "html",
      block: !0,
      raw: value[0],
      pre: value[1] === "pre" || value[1] === "script" || value[1] === "style",
      text: value[0]
    };
  }
  def(arg) {
    let value = this.rules.block.def.exec(arg);
    if (value) {
      let tag = value[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " "),
        href = value[2] ? value[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "",
        title = value[3] ? value[3].substring(1, value[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : value[3];
      return {
        type: "def",
        tag,
        raw: value[0],
        href,
        title
      };
    }
  }
  table(arg) {
    let value = this.rules.block.table.exec(arg);
    if (!value || !this.rules.other.tableDelimiter.test(value[2])) return;
    let value2 = fn_rn(value[1]),
      value3 = value[2].replace(this.rules.other.tableAlignChars, "").split("|"),
      value4 = value[3]?.trim() ? value[3].replace(this.rules.other.tableRowBlankLine, "").split(`
`) : [],
      value5 = {
        type: "table",
        raw: value[0],
        header: [],
        align: [],
        rows: []
      };
    if (value2.length === value3.length) {
      for (let item of value3) this.rules.other.tableAlignRight.test(item) ? value5.align.push("right") : this.rules.other.tableAlignCenter.test(item) ? value5.align.push("center") : this.rules.other.tableAlignLeft.test(item) ? value5.align.push("left") : value5.align.push(null);
      for (let count = 0; count < value2.length; count++) value5.header.push({
        text: value2[count],
        tokens: this.lexer.inline(value2[count]),
        header: !0,
        align: value5.align[count]
      });
      for (let item of value4) value5.rows.push(fn_rn(item, value5.header.length).map((text, index) => ({
        text,
        tokens: this.lexer.inline(text),
        header: !1,
        align: value5.align[index]
      })));
      return value5;
    }
  }
  lheading(arg) {
    let value = this.rules.block.lheading.exec(arg);
    if (value) return {
      type: "heading",
      raw: value[0],
      depth: value[2].charAt(0) === "=" ? 1 : 2,
      text: value[1],
      tokens: this.lexer.inline(value[1])
    };
  }
  paragraph(arg) {
    let value = this.rules.block.paragraph.exec(arg);
    if (value) {
      let text = value[1].charAt(value[1].length - 1) === `
` ? value[1].slice(0, -1) : value[1];
      return {
        type: "paragraph",
        raw: value[0],
        text,
        tokens: this.lexer.inline(text)
      };
    }
  }
  text(arg) {
    let value = this.rules.block.text.exec(arg);
    if (value) return {
      type: "text",
      raw: value[0],
      text: value[0],
      tokens: this.lexer.inline(value[0])
    };
  }
  escape(arg) {
    let value = this.rules.inline.escape.exec(arg);
    if (value) return {
      type: "escape",
      raw: value[0],
      text: value[1]
    };
  }
  tag(arg) {
    let value = this.rules.inline.tag.exec(arg);
    if (value) return !this.lexer.state.inLink && this.rules.other.startATag.test(value[0]) ? this.lexer.state.inLink = !0 : this.lexer.state.inLink && this.rules.other.endATag.test(value[0]) && (this.lexer.state.inLink = !1), !this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(value[0]) ? this.lexer.state.inRawBlock = !0 : this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(value[0]) && (this.lexer.state.inRawBlock = !1), {
      type: "html",
      raw: value[0],
      inLink: this.lexer.state.inLink,
      inRawBlock: this.lexer.state.inRawBlock,
      block: !1,
      text: value[0]
    };
  }
  link(arg) {
    let value = this.rules.inline.link.exec(arg);
    if (value) {
      let value2 = value[2].trim();
      if (!this.options.pedantic && this.rules.other.startAngleBracket.test(value2)) {
        if (!this.rules.other.endAngleBracket.test(value2)) return;
        let value5 = fn_ge(value2.slice(0, -1), "\\");
        if ((value2.length - value5.length) % 2 === 0) return;
      } else {
        let value5 = fn_Ir(value[2], "()");
        if (value5 === -2) return;
        if (value5 > -1) {
          let value6 = (value[0].indexOf("!") === 0 ? 5 : 4) + value[1].length + value5;
          value[2] = value[2].substring(0, value5), value[0] = value[0].substring(0, value6).trim(), value[3] = "";
        }
      }
      let value3 = value[2],
        value4 = "";
      if (this.options.pedantic) {
        let value5 = this.rules.other.pedanticHrefTitle.exec(value3);
        value5 && (value3 = value5[1], value4 = value5[3]);
      } else value4 = value[3] ? value[3].slice(1, -1) : "";
      return value3 = value3.trim(), this.rules.other.startAngleBracket.test(value3) && (this.options.pedantic && !this.rules.other.endAngleBracket.test(value2) ? value3 = value3.slice(1) : value3 = value3.slice(1, -1)), fn_sn(value, {
        href: value3 && value3.replace(this.rules.inline.anyPunctuation, "$1"),
        title: value4 && value4.replace(this.rules.inline.anyPunctuation, "$1")
      }, value[0], this.lexer, this.rules);
    }
  }
  reflink(arg, arg2) {
    let value;
    if ((value = this.rules.inline.reflink.exec(arg)) || (value = this.rules.inline.nolink.exec(arg))) {
      let value2 = (value[2] || value[1]).replace(this.rules.other.multipleSpaceGlobal, " "),
        value3 = arg2[value2.toLowerCase()];
      if (!value3) {
        let text = value[0].charAt(0);
        return {
          type: "text",
          raw: text,
          text
        };
      }
      return fn_sn(value, value3, value[0], this.lexer, this.rules);
    }
  }
  emStrong(arg, arg2, arg3 = "") {
    let value = this.rules.inline.emStrongLDelim.exec(arg);
    if (!(!value || value[3] && arg3.match(this.rules.other.unicodeAlphaNumeric)) && (!(value[1] || value[2]) || !arg3 || this.rules.inline.punctuation.exec(arg3))) {
      let value2 = [...value[0]].length - 1,
        value3,
        length,
        value4 = value2,
        count = 0,
        value5 = value[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
      for (value5.lastIndex = 0, arg2 = arg2.slice(-1 * arg.length + value2); (value = value5.exec(arg2)) != null;) {
        if (value3 = value[1] || value[2] || value[3] || value[4] || value[5] || value[6], !value3) continue;
        if (length = [...value3].length, value[3] || value[4]) {
          value4 += length;
          continue;
        } else if ((value[5] || value[6]) && value2 % 3 && !((value2 + length) % 3)) {
          count += length;
          continue;
        }
        if (value4 -= length, value4 > 0) continue;
        length = Math.min(length, length + value4 + count);
        let length2 = [...value[0]][0].length,
          raw = arg.slice(0, value2 + value.index + length2 + length);
        if (Math.min(value2, length) % 2) {
          let text2 = raw.slice(1, -1);
          return {
            type: "em",
            raw,
            text: text2,
            tokens: this.lexer.inlineTokens(text2)
          };
        }
        let text = raw.slice(2, -2);
        return {
          type: "strong",
          raw,
          text,
          tokens: this.lexer.inlineTokens(text)
        };
      }
    }
  }
  codespan(arg) {
    let value = this.rules.inline.code.exec(arg);
    if (value) {
      let text = value[2].replace(this.rules.other.newLineCharGlobal, " "),
        value2 = this.rules.other.nonSpaceChar.test(text),
        value3 = this.rules.other.startingSpaceChar.test(text) && this.rules.other.endingSpaceChar.test(text);
      return value2 && value3 && (text = text.substring(1, text.length - 1)), {
        type: "codespan",
        raw: value[0],
        text
      };
    }
  }
  br(arg) {
    let value = this.rules.inline.br.exec(arg);
    if (value) return {
      type: "br",
      raw: value[0]
    };
  }
  del(arg) {
    let value = this.rules.inline.del.exec(arg);
    if (value) return {
      type: "del",
      raw: value[0],
      text: value[2],
      tokens: this.lexer.inlineTokens(value[2])
    };
  }
  autolink(arg) {
    let value = this.rules.inline.autolink.exec(arg);
    if (value) {
      let text, href;
      return value[2] === "@" ? (text = value[1], href = "mailto:" + text) : (text = value[1], href = text), {
        type: "link",
        raw: value[0],
        text,
        href,
        tokens: [{
          type: "text",
          raw: text,
          text
        }]
      };
    }
  }
  url(arg) {
    let value;
    if (value = this.rules.inline.url.exec(arg)) {
      let text, href;
      if (value[2] === "@") text = value[0], href = "mailto:" + text;else {
        let value2;
        do value2 = value[0], value[0] = this.rules.inline._backpedal.exec(value[0])?.[0] ?? ""; while (value2 !== value[0]);
        text = value[0], value[1] === "www." ? href = "http://" + value[0] : href = value[0];
      }
      return {
        type: "link",
        raw: value[0],
        text,
        href,
        tokens: [{
          type: "text",
          raw: text,
          text
        }]
      };
    }
  }
  inlineText(arg) {
    let value = this.rules.inline.text.exec(arg);
    if (value) {
      let inRawBlock = this.lexer.state.inRawBlock;
      return {
        type: "text",
        raw: value[0],
        text: value[0],
        escaped: inRawBlock
      };
    }
  }
};

var Class_H = class value {
  tokens;
  options;
  state;
  inlineQueue;
  tokenizer;
  constructor(arg) {
    this.tokens = [], this.tokens.links = Object.create(null), this.options = arg || const_te, this.options.tokenizer = this.options.tokenizer || new Class_Fe(), this.tokenizer = this.options.tokenizer, this.tokenizer.options = this.options, this.tokenizer.lexer = this, this.inlineQueue = [], this.state = {
      inLink: !1,
      inRawBlock: !1,
      top: !0
    };
    let rules = {
      other,
      block: block.normal,
      inline: inline.normal
    };
    this.options.pedantic ? (rules.block = block.pedantic, rules.inline = inline.pedantic) : this.options.gfm && (rules.block = block.gfm, this.options.breaks ? rules.inline = inline.breaks : rules.inline = inline.gfm), this.tokenizer.rules = rules;
  }
  static get rules() {
    return {
      block,
      inline
    };
  }
  static lex(arg, arg2) {
    return new value(arg2).lex(arg);
  }
  static lexInline(arg, arg2) {
    return new value(arg2).inlineTokens(arg);
  }
  lex(arg) {
    arg = arg.replace(other.carriageReturn, `
`), this.blockTokens(arg, this.tokens);
    for (let count = 0; count < this.inlineQueue.length; count++) {
      let value2 = this.inlineQueue[count];
      this.inlineTokens(value2.src, value2.tokens);
    }
    return this.inlineQueue = [], this.tokens;
  }
  blockTokens(arg, arg2 = [], arg3 = !1) {
    for (this.options.pedantic && (arg = arg.replace(other.tabCharGlobal, "    ").replace(other.spaceLine, "")); arg;) {
      let value2;
      if (this.options.extensions?.block?.some(arg4 => (value2 = arg4.call({
        lexer: this
      }, arg, arg2)) ? (arg = arg.substring(value2.raw.length), arg2.push(value2), !0) : !1)) continue;
      if (value2 = this.tokenizer.space(arg)) {
        arg = arg.substring(value2.raw.length);
        let value4 = arg2.at(-1);
        value2.raw.length === 1 && value4 !== void 0 ? value4.raw += `
` : arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.code(arg)) {
        arg = arg.substring(value2.raw.length);
        let value4 = arg2.at(-1);
        value4?.type === "paragraph" || value4?.type === "text" ? (value4.raw += (value4.raw.endsWith(`
`) ? "" : `
`) + value2.raw, value4.text += `
` + value2.text, this.inlineQueue.at(-1).src = value4.text) : arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.fences(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.heading(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.hr(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.blockquote(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.list(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.html(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.def(arg)) {
        arg = arg.substring(value2.raw.length);
        let value4 = arg2.at(-1);
        value4?.type === "paragraph" || value4?.type === "text" ? (value4.raw += (value4.raw.endsWith(`
`) ? "" : `
`) + value2.raw, value4.text += `
` + value2.raw, this.inlineQueue.at(-1).src = value4.text) : this.tokens.links[value2.tag] || (this.tokens.links[value2.tag] = {
          href: value2.href,
          title: value2.title
        }, arg2.push(value2));
        continue;
      }
      if (value2 = this.tokenizer.table(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      if (value2 = this.tokenizer.lheading(arg)) {
        arg = arg.substring(value2.raw.length), arg2.push(value2);
        continue;
      }
      let value3 = arg;
      if (this.options.extensions?.startBlock) {
        let value4 = 1 / 0,
          value5 = arg.slice(1),
          value6;
        this.options.extensions.startBlock.forEach(item => {
          value6 = item.call({
            lexer: this
          }, value5), typeof value6 == "number" && value6 >= 0 && (value4 = Math.min(value4, value6));
        }), value4 < 1 / 0 && value4 >= 0 && (value3 = arg.substring(0, value4 + 1));
      }
      if (this.state.top && (value2 = this.tokenizer.paragraph(value3))) {
        let value4 = arg2.at(-1);
        arg3 && value4?.type === "paragraph" ? (value4.raw += (value4.raw.endsWith(`
`) ? "" : `
`) + value2.raw, value4.text += `
` + value2.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = value4.text) : arg2.push(value2), arg3 = value3.length !== arg.length, arg = arg.substring(value2.raw.length);
        continue;
      }
      if (value2 = this.tokenizer.text(arg)) {
        arg = arg.substring(value2.raw.length);
        let value4 = arg2.at(-1);
        value4?.type === "text" ? (value4.raw += (value4.raw.endsWith(`
`) ? "" : `
`) + value2.raw, value4.text += `
` + value2.text, this.inlineQueue.pop(), this.inlineQueue.at(-1).src = value4.text) : arg2.push(value2);
        continue;
      }
      if (arg) {
        let value4 = "Infinite loop on byte: " + arg.charCodeAt(0);
        if (this.options.silent) {
          console.error(value4);
          break;
        } else throw new Error(value4);
      }
    }
    return this.state.top = !0, arg2;
  }
  inline(src, tokens = []) {
    return this.inlineQueue.push({
      src,
      tokens
    }), tokens;
  }
  inlineTokens(arg, arg2 = []) {
    let value2 = arg,
      value3 = null;
    if (this.tokens.links) {
      let value7 = Object.keys(this.tokens.links);
      if (value7.length > 0) for (; (value3 = this.tokenizer.rules.inline.reflinkSearch.exec(value2)) != null;) value7.includes(value3[0].slice(value3[0].lastIndexOf("[") + 1, -1)) && (value2 = value2.slice(0, value3.index) + "[" + "a".repeat(value3[0].length - 2) + "]" + value2.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex));
    }
    for (; (value3 = this.tokenizer.rules.inline.anyPunctuation.exec(value2)) != null;) value2 = value2.slice(0, value3.index) + "++" + value2.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
    let value4;
    for (; (value3 = this.tokenizer.rules.inline.blockSkip.exec(value2)) != null;) value4 = value3[2] ? value3[2].length : 0, value2 = value2.slice(0, value3.index + value4) + "[" + "a".repeat(value3[0].length - value4 - 2) + "]" + value2.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
    value2 = this.options.hooks?.emStrongMask?.call({
      lexer: this
    }, value2) ?? value2;
    let value5 = !1,
      value6 = "";
    for (; arg;) {
      value5 || (value6 = ""), value5 = !1;
      let value7;
      if (this.options.extensions?.inline?.some(arg3 => (value7 = arg3.call({
        lexer: this
      }, arg, arg2)) ? (arg = arg.substring(value7.raw.length), arg2.push(value7), !0) : !1)) continue;
      if (value7 = this.tokenizer.escape(arg)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.tag(arg)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.link(arg)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.reflink(arg, this.tokens.links)) {
        arg = arg.substring(value7.raw.length);
        let value9 = arg2.at(-1);
        value7.type === "text" && value9?.type === "text" ? (value9.raw += value7.raw, value9.text += value7.text) : arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.emStrong(arg, value2, value6)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.codespan(arg)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.br(arg)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.del(arg)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (value7 = this.tokenizer.autolink(arg)) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      if (!this.state.inLink && (value7 = this.tokenizer.url(arg))) {
        arg = arg.substring(value7.raw.length), arg2.push(value7);
        continue;
      }
      let value8 = arg;
      if (this.options.extensions?.startInline) {
        let value9 = 1 / 0,
          value10 = arg.slice(1),
          value11;
        this.options.extensions.startInline.forEach(item => {
          value11 = item.call({
            lexer: this
          }, value10), typeof value11 == "number" && value11 >= 0 && (value9 = Math.min(value9, value11));
        }), value9 < 1 / 0 && value9 >= 0 && (value8 = arg.substring(0, value9 + 1));
      }
      if (value7 = this.tokenizer.inlineText(value8)) {
        arg = arg.substring(value7.raw.length), value7.raw.slice(-1) !== "_" && (value6 = value7.raw.slice(-1)), value5 = !0;
        let value9 = arg2.at(-1);
        value9?.type === "text" ? (value9.raw += value7.raw, value9.text += value7.text) : arg2.push(value7);
        continue;
      }
      if (arg) {
        let value9 = "Infinite loop on byte: " + arg.charCodeAt(0);
        if (this.options.silent) {
          console.error(value9);
          break;
        } else throw new Error(value9);
      }
    }
    return arg2;
  }
};

var Class_Be = class {
  options;
  parser;
  constructor(arg) {
    this.options = arg || const_te;
  }
  space(arg) {
    return "";
  }
  code({
    text,
    lang,
    escaped
  }) {
    let value = (lang || "").match(other.notSpaceStart)?.[0],
      value2 = text.replace(other.endingNewline, "") + `
`;
    return value ? '<pre><code class="language-' + fn_Q(value) + '">' + (escaped ? value2 : fn_Q(value2, !0)) + `</code></pre>
` : "<pre><code>" + (escaped ? value2 : fn_Q(value2, !0)) + `</code></pre>
`;
  }
  blockquote({
    tokens
  }) {
    return `<blockquote>
${this.parser.parse(tokens)}</blockquote>
`;
  }
  html({
    text
  }) {
    return text;
  }
  def(arg) {
    return "";
  }
  heading({
    tokens,
    depth
  }) {
    return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>
`;
  }
  hr(arg) {
    return `<hr>
`;
  }
  list(arg) {
    let ordered = arg.ordered,
      start = arg.start,
      value = "";
    for (let count = 0; count < arg.items.length; count++) {
      let value4 = arg.items[count];
      value += this.listitem(value4);
    }
    let value2 = ordered ? "ol" : "ul",
      value3 = ordered && start !== 1 ? ' start="' + start + '"' : "";
    return "<" + value2 + value3 + `>
` + value + "</" + value2 + `>
`;
  }
  listitem(arg) {
    return `<li>${this.parser.parse(arg.tokens)}</li>
`;
  }
  checkbox({
    checked
  }) {
    return "<input " + (checked ? 'checked="" ' : "") + 'disabled="" type="checkbox"> ';
  }
  paragraph({
    tokens
  }) {
    return `<p>${this.parser.parseInline(tokens)}</p>
`;
  }
  table(arg) {
    let value = "",
      text = "";
    for (let count = 0; count < arg.header.length; count++) text += this.tablecell(arg.header[count]);
    value += this.tablerow({
      text
    });
    let value2 = "";
    for (let count = 0; count < arg.rows.length; count++) {
      let value3 = arg.rows[count];
      text = "";
      for (let count2 = 0; count2 < value3.length; count2++) text += this.tablecell(value3[count2]);
      value2 += this.tablerow({
        text
      });
    }
    return value2 && (value2 = `<tbody>${value2}</tbody>`), `<table>
<thead>
` + value + `</thead>
` + value2 + `</table>
`;
  }
  tablerow({
    text
  }) {
    return `<tr>
${text}</tr>
`;
  }
  tablecell(arg) {
    let inline2 = this.parser.parseInline(arg.tokens),
      value = arg.header ? "th" : "td";
    return (arg.align ? `<${value} align="${arg.align}">` : `<${value}>`) + inline2 + `</${value}>
`;
  }
  strong({
    tokens
  }) {
    return `<strong>${this.parser.parseInline(tokens)}</strong>`;
  }
  em({
    tokens
  }) {
    return `<em>${this.parser.parseInline(tokens)}</em>`;
  }
  codespan({
    text
  }) {
    return `<code>${fn_Q(text, !0)}</code>`;
  }
  br(arg) {
    return "<br>";
  }
  del({
    tokens
  }) {
    return `<del>${this.parser.parseInline(tokens)}</del>`;
  }
  link({
    href,
    title,
    tokens
  }) {
    let inline2 = this.parser.parseInline(tokens),
      value = fn_nn(href);
    if (value === null) return inline2;
    href = value;
    let value2 = '<a href="' + href + '"';
    return title && (value2 += ' title="' + fn_Q(title) + '"'), value2 += ">" + inline2 + "</a>", value2;
  }
  image({
    href,
    title,
    text,
    tokens
  }) {
    tokens && (text = this.parser.parseInline(tokens, this.parser.textRenderer));
    let value = fn_nn(href);
    if (value === null) return fn_Q(text);
    href = value;
    let value2 = `<img src="${href}" alt="${text}"`;
    return title && (value2 += ` title="${fn_Q(title)}"`), value2 += ">", value2;
  }
  text(arg) {
    return "tokens" in arg && arg.tokens ? this.parser.parseInline(arg.tokens) : "escaped" in arg && arg.escaped ? arg.text : fn_Q(arg.text);
  }
};

var Class_Lt = class {
  strong({
    text
  }) {
    return text;
  }
  em({
    text
  }) {
    return text;
  }
  codespan({
    text
  }) {
    return text;
  }
  del({
    text
  }) {
    return text;
  }
  html({
    text
  }) {
    return text;
  }
  text({
    text
  }) {
    return text;
  }
  link({
    text
  }) {
    return "" + text;
  }
  image({
    text
  }) {
    return "" + text;
  }
  br() {
    return "";
  }
  checkbox({
    raw
  }) {
    return raw;
  }
};

var Class_G = class value {
  options;
  renderer;
  textRenderer;
  constructor(arg) {
    this.options = arg || const_te, this.options.renderer = this.options.renderer || new Class_Be(), this.renderer = this.options.renderer, this.renderer.options = this.options, this.renderer.parser = this, this.textRenderer = new Class_Lt();
  }
  static parse(arg, arg2) {
    return new value(arg2).parse(arg);
  }
  static parseInline(arg, arg2) {
    return new value(arg2).parseInline(arg);
  }
  parse(arg) {
    let value2 = "";
    for (let count = 0; count < arg.length; count++) {
      let value3 = arg[count];
      if (this.options.extensions?.renderers?.[value3.type]) {
        let value5 = value3,
          value6 = this.options.extensions.renderers[value5.type].call({
            parser: this
          }, value5);
        if (value6 !== !1 || !["space", "hr", "heading", "code", "table", "blockquote", "list", "html", "def", "paragraph", "text"].includes(value5.type)) {
          value2 += value6 || "";
          continue;
        }
      }
      let value4 = value3;
      switch (value4.type) {
        case "space":
          {
            value2 += this.renderer.space(value4);
            break;
          }
        case "hr":
          {
            value2 += this.renderer.hr(value4);
            break;
          }
        case "heading":
          {
            value2 += this.renderer.heading(value4);
            break;
          }
        case "code":
          {
            value2 += this.renderer.code(value4);
            break;
          }
        case "table":
          {
            value2 += this.renderer.table(value4);
            break;
          }
        case "blockquote":
          {
            value2 += this.renderer.blockquote(value4);
            break;
          }
        case "list":
          {
            value2 += this.renderer.list(value4);
            break;
          }
        case "checkbox":
          {
            value2 += this.renderer.checkbox(value4);
            break;
          }
        case "html":
          {
            value2 += this.renderer.html(value4);
            break;
          }
        case "def":
          {
            value2 += this.renderer.def(value4);
            break;
          }
        case "paragraph":
          {
            value2 += this.renderer.paragraph(value4);
            break;
          }
        case "text":
          {
            value2 += this.renderer.text(value4);
            break;
          }
        default:
          {
            let value5 = 'Token with "' + value4.type + '" type was not found.';
            if (this.options.silent) return console.error(value5), "";
            throw new Error(value5);
          }
      }
    }
    return value2;
  }
  parseInline(arg, arg2 = this.renderer) {
    let value2 = "";
    for (let count = 0; count < arg.length; count++) {
      let value3 = arg[count];
      if (this.options.extensions?.renderers?.[value3.type]) {
        let value5 = this.options.extensions.renderers[value3.type].call({
          parser: this
        }, value3);
        if (value5 !== !1 || !["escape", "html", "link", "image", "strong", "em", "codespan", "br", "del", "text"].includes(value3.type)) {
          value2 += value5 || "";
          continue;
        }
      }
      let value4 = value3;
      switch (value4.type) {
        case "escape":
          {
            value2 += arg2.text(value4);
            break;
          }
        case "html":
          {
            value2 += arg2.html(value4);
            break;
          }
        case "link":
          {
            value2 += arg2.link(value4);
            break;
          }
        case "image":
          {
            value2 += arg2.image(value4);
            break;
          }
        case "checkbox":
          {
            value2 += arg2.checkbox(value4);
            break;
          }
        case "strong":
          {
            value2 += arg2.strong(value4);
            break;
          }
        case "em":
          {
            value2 += arg2.em(value4);
            break;
          }
        case "codespan":
          {
            value2 += arg2.codespan(value4);
            break;
          }
        case "br":
          {
            value2 += arg2.br(value4);
            break;
          }
        case "del":
          {
            value2 += arg2.del(value4);
            break;
          }
        case "text":
          {
            value2 += arg2.text(value4);
            break;
          }
        default:
          {
            let value5 = 'Token with "' + value4.type + '" type was not found.';
            if (this.options.silent) return console.error(value5), "";
            throw new Error(value5);
          }
      }
    }
    return value2;
  }
};

var Class_we = class {
  options;
  block;
  constructor(arg) {
    this.options = arg || const_te;
  }
  static passThroughHooks = new Set(["preprocess", "postprocess", "processAllTokens", "emStrongMask"]);
  static passThroughHooksRespectAsync = new Set(["preprocess", "postprocess", "processAllTokens"]);
  preprocess(arg) {
    return arg;
  }
  postprocess(arg) {
    return arg;
  }
  processAllTokens(arg) {
    return arg;
  }
  emStrongMask(arg) {
    return arg;
  }
  provideLexer() {
    return this.block ? Class_H.lex : Class_H.lexInline;
  }
  provideParser() {
    return this.block ? Class_G.parse : Class_G.parseInline;
  }
};

var Class_Sn = class {
  defaults = fn_wt();
  options = this.setOptions;
  parse = this.parseMarkdown(!0);
  parseInline = this.parseMarkdown(!1);
  Parser = Class_G;
  Renderer = Class_Be;
  TextRenderer = Class_Lt;
  Lexer = Class_H;
  Tokenizer = Class_Fe;
  Hooks = Class_we;
  constructor(...arg) {
    this.use(...arg);
  }
  walkTokens(arg, arg2) {
    let list = [];
    for (let item of arg) switch (list = list.concat(arg2.call(this, item)), item.type) {
      case "table":
        {
          let value = item;
          for (let item2 of value.header) list = list.concat(this.walkTokens(item2.tokens, arg2));
          for (let row of value.rows) for (let item2 of row) list = list.concat(this.walkTokens(item2.tokens, arg2));
          break;
        }
      case "list":
        {
          let value = item;
          list = list.concat(this.walkTokens(value.items, arg2));
          break;
        }
      default:
        {
          let value = item;
          this.defaults.extensions?.childTokens?.[value.type] ? this.defaults.extensions.childTokens[value.type].forEach(item2 => {
            let value2 = value[item2].flat(1 / 0);
            list = list.concat(this.walkTokens(value2, arg2));
          }) : value.tokens && (list = list.concat(this.walkTokens(value.tokens, arg2)));
        }
    }
    return list;
  }
  use(...arg) {
    let extensions = this.defaults.extensions || {
      renderers: {},
      childTokens: {}
    };
    return arg.forEach(item => {
      let value = {
        ...item
      };
      if (value.async = this.defaults.async || value.async || !1, item.extensions && (item.extensions.forEach(extension => {
        if (!extension.name) throw new Error("extension name required");
        if ("renderer" in extension) {
          let value2 = extensions.renderers[extension.name];
          value2 ? extensions.renderers[extension.name] = function (...arg2) {
            let value3 = extension.renderer.apply(this, arg2);
            return value3 === !1 && (value3 = value2.apply(this, arg2)), value3;
          } : extensions.renderers[extension.name] = extension.renderer;
        }
        if ("tokenizer" in extension) {
          if (!extension.level || extension.level !== "block" && extension.level !== "inline") throw new Error("extension level must be 'block' or 'inline'");
          let value2 = extensions[extension.level];
          value2 ? value2.unshift(extension.tokenizer) : extensions[extension.level] = [extension.tokenizer], extension.start && (extension.level === "block" ? extensions.startBlock ? extensions.startBlock.push(extension.start) : extensions.startBlock = [extension.start] : extension.level === "inline" && (extensions.startInline ? extensions.startInline.push(extension.start) : extensions.startInline = [extension.start]));
        }
        "childTokens" in extension && extension.childTokens && (extensions.childTokens[extension.name] = extension.childTokens);
      }), value.extensions = extensions), item.renderer) {
        let renderer = this.defaults.renderer || new Class_Be(this.defaults);
        for (let value2 in item.renderer) {
          if (!(value2 in renderer)) throw new Error(`renderer '${value2}' does not exist`);
          if (["options", "parser"].includes(value2)) continue;
          let value3 = value2,
            value4 = item.renderer[value3],
            value5 = renderer[value3];
          renderer[value3] = (...arg2) => {
            let value6 = value4.apply(renderer, arg2);
            return value6 === !1 && (value6 = value5.apply(renderer, arg2)), value6 || "";
          };
        }
        value.renderer = renderer;
      }
      if (item.tokenizer) {
        let tokenizer = this.defaults.tokenizer || new Class_Fe(this.defaults);
        for (let value2 in item.tokenizer) {
          if (!(value2 in tokenizer)) throw new Error(`tokenizer '${value2}' does not exist`);
          if (["options", "rules", "lexer"].includes(value2)) continue;
          let value3 = value2,
            value4 = item.tokenizer[value3],
            value5 = tokenizer[value3];
          tokenizer[value3] = (...arg2) => {
            let value6 = value4.apply(tokenizer, arg2);
            return value6 === !1 && (value6 = value5.apply(tokenizer, arg2)), value6;
          };
        }
        value.tokenizer = tokenizer;
      }
      if (item.hooks) {
        let hooks = this.defaults.hooks || new Class_we();
        for (let value2 in item.hooks) {
          if (!(value2 in hooks)) throw new Error(`hook '${value2}' does not exist`);
          if (["options", "block"].includes(value2)) continue;
          let value3 = value2,
            value4 = item.hooks[value3],
            value5 = hooks[value3];
          Class_we.passThroughHooks.has(value2) ? hooks[value3] = arg2 => {
            if (this.defaults.async && Class_we.passThroughHooksRespectAsync.has(value2)) return (async () => {
              let value7 = await value4.call(hooks, arg2);
              return value5.call(hooks, value7);
            })();
            let value6 = value4.call(hooks, arg2);
            return value5.call(hooks, value6);
          } : hooks[value3] = (...arg2) => {
            if (this.defaults.async) return (async () => {
              let value7 = await value4.apply(hooks, arg2);
              return value7 === !1 && (value7 = await value5.apply(hooks, arg2)), value7;
            })();
            let value6 = value4.apply(hooks, arg2);
            return value6 === !1 && (value6 = value5.apply(hooks, arg2)), value6;
          };
        }
        value.hooks = hooks;
      }
      if (item.walkTokens) {
        let walkTokens = this.defaults.walkTokens,
          walkTokens2 = item.walkTokens;
        value.walkTokens = function (arg2) {
          let list = [];
          return list.push(walkTokens2.call(this, arg2)), walkTokens && (list = list.concat(walkTokens.call(this, arg2))), list;
        };
      }
      this.defaults = {
        ...this.defaults,
        ...value
      };
    }), this;
  }
  setOptions(arg) {
    return this.defaults = {
      ...this.defaults,
      ...arg
    }, this;
  }
  lexer(arg, arg2) {
    return Class_H.lex(arg, arg2 ?? this.defaults);
  }
  parser(arg, arg2) {
    return Class_G.parse(arg, arg2 ?? this.defaults);
  }
  parseMarkdown(block2) {
    return (arg, arg2) => {
      let value = {
          ...arg2
        },
        options = {
          ...this.defaults,
          ...value
        },
        value2 = this.onError(!!options.silent, !!options.async);
      if (this.defaults.async === !0 && value.async === !1) return value2(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
      if (typeof arg > "u" || arg === null) return value2(new Error("marked(): input parameter is undefined or null"));
      if (typeof arg != "string") return value2(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(arg) + ", string expected"));
      if (options.hooks && (options.hooks.options = options, options.hooks.block = block2), options.async) return (async () => {
        let value3 = options.hooks ? await options.hooks.preprocess(arg) : arg,
          value4 = await (options.hooks ? await options.hooks.provideLexer() : block2 ? Class_H.lex : Class_H.lexInline)(value3, options),
          value5 = options.hooks ? await options.hooks.processAllTokens(value4) : value4;
        options.walkTokens && (await Promise.all(this.walkTokens(value5, options.walkTokens)));
        let value6 = await (options.hooks ? await options.hooks.provideParser() : block2 ? Class_G.parse : Class_G.parseInline)(value5, options);
        return options.hooks ? await options.hooks.postprocess(value6) : value6;
      })().catch(value2);
      try {
        options.hooks && (arg = options.hooks.preprocess(arg));
        let value3 = (options.hooks ? options.hooks.provideLexer() : block2 ? Class_H.lex : Class_H.lexInline)(arg, options);
        options.hooks && (value3 = options.hooks.processAllTokens(value3)), options.walkTokens && this.walkTokens(value3, options.walkTokens);
        let value4 = (options.hooks ? options.hooks.provideParser() : block2 ? Class_G.parse : Class_G.parseInline)(value3, options);
        return options.hooks && (value4 = options.hooks.postprocess(value4)), value4;
      } catch (error) {
        return value2(error);
      }
    };
  }
  onError(arg, arg2) {
    return arg3 => {
      if (arg3.message += `
Please report this to https://github.com/markedjs/marked.`, arg) {
        let value = "<p>An error occurred:</p><pre>" + fn_Q(arg3.message + "", !0) + "</pre>";
        return arg2 ? Promise.resolve(value) : value;
      }
      if (arg2) return Promise.reject(arg3);
      throw arg3;
    };
  }
};

var const_ee = new Class_Sn();

function fn_x(arg, arg2) {
  return const_ee.parse(arg, arg2);
}

fn_x.options = fn_x.setOptions = function (arg) {
  return const_ee.setOptions(arg), fn_x.defaults = const_ee.defaults, fn_dn(fn_x.defaults), fn_x;
}, fn_x.getDefaults = fn_wt, fn_x.defaults = const_te, fn_x.use = function (...arg) {
  return const_ee.use(...arg), fn_x.defaults = const_ee.defaults, fn_dn(fn_x.defaults), fn_x;
}, fn_x.walkTokens = function (arg, arg2) {
  return const_ee.walkTokens(arg, arg2);
}, fn_x.parseInline = const_ee.parseInline, fn_x.Parser = Class_G, fn_x.parser = Class_G.parse, fn_x.Renderer = Class_Be, fn_x.TextRenderer = Class_Lt, fn_x.Lexer = Class_H, fn_x.lexer = Class_H.lex, fn_x.Tokenizer = Class_Fe, fn_x.Hooks = Class_we, fn_x.parse = fn_x, fn_x.options, fn_x.setOptions, fn_x.use, fn_x.walkTokens, fn_x.parseInline, Class_G.parse, Class_H.lex;

const {
  entries,
  setPrototypeOf,
  isFrozen,
  getPrototypeOf,
  getOwnPropertyDescriptor
} = Object;

let {
  freeze,
  seal,
  create
} = Object;

let {
  apply,
  construct
} = typeof Reflect < "u" && Reflect;

freeze || (freeze = function (arg) {
  return arg;
}), seal || (seal = function (arg) {
  return arg;
}), apply || (apply = function (arg, arg2) {
  for (var length = arguments.length, array = new Array(length > 2 ? length - 2 : 0), count = 2; count < length; count++) array[count - 2] = arguments[count];
  return arg.apply(arg2, array);
}), construct || (construct = function (arg) {
  for (var length = arguments.length, array = new Array(length > 1 ? length - 1 : 0), count = 1; count < length; count++) array[count - 1] = arguments[count];
  return new arg(...array);
});

const const_ve = fn_N(Array.prototype.forEach);

const const_Mr = fn_N(Array.prototype.lastIndexOf);

const const_ln = fn_N(Array.prototype.pop);

const const_de = fn_N(Array.prototype.push);

const const_Nr = fn_N(Array.prototype.splice);

const const_ze = fn_N(String.prototype.toLowerCase);

const const_at2 = fn_N(String.prototype.toString);

const const_lt = fn_N(String.prototype.match);

const const_me = fn_N(String.prototype.replace);

const const_vr = fn_N(String.prototype.indexOf);

const const_Sr = fn_N(String.prototype.trim);

const const_B = fn_N(Object.prototype.hasOwnProperty);

const const_C = fn_N(RegExp.prototype.test);

const const_ke = fn_zr(TypeError);

function fn_N(arg) {
  return function (arg2) {
    arg2 instanceof RegExp && (arg2.lastIndex = 0);
    for (var length = arguments.length, array = new Array(length > 1 ? length - 1 : 0), count = 1; count < length; count++) array[count - 1] = arguments[count];
    return apply(arg, arg2, array);
  };
}

function fn_zr(arg) {
  return function () {
    for (var length = arguments.length, array = new Array(length), count = 0; count < length; count++) array[count] = arguments[count];
    return construct(arg, array);
  };
}

function fn_d(arg, arg2) {
  let value = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : const_ze;
  setPrototypeOf && setPrototypeOf(arg, null);
  let length = arg2.length;
  for (; length--;) {
    let value2 = arg2[length];
    if (typeof value2 == "string") {
      const value3 = value(value2);
      value3 !== value2 && (isFrozen(arg2) || (arg2[length] = value3), value2 = value3);
    }
    arg[value2] = !0;
  }
  return arg;
}

function fn_Ur(arg) {
  for (let count = 0; count < arg.length; count++) const_B(arg, count) || (arg[count] = null);
  return arg;
}

function fn_Z(arg) {
  const value = create(null);
  for (const [item, item2] of entries(arg)) const_B(arg, item) && (Array.isArray(item2) ? value[item] = fn_Ur(item2) : item2 && typeof item2 == "object" && item2.constructor === Object ? value[item] = fn_Z(item2) : value[item] = item2);
  return value;
}

function fn_be(prototypeOf, arg) {
  for (; prototypeOf !== null;) {
    const ownPropertyDescriptor = getOwnPropertyDescriptor(prototypeOf, arg);
    if (ownPropertyDescriptor) {
      if (ownPropertyDescriptor.get) return fn_N(ownPropertyDescriptor.get);
      if (typeof ownPropertyDescriptor.value == "function") return fn_N(ownPropertyDescriptor.value);
    }
    prototypeOf = getPrototypeOf(prototypeOf);
  }
  function fn() {
    return null;
  }
  return fn;
}

const const_on = freeze(["a", "abbr", "acronym", "address", "area", "article", "aside", "audio", "b", "bdi", "bdo", "big", "blink", "blockquote", "body", "br", "button", "canvas", "caption", "center", "cite", "code", "col", "colgroup", "content", "data", "datalist", "dd", "decorator", "del", "details", "dfn", "dialog", "dir", "div", "dl", "dt", "element", "em", "fieldset", "figcaption", "figure", "font", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "head", "header", "hgroup", "hr", "html", "i", "img", "input", "ins", "kbd", "label", "legend", "li", "main", "map", "mark", "marquee", "menu", "menuitem", "meter", "nav", "nobr", "ol", "optgroup", "option", "output", "p", "picture", "pre", "progress", "q", "rp", "rt", "ruby", "s", "samp", "search", "section", "select", "shadow", "slot", "small", "source", "spacer", "span", "strike", "strong", "style", "sub", "summary", "sup", "table", "tbody", "td", "template", "textarea", "tfoot", "th", "thead", "time", "tr", "track", "tt", "u", "ul", "var", "video", "wbr"]);

const const_ot = freeze(["svg", "a", "altglyph", "altglyphdef", "altglyphitem", "animatecolor", "animatemotion", "animatetransform", "circle", "clippath", "defs", "desc", "ellipse", "enterkeyhint", "exportparts", "filter", "font", "g", "glyph", "glyphref", "hkern", "image", "inputmode", "line", "lineargradient", "marker", "mask", "metadata", "mpath", "part", "path", "pattern", "polygon", "polyline", "radialgradient", "rect", "stop", "style", "switch", "symbol", "text", "textpath", "title", "tref", "tspan", "view", "vkern"]);

const const_ct = freeze(["feBlend", "feColorMatrix", "feComponentTransfer", "feComposite", "feConvolveMatrix", "feDiffuseLighting", "feDisplacementMap", "feDistantLight", "feDropShadow", "feFlood", "feFuncA", "feFuncB", "feFuncG", "feFuncR", "feGaussianBlur", "feImage", "feMerge", "feMergeNode", "feMorphology", "feOffset", "fePointLight", "feSpecularLighting", "feSpotLight", "feTile", "feTurbulence"]);

const const_Fr2 = freeze(["animate", "color-profile", "cursor", "discard", "font-face", "font-face-format", "font-face-name", "font-face-src", "font-face-uri", "foreignobject", "hatch", "hatchpath", "mesh", "meshgradient", "meshpatch", "meshrow", "missing-glyph", "script", "set", "solidcolor", "unknown", "use"]);

const const_ut = freeze(["math", "menclose", "merror", "mfenced", "mfrac", "mglyph", "mi", "mlabeledtr", "mmultiscripts", "mn", "mo", "mover", "mpadded", "mphantom", "mroot", "mrow", "ms", "mspace", "msqrt", "mstyle", "msub", "msup", "msubsup", "mtable", "mtd", "mtext", "mtr", "munder", "munderover", "mprescripts"]);

const const_Br = freeze(["maction", "maligngroup", "malignmark", "mlongdiv", "mscarries", "mscarry", "msgroup", "mstack", "msline", "msrow", "semantics", "annotation", "annotation-xml", "mprescripts", "none"]);

const const_cn = freeze(["#text"]);

const const_un = freeze(["accept", "action", "align", "alt", "autocapitalize", "autocomplete", "autopictureinpicture", "autoplay", "background", "bgcolor", "border", "capture", "cellpadding", "cellspacing", "checked", "cite", "class", "clear", "color", "cols", "colspan", "controls", "controlslist", "coords", "crossorigin", "datetime", "decoding", "default", "dir", "disabled", "disablepictureinpicture", "disableremoteplayback", "download", "draggable", "enctype", "enterkeyhint", "exportparts", "face", "for", "headers", "height", "hidden", "high", "href", "hreflang", "id", "inert", "inputmode", "integrity", "ismap", "kind", "label", "lang", "list", "loading", "loop", "low", "max", "maxlength", "media", "method", "min", "minlength", "multiple", "muted", "name", "nonce", "noshade", "novalidate", "nowrap", "open", "optimum", "part", "pattern", "placeholder", "playsinline", "popover", "popovertarget", "popovertargetaction", "poster", "preload", "pubdate", "radiogroup", "readonly", "rel", "required", "rev", "reversed", "role", "rows", "rowspan", "spellcheck", "scope", "selected", "shape", "size", "sizes", "slot", "span", "srclang", "start", "src", "srcset", "step", "style", "summary", "tabindex", "title", "translate", "type", "usemap", "valign", "value", "width", "wrap", "xmlns", "slot"]);

const const_pt = freeze(["accent-height", "accumulate", "additive", "alignment-baseline", "amplitude", "ascent", "attributename", "attributetype", "azimuth", "basefrequency", "baseline-shift", "begin", "bias", "by", "class", "clip", "clippathunits", "clip-path", "clip-rule", "color", "color-interpolation", "color-interpolation-filters", "color-profile", "color-rendering", "cx", "cy", "d", "dx", "dy", "diffuseconstant", "direction", "display", "divisor", "dur", "edgemode", "elevation", "end", "exponent", "fill", "fill-opacity", "fill-rule", "filter", "filterunits", "flood-color", "flood-opacity", "font-family", "font-size", "font-size-adjust", "font-stretch", "font-style", "font-variant", "font-weight", "fx", "fy", "g1", "g2", "glyph-name", "glyphref", "gradientunits", "gradienttransform", "height", "href", "id", "image-rendering", "in", "in2", "intercept", "k", "k1", "k2", "k3", "k4", "kerning", "keypoints", "keysplines", "keytimes", "lang", "lengthadjust", "letter-spacing", "kernelmatrix", "kernelunitlength", "lighting-color", "local", "marker-end", "marker-mid", "marker-start", "markerheight", "markerunits", "markerwidth", "maskcontentunits", "maskunits", "max", "mask", "mask-type", "media", "method", "mode", "min", "name", "numoctaves", "offset", "operator", "opacity", "order", "orient", "orientation", "origin", "overflow", "paint-order", "path", "pathlength", "patterncontentunits", "patterntransform", "patternunits", "points", "preservealpha", "preserveaspectratio", "primitiveunits", "r", "rx", "ry", "radius", "refx", "refy", "repeatcount", "repeatdur", "restart", "result", "rotate", "scale", "seed", "shape-rendering", "slope", "specularconstant", "specularexponent", "spreadmethod", "startoffset", "stddeviation", "stitchtiles", "stop-color", "stop-opacity", "stroke-dasharray", "stroke-dashoffset", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit", "stroke-opacity", "stroke", "stroke-width", "style", "surfacescale", "systemlanguage", "tabindex", "tablevalues", "targetx", "targety", "transform", "transform-origin", "text-anchor", "text-decoration", "text-rendering", "textlength", "type", "u1", "u2", "unicode", "values", "viewbox", "visibility", "version", "vert-adv-y", "vert-origin-x", "vert-origin-y", "width", "word-spacing", "wrap", "writing-mode", "xchannelselector", "ychannelselector", "x", "x1", "x2", "xmlns", "y", "y1", "y2", "z", "zoomandpan"]);

const const_pn = freeze(["accent", "accentunder", "align", "bevelled", "close", "columnsalign", "columnlines", "columnspan", "denomalign", "depth", "dir", "display", "displaystyle", "encoding", "fence", "frame", "height", "href", "id", "largeop", "length", "linethickness", "lspace", "lquote", "mathbackground", "mathcolor", "mathsize", "mathvariant", "maxsize", "minsize", "movablelimits", "notation", "numalign", "open", "rowalign", "rowlines", "rowspacing", "rowspan", "rspace", "rquote", "scriptlevel", "scriptminsize", "scriptsizemultiplier", "selection", "separator", "separators", "stretchy", "subscriptshift", "supscriptshift", "symmetric", "voffset", "width", "xmlns"]);

const const_Se = freeze(["xlink:href", "xml:id", "xlink:title", "xml:space", "xmlns:xlink"]);

const MUSTACHE_EXPR = seal(/\{\{[\w\W]*|[\w\W]*\}\}/gm);

const ERB_EXPR = seal(/<%[\w\W]*|[\w\W]*%>/gm);

const TMPLIT_EXPR = seal(/\$\{[\w\W]*/gm);

const DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/);

const ARIA_ATTR = seal(/^aria-[\-\w]+$/);

const IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i);

const IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);

const ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g);

const DOCTYPE_NAME = seal(/^html$/i);

const CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);

var const_hn = Object.freeze({
  __proto__: null,
  ARIA_ATTR,
  ATTR_WHITESPACE,
  CUSTOM_ELEMENT,
  DATA_ATTR,
  DOCTYPE_NAME,
  ERB_EXPR,
  IS_ALLOWED_URI,
  IS_SCRIPT_OR_DATA,
  MUSTACHE_EXPR,
  TMPLIT_EXPR
});

const const_xe = {
  element: 1,
  text: 3,
  progressingInstruction: 7,
  comment: 8,
  document: 9
};

const fn_Vr = function () {
  return typeof window > "u" ? null : window;
};

const fn_Qr = function (arg, arg2) {
  if (typeof arg != "object" || typeof arg.createPolicy != "function") return null;
  let attribute = null;
  const value = "data-tt-policy-suffix";
  arg2 && arg2.hasAttribute(value) && (attribute = arg2.getAttribute(value));
  const value2 = "dompurify" + (attribute ? "#" + attribute : "");
  try {
    return arg.createPolicy(value2, {
      createHTML(arg3) {
        return arg3;
      },
      createScriptURL(arg3) {
        return arg3;
      }
    });
  } catch {
    return console.warn("TrustedTypes policy " + value2 + " could not be created."), null;
  }
};

const fn_fn = function () {
  return {
    afterSanitizeAttributes: [],
    afterSanitizeElements: [],
    afterSanitizeShadowDOM: [],
    beforeSanitizeAttributes: [],
    beforeSanitizeElements: [],
    beforeSanitizeShadowDOM: [],
    uponSanitizeAttribute: [],
    uponSanitizeElement: [],
    uponSanitizeShadowNode: []
  };
};

function fn_Dn2() {
  let value = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : fn_Vr();
  const fn = arg => fn_Dn2(arg);
  if (fn.version = "3.3.1", fn.removed = [], !value || !value.document || value.document.nodeType !== const_xe.document || !value.Element) return fn.isSupported = !1, fn;
  let {
    document
  } = value;
  const value2 = document,
    currentScript = value2.currentScript,
    {
      DocumentFragment,
      HTMLTemplateElement,
      Node,
      Element,
      NodeFilter,
      NamedNodeMap = value.NamedNodeMap || value.MozNamedAttrMap,
      HTMLFormElement,
      DOMParser,
      trustedTypes
    } = value,
    prototype = Element.prototype,
    value3 = fn_be(prototype, "cloneNode"),
    value4 = fn_be(prototype, "remove"),
    value5 = fn_be(prototype, "nextSibling"),
    value6 = fn_be(prototype, "childNodes"),
    value7 = fn_be(prototype, "parentNode");
  if (typeof HTMLTemplateElement == "function") {
    const element2 = document.createElement("template");
    element2.content && element2.content.ownerDocument && (document = element2.content.ownerDocument);
  }
  let TRUSTED_TYPES_POLICY,
    hTML = "";
  const {
      implementation,
      createNodeIterator,
      createDocumentFragment,
      getElementsByTagName
    } = document,
    {
      importNode
    } = value2;
  let value8 = fn_fn();
  fn.isSupported = typeof entries == "function" && typeof value7 == "function" && implementation && implementation.createHTMLDocument !== void 0;
  const {
    MUSTACHE_EXPR: MUSTACHE_EXPR2,
    ERB_EXPR: ERB_EXPR2,
    TMPLIT_EXPR: TMPLIT_EXPR2,
    DATA_ATTR: DATA_ATTR2,
    ARIA_ATTR: ARIA_ATTR2,
    IS_SCRIPT_OR_DATA: IS_SCRIPT_OR_DATA2,
    ATTR_WHITESPACE: ATTR_WHITESPACE2,
    CUSTOM_ELEMENT: CUSTOM_ELEMENT2
  } = const_hn;
  let {
      IS_ALLOWED_URI: IS_ALLOWED_URI2
    } = const_hn,
    allowedTags = null;
  const value9 = fn_d({}, [...const_on, ...const_ot, ...const_ct, ...const_ut, ...const_cn]);
  let allowedAttributes = null;
  const value10 = fn_d({}, [...const_un, ...const_pt, ...const_pn, ...const_Se]);
  let CUSTOM_ELEMENT_HANDLING = Object.seal(create(null, {
      tagNameCheck: {
        writable: !0,
        configurable: !1,
        enumerable: !0,
        value: null
      },
      attributeNameCheck: {
        writable: !0,
        configurable: !1,
        enumerable: !0,
        value: null
      },
      allowCustomizedBuiltInElements: {
        writable: !0,
        configurable: !1,
        enumerable: !0,
        value: !1
      }
    })),
    value11 = null,
    value12 = null;
  const value13 = Object.seal(create(null, {
    tagCheck: {
      writable: !0,
      configurable: !1,
      enumerable: !0,
      value: null
    },
    attributeCheck: {
      writable: !0,
      configurable: !1,
      enumerable: !0,
      value: null
    }
  }));
  let value14 = !0,
    value15 = !0,
    ALLOW_UNKNOWN_PROTOCOLS = !1,
    value16 = !0,
    SAFE_FOR_TEMPLATES = !1,
    value17 = !0,
    WHOLE_DOCUMENT = !1,
    value18 = !1,
    FORCE_BODY = !1,
    RETURN_DOM = !1,
    RETURN_DOM_FRAGMENT = !1,
    RETURN_TRUSTED_TYPE = !1,
    value19 = !0,
    SANITIZE_NAMED_PROPS = !1;
  const value20 = "user-content-";
  let value21 = !0,
    IN_PLACE = !1,
    value22 = {},
    value23 = null;
  const value24 = fn_d({}, ["annotation-xml", "audio", "colgroup", "desc", "foreignobject", "head", "iframe", "math", "mi", "mn", "mo", "ms", "mtext", "noembed", "noframes", "noscript", "plaintext", "script", "style", "svg", "template", "thead", "title", "video", "xmp"]);
  let value25 = null;
  const value26 = fn_d({}, ["audio", "video", "img", "source", "image", "track"]);
  let value27 = null;
  const value28 = fn_d({}, ["alt", "class", "for", "id", "label", "name", "pattern", "placeholder", "role", "summary", "title", "value", "style", "xmlns"]),
    value29 = "http://www.w3.org/1998/Math/MathML",
    value30 = "http://www.w3.org/2000/svg",
    value31 = "http://www.w3.org/1999/xhtml";
  let namespaceURI = value31,
    value32 = !1,
    value33 = null;
  const value34 = fn_d({}, [value29, value30, value31], const_at2);
  let MATHML_TEXT_INTEGRATION_POINTS = fn_d({}, ["mi", "mo", "mn", "ms", "mtext"]),
    HTML_INTEGRATION_POINTS = fn_d({}, ["annotation-xml"]);
  const value35 = fn_d({}, ["title", "style", "font", "a", "script"]);
  let value36 = null;
  const list = ["application/xhtml+xml", "text/html"],
    value37 = "text/html";
  let value38 = null,
    value39 = null;
  const element = document.createElement("form"),
    fn2 = function (arg) {
      return arg instanceof RegExp || arg instanceof Function;
    },
    fn3 = function () {
      let value42 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
      if (!(value39 && value39 === value42)) {
        if ((!value42 || typeof value42 != "object") && (value42 = {}), value42 = fn_Z(value42), value36 = list.indexOf(value42.PARSER_MEDIA_TYPE) === -1 ? value37 : value42.PARSER_MEDIA_TYPE, value38 = value36 === "application/xhtml+xml" ? const_at2 : const_ze, allowedTags = const_B(value42, "ALLOWED_TAGS") ? fn_d({}, value42.ALLOWED_TAGS, value38) : value9, allowedAttributes = const_B(value42, "ALLOWED_ATTR") ? fn_d({}, value42.ALLOWED_ATTR, value38) : value10, value33 = const_B(value42, "ALLOWED_NAMESPACES") ? fn_d({}, value42.ALLOWED_NAMESPACES, const_at2) : value34, value27 = const_B(value42, "ADD_URI_SAFE_ATTR") ? fn_d(fn_Z(value28), value42.ADD_URI_SAFE_ATTR, value38) : value28, value25 = const_B(value42, "ADD_DATA_URI_TAGS") ? fn_d(fn_Z(value26), value42.ADD_DATA_URI_TAGS, value38) : value26, value23 = const_B(value42, "FORBID_CONTENTS") ? fn_d({}, value42.FORBID_CONTENTS, value38) : value24, value11 = const_B(value42, "FORBID_TAGS") ? fn_d({}, value42.FORBID_TAGS, value38) : fn_Z({}), value12 = const_B(value42, "FORBID_ATTR") ? fn_d({}, value42.FORBID_ATTR, value38) : fn_Z({}), value22 = const_B(value42, "USE_PROFILES") ? value42.USE_PROFILES : !1, value14 = value42.ALLOW_ARIA_ATTR !== !1, value15 = value42.ALLOW_DATA_ATTR !== !1, ALLOW_UNKNOWN_PROTOCOLS = value42.ALLOW_UNKNOWN_PROTOCOLS || !1, value16 = value42.ALLOW_SELF_CLOSE_IN_ATTR !== !1, SAFE_FOR_TEMPLATES = value42.SAFE_FOR_TEMPLATES || !1, value17 = value42.SAFE_FOR_XML !== !1, WHOLE_DOCUMENT = value42.WHOLE_DOCUMENT || !1, RETURN_DOM = value42.RETURN_DOM || !1, RETURN_DOM_FRAGMENT = value42.RETURN_DOM_FRAGMENT || !1, RETURN_TRUSTED_TYPE = value42.RETURN_TRUSTED_TYPE || !1, FORCE_BODY = value42.FORCE_BODY || !1, value19 = value42.SANITIZE_DOM !== !1, SANITIZE_NAMED_PROPS = value42.SANITIZE_NAMED_PROPS || !1, value21 = value42.KEEP_CONTENT !== !1, IN_PLACE = value42.IN_PLACE || !1, IS_ALLOWED_URI2 = value42.ALLOWED_URI_REGEXP || IS_ALLOWED_URI, namespaceURI = value42.NAMESPACE || value31, MATHML_TEXT_INTEGRATION_POINTS = value42.MATHML_TEXT_INTEGRATION_POINTS || MATHML_TEXT_INTEGRATION_POINTS, HTML_INTEGRATION_POINTS = value42.HTML_INTEGRATION_POINTS || HTML_INTEGRATION_POINTS, CUSTOM_ELEMENT_HANDLING = value42.CUSTOM_ELEMENT_HANDLING || {}, value42.CUSTOM_ELEMENT_HANDLING && fn2(value42.CUSTOM_ELEMENT_HANDLING.tagNameCheck) && (CUSTOM_ELEMENT_HANDLING.tagNameCheck = value42.CUSTOM_ELEMENT_HANDLING.tagNameCheck), value42.CUSTOM_ELEMENT_HANDLING && fn2(value42.CUSTOM_ELEMENT_HANDLING.attributeNameCheck) && (CUSTOM_ELEMENT_HANDLING.attributeNameCheck = value42.CUSTOM_ELEMENT_HANDLING.attributeNameCheck), value42.CUSTOM_ELEMENT_HANDLING && typeof value42.CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements == "boolean" && (CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = value42.CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements), SAFE_FOR_TEMPLATES && (value15 = !1), RETURN_DOM_FRAGMENT && (RETURN_DOM = !0), value22 && (allowedTags = fn_d({}, const_cn), allowedAttributes = [], value22.html === !0 && (fn_d(allowedTags, const_on), fn_d(allowedAttributes, const_un)), value22.svg === !0 && (fn_d(allowedTags, const_ot), fn_d(allowedAttributes, const_pt), fn_d(allowedAttributes, const_Se)), value22.svgFilters === !0 && (fn_d(allowedTags, const_ct), fn_d(allowedAttributes, const_pt), fn_d(allowedAttributes, const_Se)), value22.mathMl === !0 && (fn_d(allowedTags, const_ut), fn_d(allowedAttributes, const_pn), fn_d(allowedAttributes, const_Se))), value42.ADD_TAGS && (typeof value42.ADD_TAGS == "function" ? value13.tagCheck = value42.ADD_TAGS : (allowedTags === value9 && (allowedTags = fn_Z(allowedTags)), fn_d(allowedTags, value42.ADD_TAGS, value38))), value42.ADD_ATTR && (typeof value42.ADD_ATTR == "function" ? value13.attributeCheck = value42.ADD_ATTR : (allowedAttributes === value10 && (allowedAttributes = fn_Z(allowedAttributes)), fn_d(allowedAttributes, value42.ADD_ATTR, value38))), value42.ADD_URI_SAFE_ATTR && fn_d(value27, value42.ADD_URI_SAFE_ATTR, value38), value42.FORBID_CONTENTS && (value23 === value24 && (value23 = fn_Z(value23)), fn_d(value23, value42.FORBID_CONTENTS, value38)), value42.ADD_FORBID_CONTENTS && (value23 === value24 && (value23 = fn_Z(value23)), fn_d(value23, value42.ADD_FORBID_CONTENTS, value38)), value21 && (allowedTags["#text"] = !0), WHOLE_DOCUMENT && fn_d(allowedTags, ["html", "head", "body"]), allowedTags.table && (fn_d(allowedTags, ["tbody"]), delete value11.tbody), value42.TRUSTED_TYPES_POLICY) {
          if (typeof value42.TRUSTED_TYPES_POLICY.createHTML != "function") throw const_ke('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');
          if (typeof value42.TRUSTED_TYPES_POLICY.createScriptURL != "function") throw const_ke('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');
          TRUSTED_TYPES_POLICY = value42.TRUSTED_TYPES_POLICY, hTML = TRUSTED_TYPES_POLICY.createHTML("");
        } else TRUSTED_TYPES_POLICY === void 0 && (TRUSTED_TYPES_POLICY = fn_Qr(trustedTypes, currentScript)), TRUSTED_TYPES_POLICY !== null && typeof hTML == "string" && (hTML = TRUSTED_TYPES_POLICY.createHTML(""));
        freeze && freeze(value42), value39 = value42;
      }
    },
    value40 = fn_d({}, [...const_ot, ...const_ct, ...const_Fr2]),
    value41 = fn_d({}, [...const_ut, ...const_Br]),
    fn4 = function (arg) {
      let value42 = value7(arg);
      (!value42 || !value42.tagName) && (value42 = {
        namespaceURI,
        tagName: "template"
      });
      const value43 = const_ze(arg.tagName),
        value44 = const_ze(value42.tagName);
      return value33[arg.namespaceURI] ? arg.namespaceURI === value30 ? value42.namespaceURI === value31 ? value43 === "svg" : value42.namespaceURI === value29 ? value43 === "svg" && (value44 === "annotation-xml" || MATHML_TEXT_INTEGRATION_POINTS[value44]) : !!value40[value43] : arg.namespaceURI === value29 ? value42.namespaceURI === value31 ? value43 === "math" : value42.namespaceURI === value30 ? value43 === "math" && HTML_INTEGRATION_POINTS[value44] : !!value41[value43] : arg.namespaceURI === value31 ? value42.namespaceURI === value30 && !HTML_INTEGRATION_POINTS[value44] || value42.namespaceURI === value29 && !MATHML_TEXT_INTEGRATION_POINTS[value44] ? !1 : !value41[value43] && (value35[value43] || !value40[value43]) : !!(value36 === "application/xhtml+xml" && value33[arg.namespaceURI]) : !1;
    },
    fn5 = function (element2) {
      const_de(fn.removed, {
        element: element2
      });
      try {
        value7(element2).removeChild(element2);
      } catch {
        value4(element2);
      }
    },
    fn6 = function (arg, from) {
      try {
        const_de(fn.removed, {
          attribute: from.getAttributeNode(arg),
          from
        });
      } catch {
        const_de(fn.removed, {
          attribute: null,
          from
        });
      }
      if (from.removeAttribute(arg), arg === "is") if (RETURN_DOM || RETURN_DOM_FRAGMENT) try {
        fn5(from);
      } catch {} else try {
        from.setAttribute(arg, "");
      } catch {}
    },
    fn7 = function (arg) {
      let fromString = null,
        value42 = null;
      if (FORCE_BODY) arg = "<remove></remove>" + arg;else {
        const value44 = const_lt(arg, /^[\r\n\t ]+/);
        value42 = value44 && value44[0];
      }
      value36 === "application/xhtml+xml" && namespaceURI === value31 && (arg = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + arg + "</body></html>");
      const value43 = TRUSTED_TYPES_POLICY ? TRUSTED_TYPES_POLICY.createHTML(arg) : arg;
      if (namespaceURI === value31) try {
        fromString = new DOMParser().parseFromString(value43, value36);
      } catch {}
      if (!fromString || !fromString.documentElement) {
        fromString = implementation.createDocument(namespaceURI, "template", null);
        try {
          fromString.documentElement.innerHTML = value32 ? hTML : value43;
        } catch {}
      }
      const body = fromString.body || fromString.documentElement;
      return arg && value42 && body.insertBefore(document.createTextNode(value42), body.childNodes[0] || null), namespaceURI === value31 ? getElementsByTagName.call(fromString, WHOLE_DOCUMENT ? "html" : "body")[0] : WHOLE_DOCUMENT ? fromString.documentElement : body;
    },
    fn8 = function (arg) {
      return createNodeIterator.call(arg.ownerDocument || arg, arg, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null);
    },
    fn9 = function (arg) {
      return arg instanceof HTMLFormElement && (typeof arg.nodeName != "string" || typeof arg.textContent != "string" || typeof arg.removeChild != "function" || !(arg.attributes instanceof NamedNodeMap) || typeof arg.removeAttribute != "function" || typeof arg.setAttribute != "function" || typeof arg.namespaceURI != "string" || typeof arg.insertBefore != "function" || typeof arg.hasChildNodes != "function");
    },
    fn10 = function (arg) {
      return typeof Node == "function" && arg instanceof Node;
    };
  function fn11(arg, arg2, arg3) {
    const_ve(arg, arg4 => {
      arg4.call(fn, arg2, arg3, value39);
    });
  }
  const fn12 = function (arg) {
      let textContent = null;
      if (fn11(value8.beforeSanitizeElements, arg, null), fn9(arg)) return fn5(arg), !0;
      const tagName = value38(arg.nodeName);
      if (fn11(value8.uponSanitizeElement, arg, {
        tagName,
        allowedTags
      }), value17 && arg.hasChildNodes() && !fn10(arg.firstElementChild) && const_C(/<[/\w!]/g, arg.innerHTML) && const_C(/<[/\w!]/g, arg.textContent) || arg.nodeType === const_xe.progressingInstruction || value17 && arg.nodeType === const_xe.comment && const_C(/<[/\w]/g, arg.data)) return fn5(arg), !0;
      if (!(value13.tagCheck instanceof Function && value13.tagCheck(tagName)) && (!allowedTags[tagName] || value11[tagName])) {
        if (!value11[tagName] && fn14(tagName) && (CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof RegExp && const_C(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName) || CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.tagNameCheck(tagName))) return !1;
        if (value21 && !value23[tagName]) {
          const value42 = value7(arg) || arg.parentNode,
            value43 = value6(arg) || arg.childNodes;
          if (value43 && value42) {
            const length = value43.length;
            for (let value44 = length - 1; value44 >= 0; --value44) {
              const value45 = value3(value43[value44], !0);
              value45.__removalCount = (arg.__removalCount || 0) + 1, value42.insertBefore(value45, value5(arg));
            }
          }
        }
        return fn5(arg), !0;
      }
      return arg instanceof Element && !fn4(arg) || (tagName === "noscript" || tagName === "noembed" || tagName === "noframes") && const_C(/<\/no(script|embed|frames)/i, arg.innerHTML) ? (fn5(arg), !0) : (SAFE_FOR_TEMPLATES && arg.nodeType === const_xe.text && (textContent = arg.textContent, const_ve([MUSTACHE_EXPR2, ERB_EXPR2, TMPLIT_EXPR2], arg2 => {
        textContent = const_me(textContent, arg2, " ");
      }), arg.textContent !== textContent && (const_de(fn.removed, {
        element: arg.cloneNode()
      }), arg.textContent = textContent)), fn11(value8.afterSanitizeElements, arg, null), !1);
    },
    fn13 = function (arg, arg2, arg3) {
      if (value19 && (arg2 === "id" || arg2 === "name") && (arg3 in document || arg3 in element)) return !1;
      if (!(value15 && !value12[arg2] && const_C(DATA_ATTR2, arg2)) && !(value14 && const_C(ARIA_ATTR2, arg2)) && !(value13.attributeCheck instanceof Function && value13.attributeCheck(arg2, arg))) {
        if (!allowedAttributes[arg2] || value12[arg2]) {
          if (!(fn14(arg) && (CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof RegExp && const_C(CUSTOM_ELEMENT_HANDLING.tagNameCheck, arg) || CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.tagNameCheck(arg)) && (CUSTOM_ELEMENT_HANDLING.attributeNameCheck instanceof RegExp && const_C(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, arg2) || CUSTOM_ELEMENT_HANDLING.attributeNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.attributeNameCheck(arg2, arg)) || arg2 === "is" && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && (CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof RegExp && const_C(CUSTOM_ELEMENT_HANDLING.tagNameCheck, arg3) || CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.tagNameCheck(arg3)))) return !1;
        } else if (!value27[arg2] && !const_C(IS_ALLOWED_URI2, const_me(arg3, ATTR_WHITESPACE2, "")) && !((arg2 === "src" || arg2 === "xlink:href" || arg2 === "href") && arg !== "script" && const_vr(arg3, "data:") === 0 && value25[arg]) && !(ALLOW_UNKNOWN_PROTOCOLS && !const_C(IS_SCRIPT_OR_DATA2, const_me(arg3, ATTR_WHITESPACE2, ""))) && arg3) return !1;
      }
      return !0;
    },
    fn14 = function (arg) {
      return arg !== "annotation-xml" && const_lt(arg, CUSTOM_ELEMENT2);
    },
    fn15 = function (arg) {
      fn11(value8.beforeSanitizeAttributes, arg, null);
      const {
        attributes
      } = arg;
      if (!attributes || fn9(arg)) return;
      const value42 = {
        attrName: "",
        attrValue: "",
        keepAttr: !0,
        allowedAttributes,
        forceKeepAttr: void 0
      };
      let length = attributes.length;
      for (; length--;) {
        const value43 = attributes[length],
          {
            name,
            namespaceURI: namespaceURI2,
            value: value44
          } = value43,
          attrName = value38(name),
          value45 = value44;
        let attrValue = name === "value" ? value45 : const_Sr(value45);
        if (value42.attrName = attrName, value42.attrValue = attrValue, value42.keepAttr = !0, value42.forceKeepAttr = void 0, fn11(value8.uponSanitizeAttribute, arg, value42), attrValue = value42.attrValue, SANITIZE_NAMED_PROPS && (attrName === "id" || attrName === "name") && (fn6(name, arg), attrValue = value20 + attrValue), value17 && const_C(/((--!?|])>)|<\/(style|title|textarea)/i, attrValue)) {
          fn6(name, arg);
          continue;
        }
        if (attrName === "attributename" && const_lt(attrValue, "href")) {
          fn6(name, arg);
          continue;
        }
        if (value42.forceKeepAttr) continue;
        if (!value42.keepAttr) {
          fn6(name, arg);
          continue;
        }
        if (!value16 && const_C(/\/>/i, attrValue)) {
          fn6(name, arg);
          continue;
        }
        SAFE_FOR_TEMPLATES && const_ve([MUSTACHE_EXPR2, ERB_EXPR2, TMPLIT_EXPR2], arg2 => {
          attrValue = const_me(attrValue, arg2, " ");
        });
        const value46 = value38(arg.nodeName);
        if (!fn13(value46, attrName, attrValue)) {
          fn6(name, arg);
          continue;
        }
        if (TRUSTED_TYPES_POLICY && typeof trustedTypes == "object" && typeof trustedTypes.getAttributeType == "function" && !namespaceURI2) switch (trustedTypes.getAttributeType(value46, attrName)) {
          case "TrustedHTML":
            {
              attrValue = TRUSTED_TYPES_POLICY.createHTML(attrValue);
              break;
            }
          case "TrustedScriptURL":
            {
              attrValue = TRUSTED_TYPES_POLICY.createScriptURL(attrValue);
              break;
            }
        }
        if (attrValue !== value45) try {
          namespaceURI2 ? arg.setAttributeNS(namespaceURI2, name, attrValue) : arg.setAttribute(name, attrValue), fn9(arg) ? fn5(arg) : const_ln(fn.removed);
        } catch {
          fn6(name, arg);
        }
      }
      fn11(value8.afterSanitizeAttributes, arg, null);
    },
    fn16 = function value42(arg) {
      let value43 = null;
      const value44 = fn8(arg);
      for (fn11(value8.beforeSanitizeShadowDOM, arg, null); value43 = value44.nextNode();) fn11(value8.uponSanitizeShadowNode, value43, null), fn12(value43), fn15(value43), value43.content instanceof DocumentFragment && value42(value43.content);
      fn11(value8.afterSanitizeShadowDOM, arg, null);
    };
  return fn.sanitize = function (string) {
    let value42 = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {},
      value43 = null,
      value44 = null,
      value45 = null,
      value46 = null;
    if (value32 = !string, value32 && (string = "<!-->"), typeof string != "string" && !fn10(string)) if (typeof string.toString == "function") {
      if (string = string.toString(), typeof string != "string") throw const_ke("dirty is not a string, aborting");
    } else throw const_ke("toString is not a function");
    if (!fn.isSupported) return string;
    if (value18 || fn3(value42), fn.removed = [], typeof string == "string" && (IN_PLACE = !1), IN_PLACE) {
      if (string.nodeName) {
        const value49 = value38(string.nodeName);
        if (!allowedTags[value49] || value11[value49]) throw const_ke("root node is forbidden and cannot be sanitized in-place");
      }
    } else if (string instanceof Node) value43 = fn7("<!---->"), value44 = value43.ownerDocument.importNode(string, !0), value44.nodeType === const_xe.element && value44.nodeName === "BODY" || value44.nodeName === "HTML" ? value43 = value44 : value43.appendChild(value44);else {
      if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT && string.indexOf("<") === -1) return TRUSTED_TYPES_POLICY && RETURN_TRUSTED_TYPE ? TRUSTED_TYPES_POLICY.createHTML(string) : string;
      if (value43 = fn7(string), !value43) return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? hTML : "";
    }
    value43 && FORCE_BODY && fn5(value43.firstChild);
    const value47 = fn8(IN_PLACE ? string : value43);
    for (; value45 = value47.nextNode();) fn12(value45), fn15(value45), value45.content instanceof DocumentFragment && fn16(value45.content);
    if (IN_PLACE) return string;
    if (RETURN_DOM) {
      if (RETURN_DOM_FRAGMENT) for (value46 = createDocumentFragment.call(value43.ownerDocument); value43.firstChild;) value46.appendChild(value43.firstChild);else value46 = value43;
      return (allowedAttributes.shadowroot || allowedAttributes.shadowrootmode) && (value46 = importNode.call(value2, value46, !0)), value46;
    }
    let value48 = WHOLE_DOCUMENT ? value43.outerHTML : value43.innerHTML;
    return WHOLE_DOCUMENT && allowedTags["!doctype"] && value43.ownerDocument && value43.ownerDocument.doctype && value43.ownerDocument.doctype.name && const_C(DOCTYPE_NAME, value43.ownerDocument.doctype.name) && (value48 = "<!DOCTYPE " + value43.ownerDocument.doctype.name + `>
` + value48), SAFE_FOR_TEMPLATES && const_ve([MUSTACHE_EXPR2, ERB_EXPR2, TMPLIT_EXPR2], arg => {
      value48 = const_me(value48, arg, " ");
    }), TRUSTED_TYPES_POLICY && RETURN_TRUSTED_TYPE ? TRUSTED_TYPES_POLICY.createHTML(value48) : value48;
  }, fn.setConfig = function () {
    let value42 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
    fn3(value42), value18 = !0;
  }, fn.clearConfig = function () {
    value39 = null, value18 = !1;
  }, fn.isValidAttribute = function (arg, arg2, arg3) {
    value39 || fn3({});
    const value42 = value38(arg),
      value43 = value38(arg2);
    return fn13(value42, value43, arg3);
  }, fn.addHook = function (arg, arg2) {
    typeof arg2 == "function" && const_de(value8[arg], arg2);
  }, fn.removeHook = function (arg, arg2) {
    if (arg2 !== void 0) {
      const value42 = const_Mr(value8[arg], arg2);
      return value42 === -1 ? void 0 : const_Nr(value8[arg], value42, 1)[0];
    }
    return const_ln(value8[arg]);
  }, fn.removeHooks = function (arg) {
    value8[arg] = [];
  }, fn.removeAllHooks = function () {
    value8 = fn_fn();
  }, fn;
}

export var const_xt = fn_Dn2();

const const_Kr = 4e4;

export const const_Jr = ref(0);

let const__e = null;

const map = new Map();

const set = new Set();

function fn_es(arg) {
  switch (String(arg ?? "").trim().toLowerCase()) {
    case "js":
    case "mjs":
    case "cjs":
    case "javascript":
      return "javascript";
    case "jsx":
      return "jsx";
    case "ts":
    case "mts":
    case "cts":
    case "typescript":
      return "typescript";
    case "tsx":
      return "tsx";
    case "json":
    case "jsonc":
      return "json";
    case "py":
    case "python":
      return "python";
    case "css":
    case "scss":
      return "css";
    case "html":
    case "vue":
    case "xml":
    case "svg":
      return "html";
    case "md":
    case "markdown":
      return "markdown";
    default:
      return "";
  }
}

async function fn_ts(arg) {
  if (!(!arg || map.has(arg) || set.has(arg)) && !(typeof window > "u" || !globalThis.document?.createElement)) {
    set.add(arg);
    try {
      if (!const__e) {
        const value = await import("@/vendor/lezer-common.js");
        const__e = {
          classHighlighter: value.classHighlighter,
          highlightTree: value.highlightTree
        };
      }
      let parser = null;
      arg === "javascript" ? parser = (await (async () => {
        const {
          javascriptLanguage
        } = await import("@/vendor/codemirror-javascript.entry.js");
        return {
          javascriptLanguage
        };
      })()).javascriptLanguage.parser : arg === "jsx" ? parser = (await (async () => {
        const {
          jsxLanguage
        } = await import("@/vendor/codemirror-javascript.entry.js");
        return {
          jsxLanguage
        };
      })()).jsxLanguage.parser : arg === "typescript" ? parser = (await (async () => {
        const {
          typescriptLanguage
        } = await import("@/vendor/codemirror-javascript.entry.js");
        return {
          typescriptLanguage
        };
      })()).typescriptLanguage.parser : arg === "tsx" ? parser = (await (async () => {
        const {
          tsxLanguage
        } = await import("@/vendor/codemirror-javascript.entry.js");
        return {
          tsxLanguage
        };
      })()).tsxLanguage.parser : arg === "json" ? parser = (await (async () => {
        const {
          jsonLanguage
        } = await import("@/vendor/codemirror-json.entry.js");
        return {
          jsonLanguage
        };
      })()).jsonLanguage.parser : arg === "python" ? parser = (await (async () => {
        const {
          pythonLanguage
        } = await import("@/vendor/codemirror-php.entry.js");
        return {
          pythonLanguage
        };
      })()).pythonLanguage.parser : arg === "css" ? parser = (await (async () => {
        const {
          cssLanguage
        } = await import("@/vendor/codemirror-css.entry.js");
        return {
          cssLanguage
        };
      })()).cssLanguage.parser : arg === "html" ? parser = (await (async () => {
        const {
          htmlLanguage
        } = await import("@/vendor/codemirror-html.entry.js");
        return {
          htmlLanguage
        };
      })()).htmlLanguage.parser : arg === "markdown" && (parser = (await (async () => {
        const {
          markdownLanguage
        } = await import("@/vendor/codemirror-markdown.entry.js");
        return {
          markdownLanguage
        };
      })()).markdownLanguage.parser), map.set(arg, parser), parser && (const_Jr.value += 1);
    } catch {
      map.set(arg, null);
    } finally {
      set.delete(arg);
    }
  }
}

function fn_ns(arg, arg2, arg3) {
  if (!arg || arg.length > const_Kr) return arg3(arg);
  const value = fn_es(arg2);
  if (!value) {
    const light = lightLanguage(arg2);
    return light ? highlightLight(arg, light, arg3) : arg3(arg);
  }
  if (!map.has(value)) return fn_ts(value), arg3(arg);
  const value2 = map.get(value);
  if (!value2 || !const__e) return arg3(arg);
  try {
    const value3 = value2.parse(arg);
    let count = 0,
      value4 = "";
    return const__e.highlightTree(value3, const__e.classHighlighter, (arg4, arg5, arg6) => {
      if (arg4 > count && (value4 += arg3(arg.slice(count, arg4))), arg5 > arg4) {
        const value5 = arg6.replace(/[^a-zA-Z0-9 _-]/g, "").trim(),
          value6 = arg3(arg.slice(arg4, arg5));
        value4 += value5 ? `<span class="${value5}">${value6}</span>` : value6;
      }
      count = arg5;
    }), count < arg.length && (value4 += arg3(arg.slice(count))), value4;
  } catch {
    return arg3(arg);
  }
}

const const_rs = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

function fn_z2(arg) {
  return arg.replace(/[&<>"']/g, arg2 => const_rs[arg2]);
}

/** `text` as escaped HTML with colours; plain until the parser of `language` has loaded (const_Jr then changes). */
export function highlightCode(text, language) {
  return fn_ns(text, language, fn_z2);
}

function fn_ss(arg) {
  const value = new Class_Sn({
    gfm: !0,
    breaks: !1,
    async: !1
  });
  return value.use({
    extensions: mathExtensions,
    renderer: {
      html(arg2) {
        return fn_z2(arg2.text);
      },
      image,
      // A file on this computer; every other link keeps the default rendering.
      link(arg2) {
        const href = fileLinkHref(arg2.href, arg2.raw);
        return href ? `<a href="${fn_z2(href)}">${this.parser.parseInline(arg2.tokens)}</a>` : !1;
      },
      code(arg2) {
        const value2 = (arg2.lang ?? "").trim().split(/\s+/)[0] ?? "",
          value3 = fn_z2(arg.copyLabel),
          value4 = fn_z2(arg.wrapLabel),
          value5 = fn_z2(arg.foldLabel),
          value6 = fn_ns(arg2.text, value2, fn_z2);
        return `<div class="wb-md-code"><div class="wb-md-code__bar"><span class="wb-md-code__lang">${value2 ? fn_z2(value2) : "text"}</span><span class="wb-md-code__actions"><button type="button" class="wb-md-btn wb-md-fold" data-wb-fold aria-expanded="true" aria-label="${value5}">${value5}</button><button type="button" class="wb-md-btn wb-md-wrap" data-wb-wrap aria-pressed="false" aria-label="${value4}">${value4}</button><button type="button" class="wb-md-btn wb-md-copy" data-wb-copy aria-label="${value3}">${value3}</button></span></div><pre><code${value2 ? ` class="language-${fn_z2(value2)}"` : ""}>${value6}</code></pre></div>`;
      }
    }
  }), value;
}

function image(arg) {
  const value = arg.href.trim(),
    value2 = fn_z2(arg.text || value);
  return /^(?:data:image\/(?:png|jpe?g|gif|webp|avif|bmp);|blob:|fluxgate-preview:)/i.test(value) ? `<img src="${fn_z2(value)}" alt="${fn_z2(arg.text)}">` : `<a href="${fn_z2(fileLinkHref(value, arg.raw) ?? value)}" class="wb-md-image-link">${value2}</a>`;
}

const map2 = new Map();

function fn_On() {
  return typeof window < "u" && typeof const_xt.sanitize == "function" && const_xt.isSupported === !0;
}

export function fn_os(arg, arg2 = {}) {
  const value = arg ?? "";
  if (!fn_On()) return `<p>${fn_z2(value).replace(/\n/g, "<br>")}</p>`;
  return fn_as(markdownToHtml(value, arg2));
}

function parserFor(arg2) {
  const value2 = {
      copyLabel: arg2.copyLabel ?? "Copy",
      wrapLabel: arg2.wrapLabel ?? "Wrap",
      foldLabel: arg2.foldLabel ?? "Fold"
    },
    value3 = `${value2.copyLabel}\0${value2.wrapLabel}\0${value2.foldLabel}`;
  let value4 = map2.get(value3);
  value4 || (value4 = fn_ss(value2), map2.set(value3, value4));
  return value4;
}

/** HTML before it is sanitized; the interface uses fn_os. */
export function markdownToHtml(source, labels = {}) {
  return parserFor(labels).parse(source);
}

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: "\xA0" };

/** The words of a Markdown text as its rendering shows them; "\0" stands between blocks. */
export function markdownToText(source) {
  const inline = tokens => tokens.map(token => {
    if (token.type === "wbMath") return "";
    if (token.type === "br") return "\n";
    if (token.type === "image") return /^(?:data:image|blob:|fluxgate-preview:)/i.test(token.href.trim()) ? "" : token.text || token.href;
    if (token.tokens) return inline(token.tokens);
    return token.type === "text" ? token.text.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name) => entities[name]) : token.text ?? "";
  }).join("");
  const blocks = tokens => tokens.flatMap(token => {
    if (token.type === "list") return token.items.flatMap(item => blocks(item.tokens));
    if (token.type === "blockquote") return blocks(token.tokens);
    if (token.type === "table") return [token.header, ...token.rows].flat().map(cell => inline(cell.tokens));
    if (token.type === "space" || token.type === "hr" || token.type === "def" || token.type === "wbMathBlock") return [];
    return [token.tokens ? inline(token.tokens) : token.text ?? ""];
  });
  return blocks(parserFor({}).lexer(source)).join("\0");
}

export function fn_as(arg) {
  return fn_On() ? const_xt.sanitize(arg, {
    USE_PROFILES: {
      html: !0,
      mathMl: !0
    },
    FORBID_TAGS: ["style", "form", "input", "textarea", "select", "iframe", "object", "embed"],
    FORBID_ATTR: ["style"],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel|blob|fluxgate-preview):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i
  }) : fn_z2(arg);
}

export function fn_cs(arg, arg2) {
  const target = arg.target;
  if (!target || typeof target.closest != "function" || target.closest("[data-wb-hydrated]")) return null;
  const element = target.closest("[data-wb-copy]");
  if (element) {
    arg.preventDefault();
    const textContent = element.closest(".wb-md-code")?.querySelector("code")?.textContent ?? "";
    return element.classList?.add("is-copied"), typeof globalThis.setTimeout == "function" && setTimeout(() => element.classList?.remove("is-copied"), 1500), arg2(textContent), {
      kind: "copy"
    };
  }
  const element2 = target.closest("[data-wb-wrap]");
  if (element2) {
    arg.preventDefault();
    const wrapped = element2.closest(".wb-md-code")?.classList?.toggle("is-wrapped") ?? !1;
    return element2.setAttribute?.("aria-pressed", String(wrapped)), {
      kind: "wrap",
      wrapped
    };
  }
  const element3 = target.closest("[data-wb-fold]");
  if (element3) {
    arg.preventDefault();
    const folded = element3.closest(".wb-md-code")?.classList?.toggle("is-folded") ?? !1;
    return element3.setAttribute?.("aria-expanded", String(!folded)), {
      kind: "fold",
      folded
    };
  }
  const element4 = target.closest("a[href]");
  return element4 ? (arg.preventDefault(), {
    kind: "link",
    href: element4.getAttribute("href") ?? ""
  }) : null;
}
