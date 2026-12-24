import { fn_xt, styleTags, tags } from "@/vendor/lezer-common.js";
import { Class_Ms, Class_Qa2, Class_Sa, Class_ji, Class_qa, Class_w, const_Ca, const_Na2, const_rf, const_selectPointer2, fn_Vt as fn_Vt2 } from "@/vendor/codemirror-python-core.js";
import { const_AO, const_EO, const_MO2, const_p, fn_Oa } from "@/vendor/codemirror-javascript.js";
import { const_X as const_X2, fn_be } from "@/vendor/codemirror-css.js";

const const_Qe = 55;

const const_Ae = 1;

const const_Ye = 56;

const const_Me = 2;

const const_Re = 57;

const const_Ee = 3;

const const_B = 4;

const const_Ze = 5;

const const_Y = 6;

const const_J = 7;

const const_ee2 = 8;

const const_te = 9;

const const_ae2 = 10;

const const_Be = 11;

const const_ze2 = 12;

const const_De = 13;

const const_X = 58;

const const_We = 14;

const const_Ne = 15;

const const_z = 59;

const const_le = 21;

const const_Ge = 23;

const const_re2 = 24;

const const_Ie = 25;

const const_k = 27;

const const_ne2 = 28;

const const_je = 29;

const const_Ue = 32;

const const_Le2 = 35;

const const_Fe = 37;

const const_He = 38;

const const_Ke = 0;

const const_Je2 = 1;

const const_et = {
  area: !0,
  base: !0,
  br: !0,
  col: !0,
  command: !0,
  embed: !0,
  frame: !0,
  hr: !0,
  img: !0,
  input: !0,
  keygen: !0,
  link: !0,
  meta: !0,
  param: !0,
  source: !0,
  track: !0,
  wbr: !0,
  menuitem: !0
};

const const_tt = {
  dd: !0,
  li: !0,
  optgroup: !0,
  option: !0,
  p: !0,
  rp: !0,
  rt: !0,
  tbody: !0,
  td: !0,
  tfoot: !0,
  th: !0,
  tr: !0
};

const const_D = {
  dd: {
    dd: !0,
    dt: !0
  },
  dt: {
    dd: !0,
    dt: !0
  },
  li: {
    li: !0
  },
  option: {
    option: !0,
    optgroup: !0
  },
  optgroup: {
    optgroup: !0
  },
  p: {
    address: !0,
    article: !0,
    aside: !0,
    blockquote: !0,
    dir: !0,
    div: !0,
    dl: !0,
    fieldset: !0,
    footer: !0,
    form: !0,
    h1: !0,
    h2: !0,
    h3: !0,
    h4: !0,
    h5: !0,
    h6: !0,
    header: !0,
    hgroup: !0,
    hr: !0,
    menu: !0,
    nav: !0,
    ol: !0,
    p: !0,
    pre: !0,
    section: !0,
    table: !0,
    ul: !0
  },
  rp: {
    rp: !0,
    rt: !0
  },
  rt: {
    rp: !0,
    rt: !0
  },
  tbody: {
    tbody: !0,
    tfoot: !0
  },
  td: {
    td: !0,
    th: !0
  },
  tfoot: {
    tbody: !0
  },
  th: {
    td: !0,
    th: !0
  },
  thead: {
    tbody: !0,
    tfoot: !0
  },
  tr: {
    tr: !0
  }
};

function fn_at(arg) {
  return arg == 45 || arg == 46 || arg == 58 || arg >= 65 && arg <= 90 || arg == 95 || arg >= 97 && arg <= 122 || arg >= 161;
}

let const_W = null;

let const_N = null;

let const_G = 0;

function fn_Q(arg, arg2) {
  let value = arg.pos + arg2;
  if (const_G == value && const_N == arg) return const_W;
  let value2 = arg.peek(arg2),
    value3 = "";
  for (; fn_at(value2);) value3 += String.fromCharCode(value2), value2 = arg.peek(++arg2);
  return const_N = arg, const_G = value, const_W = value3 ? value3.toLowerCase() : value2 == const_lt || value2 == const_rt ? void 0 : null;
}

const const_se = 60;

const const_w2 = 62;

const const_M = 47;

const const_lt = 63;

const const_rt = 33;

const const_nt = 45;

function fn_I(name, parent) {
  this.name = name, this.parent = parent;
}

const const_st = [const_Y, const_ae2, const_J, const_ee2, const_te];

const context = new Class_Sa({
  start: null,
  shift(arg, arg2, arg3, arg4) {
    return const_st.indexOf(arg2) > -1 ? new fn_I(fn_Q(arg4, 1) || "", arg) : arg;
  },
  reduce(arg, arg2) {
    return arg2 == const_le && arg ? arg.parent : arg;
  },
  reuse(arg, arg2, arg3, arg4) {
    let id = arg2.type.id;
    return id == const_Y || id == const_Fe ? new fn_I(fn_Q(arg4, 1) || "", arg) : arg;
  },
  strict: !1
});

const const_it = new Class_qa((arg, arg2) => {
  if (arg.next != const_se) {
    arg.next < 0 && arg2.context && arg.acceptToken(const_X);
    return;
  }
  arg.advance();
  let value = arg.next == const_M;
  value && arg.advance();
  let value2 = fn_Q(arg, 0);
  if (value2 === void 0) return;
  if (!value2) return arg.acceptToken(value ? const_Ne : const_We);
  let value3 = arg2.context ? arg2.context.name : null;
  if (value) {
    if (value2 == value3) return arg.acceptToken(const_Be);
    if (value3 && const_tt[value3]) return arg.acceptToken(const_X, -2);
    if (arg2.dialectEnabled(const_Ke)) return arg.acceptToken(const_ze2);
    for (let context2 = arg2.context; context2; context2 = context2.parent) if (context2.name == value2) return;
    arg.acceptToken(const_De);
  } else {
    if (value2 == "script") return arg.acceptToken(const_J);
    if (value2 == "style") return arg.acceptToken(const_ee2);
    if (value2 == "textarea") return arg.acceptToken(const_te);
    if (const_et.hasOwnProperty(value2)) return arg.acceptToken(const_ae2);
    value3 && const_D[value3] && const_D[value3][value2] ? arg.acceptToken(const_X, -1) : arg.acceptToken(const_Y);
  }
}, {
  contextual: !0
});

const const_ut = new Class_qa(arg => {
  for (let count = 0, count2 = 0;; count2++) {
    if (arg.next < 0) {
      count2 && arg.acceptToken(const_z);
      break;
    }
    if (arg.next == const_nt) count++;else if (arg.next == const_w2 && count >= 2) {
      count2 >= 3 && arg.acceptToken(const_z, -2);
      break;
    } else count = 0;
    arg.advance();
  }
});

function fn_Ot(parent) {
  for (; parent; parent = parent.parent) if (parent.name == "svg" || parent.name == "math") return !0;
  return !1;
}

const const_dt = new Class_qa((arg, arg2) => {
  if (arg.next == const_M && arg.peek(1) == const_w2) {
    let value = arg2.dialectEnabled(const_Je2) || fn_Ot(arg2.context);
    arg.acceptToken(value ? const_Ze : const_B, 2);
  } else arg.next == const_w2 && arg.acceptToken(const_B, 1);
});

