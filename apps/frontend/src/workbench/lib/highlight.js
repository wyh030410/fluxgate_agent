// Small line-oriented grammars for the languages that have no parser in vendor/ (shell, YAML, SQL, Go, Rust, Java,
// C ...). They only colour: every token is one of the classes of the vendored highlighter (tok-keyword, tok-string, ...).
const words = (text) => new Set(text.trim().split(/\s+/));
const EOF = "(?![\\s\\S])";
const NUMBER = ["number", "\\b(?:0[xX][\\da-fA-F_]+|0[bB][01_]+|\\d[\\d_]*(?:\\.\\d[\\d_]*)?(?:[eE][+-]?\\d+)?)[a-zA-Z%]*\\b"];
const DQ = ["string", '"(?:[^"\\\\\\n]|\\\\[\\s\\S])*"?'];
const SQ = ["string", "'(?:[^'\\\\\\n]|\\\\[\\s\\S])*'?"];
const HASH = ["comment", "#[^\\n]*"];
const SLASHES = ["comment", "//[^\\n]*"];
const BLOCK = ["comment", `/\\*[\\s\\S]*?(?:\\*/|${EOF})`];
const WORD = ["word", "[A-Za-z_$][\\w$]*"];
const PUNCT = ["punctuation", "[{}()\\[\\];,]"];
const OPERATOR = ["operator", "[-+*/%=<>!&|^~?:]+"];

/** `rules`: [class, regular expression source without groups]; "word" is looked up in the word lists. */
function grammar(rules, { keywords = "", atoms = "true false null", types = "", flags = "", functions = true, capitalTypes = false } = {}) {
  const at = rules.map(([, source]) => `(${source})`).join("|");
  return { pattern: new RegExp(at, `gm${flags}`), classes: rules.map(([name]) => name), keywords: words(keywords), atoms: words(atoms), types: words(types), fold: flags.includes("i"), functions, capitalTypes };
}
const cLike = (options, extra = []) => grammar([...extra, SLASHES, BLOCK, DQ, SQ, NUMBER, WORD, PUNCT, OPERATOR], { capitalTypes: true, ...options });

