// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function positionAt(text9, offset) {
  let line = 1, lineStart = 0, end = Math.min(Math.max(offset, 0), text9.length);
  for (let i = 0; i < end; i++)
    text9.charCodeAt(i) === 10 && (line++, lineStart = i + 1);
  return { line, column: end - lineStart + 1 };
}
function parseJsonc(text9) {
  let src = text9.charCodeAt(0) === 65279 ? ` ${text9.slice(1)}` : text9, i = 0, duplicates = [], fail12 = (message, at2 = i) => {
    throw new SyntaxFailure(message, at2);
  }, skip = () => {
    for (; ; ) {
      let ch2 = src[i];
      if (ch2 === " " || ch2 === "	" || ch2 === `
` || ch2 === "\r") {
        i++;
        continue;
      }
      if (ch2 === "/" && src[i + 1] === "/") {
        for (i += 2; i < src.length && src[i] !== `
`; ) i++;
        continue;
      }
      if (ch2 === "/" && src[i + 1] === "*") {
        let close = src.indexOf("*/", i + 2);
        close < 0 && fail12("unterminated block comment"), i = close + 2;
        continue;
      }
      return;
    }
  }, parseString2 = () => {
    let start = i;
    src[i] !== '"' && fail12("expected a string"), i++;
    let out2 = "";
    for (; ; ) {
      i >= src.length && fail12("unterminated string", start);
      let ch2 = src[i];
      if (ch2 === '"') {
        i++;
        break;
      }
      if ((ch2 === `
` || ch2 === "\r") && fail12("line break inside a string"), ch2 === "\\") {
        let esc2 = src[i + 1], map3 = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: `
`, r: "\r", t: "	" };
        if (esc2 !== void 0 && esc2 in map3) {
          out2 += map3[esc2], i += 2;
          continue;
        }
        if (esc2 === "u") {
          let hex3 = src.slice(i + 2, i + 6);
          /^[0-9a-fA-F]{4}$/.test(hex3) || fail12("invalid unicode escape"), out2 += String.fromCharCode(parseInt(hex3, 16)), i += 6;
          continue;
        }
        fail12("invalid escape sequence");
      }
      ch2.charCodeAt(0) < 32 && fail12("control character inside a string"), out2 += ch2, i++;
    }
    return { value: out2, start, end: i };
  }, parseValue = (path107) => {
    skip();
    let start = i, ch2 = src[i];
    if (ch2 === void 0 && fail12("unexpected end of file"), ch2 === "{") return parseObject4(path107);
    if (ch2 === "[") return parseArray2(path107);
    if (ch2 === '"') {
      let s = parseString2();
      return { type: "string", start: s.start, end: s.end, value: s.value };
    }
    if (ch2 === "-" || ch2 >= "0" && ch2 <= "9") {
      let m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      return m || fail12("invalid number"), i += m[0].length, { type: "number", start, end: i, value: Number(m[0]) };
    }
    for (let [word, value] of [["true", !0], ["false", !1], ["null", null]])
      if (src.startsWith(word, i) && !/[A-Za-z0-9_$]/.test(src[i + word.length] ?? ""))
        return i += word.length, value === null ? { type: "null", start, end: i, value: null } : { type: "boolean", start, end: i, value };
    return fail12(`unexpected character ${JSON.stringify(ch2)}`);
  }, parseObject4 = (path107) => {
    let start = i;
    i++;
    let properties = [], seen = /* @__PURE__ */ new Set();
    if (skip(), src[i] === "}")
      return i++, { type: "object", start, end: i, properties };
    for (; ; ) {
      if (skip(), src[i] === "}") {
        i++;
        break;
      }
      src[i] !== '"' && fail12("expected a property name in double quotes");
      let key = parseString2();
      skip(), src[i] !== ":" && fail12('expected ":" after the property name'), i++;
      let childPath = path107 ? `${path107}.${key.value}` : key.value, value = parseValue(childPath);
      if (seen.has(key.value)) {
        let pos = positionAt(src, key.start);
        duplicates.push({ key: key.value, path: childPath, message: `duplicate key "${key.value}"`, offset: key.start, ...pos });
      }
      if (seen.add(key.value), properties.push({ key: key.value, keyStart: key.start, keyEnd: key.end, value, start: key.start, end: value.end }), skip(), src[i] === ",") {
        i++;
        continue;
      }
      if (src[i] === "}") {
        i++;
        break;
      }
      fail12('expected "," or "}"');
    }
    return { type: "object", start, end: i, properties };
  }, parseArray2 = (path107) => {
    let start = i;
    i++;
    let items = [];
    if (skip(), src[i] === "]")
      return i++, { type: "array", start, end: i, items };
    for (; ; ) {
      if (skip(), src[i] === "]") {
        i++;
        break;
      }
      if (items.push(parseValue(`${path107}[${items.length}]`)), skip(), src[i] === ",") {
        i++;
        continue;
      }
      if (src[i] === "]") {
        i++;
        break;
      }
      fail12('expected "," or "]"');
    }
    return { type: "array", start, end: i, items };
  };
  try {
    let root2 = parseValue("");
    return skip(), i < src.length && fail12("unexpected content after the end of the document"), { root: root2, error: null, duplicates };
  } catch (err) {
    if (!(err instanceof SyntaxFailure)) throw err;
    let pos = positionAt(src, err.offset);
    return { root: null, error: { message: err.message, offset: err.offset, ...pos }, duplicates };
  }
}
function findProperty(node, key) {
  if (!node || node.type !== "object") return null;
  for (let k2 = node.properties.length - 1; k2 >= 0; k2--)
    if (node.properties[k2].key === key) return node.properties[k2];
  return null;
}
function detectIndent(text9) {
  let m = /\n([ \t]+)"/.exec(text9);
  return m ? m[1] : "  ";
}
function setTopLevelProperty(text9, key, value) {
  let parsed = parseJsonc(text9);
  if (!parsed.root || parsed.root.type !== "object" || parsed.duplicates.some((d) => !d.path.includes(".") && d.key === key)) return null;
  let root2 = parsed.root, existing = findProperty(root2, key), eol = text9.includes(`\r
`) ? `\r
` : `
`;
  if (value === void 0) {
    if (!existing) return text9;
    let idx = root2.properties.indexOf(existing), comma = /^\s*,/.exec(text9.slice(existing.end));
    if (comma) {
      let from = existing.start, lineStart2 = text9.lastIndexOf(`
`, from - 1) + 1, alone = text9.slice(lineStart2, from).trim() === "";
      alone && (from = lineStart2);
      let to2 = existing.end + comma[0].length, tail2 = /^[ \t]*(?:\r?\n)?/.exec(text9.slice(to2));
      return alone && tail2 && (to2 += tail2[0].length), text9.slice(0, from) + text9.slice(to2);
    }
    return idx > 0 ? text9.slice(0, root2.properties[idx - 1].end) + text9.slice(existing.end) : text9.slice(0, existing.start) + text9.slice(existing.end);
  }
  let json3 = JSON.stringify(value);
  if (existing) return text9.slice(0, existing.value.start) + json3 + text9.slice(existing.value.end);
  let indent = detectIndent(text9), entry2 = `${JSON.stringify(key)}: ${json3}`;
  if (root2.properties.length === 0)
    return `${text9.slice(0, root2.start + 1)}${eol}${indent}${entry2}${eol}${text9.slice(root2.end - 1)}`;
  let anchor = findProperty(root2, "version");
  if (anchor) {
    let rest2 = text9.slice(anchor.end), comma = /^\s*,/.exec(rest2);
    if (comma) {
      let at2 = anchor.end + comma[0].length;
      return `${text9.slice(0, at2)}${eol}${indent}${entry2},${text9.slice(at2)}`;
    }
    return `${text9.slice(0, anchor.end)},${eol}${indent}${entry2}${text9.slice(anchor.end)}`;
  }
  let first2 = root2.properties[0], lineStart = text9.lastIndexOf(`
`, first2.start - 1) + 1, lead = text9.slice(lineStart, first2.start);
  return lead.trim() === "" ? `${text9.slice(0, lineStart)}${lead}${entry2},${eol}${text9.slice(lineStart)}` : `${text9.slice(0, first2.start)}${entry2}, ${text9.slice(first2.start)}`;
}
let SyntaxFailure;

    SyntaxFailure = class extends Error {
      constructor(message, offset) {
        super(message);
        this.offset = offset;
      }
      offset;
    };

export { SyntaxFailure, detectIndent, findProperty, parseJsonc, positionAt, setTopLevelProperty };