function fn_R(arg, arg2, arg3) {
  let value = 2 + arg.length;
  return new Class_qa(arg4 => {
    for (let count = 0, count2 = 0, count3 = 0;; count3++) {
      if (arg4.next < 0) {
        count3 && arg4.acceptToken(arg2);
        break;
      }
      if (count == 0 && arg4.next == const_se || count == 1 && arg4.next == const_M || count >= 2 && count < value && arg4.next == arg.charCodeAt(count - 2)) count++, count2++;else if (count == value && arg4.next == const_w2) {
        count3 > count2 ? arg4.acceptToken(arg2, -count2) : arg4.acceptToken(arg3, -(count2 - 2));
        break;
      } else if ((arg4.next == 10 || arg4.next == 13) && count3) {
        arg4.acceptToken(arg2, 1);
        break;
      } else count = count2 = 0;
      arg4.advance();
    }
  });
}

const const_ct = fn_R("script", const_Qe, const_Ae);

const const_pt = fn_R("style", const_Ye, const_Me);

const const_mt = fn_R("textarea", const_Re, const_Ee);

const const_ft = styleTags({
  "Text RawText IncompleteTag IncompleteCloseTag": tags.content,
  "StartTag StartCloseTag SelfClosingEndTag EndTag": tags.angleBracket,
  TagName: tags.tagName,
  "MismatchedCloseTag/TagName": [tags.tagName, tags.invalid],
  AttributeName: tags.attributeName,
  "AttributeValue UnquotedAttributeValue": tags.attributeValue,
  Is: tags.definitionOperator,
  "EntityReference CharacterReference": tags.character,
  Comment: tags.blockComment,
  ProcessingInst: tags.processingInstruction,
  DoctypeDecl: tags.documentMeta
});