const SHELL_KEYWORDS = "if then elif else fi for while until do done case esac in function select time return exit break continue local export readonly declare typeset unset shift source alias eval exec trap set";
const GRAMMARS = {
  shell: () => grammar([
    ["meta", "^#![^\\n]*"], ["comment", "(?<![^\\s;|&(])#[^\\n]*"], ["string", '"(?:[^"\\\\]|\\\\[\\s\\S])*"?'], ["string", "'[^']*'?"],
    ["propertyName", "\\$(?:\\{[^}\\n]{0,300}\\}|[\\w@#?*!$-])\\w*"], ["attributeName", "(?<=[\\s=(])--?[A-Za-z][\\w-]*"], ["propertyName", "^[ \\t]*[A-Za-z_]\\w*(?==)"],
    ["command", "(?<=^[ \\t]{0,99}(?:[$>][ \\t]{1,99})?|[|;&(][ \\t]{0,99}|\\bsudo[ \\t]{1,99}|\\b(?:then|do|else)[ \\t]{1,99})[\\w./~+-]+"], ["number", "(?<![\\w./-])\\d+(?:\\.\\d+)?(?![\\w./-])"],
    ["plain", "[\\w./~@:+-]+"], ["operator", "&&|\\|\\||[|<>&;]+"],
  ], { keywords: SHELL_KEYWORDS, atoms: "", functions: false }),
  powershell: () => grammar([
    ["comment", `<#[\\s\\S]*?(?:#>|${EOF})`], HASH, ["string", '@"[\\s\\S]*?\\n"@|@\'[\\s\\S]*?\\n\'@'], ["string", '"(?:[^"`]|`[\\s\\S]|"")*"?'], ["string", "'(?:[^']|'')*'?"],
    ["propertyName", "\\$(?:\\{[^}\\n]{0,300}\\}|[\\w:]+|[?$^_])"], ["keyword", "\\b[A-Za-z]+-[A-Z][A-Za-z]+\\b"], ["attributeName", "(?<=\\s)-[A-Za-z]\\w*"], ["typeName", "\\[[A-Za-z][\\w.]*(?:\\[\\])?\\]"], NUMBER, WORD, PUNCT, OPERATOR,
  ], { flags: "i", keywords: "begin break catch class continue data do dynamicparam else elseif end enum exit filter finally for foreach from function if in param process return switch throw trap try until using while", atoms: "", functions: false }),
  batch: () => grammar([
    ["comment", "^[ \\t]*@?(?:rem\\b|::)[^\\n]*"], DQ, ["propertyName", "%~?[\\w*]+%?|![\\w]+!"], ["meta", "^[ \\t]*:[\\w-]+"], ["attributeName", "(?<=\\s)/[A-Za-z?]+"], NUMBER, WORD, OPERATOR,
  ], { flags: "i", keywords: "echo off on set setlocal endlocal if else not exist errorlevel defined for in do goto call exit pause cd chdir md mkdir rd rmdir del copy xcopy move ren type start shift cls title pushd popd", atoms: "nul", functions: false }),
  diff: () => grammar([["meta", "^(?:diff|index|new file|deleted file|old mode|new mode|similarity|rename|copy|Index:|Binary files)[^\\n]*"], ["heading", "^(?:---|\\+\\+\\+)(?= )[^\\n]*"], ["keyword", "^@@[^\\n]*"], ["inserted", "^\\+[^\\n]*"], ["deleted", "^-[^\\n]*"], ["plain", "^[^\\n]+"]]),
  yaml: () => grammar([
    ["comment", "(?<=^|\\s)#[^\\n]*"], ["meta", "^(?:---|\\.\\.\\.)(?=\\s|$)|^%[^\\n]*"], ["propertyName", "(?<=^[ \\t]{0,99}(?:-[ \\t]{1,99}){0,9}|[{,][ \\t]{0,99})(?:\"[^\"\\n]*\"|'[^'\\n]*'|[^\\s#:,\\[\\]{}\"'&*!|>-][^#:\\n,{}\\[\\]]*|-[^\\s:][^#:\\n]*)(?=[ \\t]*:(?:\\s|$))"],
    DQ, ["string", "'(?:[^'\\n]|'')*'?"], ["meta", "(?<=\\s|^)[&*!][\\w!./-]+"], ["atom", "(?<=[:\\-\\[,][ \\t]{1,99}|\\[)(?:true|false|null|yes|no|on|off|~)(?=[ \\t]*(?:$|[,\\]}#]))"],
    ["number", "(?<=[:\\-\\[,][ \\t]{1,99}|\\[)[-+]?\\d[\\d_]*(?:\\.\\d+)?(?:[eE][-+]?\\d+)?(?=[ \\t]*(?:$|[,\\]}#]))"], ["punctuation", "[{}\\[\\],:]|^[ \\t]*-(?=\\s)"], ["plain", "(?:[^\\s{}\\[\\],:#\"']|:(?=[^\\s,\\]}]))+"],
  ], { atoms: "" }),
  toml: () => grammar([
    HASH, ["heading", "^[ \\t]*\\[\\[?[^\\]\\n]*\\]\\]?"], ["propertyName", "(?<=^[ \\t]{0,99}|[{,][ \\t]{0,99})(?:\"[^\"\\n]*\"|[\\w.-]+)(?=[ \\t]*=)"], ["string", `"""[\\s\\S]*?(?:"""|${EOF})|'''[\\s\\S]*?(?:'''|${EOF})`], DQ, ["string", "'[^'\\n]*'?"],
    ["number", "[-+]?\\b\\d[\\w.:+-]*"], WORD, PUNCT, OPERATOR,
  ], { functions: false }),
  ini: () => grammar([["comment", "^[ \\t]*[#;][^\\n]*"], ["heading", "^[ \\t]*\\[[^\\]\\n]*\\]"], ["propertyName", "^[ \\t]*(?:export[ \\t]+)?[\\w.-]+(?=[ \\t]*[=:])"], ["string", "(?<==[ \\t]{0,99})[^\\n]+"], OPERATOR]),
  sql: () => grammar([
    ["comment", "--[^\\n]*"], BLOCK, ["string", "'(?:[^']|'')*'?"], ["propertyName", '"[^"\\n]*"|`[^`\\n]*`|[@:]\\w+'], NUMBER, WORD, PUNCT, OPERATOR,
  ], {
    flags: "i", atoms: "true false null",
    keywords: "add all alter analyze and any as asc auto_increment begin between by cascade case cast check collate column commit conflict constraint create cross current database default delete desc describe distinct drop else end escape except exec execute exists explain fetch first for foreign from full function grant group having if ignore in index inner insert intersect into is join key last left like limit natural not nulls offset on or order outer over partition pragma primary procedure references rename replace returning returns revoke right rollback rows row select set show table temporary then to top transaction trigger truncate union unique update use using values view virtual when where window with without",
    types: "bigint binary bit blob bool boolean char character date datetime decimal double float int integer interval json jsonb money nchar numeric nvarchar precision real serial smallint text time timestamp timestamptz tinyint uuid varbinary varchar",
  }),
  go: () => cLike({ keywords: "break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var", atoms: "true false nil iota", types: "any bool byte comparable complex64 complex128 error float32 float64 int int8 int16 int32 int64 rune string uint uint8 uint16 uint32 uint64 uintptr", capitalTypes: false }, [["string", "`[^`]*`?"]]),
  rust: () => cLike({ keywords: "as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type union unsafe use where while", atoms: "true false None Some Ok Err", types: "bool char f32 f64 i8 i16 i32 i64 i128 isize str u8 u16 u32 u64 u128 usize" }, [["meta", "#!?\\[[^\\]\\n]{0,300}\\]"], ["keyword", "\\b\\w+!(?=[ \\t]*[(\\[{])"], ["typeName", "'[a-z_]\\w*\\b(?!')"], ["string", 'r#*"[^"]*"#*'], ["string", '"(?:[^"\\\\]|\\\\[\\s\\S])*"?']]),
  java: () => cLike({ keywords: "abstract assert break case catch class const continue default do else enum extends final finally for goto if implements import instanceof interface native new non-sealed package permits private protected public record return sealed static strictfp super switch synchronized this throw throws transient try var volatile while yield", types: "boolean byte char double float int long short void" }, [["meta", "@[A-Za-z_][\\w.]*"], ["string", `"""[\\s\\S]*?(?:"""|${EOF})`]]),
  kotlin: () => cLike({ keywords: "abstract actual annotation as break by catch class companion const constructor continue crossinline data do else enum expect external final finally for fun get if import in infix init inline inner interface internal is lateinit noinline object open operator out override package private protected public reified return sealed set super suspend tailrec this throw try typealias val var vararg when where while" }, [["meta", "@[A-Za-z_][\\w.:]*"], ["string", `"""[\\s\\S]*?(?:"""|${EOF})`]]),
  swift: () => cLike({ keywords: "actor any as associatedtype async await break case catch class continue convenience default defer deinit do else enum extension fallthrough fileprivate final for func get guard if import in indirect infix init inout internal is lazy let mutating nonisolated open operator override private protocol public repeat required rethrows return self Self set some static struct subscript super switch throw throws try typealias unowned var weak where while", atoms: "true false nil" }, [["meta", "[@#][A-Za-z_]\\w*"], ["string", `"""[\\s\\S]*?(?:"""|${EOF})`]]),
  c: () => cLike({ keywords: "alignas alignof asm auto break case catch class co_await co_return co_yield concept const consteval constexpr constinit const_cast continue decltype default delete do dynamic_cast else enum explicit export extern final for friend goto if inline mutable namespace new noexcept operator override private protected public register reinterpret_cast requires restrict return sizeof static static_assert static_cast struct switch template this throw try typedef typeid typename union using virtual volatile while", atoms: "true false NULL nullptr", types: "bool char char8_t char16_t char32_t double float int int8_t int16_t int32_t int64_t long short signed size_t ssize_t uint8_t uint16_t uint32_t uint64_t uintptr_t unsigned void wchar_t string vector map" }, [["meta", "^[ \\t]*#[ \\t]*(?:\\\\\\n|[^\\n/]|/(?![/*]))*"]]),
  csharp: () => cLike({ keywords: "abstract add as async await base break case catch checked class const continue default delegate do else enum event explicit extern finally fixed for foreach from get global goto group if implicit in init interface internal into is join let lock nameof namespace new not operator or orderby out override params partial private protected public readonly record ref remove required return sealed select set sizeof stackalloc static struct switch this throw try typeof unchecked unsafe using value var virtual volatile when where while with yield", types: "bool byte char decimal double dynamic float int long nint nuint object sbyte short string uint ulong ushort void" }, [["meta", "^[ \\t]*#[a-z][^\\n]*"], ["string", '[$@]{0,2}"""[\\s\\S]*?"""'], ["string", '(?:@\\$?|\\$@)"(?:[^"]|"")*"?'], ["string", '\\$"(?:[^"\\\\\\n]|\\\\.)*"?']]),
  php: () => cLike({ flags: "i", keywords: "abstract and array as break callable case catch class clone const continue declare default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile enum exit extends final finally fn for foreach function global goto if implements include include_once instanceof insteadof interface isset list match namespace new or print private protected public readonly require require_once return static switch throw trait try unset use var while xor yield", types: "bool float int iterable mixed never object string void" }, [["meta", "<\\?(?:php|=)?|\\?>"], ["meta", "#\\[[^\\]\\n]{0,300}\\]"], HASH, ["propertyName", "\\$\\w+"], ["string", '"(?:[^"\\\\]|\\\\[\\s\\S])*"?'], ["string", "'(?:[^'\\\\]|\\\\[\\s\\S])*'?"]]),
  ruby: () => grammar([
    ["comment", `^=begin[\\s\\S]*?(?:^=end|${EOF})`], ["string", '"(?:[^"\\\\]|\\\\[\\s\\S])*"?'], ["string", "'(?:[^'\\\\]|\\\\[\\s\\S])*'?"], HASH, ["propertyName", "@{1,2}\\w+|\\$\\w+"], ["atom", "(?<![:\\w]):[A-Za-z_]\\w*[?!]?|\\b[a-z_]\\w*:(?!:)"], NUMBER, ["word", "[A-Za-z_]\\w*[?!]?"], PUNCT, OPERATOR,
  ], { keywords: "alias and attr_accessor attr_reader attr_writer begin break case class def defined? do else elsif end ensure extend for if in include loop module next not or private protected public raise redo require require_relative rescue retry return self super then undef unless until when while yield", atoms: "true false nil", capitalTypes: true, functions: true }),
  dockerfile: () => grammar([
    HASH, ["keyword", "^[ \\t]*(?:ADD|ARG|CMD|COPY|ENTRYPOINT|ENV|EXPOSE|FROM|HEALTHCHECK|LABEL|MAINTAINER|ONBUILD|RUN|SHELL|STOPSIGNAL|USER|VOLUME|WORKDIR)\\b"], ["keyword", "(?<=\\s)AS(?=\\s)"], DQ, SQ, ["propertyName", "\\$(?:\\{[^}\\n]{0,300}\\}|\\w+)|\\b[A-Za-z_]\\w*(?==)"], ["attributeName", "(?<=\\s)--?[A-Za-z][\\w-]*"], ["number", "(?<![\\w./:-])\\d+(?:\\.\\d+)?(?![\\w./-])"], ["plain", "[\\w./:@+-]+"], OPERATOR, PUNCT,
  ], { flags: "i" }),
  makefile: () => grammar([
    HASH, ["heading", "^[\\w.%/$(){} -]+(?=:(?!=))"], ["propertyName", "\\$(?:\\([^)\\n]{0,300}\\)|\\{[^}\\n]{0,300}\\}|[@<^?*+%$])|^[ \\t]*\\w+(?=[ \\t]*[:?+]?=)"], ["keyword", "^-?(?:include|ifeq|ifneq|ifdef|ifndef|else|endif|define|endef|export|override)\\b"], DQ, SQ, ["plain", "[\\w./-]+"], OPERATOR,
  ]),
  lua: () => grammar([["comment", `--\\[\\[[\\s\\S]*?(?:\\]\\]|${EOF})`], ["comment", "--[^\\n]*"], DQ, SQ, ["string", `\\[\\[[\\s\\S]*?(?:\\]\\]|${EOF})`], NUMBER, WORD, PUNCT, OPERATOR], { keywords: "and break do else elseif end for function goto if in local not or repeat return then until while", atoms: "true false nil" }),
};

