// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { createHash as createHash19 } from "node:crypto";
function levelRank(level) {
  return LEVEL_RANK2[level];
}
function minLevel(a, b) {
  return LEVEL_RANK2[a] <= LEVEL_RANK2[b] ? a : b;
}
function isFluxgateSurfaceTitle(title2) {
  return typeof title2 == "string" && FLUXGATE_SURFACE_TITLE_RE.test(title2);
}
function appIdFromExe(exe2) {
  return exe2 && (exe2.replace(/\\/g, "/").split("/").pop() ?? exe2).replace(/\.(exe|app|com|dll)$/i, "").trim().toLowerCase() || "unknown";
}
function displayNameFromExe(exe2) {
  return exe2 && (exe2.replace(/\\/g, "/").split("/").pop() ?? exe2).replace(/\.(exe|app|com)$/i, "") || "Unknown app";
}
function normalizeExePath(exe2) {
  let p = exe2.trim().replace(/\//g, "\\");
  /^\\\\\?\\unc\\/i.test(p) ? p = `\\\\${p.slice(8)}` : p.startsWith("\\\\?\\") && (p = p.slice(4));
  let lead = p.startsWith("\\\\") ? "\\\\" : "";
  return p = lead + p.slice(lead.length).replace(/\\{2,}/g, "\\"), p = p.replace(/\\+$/, "").toLowerCase(), p.replace(/\\app-\d+(?:\.\d+){1,3}\\/g, "\\app-*\\").replace(/\\\d+(?:\.\d+){2,3}\\/g, "\\*\\");
}
function keyName(exe2) {
  return appIdFromExe(exe2).replace(/[^\p{L}\p{N} ._+()-]/gu, "_").slice(0, 100) || "app";
}
function appIdentityKey(exe2, signer) {
  let digest2 = createHash19("sha256").update(`${normalizeExePath(exe2)}\0${signer ?? ""}`, "utf8").digest("hex").slice(0, 12);
  return `${keyName(exe2)}@${digest2}`;
}
function isPathIdentityKey(appId) {
  return /^[^@]+@[0-9a-f]{12}$/.test(appId);
}
function appNameOf(appId) {
  let at2 = appId.lastIndexOf("@");
  return at2 > 0 ? appId.slice(0, at2) : appId;
}
function samePath2(a, b) {
  let norm3 = (p) => p.replace(/\//g, "\\").replace(/\\+$/, "").toLowerCase();
  return norm3(a) === norm3(b);
}
function stricter(a, b) {
  return STRICTNESS[b] > STRICTNESS[a] ? b : a;
}
function nameCategory(name40) {
  if (!name40) return "other";
  let n = appIdFromExe(name40.trim().replace(/\.mui$/i, ""));
  return FLUXGATE_EXE_NAMES.has(n) ? "self" : INDEX.get(n) ?? "other";
}
function classifyApp(app36, opts = {}) {
  if (app36.pid !== void 0 && opts.selfPids?.includes(app36.pid) || app36.exePath && opts.selfExePaths?.some((p) => samePath2(p, app36.exePath)) || isFluxgateSurfaceTitle(app36.title)) return "self";
  if (app36.appId === "unknown") return "protected";
  let category = nameCategory(app36.exePath ? appIdFromExe(app36.exePath) : appNameOf(app36.appId));
  if (category = stricter(category, nameCategory(app36.originalName)), app36.exePath) {
    let norm3 = normalizeExePath(app36.exePath);
    for (let [re6, cat] of INSTALL_DIRS) re6.test(norm3) && (category = stricter(category, cat));
  }
  return category;
}
function appView(app36, rule, opts = {}) {
  let category = classifyApp(app36, opts), d = DEFAULTS[category], displayName = rule?.displayName || app36.displayName || displayNameFromExe(app36.exePath ?? appNameOf(app36.appId)), exePath = app36.exePath ?? rule?.exePath ?? null, signer = app36.signer !== void 0 ? app36.signer : rule?.signer ?? null;
  if (!d.configurable)
    return {
      appId: app36.appId,
      displayName,
      exePath,
      signer,
      category,
      access: "deny",
      level: null,
      defaultLevel: null,
      maxLevel: null,
      levelOverride: null,
      broadReach: d.broadReach,
      configurable: !1,
      source: "default"
    };
  let override = rule?.levelOverride ?? null, wanted = override ?? d.level;
  return {
    appId: app36.appId,
    displayName,
    exePath,
    signer,
    category,
    access: rule?.access ?? d.access,
    level: minLevel(wanted, d.cap),
    defaultLevel: d.level,
    maxLevel: d.cap,
    levelOverride: override,
    broadReach: d.broadReach,
    configurable: !0,
    source: rule ? "user" : "default"
  };
}
let LEVEL_RANK2, NAMES, INDEX, FLUXGATE_EXE_NAMES, INSTALL_DIRS, FLUXGATE_SURFACE_TITLE_RE, STRICTNESS, DEFAULTS;

    LEVEL_RANK2 = { view: 0, click: 1, full: 2 };
    NAMES = {
      protected: [
        "consent",
        "credentialuibroker",
        "logonui",
        "lockapp",
        "securityhealthsystray",
        "useraccountcontrolsettings",
        "windowsdefender",
        "msmpeng",
        "sihost",
        "winlogon",
        "secureassessmentbrowser"
      ],
      password_manager: ["1password", "keepass", "keepassxc", "bitwarden", "lastpass", "dashlane", "enpass", "nordpass", "roboform", "keeper", "protonpass"],
      browser: [
        "chrome",
        "msedge",
        "firefox",
        "brave",
        "opera",
        "opera_gx",
        "vivaldi",
        "iexplore",
        "arc",
        "chromium",
        "browser",
        "yandex",
        "waterfox",
        "librewolf",
        "thorium",
        "whale",
        "maxthon",
        "360se",
        "360chrome",
        "360chromex",
        "qqbrowser",
        "sogouexplorer",
        "2345explorer",
        "liebao",
        "ucbrowser",
        "quark",
        "safari",
        "zen",
        "floorp",
        "tor",
        "duckduckgo"
      ],
      terminal: [
        "windowsterminal",
        "wt",
        "cmd",
        "powershell",
        "pwsh",
        "powershell_ise",
        "conhost",
        "openconsole",
        "mintty",
        "alacritty",
        "wezterm",
        "wezterm-gui",
        "hyper",
        "tabby",
        "putty",
        "kitty",
        "xshell",
        "mobaxterm",
        "securecrt",
        "termius",
        "warp",
        "git-bash",
        "bash",
        "wsl",
        "wslhost",
        "ubuntu",
        "debian",
        "fluentterminal",
        "cmder",
        "conemu",
        "conemu64",
        "finalshell",
        "electerm",
        "windterm"
      ],
      ide: [
        "code",
        "code - insiders",
        "code-insiders",
        "cursor",
        "windsurf",
        "devenv",
        "idea64",
        "idea",
        "pycharm64",
        "pycharm",
        "webstorm64",
        "clion64",
        "goland64",
        "rider64",
        "phpstorm64",
        "rubymine64",
        "datagrip64",
        "dataspell64",
        "rustrover64",
        "studio64",
        "fleet",
        "sublime_text",
        "zed",
        "eclipse",
        "atom",
        "trae",
        "kiro",
        "qoder",
        "hbuilderx",
        "wechatdevtools",
        "notepad++",
        "vim",
        "gvim",
        "nvim-qt",
        "emacs",
        "lapce",
        "positron",
        "void"
      ],
      trading: [
        "tws",
        "tradingview",
        "thinkorswim",
        "ninjatrader",
        "metatrader",
        "terminal64",
        "tradestation",
        "webull",
        "moomoo",
        "ftnn",
        "futubull",
        "tiger",
        "tigertrade",
        "hexin",
        "xiadan",
        "tdxw",
        "mainfree",
        "eastmoney",
        "dzh2",
        "hstrader",
        "binance",
        "okx",
        "bybit",
        "coinbase",
        "kraken",
        "ledger live",
        "exodus",
        "electrum",
        "metamask"
      ],
      file_manager: ["explorer", "totalcmd", "totalcmd64", "doublecmd", "files", "onecommander", "xyplorer", "directoryopus", "dopus", "q-dir", "freecommander"],
      system_settings: [
        "systemsettings",
        "control",
        "mmc",
        "regedit",
        "regedt32",
        "taskmgr",
        "gpedit",
        "secpol",
        "services",
        "compmgmt",
        "devmgmt",
        "diskmgmt",
        "eventvwr",
        "msconfig",
        "resmon",
        "perfmon",
        "certmgr",
        "netplwiz",
        "optionalfeatures"
      ]
    }, INDEX = /* @__PURE__ */ new Map();
    for (let [category, names] of Object.entries(NAMES))
      for (let name40 of names) INDEX.set(name40, category);
    FLUXGATE_EXE_NAMES = /* @__PURE__ */ new Set(["fluxgate agent", "fluxgate-agent", "fluxgate video studio", "fluxgate studio", "fluxgate ai", "fluxgate workbench", "fluxgate-workbench", "fluxgate-video-studio"]), INSTALL_DIRS = [
      [/\\google\\chrome( beta| dev| sxs)?\\application\\/, "browser"],
      [/\\microsoft\\edge( beta| dev| sxs)?\\application\\/, "browser"],
      [/\\bravesoftware\\brave-browser( beta| nightly)?\\application\\/, "browser"],
      [/\\vivaldi\\application\\/, "browser"],
      [/\\chromium\\application\\/, "browser"],
      [/\\(mozilla firefox|firefox developer edition|firefox nightly)\\/, "browser"],
      [/\\windowspowershell\\v1\.0\\/, "terminal"],
      [/\\powershell\\[67](-preview)?\\/, "terminal"],
      [/\\git\\(usr\\)?bin\\/, "terminal"],
      [/\\windowsapps\\microsoft\.windowsterminal/, "terminal"]
    ], FLUXGATE_SURFACE_TITLE_RE = /^\s*fluxgate\s*$|^\s*fluxgate\s+[-\u2013\u2014|\u00b7]\s|^\s*fluxgate ai\b|fluxgate\s*(?:\u5de5\u4f5c\u53f0|workbench|video studio|agent)/i;
    STRICTNESS = {
      self: 100,
      protected: 90,
      password_manager: 80,
      trading: 70,
      browser: 60,
      terminal: 55,
      ide: 40,
      system_settings: 30,
      file_manager: 25,
      other: 0
    };
    DEFAULTS = {
      self: { access: "deny", level: null, cap: null, configurable: !1, broadReach: !1 },
      protected: { access: "deny", level: null, cap: null, configurable: !1, broadReach: !1 },
      password_manager: { access: "deny", level: "view", cap: "full", configurable: !0, broadReach: !1 },
      browser: { access: "ask", level: "view", cap: "full", configurable: !0, broadReach: !1 },
      terminal: { access: "ask", level: "view", cap: "full", configurable: !0, broadReach: !0 },
      ide: { access: "ask", level: "click", cap: "full", configurable: !0, broadReach: !1 },
      trading: { access: "ask", level: "view", cap: "view", configurable: !0, broadReach: !1 },
      file_manager: { access: "ask", level: "full", cap: "full", configurable: !0, broadReach: !0 },
      system_settings: { access: "ask", level: "full", cap: "full", configurable: !0, broadReach: !0 },
      other: { access: "ask", level: "full", cap: "full", configurable: !0, broadReach: !1 }
    };

export { DEFAULTS, FLUXGATE_EXE_NAMES, FLUXGATE_SURFACE_TITLE_RE, INDEX, INSTALL_DIRS, LEVEL_RANK2, NAMES, STRICTNESS, appIdFromExe, appIdentityKey, appNameOf, appView, classifyApp, displayNameFromExe, isPathIdentityKey, isFluxgateSurfaceTitle, keyName, levelRank, minLevel, nameCategory, normalizeExePath, samePath2, stricter };