const const_gt = Class_ji.deserialize({
  version: 14,
  states: ",xOVO!rOOO!ZQ#tO'#CrO!`Q#tO'#C{O!eQ#tO'#DOO!jQ#tO'#DRO!oQ#tO'#DTO!tOaO'#CqO#PObO'#CqO#[OdO'#CqO$kO!rO'#CqOOO`'#Cq'#CqO$rO$fO'#DUO$zQ#tO'#DWO%PQ#tO'#DXOOO`'#Dl'#DlOOO`'#DZ'#DZQVO!rOOO%UQ&rO,59^O%aQ&rO,59gO%lQ&rO,59jO%wQ&rO,59mO&SQ&rO,59oOOOa'#D_'#D_O&_OaO'#CyO&jOaO,59]OOOb'#D`'#D`O&rObO'#C|O&}ObO,59]OOOd'#Da'#DaO'VOdO'#DPO'bOdO,59]OOO`'#Db'#DbO'jO!rO,59]O'qQ#tO'#DSOOO`,59],59]OOOp'#Dc'#DcO'vO$fO,59pOOO`,59p,59pO(OQ#|O,59rO(TQ#|O,59sOOO`-E7X-E7XO(YQ&rO'#CtOOQW'#D['#D[O(hQ&rO1G.xOOOa1G.x1G.xOOO`1G/Z1G/ZO(sQ&rO1G/ROOOb1G/R1G/RO)OQ&rO1G/UOOOd1G/U1G/UO)ZQ&rO1G/XOOO`1G/X1G/XO)fQ&rO1G/ZOOOa-E7]-E7]O)qQ#tO'#CzOOO`1G.w1G.wOOOb-E7^-E7^O)vQ#tO'#C}OOOd-E7_-E7_O){Q#tO'#DQOOO`-E7`-E7`O*QQ#|O,59nOOOp-E7a-E7aOOO`1G/[1G/[OOO`1G/^1G/^OOO`1G/_1G/_O*VQ,UO,59`OOQW-E7Y-E7YOOOa7+$d7+$dOOO`7+$u7+$uOOOb7+$m7+$mOOOd7+$p7+$pOOO`7+$s7+$sO*bQ#|O,59fO*gQ#|O,59iO*lQ#|O,59lOOO`1G/Y1G/YO*qO7[O'#CwO+SOMhO'#CwOOQW1G.z1G.zOOO`1G/Q1G/QOOO`1G/T1G/TOOO`1G/W1G/WOOOO'#D]'#D]O+eO7[O,59cOOQW,59c,59cOOOO'#D^'#D^O+vOMhO,59cOOOO-E7Z-E7ZOOQW1G.}1G.}OOOO-E7[-E7[",
  stateData: ",c~O!_OS~OUSOVPOWQOXROYTO[]O][O^^O_^Oa^Ob^Oc^Od^Oy^O|_O!eZO~OgaO~OgbO~OgcO~OgdO~OgeO~O!XfOPmP![mP~O!YiOQpP![pP~O!ZlORsP![sP~OUSOVPOWQOXROYTOZqO[]O][O^^O_^Oa^Ob^Oc^Od^Oy^O!eZO~O![rO~P#gO!]sO!fuO~OgvO~OgwO~OS|OT}OiyO~OS!POT}OiyO~OS!ROT}OiyO~OS!TOT}OiyO~OS}OT}OiyO~O!XfOPmX![mX~OP!WO![!XO~O!YiOQpX![pX~OQ!ZO![!XO~O!ZlORsX![sX~OR!]O![!XO~O![!XO~P#gOg!_O~O!]sO!f!aO~OS!bO~OS!cO~Oj!dOShXThXihX~OS!fOT!gOiyO~OS!hOT!gOiyO~OS!iOT!gOiyO~OS!jOT!gOiyO~OS!gOT!gOiyO~Og!kO~Og!lO~Og!mO~OS!nO~Ol!qO!a!oO!c!pO~OS!rO~OS!sO~OS!tO~Ob!uOc!uOd!uO!a!wO!b!uO~Ob!xOc!xOd!xO!c!wO!d!xO~Ob!uOc!uOd!uO!a!{O!b!uO~Ob!xOc!xOd!xO!c!{O!d!xO~OT~cbd!ey|!e~",
  goto: "%q!aPPPPPPPPPPPPPPPPPPPPP!b!hP!nPP!zP!}#Q#T#Z#^#a#g#j#m#s#y!bP!b!bP$P$V$m$s$y%P%V%]%cPPPPPPPP%iX^OX`pXUOX`pezabcde{!O!Q!S!UR!q!dRhUR!XhXVOX`pRkVR!XkXWOX`pRnWR!XnXXOX`pQrXR!XpXYOX`pQ`ORx`Q{aQ!ObQ!QcQ!SdQ!UeZ!e{!O!Q!S!UQ!v!oR!z!vQ!y!pR!|!yQgUR!VgQjVR!YjQmWR![mQpXR!^pQtZR!`tS_O`ToXp",
  nodeNames: "\u26A0 StartCloseTag StartCloseTag StartCloseTag EndTag SelfClosingEndTag StartTag StartTag StartTag StartTag StartTag StartCloseTag StartCloseTag StartCloseTag IncompleteTag IncompleteCloseTag Document Text EntityReference CharacterReference InvalidEntity Element OpenTag TagName Attribute AttributeName Is AttributeValue UnquotedAttributeValue ScriptText CloseTag OpenTag StyleText CloseTag OpenTag TextareaText CloseTag OpenTag CloseTag SelfClosingTag Comment ProcessingInst MismatchedCloseTag CloseTag DoctypeDecl",
  maxTerm: 68,
  context,
  nodeProps: [["closedBy", -10, 1, 2, 3, 7, 8, 9, 10, 11, 12, 13, "EndTag", 6, "EndTag SelfClosingEndTag", -4, 22, 31, 34, 37, "CloseTag"], ["openedBy", 4, "StartTag StartCloseTag", 5, "StartTag", -4, 30, 33, 36, 38, "OpenTag"], ["group", -10, 14, 15, 18, 19, 20, 21, 40, 41, 42, 43, "Entity", 17, "Entity TextContent", -3, 29, 32, 35, "TextContent Entity"], ["isolate", -11, 22, 30, 31, 33, 34, 36, 37, 38, 39, 42, 43, "ltr", -3, 27, 28, 40, ""]],
  propSources: [const_ft],
  skippedNodes: [0],
  repeatNodeCount: 9,
  tokenData: "!<p!aR!YOX$qXY,QYZ,QZ[$q[]&X]^,Q^p$qpq,Qqr-_rs3_sv-_vw3}wxHYx}-_}!OH{!O!P-_!P!Q$q!Q![-_![!]Mz!]!^-_!^!_!$S!_!`!;x!`!a&X!a!c-_!c!}Mz!}#R-_#R#SMz#S#T1k#T#oMz#o#s-_#s$f$q$f%W-_%W%oMz%o%p-_%p&aMz&a&b-_&b1pMz1p4U-_4U4dMz4d4e-_4e$ISMz$IS$I`-_$I`$IbMz$Ib$Kh-_$Kh%#tMz%#t&/x-_&/x&EtMz&Et&FV-_&FV;'SMz;'S;:j!#|;:j;=`3X<%l?&r-_?&r?AhMz?Ah?BY$q?BY?MnMz?MnO$q!Z$|caPlW!b`!dpOX$qXZ&XZ[$q[^&X^p$qpq&Xqr$qrs&}sv$qvw+Pwx(tx!^$q!^!_*V!_!a&X!a#S$q#S#T&X#T;'S$q;'S;=`+z<%lO$q!R&bXaP!b`!dpOr&Xrs&}sv&Xwx(tx!^&X!^!_*V!_;'S&X;'S;=`*y<%lO&Xq'UVaP!dpOv&}wx'kx!^&}!^!_(V!_;'S&};'S;=`(n<%lO&}P'pTaPOv'kw!^'k!_;'S'k;'S;=`(P<%lO'kP(SP;=`<%l'kp([S!dpOv(Vx;'S(V;'S;=`(h<%lO(Vp(kP;=`<%l(Vq(qP;=`<%l&}a({WaP!b`Or(trs'ksv(tw!^(t!^!_)e!_;'S(t;'S;=`*P<%lO(t`)jT!b`Or)esv)ew;'S)e;'S;=`)y<%lO)e`)|P;=`<%l)ea*SP;=`<%l(t!Q*^V!b`!dpOr*Vrs(Vsv*Vwx)ex;'S*V;'S;=`*s<%lO*V!Q*vP;=`<%l*V!R*|P;=`<%l&XW+UYlWOX+PZ[+P^p+Pqr+Psw+Px!^+P!a#S+P#T;'S+P;'S;=`+t<%lO+PW+wP;=`<%l+P!Z+}P;=`<%l$q!a,]`aP!b`!dp!_^OX&XXY,QYZ,QZ]&X]^,Q^p&Xpq,Qqr&Xrs&}sv&Xwx(tx!^&X!^!_*V!_;'S&X;'S;=`*y<%lO&X!_-ljiSaPlW!b`!dpOX$qXZ&XZ[$q[^&X^p$qpq&Xqr-_rs&}sv-_vw/^wx(tx!P-_!P!Q$q!Q!^-_!^!_*V!_!a&X!a#S-_#S#T1k#T#s-_#s$f$q$f;'S-_;'S;=`3X<%l?Ah-_?Ah?BY$q?BY?Mn-_?MnO$q[/ebiSlWOX+PZ[+P^p+Pqr/^sw/^x!P/^!P!Q+P!Q!^/^!a#S/^#S#T0m#T#s/^#s$f+P$f;'S/^;'S;=`1e<%l?Ah/^?Ah?BY+P?BY?Mn/^?MnO+PS0rXiSqr0msw0mx!P0m!Q!^0m!a#s0m$f;'S0m;'S;=`1_<%l?Ah0m?BY?Mn0mS1bP;=`<%l0m[1hP;=`<%l/^!V1vciSaP!b`!dpOq&Xqr1krs&}sv1kvw0mwx(tx!P1k!P!Q&X!Q!^1k!^!_*V!_!a&X!a#s1k#s$f&X$f;'S1k;'S;=`3R<%l?Ah1k?Ah?BY&X?BY?Mn1k?MnO&X!V3UP;=`<%l1k!_3[P;=`<%l-_!Z3hV!ahaP!dpOv&}wx'kx!^&}!^!_(V!_;'S&};'S;=`(n<%lO&}!_4WiiSlWd!ROX5uXZ7SZ[5u[^7S^p5uqr8trs7Sst>]tw8twx7Sx!P8t!P!Q5u!Q!]8t!]!^/^!^!a7S!a#S8t#S#T;{#T#s8t#s$f5u$f;'S8t;'S;=`>V<%l?Ah8t?Ah?BY5u?BY?Mn8t?MnO5u!Z5zblWOX5uXZ7SZ[5u[^7S^p5uqr5urs7Sst+Ptw5uwx7Sx!]5u!]!^7w!^!a7S!a#S5u#S#T7S#T;'S5u;'S;=`8n<%lO5u!R7VVOp7Sqs7St!]7S!]!^7l!^;'S7S;'S;=`7q<%lO7S!R7qOb!R!R7tP;=`<%l7S!Z8OYlWb!ROX+PZ[+P^p+Pqr+Psw+Px!^+P!a#S+P#T;'S+P;'S;=`+t<%lO+P!Z8qP;=`<%l5u!_8{iiSlWOX5uXZ7SZ[5u[^7S^p5uqr8trs7Sst/^tw8twx7Sx!P8t!P!Q5u!Q!]8t!]!^:j!^!a7S!a#S8t#S#T;{#T#s8t#s$f5u$f;'S8t;'S;=`>V<%l?Ah8t?Ah?BY5u?BY?Mn8t?MnO5u!_:sbiSlWb!ROX+PZ[+P^p+Pqr/^sw/^x!P/^!P!Q+P!Q!^/^!a#S/^#S#T0m#T#s/^#s$f+P$f;'S/^;'S;=`1e<%l?Ah/^?Ah?BY+P?BY?Mn/^?MnO+P!V<QciSOp7Sqr;{rs7Sst0mtw;{wx7Sx!P;{!P!Q7S!Q!];{!]!^=]!^!a7S!a#s;{#s$f7S$f;'S;{;'S;=`>P<%l?Ah;{?Ah?BY7S?BY?Mn;{?MnO7S!V=dXiSb!Rqr0msw0mx!P0m!Q!^0m!a#s0m$f;'S0m;'S;=`1_<%l?Ah0m?BY?Mn0m!V>SP;=`<%l;{!_>YP;=`<%l8t!_>dhiSlWOX@OXZAYZ[@O[^AY^p@OqrBwrsAYswBwwxAYx!PBw!P!Q@O!Q!]Bw!]!^/^!^!aAY!a#SBw#S#TE{#T#sBw#s$f@O$f;'SBw;'S;=`HS<%l?AhBw?Ah?BY@O?BY?MnBw?MnO@O!Z@TalWOX@OXZAYZ[@O[^AY^p@Oqr@OrsAYsw@OwxAYx!]@O!]!^Az!^!aAY!a#S@O#S#TAY#T;'S@O;'S;=`Bq<%lO@O!RA]UOpAYq!]AY!]!^Ao!^;'SAY;'S;=`At<%lOAY!RAtOc!R!RAwP;=`<%lAY!ZBRYlWc!ROX+PZ[+P^p+Pqr+Psw+Px!^+P!a#S+P#T;'S+P;'S;=`+t<%lO+P!ZBtP;=`<%l@O!_COhiSlWOX@OXZAYZ[@O[^AY^p@OqrBwrsAYswBwwxAYx!PBw!P!Q@O!Q!]Bw!]!^Dj!^!aAY!a#SBw#S#TE{#T#sBw#s$f@O$f;'SBw;'S;=`HS<%l?AhBw?Ah?BY@O?BY?MnBw?MnO@O!_DsbiSlWc!ROX+PZ[+P^p+Pqr/^sw/^x!P/^!P!Q+P!Q!^/^!a#S/^#S#T0m#T#s/^#s$f+P$f;'S/^;'S;=`1e<%l?Ah/^?Ah?BY+P?BY?Mn/^?MnO+P!VFQbiSOpAYqrE{rsAYswE{wxAYx!PE{!P!QAY!Q!]E{!]!^GY!^!aAY!a#sE{#s$fAY$f;'SE{;'S;=`G|<%l?AhE{?Ah?BYAY?BY?MnE{?MnOAY!VGaXiSc!Rqr0msw0mx!P0m!Q!^0m!a#s0m$f;'S0m;'S;=`1_<%l?Ah0m?BY?Mn0m!VHPP;=`<%lE{!_HVP;=`<%lBw!ZHcW!cxaP!b`Or(trs'ksv(tw!^(t!^!_)e!_;'S(t;'S;=`*P<%lO(t!aIYliSaPlW!b`!dpOX$qXZ&XZ[$q[^&X^p$qpq&Xqr-_rs&}sv-_vw/^wx(tx}-_}!OKQ!O!P-_!P!Q$q!Q!^-_!^!_*V!_!a&X!a#S-_#S#T1k#T#s-_#s$f$q$f;'S-_;'S;=`3X<%l?Ah-_?Ah?BY$q?BY?Mn-_?MnO$q!aK_kiSaPlW!b`!dpOX$qXZ&XZ[$q[^&X^p$qpq&Xqr-_rs&}sv-_vw/^wx(tx!P-_!P!Q$q!Q!^-_!^!_*V!_!`&X!`!aMS!a#S-_#S#T1k#T#s-_#s$f$q$f;'S-_;'S;=`3X<%l?Ah-_?Ah?BY$q?BY?Mn-_?MnO$q!TM_XaP!b`!dp!fQOr&Xrs&}sv&Xwx(tx!^&X!^!_*V!_;'S&X;'S;=`*y<%lO&X!aNZ!ZiSgQaPlW!b`!dpOX$qXZ&XZ[$q[^&X^p$qpq&Xqr-_rs&}sv-_vw/^wx(tx}-_}!OMz!O!PMz!P!Q$q!Q![Mz![!]Mz!]!^-_!^!_*V!_!a&X!a!c-_!c!}Mz!}#R-_#R#SMz#S#T1k#T#oMz#o#s-_#s$f$q$f$}-_$}%OMz%O%W-_%W%oMz%o%p-_%p&aMz&a&b-_&b1pMz1p4UMz4U4dMz4d4e-_4e$ISMz$IS$I`-_$I`$IbMz$Ib$Je-_$Je$JgMz$Jg$Kh-_$Kh%#tMz%#t&/x-_&/x&EtMz&Et&FV-_&FV;'SMz;'S;:j!#|;:j;=`3X<%l?&r-_?&r?AhMz?Ah?BY$q?BY?MnMz?MnO$q!a!$PP;=`<%lMz!R!$ZY!b`!dpOq*Vqr!$yrs(Vsv*Vwx)ex!a*V!a!b!4t!b;'S*V;'S;=`*s<%lO*V!R!%Q]!b`!dpOr*Vrs(Vsv*Vwx)ex}*V}!O!%y!O!f*V!f!g!']!g#W*V#W#X!0`#X;'S*V;'S;=`*s<%lO*V!R!&QX!b`!dpOr*Vrs(Vsv*Vwx)ex}*V}!O!&m!O;'S*V;'S;=`*s<%lO*V!R!&vV!b`!dp!ePOr*Vrs(Vsv*Vwx)ex;'S*V;'S;=`*s<%lO*V!R!'dX!b`!dpOr*Vrs(Vsv*Vwx)ex!q*V!q!r!(P!r;'S*V;'S;=`*s<%lO*V!R!(WX!b`!dpOr*Vrs(Vsv*Vwx)ex!e*V!e!f!(s!f;'S*V;'S;=`*s<%lO*V!R!(zX!b`!dpOr*Vrs(Vsv*Vwx)ex!v*V!v!w!)g!w;'S*V;'S;=`*s<%lO*V!R!)nX!b`!dpOr*Vrs(Vsv*Vwx)ex!{*V!{!|!*Z!|;'S*V;'S;=`*s<%lO*V!R!*bX!b`!dpOr*Vrs(Vsv*Vwx)ex!r*V!r!s!*}!s;'S*V;'S;=`*s<%lO*V!R!+UX!b`!dpOr*Vrs(Vsv*Vwx)ex!g*V!g!h!+q!h;'S*V;'S;=`*s<%lO*V!R!+xY!b`!dpOr!+qrs!,hsv!+qvw!-Swx!.[x!`!+q!`!a!/j!a;'S!+q;'S;=`!0Y<%lO!+qq!,mV!dpOv!,hvx!-Sx!`!,h!`!a!-q!a;'S!,h;'S;=`!.U<%lO!,hP!-VTO!`!-S!`!a!-f!a;'S!-S;'S;=`!-k<%lO!-SP!-kO|PP!-nP;=`<%l!-Sq!-xS!dp|POv(Vx;'S(V;'S;=`(h<%lO(Vq!.XP;=`<%l!,ha!.aX!b`Or!.[rs!-Ssv!.[vw!-Sw!`!.[!`!a!.|!a;'S!.[;'S;=`!/d<%lO!.[a!/TT!b`|POr)esv)ew;'S)e;'S;=`)y<%lO)ea!/gP;=`<%l!.[!R!/sV!b`!dp|POr*Vrs(Vsv*Vwx)ex;'S*V;'S;=`*s<%lO*V!R!0]P;=`<%l!+q!R!0gX!b`!dpOr*Vrs(Vsv*Vwx)ex#c*V#c#d!1S#d;'S*V;'S;=`*s<%lO*V!R!1ZX!b`!dpOr*Vrs(Vsv*Vwx)ex#V*V#V#W!1v#W;'S*V;'S;=`*s<%lO*V!R!1}X!b`!dpOr*Vrs(Vsv*Vwx)ex#h*V#h#i!2j#i;'S*V;'S;=`*s<%lO*V!R!2qX!b`!dpOr*Vrs(Vsv*Vwx)ex#m*V#m#n!3^#n;'S*V;'S;=`*s<%lO*V!R!3eX!b`!dpOr*Vrs(Vsv*Vwx)ex#d*V#d#e!4Q#e;'S*V;'S;=`*s<%lO*V!R!4XX!b`!dpOr*Vrs(Vsv*Vwx)ex#X*V#X#Y!+q#Y;'S*V;'S;=`*s<%lO*V!R!4{Y!b`!dpOr!4trs!5ksv!4tvw!6Vwx!8]x!a!4t!a!b!:]!b;'S!4t;'S;=`!;r<%lO!4tq!5pV!dpOv!5kvx!6Vx!a!5k!a!b!7W!b;'S!5k;'S;=`!8V<%lO!5kP!6YTO!a!6V!a!b!6i!b;'S!6V;'S;=`!7Q<%lO!6VP!6lTO!`!6V!`!a!6{!a;'S!6V;'S;=`!7Q<%lO!6VP!7QOyPP!7TP;=`<%l!6Vq!7]V!dpOv!5kvx!6Vx!`!5k!`!a!7r!a;'S!5k;'S;=`!8V<%lO!5kq!7yS!dpyPOv(Vx;'S(V;'S;=`(h<%lO(Vq!8YP;=`<%l!5ka!8bX!b`Or!8]rs!6Vsv!8]vw!6Vw!a!8]!a!b!8}!b;'S!8];'S;=`!:V<%lO!8]a!9SX!b`Or!8]rs!6Vsv!8]vw!6Vw!`!8]!`!a!9o!a;'S!8];'S;=`!:V<%lO!8]a!9vT!b`yPOr)esv)ew;'S)e;'S;=`)y<%lO)ea!:YP;=`<%l!8]!R!:dY!b`!dpOr!4trs!5ksv!4tvw!6Vwx!8]x!`!4t!`!a!;S!a;'S!4t;'S;=`!;r<%lO!4t!R!;]V!b`!dpyPOr*Vrs(Vsv*Vwx)ex;'S*V;'S;=`*s<%lO*V!R!;uP;=`<%l!4t!V!<TXjSaP!b`!dpOr&Xrs&}sv&Xwx(tx!^&X!^!_*V!_;'S&X;'S;=`*y<%lO&X",
  tokenizers: [const_ct, const_pt, const_mt, const_dt, const_it, const_ut, 0, 1, 2, 3, 4, 5],
  topRules: {
    Document: [0, 16]
  },
  dialects: {
    noMatch: 0,
    selfClosing: 515
  },
  tokenPrec: 517
});