const NAMES = {
  shell: "bash sh zsh shell console shellsession shell-session fish ksh", powershell: "powershell ps1 pwsh ps psm1 psd1", batch: "bat cmd batch dos", diff: "diff patch", yaml: "yaml yml", toml: "toml", ini: "ini properties env dotenv conf cfg editorconfig gitconfig",
  sql: "sql mysql postgres postgresql pgsql sqlite tsql plsql ddl", go: "go golang", rust: "rust rs", java: "java groovy gradle", kotlin: "kotlin kt kts", swift: "swift", c: "c h cpp cc cxx c++ hpp hh hxx objc objective-c m mm ino glsl", csharp: "csharp cs c#", php: "php", ruby: "ruby rb rake gemspec", dockerfile: "dockerfile docker containerfile", makefile: "makefile make mk", lua: "lua",
};
const BY_NAME = new Map(Object.entries(NAMES).flatMap(([id, names]) => names.split(" ").map((name) => [name, id])));
const ready = new Map();

/** The grammar id for a language name of a code fence, or "". */
export const lightLanguage = (name) => BY_NAME.get(String(name ?? "").trim().toLowerCase()) ?? "";

/** Tokens of `text` as HTML; `escape` escapes everything that comes from the text. */
export function highlightLight(text, id, escape) {
  let g = ready.get(id);
  if (!g) ready.set(id, g = GRAMMARS[id]());
  const at = (name, value, end) => {
    if (name === "command") return g.keywords.has(value) ? "keyword" : "typeName";
    if (name === "plain") return g.keywords.has(value) ? "keyword" : "";
    if (name !== "word") return name;
    const key = g.fold ? value.toLowerCase() : value;
    if (g.keywords.has(key)) return "keyword";
    if (g.atoms.has(key)) return "atom";
    if (g.types.has(key)) return "typeName";
    if (g.functions && text[end] === "(") return "function";
    return g.capitalTypes && /^[A-Z][a-z0-9]/.test(value) ? "typeName" : "";
  };
  let out = "", last = 0;
  for (const m of text.matchAll(g.pattern)) {
    if (!m[0]) continue;
    const name = at(g.classes[m.findIndex((part, i) => i > 0 && part !== undefined) - 1], m[0], m.index + m[0].length);
    if (!name) continue;
    if (m.index > last) out += escape(text.slice(last, m.index));
    out += `<span class="tok-${name}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + escape(text.slice(last));
}

const EXTENSIONS = { js: "js", mjs: "js", cjs: "js", jsx: "jsx", ts: "ts", mts: "ts", cts: "ts", tsx: "tsx", json: "json", jsonc: "json", json5: "json", webmanifest: "json", ipynb: "json", py: "python", pyw: "python", pyi: "python", css: "css", scss: "css", less: "css", html: "html", htm: "html", vue: "html", svelte: "html", xml: "html", svg: "html", md: "markdown", markdown: "markdown", mdx: "markdown" };
/** The language of a file by its name, or "" (then its text stays plain). */
export function languageOfFile(path) {
  const name = String(path ?? "").split(/[\\/]/).pop().toLowerCase();
  if (/^(?:dockerfile|containerfile)(?:\.|$)/.test(name)) return "dockerfile";
  if (/^(?:gnu)?makefile$/.test(name)) return "makefile";
  if (/^(?:gemfile|rakefile|podfile)$/.test(name)) return "ruby";
  if (/^\.env(?:\.|$)/.test(name)) return "ini";
  if (/^\.(?:bashrc|zshrc|profile|bash_profile)$/.test(name)) return "shell";
  const extension = /\.([^.]+)$/.exec(name)?.[1] ?? "";
  return EXTENSIONS[extension] ?? lightLanguage(extension);
}

/** Highlighted HTML (flat spans) cut at its line breaks; a span that crosses a line is closed and opened again. */
export function splitHighlightedLines(html) {
  const lines = [];
  let line = "", open = "";
  for (const part of html.split(/(<[^>]*>|\n)/)) {
    if (part === "\n") { lines.push(open ? `${line}</span>` : line); line = open; continue; }
    if (part.startsWith("<")) open = part.startsWith("</") ? "" : part;
    line += part;
  }
  lines.push(line);
  return lines;
}

const CHUNK = 30_000, TOTAL = 400_000;
/**
 * The HTML of each line, coloured, or null when the text is too long. Long texts are done in pieces, since the
 * highlighter leaves longer ones plain. `highlight(text, language)` returns escaped HTML.
 */
export function highlightLines(lines, language, highlight) {
  const out = [];
  for (const html of highlightPieces(lines, language, highlight)) {
    if (!html) return null;
    out.push(...html);
  }
  return out;
}

/** The same, one piece at a time: the HTML of the next lines, or null when the rest has to stay plain. */
function* highlightPieces(lines, language, highlight) {
  if (!language || lines.reduce((n, line) => n + line.length + 1, 0) > TOTAL) return yield null;
  for (let i = 0; i < lines.length;) {
    let end = i, size = 0;
    while (end < lines.length && (end === i || size + lines[end].length < CHUNK)) size += lines[end++].length + 1;
    const html = splitHighlightedLines(highlight(lines.slice(i, end).join("\n"), language));
    if (html.length !== end - i) return yield null;
    yield html;
    i = end;
  }
}

/** The lines of one side of a hunk: the changed ones of that side and the context. */
const sideOf = (lines, side, kind) => lines.filter((line) => { const k = kind(line); return k === side || (k !== "add" && k !== "remove"); });
const oneLine = (text) => text.replace(/[\r\n]/g, " ");

/**
 * The lines of a diff hunk as HTML. Both sides are read as a whole, so that a comment over several lines keeps its
 * colour. `kind(line)`: "add", "remove" or anything else (context).
 */
export function highlightHunk(lines, { text, kind, language, highlight }) {
  const sides = ["remove", "add"].map((side) => {
    const own = sideOf(lines, side, kind);
    const html = highlightLines(own.map((line) => oneLine(text(line))), language, highlight);
    return html && new Map(own.map((line, i) => [line, html[i]]));
  });
  if (!sides[0] || !sides[1]) return null;
  return lines.map((line) => (kind(line) === "remove" ? sides[0] : sides[1]).get(line));
}

/** highlightHunk for a long hunk, one piece at a time: puts the HTML of the lines into `out` (a Map) and yields after each. */
export function* highlightHunkPieces(lines, { text, kind, language, highlight }, out) {
  for (const side of ["remove", "add"]) {
    const own = sideOf(lines, side, kind);
    let at = 0;
    for (const html of highlightPieces(own.map((line) => oneLine(text(line))), language, highlight)) {
      // The context gets its colours from the new text.
      for (const part of html ?? []) { const line = own[at++]; if (side === "add" || kind(line) === "remove") out.set(line, part); }
      yield;
    }
  }
}