function fn_oe(arg, arg2) {
  let value = Object.create(null);
  for (let item of arg.getChildren(const_re2)) {
    let child = item.getChild(const_Ie),
      child2 = item.getChild(const_k) || item.getChild(const_ne2);
    child && (value[arg2.read(child.from, child.to)] = child2 ? child2.type.id == const_k ? arg2.read(child2.from + 1, child2.to - 1) : arg2.read(child2.from, child2.to) : "");
  }
  return value;
}

function fn_j(arg, arg2) {
  let child = arg.getChild(const_Ge);
  return child ? arg2.read(child.from, child.to) : " ";
}

function fn_S(arg, arg2, arg3) {
  let value;
  for (let item of arg3) if (!item.attrs || item.attrs(value || (value = fn_oe(arg.node.parent.firstChild, arg2)))) return {
    parser: item.parser,
    bracketed: !0
  };
  return null;
}

function fn_ie(arg = [], arg2 = []) {
  let list = [],
    list2 = [],
    list3 = [],
    list4 = [];
  for (let item of arg) (item.tag == "script" ? list : item.tag == "style" ? list2 : item.tag == "textarea" ? list3 : list4).push(item);
  let value = arg2.length ? Object.create(null) : null;
  for (let item of arg2) (value[item.name] || (value[item.name] = [])).push(item);
  return fn_xt((arg3, arg4) => {
    let id = arg3.type.id;
    if (id == const_je) return fn_S(arg3, arg4, list);
    if (id == const_Ue) return fn_S(arg3, arg4, list2);
    if (id == const_Le2) return fn_S(arg3, arg4, list3);
    if (id == const_le && list4.length) {
      let node = arg3.node,
        firstChild = node.firstChild,
        value2 = firstChild && fn_j(firstChild, arg4),
        value3;
      if (value2) {
        for (let item of list4) if (item.tag == value2 && (!item.attrs || item.attrs(value3 || (value3 = fn_oe(firstChild, arg4))))) {
          let lastChild = node.lastChild,
            to = lastChild.type.id == const_He ? lastChild.from : node.to;
          if (to > firstChild.to) return {
            parser: item.parser,
            overlay: [{
              from: firstChild.to,
              to
            }]
          };
        }
      }
    }
    if (value && id == const_re2) {
      let node = arg3.node,
        firstChild;
      if (firstChild = node.firstChild) {
        let value2 = value[arg4.read(firstChild.from, firstChild.to)];
        if (value2) for (let item of value2) {
          if (item.tagName && item.tagName != fn_j(node.parent, arg4)) continue;
          let lastChild = node.lastChild;
          if (lastChild.type.id == const_k) {
            let from = lastChild.from + 1,
              lastChild2 = lastChild.lastChild,
              to = lastChild.to - (lastChild2 && lastChild2.isError ? 0 : 1);
            if (to > from) return {
              parser: item.parser,
              overlay: [{
                from,
                to
              }],
              bracketed: !0
            };
          } else if (lastChild.type.id == const_ne2) return {
            parser: item.parser,
            overlay: [{
              from: lastChild.from,
              to: lastChild.to
            }]
          };
        }
      }
    }
    return null;
  });
}

const target = ["_blank", "_self", "_top", "_parent"];

const charset = ["ascii", "utf-8", "utf-16", "latin1", "latin1"];

const formmethod = ["get", "post", "put", "delete"];

const formenctype = ["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"];

const ariaMultiselectable = ["true", "false"];

const figcaption = {};

const const_St2 = {
  a: {
    attrs: {
      href: null,
      ping: null,
      type: null,
      media: null,
      target,
      hreflang: null
    }
  },
  abbr: figcaption,
  address: figcaption,
  area: {
    attrs: {
      alt: null,
      coords: null,
      href: null,
      target: null,
      ping: null,
      media: null,
      hreflang: null,
      type: null,
      shape: ["default", "rect", "circle", "poly"]
    }
  },
  article: figcaption,
  aside: figcaption,
  audio: {
    attrs: {
      src: null,
      mediagroup: null,
      crossorigin: ["anonymous", "use-credentials"],
      preload: ["none", "metadata", "auto"],
      autoplay: ["autoplay"],
      loop: ["loop"],
      controls: ["controls"]
    }
  },
  b: figcaption,
  base: {
    attrs: {
      href: null,
      target
    }
  },
  bdi: figcaption,
  bdo: figcaption,
  blockquote: {
    attrs: {
      cite: null
    }
  },
  body: figcaption,
  br: figcaption,
  button: {
    attrs: {
      form: null,
      formaction: null,
      name: null,
      value: null,
      autofocus: ["autofocus"],
      disabled: ["autofocus"],
      formenctype,
      formmethod,
      formnovalidate: ["novalidate"],
      formtarget: target,
      type: ["submit", "reset", "button"]
    }
  },
  canvas: {
    attrs: {
      width: null,
      height: null
    }
  },
  caption: figcaption,
  center: figcaption,
  cite: figcaption,
  code: figcaption,
  col: {
    attrs: {
      span: null
    }
  },
  colgroup: {
    attrs: {
      span: null
    }
  },
  command: {
    attrs: {
      type: ["command", "checkbox", "radio"],
      label: null,
      icon: null,
      radiogroup: null,
      command: null,
      title: null,
      disabled: ["disabled"],
      checked: ["checked"]
    }
  },
  data: {
    attrs: {
      value: null
    }
  },
  datagrid: {
    attrs: {
      disabled: ["disabled"],
      multiple: ["multiple"]
    }
  },
  datalist: {
    attrs: {
      data: null
    }
  },
  dd: figcaption,
  del: {
    attrs: {
      cite: null,
      datetime: null
    }
  },
  details: {
    attrs: {
      open: ["open"]
    }
  },
  dfn: figcaption,
  div: figcaption,
  dl: figcaption,
  dt: figcaption,
  em: figcaption,
  embed: {
    attrs: {
      src: null,
      type: null,
      width: null,
      height: null
    }
  },
  eventsource: {
    attrs: {
      src: null
    }
  },
  fieldset: {
    attrs: {
      disabled: ["disabled"],
      form: null,
      name: null
    }
  },
  figcaption,
  figure: figcaption,
  footer: figcaption,
  form: {
    attrs: {
      action: null,
      name: null,
      "accept-charset": charset,
      autocomplete: ["on", "off"],
      enctype: formenctype,
      method: formmethod,
      novalidate: ["novalidate"],
      target
    }
  },
  h1: figcaption,
  h2: figcaption,
  h3: figcaption,
  h4: figcaption,
  h5: figcaption,
  h6: figcaption,
  head: {
    children: ["title", "base", "link", "style", "meta", "script", "noscript", "command"]
  },
  header: figcaption,
  hgroup: figcaption,
  hr: figcaption,
  html: {
    attrs: {
      manifest: null
    }
  },
  i: figcaption,
  iframe: {
    attrs: {
      src: null,
      srcdoc: null,
      name: null,
      width: null,
      height: null,
      sandbox: ["allow-top-navigation", "allow-same-origin", "allow-forms", "allow-scripts"],
      seamless: ["seamless"]
    }
  },
  img: {
    attrs: {
      alt: null,
      src: null,
      ismap: null,
      usemap: null,
      width: null,
      height: null,
      crossorigin: ["anonymous", "use-credentials"]
    }
  },
  input: {
    attrs: {
      alt: null,
      dirname: null,
      form: null,
      formaction: null,
      height: null,
      list: null,
      max: null,
      maxlength: null,
      min: null,
      name: null,
      pattern: null,
      placeholder: null,
      size: null,
      src: null,
      step: null,
      value: null,
      width: null,
      accept: ["audio/*", "video/*", "image/*"],
      autocomplete: ["on", "off"],
      autofocus: ["autofocus"],
      checked: ["checked"],
      disabled: ["disabled"],
      formenctype,
      formmethod,
      formnovalidate: ["novalidate"],
      formtarget: target,
      multiple: ["multiple"],
      readonly: ["readonly"],
      required: ["required"],
      type: ["hidden", "text", "search", "tel", "url", "email", "password", "datetime", "date", "month", "week", "time", "datetime-local", "number", "range", "color", "checkbox", "radio", "file", "submit", "image", "reset", "button"]
    }
  },
  ins: {
    attrs: {
      cite: null,
      datetime: null
    }
  },
  kbd: figcaption,
  keygen: {
    attrs: {
      challenge: null,
      form: null,
      name: null,
      autofocus: ["autofocus"],
      disabled: ["disabled"],
      keytype: ["RSA"]
    }
  },
  label: {
    attrs: {
      for: null,
      form: null
    }
  },
  legend: figcaption,
  li: {
    attrs: {
      value: null
    }
  },
  link: {
    attrs: {
      href: null,
      type: null,
      hreflang: null,
      media: null,
      sizes: ["all", "16x16", "16x16 32x32", "16x16 32x32 64x64"]
    }
  },
  map: {
    attrs: {
      name: null
    }
  },
  mark: figcaption,
  menu: {
    attrs: {
      label: null,
      type: ["list", "context", "toolbar"]
    }
  },
  meta: {
    attrs: {
      content: null,
      charset,
      name: ["viewport", "application-name", "author", "description", "generator", "keywords"],
      "http-equiv": ["content-language", "content-type", "default-style", "refresh"]
    }
  },
  meter: {
    attrs: {
      value: null,
      min: null,
      low: null,
      high: null,
      max: null,
      optimum: null
    }
  },
  nav: figcaption,
  noscript: figcaption,
  object: {
    attrs: {
      data: null,
      type: null,
      name: null,
      usemap: null,
      form: null,
      width: null,
      height: null,
      typemustmatch: ["typemustmatch"]
    }
  },
  ol: {
    attrs: {
      reversed: ["reversed"],
      start: null,
      type: ["1", "a", "A", "i", "I"]
    },
    children: ["li", "script", "template", "ul", "ol"]
  },
  optgroup: {
    attrs: {
      disabled: ["disabled"],
      label: null
    }
  },
  option: {
    attrs: {
      disabled: ["disabled"],
      label: null,
      selected: ["selected"],
      value: null
    }
  },
  output: {
    attrs: {
      for: null,
      form: null,
      name: null
    }
  },
  p: figcaption,
  param: {
    attrs: {
      name: null,
      value: null
    }
  },
  pre: figcaption,
  progress: {
    attrs: {
      value: null,
      max: null
    }
  },
  q: {
    attrs: {
      cite: null
    }
  },
  rp: figcaption,
  rt: figcaption,
  ruby: figcaption,
  samp: figcaption,
  script: {
    attrs: {
      type: ["text/javascript"],
      src: null,
      async: ["async"],
      defer: ["defer"],
      charset
    }
  },
  section: figcaption,
  select: {
    attrs: {
      form: null,
      name: null,
      size: null,
      autofocus: ["autofocus"],
      disabled: ["disabled"],
      multiple: ["multiple"]
    }
  },
  slot: {
    attrs: {
      name: null
    }
  },
  small: figcaption,
  source: {
    attrs: {
      src: null,
      type: null,
      media: null
    }
  },
  span: figcaption,
  strong: figcaption,
  style: {
    attrs: {
      type: ["text/css"],
      media: null,
      scoped: null
    }
  },
  sub: figcaption,
  summary: figcaption,
  sup: figcaption,
  table: figcaption,
  tbody: figcaption,
  td: {
    attrs: {
      colspan: null,
      rowspan: null,
      headers: null
    }
  },
  template: figcaption,
  textarea: {
    attrs: {
      dirname: null,
      form: null,
      maxlength: null,
      name: null,
      placeholder: null,
      rows: null,
      cols: null,
      autofocus: ["autofocus"],
      disabled: ["disabled"],
      readonly: ["readonly"],
      required: ["required"],
      wrap: ["soft", "hard"]
    }
  },
  tfoot: figcaption,
  th: {
    attrs: {
      colspan: null,
      rowspan: null,
      headers: null,
      scope: ["row", "col", "rowgroup", "colgroup"]
    }
  },
  thead: figcaption,
  time: {
    attrs: {
      datetime: null
    }
  },
  title: figcaption,
  tr: figcaption,
  track: {
    attrs: {
      src: null,
      label: null,
      default: null,
      kind: ["subtitles", "captions", "descriptions", "chapters", "metadata"],
      srclang: null
    }
  },
  ul: {
    children: ["li", "script", "template", "ul", "ol"]
  },
  var: figcaption,
  video: {
    attrs: {
      src: null,
      poster: null,
      width: null,
      height: null,
      crossorigin: ["anonymous", "use-credentials"],
      preload: ["auto", "metadata", "none"],
      autoplay: ["autoplay"],
      mediagroup: ["movie"],
      muted: ["muted"],
      controls: ["controls"]
    }
  },
  wbr: figcaption
};

const const_ue2 = {
  accesskey: null,
  class: null,
  contenteditable: ariaMultiselectable,
  contextmenu: null,
  dir: ["ltr", "rtl", "auto"],
  draggable: ["true", "false", "auto"],
  dropzone: ["copy", "move", "link", "string:", "file:"],
  hidden: ["hidden"],
  id: null,
  inert: ["inert"],
  itemid: null,
  itemprop: null,
  itemref: null,
  itemscope: ["itemscope"],
  itemtype: null,
  lang: ["ar", "bn", "de", "en-GB", "en-US", "es", "fr", "hi", "id", "ja", "pa", "pt", "ru", "tr", "zh"],
  spellcheck: ariaMultiselectable,
  autocorrect: ariaMultiselectable,
  autocapitalize: ariaMultiselectable,
  style: null,
  tabindex: null,
  title: null,
  translate: ["yes", "no"],
  rel: ["stylesheet", "alternate", "author", "bookmark", "help", "license", "next", "nofollow", "noreferrer", "prefetch", "prev", "search", "tag"],
  role: "alert application article banner button cell checkbox complementary contentinfo dialog document feed figure form grid gridcell heading img list listbox listitem main navigation region row rowgroup search switch tab table tabpanel textbox timer".split(" "),
  "aria-activedescendant": null,
  "aria-atomic": ariaMultiselectable,
  "aria-autocomplete": ["inline", "list", "both", "none"],
  "aria-busy": ariaMultiselectable,
  "aria-checked": ["true", "false", "mixed", "undefined"],
  "aria-controls": null,
  "aria-describedby": null,
  "aria-disabled": ariaMultiselectable,
  "aria-dropeffect": null,
  "aria-expanded": ["true", "false", "undefined"],
  "aria-flowto": null,
  "aria-grabbed": ["true", "false", "undefined"],
  "aria-haspopup": ariaMultiselectable,
  "aria-hidden": ariaMultiselectable,
  "aria-invalid": ["true", "false", "grammar", "spelling"],
  "aria-label": null,
  "aria-labelledby": null,
  "aria-level": null,
  "aria-live": ["off", "polite", "assertive"],
  "aria-multiline": ariaMultiselectable,
  "aria-multiselectable": ariaMultiselectable,
  "aria-owns": null,
  "aria-posinset": null,
  "aria-pressed": ["true", "false", "mixed", "undefined"],
  "aria-readonly": ariaMultiselectable,
  "aria-relevant": null,
  "aria-required": ariaMultiselectable,
  "aria-selected": ["true", "false", "undefined"],
  "aria-setsize": null,
  "aria-sort": ["ascending", "descending", "none", "other"],
  "aria-valuemax": null,
  "aria-valuemin": null,
  "aria-valuenow": null,
  "aria-valuetext": null
};

const const_Oe = "beforeunload copy cut dragstart dragover dragleave dragenter dragend drag paste focus blur change click load mousedown mouseenter mouseleave mouseup keydown keyup resize scroll unload".split(" ").map(item => "on" + item);

for (let item of const_Oe) const_ue2[item] = null;

class Class_V {
  constructor(arg, arg2) {
    this.tags = {
      ...const_St2,
      ...arg
    }, this.globalAttrs = {
      ...const_ue2,
      ...arg2
    }, this.allTags = Object.keys(this.tags), this.globalAttrNames = Object.keys(this.globalAttrs);
  }
}

Class_V.default = new Class_V();

function fn_T(arg, arg2, arg3 = arg.length) {
  if (!arg2) return "";
  let firstChild = arg2.firstChild,
    value = firstChild && firstChild.getChild("TagName");
  return value ? arg.sliceString(value.from, Math.min(value.to, arg3)) : "";
}

function fn_P(parent, arg = !1) {
  for (; parent; parent = parent.parent) if (parent.name == "Element") if (arg) arg = !1;else return parent;
  return null;
}

function fn_de(arg, arg2, arg3) {
  return arg3.tags[fn_T(arg, fn_P(arg2))]?.children || arg3.allTags;
}

function fn_E(arg, arg2) {
  let list = [];
  for (let value = fn_P(arg2); value && !value.type.isTop; value = fn_P(value.parent)) {
    let value2 = fn_T(arg, value);
    if (value2 && value.lastChild.name == "CloseTag") break;
    value2 && list.indexOf(value2) < 0 && (arg2.name == "EndTag" || arg2.from >= value.firstChild.to) && list.push(value2);
  }
  return list;
}

const validFor = /^[:\-\.\w\u00b7-\uffff]*$/;

function fn_U(arg, arg2, arg3, from, to) {
  let value = /\s*>/.test(arg.sliceDoc(to, to + 5)) ? "" : ">",
    value2 = fn_P(arg3, arg3.name == "StartTag" || arg3.name == "TagName");
  return {
    from,
    to,
    options: fn_de(arg.doc, value2, arg2).map(label => ({
      label,
      type: "type"
    })).concat(fn_E(arg.doc, arg3).map((item, index) => ({
      label: "/" + item,
      apply: "/" + item + value,
      type: "type",
      boost: 99 - index
    }))),
    validFor: /^\/?[:\-\.\w\u00b7-\uffff]*$/
  };
}

function fn_L(arg, arg2, from, to) {
  let value = /\s*>/.test(arg.sliceDoc(to, to + 5)) ? "" : ">";
  return {
    from,
    to,
    options: fn_E(arg.doc, arg2).map((label, index) => ({
      label,
      apply: label + value,
      type: "type",
      boost: 99 - index
    })),
    validFor
  };
}

function fn_bt(arg, arg2, arg3, from) {
  let options = [],
    count = 0;
  for (let item of fn_de(arg.doc, arg3, arg2)) options.push({
    label: "<" + item,
    type: "type"
  });
  for (let item of fn_E(arg.doc, arg3)) options.push({
    label: "</" + item + ">",
    type: "type",
    boost: 99 - count++
  });
  return {
    from,
    to: from,
    options,
    validFor: /^<\/?[:\-\.\w\u00b7-\uffff]*$/
  };
}

function fn_ht(arg, arg2, arg3, from, to) {
  let value = fn_P(arg3),
    value2 = value ? arg2.tags[fn_T(arg.doc, value)] : null,
    value3 = value2 && value2.attrs ? Object.keys(value2.attrs) : [],
    value4 = value2 && value2.globalAttrs === !1 ? value3 : value3.length ? value3.concat(arg2.globalAttrNames) : arg2.globalAttrNames;
  return {
    from,
    to,
    options: value4.map(label => ({
      label,
      type: "property"
    })),
    validFor
  };
}

function fn_Tt(arg, arg2, arg3, from, to) {
  var parent;
  let value = (parent = arg3.parent) === null || parent === void 0 ? void 0 : parent.getChild("AttributeName"),
    options = [],
    validFor2;
  if (value) {
    let value2 = arg.sliceDoc(value.from, value.to),
      attrs = arg2.globalAttrs[value2];
    if (!attrs) {
      let value3 = fn_P(arg3),
        value4 = value3 ? arg2.tags[fn_T(arg.doc, value3)] : null;
      attrs = value4?.attrs && value4.attrs[value2];
    }
    if (attrs) {
      let lowerCase = arg.sliceDoc(from, to).toLowerCase(),
        value3 = '"',
        value4 = '"';
      /^['"]/.test(lowerCase) ? (validFor2 = lowerCase[0] == '"' ? /^[^"]*$/ : /^[^']*$/, value3 = "", value4 = arg.sliceDoc(to, to + 1) == lowerCase[0] ? "" : lowerCase[0], lowerCase = lowerCase.slice(1), from++) : validFor2 = /^[^\s<>='"]*$/;
      for (let label of attrs) options.push({
        label,
        apply: value3 + label + value4,
        type: "constant"
      });
    }
  }
  return {
    from,
    to,
    options,
    validFor: validFor2
  };
}

function fn_pe(arg, arg2) {
  let {
      state,
      pos
    } = arg2,
    value = fn_Vt2(state).resolveInner(pos, -1),
    value2 = value.resolve(pos);
  for (let from = pos, value3; value2 == value && (value3 = value.childBefore(from));) {
    let lastChild = value3.lastChild;
    if (!lastChild || !lastChild.type.isError || lastChild.from < lastChild.to) break;
    value2 = value = value3, from = lastChild.from;
  }
  return value.name == "TagName" ? value.parent && /CloseTag$/.test(value.parent.name) ? fn_L(state, value, value.from, pos) : fn_U(state, arg, value, value.from, pos) : value.name == "StartTag" || value.name == "IncompleteTag" ? fn_U(state, arg, value, pos, pos) : value.name == "StartCloseTag" || value.name == "IncompleteCloseTag" ? fn_L(state, value, pos, pos) : value.name == "OpenTag" || value.name == "SelfClosingTag" || value.name == "AttributeName" ? fn_ht(state, arg, value, value.name == "AttributeName" ? value.from : pos, pos) : value.name == "Is" || value.name == "AttributeValue" || value.name == "UnquotedAttributeValue" ? fn_Tt(state, arg, value, value.name == "Is" ? pos : value.from, pos) : arg2.explicit && (value2.name == "Element" || value2.name == "Text" || value2.name == "Document") ? fn_bt(state, arg, value, pos) : null;
}

export function fn__t(arg) {
  return fn_pe(Class_V.default, arg);
}

export function fn_Pt(arg) {
  let {
      extraTags,
      extraGlobalAttributes
    } = arg,
    value = extraGlobalAttributes || extraTags ? new Class_V(extraTags, extraGlobalAttributes) : Class_V.default;
  return arg2 => fn_pe(value, arg2);
}

const parser = const_p.parser.configure({
  top: "SingleExpression"
});

const const_me2 = [{
  tag: "script",
  attrs: arg => arg.type == "text/typescript" || arg.lang == "ts",
  parser: const_MO2.parser
}, {
  tag: "script",
  attrs: arg => arg.type == "text/babel" || arg.type == "text/jsx",
  parser: const_EO.parser
}, {
  tag: "script",
  attrs: arg => arg.type == "text/typescript-jsx",
  parser: const_AO.parser
}, {
  tag: "script",
  attrs(arg) {
    return /^(importmap|speculationrules|application\/(.+\+)?json)$/i.test(arg.type);
  },
  parser
}, {
  tag: "script",
  attrs(arg) {
    return !arg.type || /^(?:text|application)\/(?:x-)?(?:java|ecma)script$|^module$|^$/i.test(arg.type);
  },
  parser: const_p.parser
}, {
  tag: "style",
  attrs(arg) {
    return (!arg.lang || arg.lang == "css") && (!arg.type || /^(text\/)?(x-)?(stylesheet|css)$/i.test(arg.type));
  },
  parser: const_X2.parser
}];

const const_fe2 = [{
  name: "style",
  parser: const_X2.parser.configure({
    top: "Styles"
  })
}].concat(const_Oe.map(name => ({
  name,
  parser: const_p.parser
})));

const const_ge2 = Class_Ms.define({
  name: "html",
  parser: const_gt.configure({
    props: [const_Ca.add({
      Element(arg) {
        let value = /^(\s*)(<\/)?/.exec(arg.textAfter);
        return arg.node.to <= arg.pos + value[0].length ? arg.continue() : arg.lineIndent(arg.node.from) + (value[2] ? 0 : arg.unit);
      },
      "OpenTag CloseTag SelfClosingTag"(arg) {
        return arg.column(arg.node.from) + arg.unit;
      },
      Document(arg) {
        if (arg.pos + /\s*/.exec(arg.textAfter)[0].length < arg.node.to) return arg.continue();
        let value = null,
          lastChild;
        for (let node = arg.node;;) {
          let lastChild2 = node.lastChild;
          if (!lastChild2 || lastChild2.name != "Element" || lastChild2.to != node.to) break;
          value = node = lastChild2;
        }
        return value && !((lastChild = value.lastChild) && (lastChild.name == "CloseTag" || lastChild.name == "SelfClosingTag")) ? arg.lineIndent(value.from) + arg.unit : null;
      }
    }), const_rf.add({
      Element(arg) {
        let firstChild = arg.firstChild,
          lastChild = arg.lastChild;
        return !firstChild || firstChild.name != "OpenTag" ? null : {
          from: firstChild.to,
          to: lastChild.name == "CloseTag" ? lastChild.from : arg.to
        };
      }
    }), const_Na2.add({
      "OpenTag CloseTag": arg => arg.getChild("TagName")
    })]
  }),
  languageData: {
    commentTokens: {
      block: {
        open: "<!--",
        close: "-->"
      }
    },
    indentOnInput: /^\s*<\/\w+\W$/,
    wordChars: "-_"
  }
});

export const const_y2 = const_ge2.configure({
  wrap: fn_ie(const_me2, const_fe2)
});

export function fn_Ct(arg = {}) {
  let dialect = "",
    wrap;
  arg.matchClosingTags === !1 && (dialect = "noMatch"), arg.selfClosingTags === !0 && (dialect = (dialect ? dialect + " " : "") + "selfClosing"), (arg.nestedLanguages && arg.nestedLanguages.length || arg.nestedAttributes && arg.nestedAttributes.length) && (wrap = fn_ie((arg.nestedLanguages || []).concat(const_me2), (arg.nestedAttributes || []).concat(const_fe2)));
  let value = wrap ? const_ge2.configure({
    wrap,
    dialect
  }) : dialect ? const_y2.configure({
    dialect
  }) : const_y2;
  return new Class_Qa2(value, [const_y2.data.of({
    autocomplete: fn_Pt(arg)
  }), arg.autoCloseTags !== !1 ? const_inputComplete : [], fn_Oa().support, fn_be().support]);
}

const set = new Set("area base br col command embed frame hr img input keygen link meta param source track wbr menuitem".split(" "));

function fn_Vt(arg, arg2, arg3) {
  for (var lastChild;;) {
    if (((lastChild = arg2.lastChild) === null || lastChild === void 0 ? void 0 : lastChild.name) != "CloseTag") return !1;
    let parent = arg2.parent;
    if (!parent || fn_T(arg, parent) != arg3) return !0;
    arg2 = parent;
  }
}

export const const_inputComplete = const_selectPointer2.inputHandler.of((arg, arg2, arg3, arg4, arg5) => {
  if (arg.composing || arg.state.readOnly || arg2 != arg3 || arg4 != ">" && arg4 != "/" || !const_y2.isActiveAt(arg.state, arg2, -1)) return !1;
  let value = arg5(),
    {
      state
    } = value,
    value2 = state.changeByRange(range => {
      var lastChild;
      let value3 = state.doc.sliceString(range.from - 1, range.to) == arg4,
        {
          head
        } = range,
        value4 = fn_Vt2(state).resolveInner(head, -1),
        value5;
      if (value3 && arg4 == ">" && value4.name == "EndTag") {
        let parent = value4.parent;
        if ((value5 = fn_T(state.doc, parent.parent, head)) && !set.has(value5) && !fn_Vt(state.doc, parent.parent, value5)) {
          let to = head + (state.doc.sliceString(head, head + 1) === ">" ? 1 : 0),
            insert = `</${value5}>`;
          return {
            range,
            changes: {
              from: head,
              to,
              insert
            }
          };
        }
      } else if (value3 && arg4 == "/" && value4.name == "IncompleteCloseTag") {
        let parent = value4.parent;
        if (value4.from == head - 2 && ((lastChild = parent.lastChild) === null || lastChild === void 0 ? void 0 : lastChild.name) != "CloseTag" && (value5 = fn_T(state.doc, parent, head)) && !set.has(value5)) {
          let to = head + (state.doc.sliceString(head, head + 1) === ">" ? 1 : 0),
            insert = `${value5}>`;
          return {
            range: Class_w.cursor(head + insert.length, -1),
            changes: {
              from: head,
              to,
              insert
            }
          };
        }
      }
      return {
        range
      };
    });
  return value2.changes.empty ? !1 : (arg.dispatch([value, state.update(value2, {
    userEvent: "input.complete",
    scrollIntoView: !0
  })]), !0);
});
