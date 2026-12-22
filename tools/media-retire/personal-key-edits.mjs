// Prebuilt SPA edits for the personal API key (docs/LOGIN-FLOW.md): the login entries open the paste
// dialog (/personal-key.js), amounts are USD, and account data has the shapes of routes/integration.ts.
//
// [file, description, original, replacement, occurrences (default 1)]; an original of { from, until }
// is everything from `from` up to (not including) the first `until` after it. These run before the
// other edit lists, so a later list may still change text that is kept here.
//
// Names in qfC2JFMx.js used below: L ref, M computed, Oe watch, We onMounted, rt onUnmounted, r unref,
// A createVNode, u createElementVNode, b toDisplayString, B comment vnode, le Fragment, Ee class,
// _t style, De useI18n, xe local API client, En workbench runtime, eo i18n, ya site origin.
const APP = "qfC2JFMx.js";
const MENU = "GM5pPK7O.js";
const WORKBENCH = "CmDYLdTq.js";
const DEV_ACCOUNT = "D-cfl9x2.js";
const COPILOT = "DjuHyAi9.js";

export default [
  // ---- request log: the client printed every request body to the console, which would include the key
  [APP, "the API client logs method and path, never the request body",
    '"color:#ccc",n??"");let h;try{', '"color:#ccc");let h;try{'],

  // ---- links: sub2api v0.2.26 routes
  [APP, "site links are the routes of the sub2api web app",
    'ya="https://fluxgate.com",V6=`${ya}/register`,Yh=`${ya}/purchase`,W6=`${ya}/plans`,S2e=`${ya}/#tutorial`,z6=`${ya}/terms`,',
    'ya="https://fluxgate.tech",V6=`${ya}/register`,Yh=`${ya}/purchase`,W6=`${ya}/subscriptions`,S2e=`${ya}/home`,z6=`${ya}/legal/terms`,'],

  // ---- account state (composable no())
  [APP, "constants of the removed login window", ",wW=15e3,kW=4.5*60*1e3,SW=", ",SW="],
  [APP, "splash: no restore to wait for (the key is read at start)",
    { from: "function PW(e){", until: "async function $W(" },
    "function PW(e){return e.welcomeVisible&&!!(e.browserOffline||e.statusFetchFailed||e.gatewayUnreachable)}"],
  [APP, "account state: connected, or not; a change makes the workbench read its account again",
    { from: "const pa=L(!1),Tm=L(null),Xa=L(null)", until: "async function xS(e){" },
    "const pa=L(!1),Tm=L(null),Xa=L(null),Yi=L([]),TS=L({}),_o=L(!1),qf=L(!1),Vf=L(!1),ud=L(!1),Wf=L(!1),pd=L(!1),zf=L(!1);let Kf=!1,__fgLost=!1,__fgSeen=0,__fgStatus={};" +
    "Oe(()=>[pa.value,Tm.value?.id??null],(n,o)=>{o&&(n[0]!==o[0]||n[1]!==o[1])&&En().accountChanged?.()?.catch?.(()=>{})});"],
  [APP, "status: a key that stopped working (reconnect) opens the reconnect dialog once",
    { from: "function RW(){", until: "async function LW(){" },
    'async function xm(){__fgSeen=Date.now();try{const e=await xe.get("/integration/status"),t=!!e.reconnect;t&&!__fgLost&&pa.value&&(pd.value=!0),__fgLost=t,__fgStatus=e,pa.value=e.logged_in,Tm.value=e.account,Vf.value=!1,e.logged_in?(ud.value=!1,pd.value=!1):(Xa.value=null,Yi.value=[])}catch{Vf.value=!0}qf.value=!0}' +
    'typeof window<"u"&&window.addEventListener("focus",()=>{sy&&Date.now()-__fgSeen>5e3&&xm()});'],
  [APP, "no local image/video day counter",
    { from: "async function Gf(){", until: "async function MW(){" }, ""],
  [APP, "log in = paste a personal key (/personal-key.js); the status says why it is asked for and how it is kept",
    { from: "async function NW(e){", until: "async function FW(){" },
    "async function NW(){if(_o.value)return;_o.value=!0;try{if(await xm(),pd.value=!1,!await window.__fluxgateConnect({locale:eo.global.locale.value,site:ya,status:__fgStatus,openUrl:xS,post:(e,t)=>xe.post(e,t,{timeoutMs:6e4})}))return;Kf=!1,await xm(),await Promise.all([Em(!0),bu()])}finally{_o.value=!1}}"],
  [APP, "sign-out forgets the reconnect state", "Yi.value=[],Kf=!1,fd=!1}", "Yi.value=[],Kf=!1,__fgLost=!1}"],
  [APP, "a login-required error first reads the status: a refused key gets the reconnect dialog instead",
    "function UW(){zf.value=!0}", "async function UW(){await xm(),pd.value||(zf.value=!0)}"],
  [APP, "refresh reads the status too; amounts are USD and unknown amounts stay unknown",
    { from: "function AS(){Em(!0),bu(),Gf()}", until: "IS=M(()=>!pa.value||" },
    "function AS(){xm().then(()=>{Em(!0),bu()})}const HW=AS,qW=M(()=>Xa.value?.balance?.available??null),"],
  [APP, "start-up: no day counter timer",
    { from: "pa.value?bu():Promise.resolve(),Gf()])", until: "function no(){" },
    "pa.value?bu():Promise.resolve()]))}"],
  [APP, "account state: what the composable returns",
    { from: "localToday:ft(CS),", until: "logout:FW,refreshStatus:xm," },
    "support:ft(TS),loggingIn:ft(_o),statusLoaded:ft(qf),statusFetchFailed:ft(Vf),gatewayUnreachable:ft(ud),balanceUsd:qW,activePlanName:WW,subscriptionCyclePct:zW,loadSubscriptions:bu,showInsufficientBalanceDialog:ft(Wf),showSessionExpiredDialog:ft(pd),showLoginRequiredDialog:ft(zf),startLogin:NW,"],
  [APP, "account state: no login error to clear", "clearLoginError:()=>{wo.value=!1,ko.value=null},", ""],
  [APP, "the old site's paid-users-only code is gone", 'new Set(["INSUFFICIENT_BALANCE","STUDIO_PAID_USER_REQUIRED"])', 'new Set(["INSUFFICIENT_BALANCE"])'],
  [APP, "the old site's paid-users-only message is gone", "|billing_error|仅面向付费用户|STUDIO_PAID_USER_REQUIRED/i", "|billing_error/i"],

  // ---- welcome page (StartupSplashOverlay)
  [APP, "welcome page: state",
    { from: "{loggedIn:s,statusLoaded:a,statusFetchFailed:i,gatewayUnreachable:l,loggingIn:c,loginPending:f,", until: "let U=null,N=null;function de(Q)" },
    '{loggedIn:s,statusLoaded:a,statusFetchFailed:i,gatewayUnreachable:l,loggingIn:c,startLogin:y,openUrl:S,refreshStatus:x,checkGatewayReachability:w}=no(),k=L(!1),E=L(!1),I=L(!1),P=L(!1),j=L(!1),O=L(typeof navigator<"u"?navigator.onLine===!1:!1),H=L(null),F=L(null),z=L(null),ve=L(null),ae=M(()=>PW({welcomeVisible:I.value,browserOffline:O.value,statusFetchFailed:i.value,gatewayUnreachable:l.value}));'],
  [APP, "welcome page: Log in opens the paste dialog; no login to cancel, no link to copy",
    { from: "function V(){if(c.value){_();return}", until: "function K(Q){if(Q instanceof HTMLButtonElement)" },
    "function V(){y()}function W(){j.value=!0,oe(pp),oe(wr),se()}"],
  [APP, "welcome page: focus order", "[H.value,F.value,z.value,J.value,ce.value,ve.value]", "[H.value,F.value,z.value,ve.value]"],
  [APP, "welcome page: keys belong to the paste dialog while it is open",
    "if(!(!k.value||!I.value||v.value)&&!Q.isComposing){if(Q.key===\"Escape\"){if(Q.preventDefault(),c.value||f.value){_();return}W();return}",
    'if(!(!k.value||!I.value||c.value)&&!Q.isComposing){if(Q.key==="Escape"){Q.preventDefault(),W();return}'],
  [APP, "welcome page: Enter opens the paste dialog", "Q.preventDefault(),c.value||(D.value=!1,y({inlinePending:!0}))", "Q.preventDefault(),y()"],
  [APP, "welcome page: no copied-link state", "Oe(f,Q=>{Q||(D.value=!1)}),", ""],
  [APP, "welcome page: no cancel tooltip", 'text:r(c)?r(t)("shell.splash.cancelLoginHint"):""', 'text:""'],
  [APP, "welcome page: below the buttons only 离线进入",
    { from: 'I.value&&G.value?(g(),T("div",rK,', until: 'ae.value?(g(),T("button",{key:4,ref_key:"offlineBtnRef"' },
    'I.value&&ae.value?(g(),T("div",rK,[u("div",lK,['],
  [APP, "welcome page: no login link to copy by hand",
    { from: ',D.value&&r(p)?(g(),T("div",uK,', until: '])):B("",!0)])],8,Yz)):B("",!0)]),_:1}))}}),mK=' }, ""],

  // ---- global dialogs
  [APP, "no login-in-progress dialog", { from: 'TK={class:"lpd-body"}', until: 'RK=Z({__name:"LoginRequiredDialog"' }, ""],
  [APP, "global dialogs: state", "{showLoginPending:t,showLoginRequiredDialog:n,showInsufficientBalanceDialog:o,showSessionExpiredDialog:s,loginTimedOut:a,closeLoginRequired:i,", "{showLoginRequiredDialog:n,showInsufficientBalanceDialog:o,showSessionExpiredDialog:s,closeLoginRequired:i,"],
  [APP, "global dialogs: login-in-progress is not rendered", 'A($K,{open:r(t),"timed-out":r(a)},null,8,["open","timed-out"]),', ""],
  [APP, "login-in-progress dialog is not exported", ",$K as a6", ""],
  [APP, "copy: the key stopped working (zh)", 'sessionExpired:{title:"会话已失效",desc:"登录状态已过期，请重新登录以继续使用 Fluxgate Agent 模型",relogin:"重新登录",', 'sessionExpired:{title:"API 密钥已失效",desc:"这把密钥已被删除、停用或过期，请粘贴一把有效的密钥重新连接。本机的会话都还在。",relogin:"重新连接",', 2],
  [APP, "copy: the key stopped working (en)", 'sessionExpired:{title:"Session expired",desc:"Your login session has expired. Sign in again to continue using Fluxgate Agent models.",relogin:"Sign in again",', 'sessionExpired:{title:"API key no longer works",desc:"This key was deleted, disabled or has expired. Paste a working key to reconnect. The sessions on this computer are still here.",relogin:"Reconnect",', 2],

  // ---- support: sub2api has one free-text contact field
  [APP, "support dialog shows the site's contact_info", 'const p=s.value.support_contacts;return Array.isArray(p)?p:[]', 'const p=String(s.value.contact_info||"").trim();return p?[{kind:"other",value:p}]:[]'],
  [MENU, "account menu: no community entry (sub2api has no community data)", { from: 'a(v,{"data-testid":"account-menu-community",onSelect:xe}', until: 'a(v,{"data-testid":"account-menu-about"' }, ""],
  [MENU, "account menu (web layout): no community entry", { from: 'n("button",{type:"button",role:"menuitem",class:"sh-row am-item","data-testid":"account-menu-community"', until: 'n("button",{type:"button",role:"menuitem",class:"sh-row am-item","data-testid":"account-menu-about"' }, ""],
  [MENU, "account menu: balance in USD", "balanceCny:dt", "balanceUsd:dt"],

  // ---- amounts
  [APP, "amounts are USD", "¥", "$", 36],
  [COPILOT, "copilot cost is cost_usd", "e.cost_cny||0", "e.cost_usd||0"],
  [COPILOT, "copilot cost is shown in USD", "¥${", "$${"],
  [APP, "copy: balance currency (zh)", "按量服务可用余额（人民币）。", "按量服务可用余额（美元）。"],
  [APP, "copy: balance currency (en)", "Available balance for pay-as-you-go service (CNY).", "Available balance for pay-as-you-go service (USD)."],

  // ---- usage limits and Settings > 用量
  [APP, "limits: GET /integration/subscription (USD meters of GET /v1/usage)",
    { from: 'function gW(e){if(!e||typeof e!="object")return!1;', until: "const yW=ya,_W=V6" },
    "function SS(e,t={}){return(Array.isArray(e)?e:[]).map(n=>({plan_name:n.plan_name,expires_at:n.expires_at,meters:n.meters.map(o=>({key:o.key,label:t[o.key]||o.key,used:o.used_usd,limit:o.limit_usd,resets_at:o.resets_at}))}))}"],
  [APP, "no CNY log cost, no balance buckets", { from: "function NQ(e){", until: 'const yy={per_image:"models.priceUnit.image"' }, ""],
  [APP, "usage meter: unused unit", 'unit:{default:"cny"},', ""],
  [APP, "no log cost helper", "function qte(e){return NQ(e)}", ""],
  [APP, "no log time helper", { from: 'function Wte(e){if(!e)return"—";', until: "function zte(e){" }, ""],
  [APP, "usage page: this key's balance, limits and spend in USD; single requests are on the website", { from: 'const Gs={subscriptions:()=>', until: 'xoe=je(Toe,[["__scopeId"' }, usagePage()],
  [APP, "copy: usage page (zh)", { from: 'billingNote:"Fluxgate Agent 按量计费，从余额扣除。"', until: 'subTitle:"订阅"' }, 'billingNote:"按美元计费，从余额扣除。下面的消费只统计当前连接的这把 API 密钥。",'],
  [APP, "copy: usage page (en)", { from: 'billingNote:"Studio usage is billed pay-as-you-go from your balance."', until: 'subTitle:"Subscription"' }, 'billingNote:"Billed in US dollars from your balance. The spend below counts only the API key connected here.",'],
  [APP, "copy: limits (zh)", 'subWinMonth:"月限额",', 'subWinMonth:"月限额",subWinQuota:"密钥总额度",subWin1d:"1 天限额",subWin7d:"7 天限额",'],
  [APP, "copy: limits (en)", 'subWinMonth:"Monthly limit",', 'subWinMonth:"Monthly limit",subWinQuota:"Key quota",subWin1d:"1-day limit",subWin7d:"7-day limit",'],
  [APP, "copy: request list is on the website (zh)", { from: 'logsTitle:"最近记录"', until: 'accountTitle:"账号"' }, 'logsTitle:"逐条用量",logsDesc:"每次请求的明细在网页的用量页查看。",logsOpen:"打开网页用量页",unavailable:"暂时读不到用量",'],
  [APP, "copy: request list is on the website (en)", { from: 'logsTitle:"Recent', until: 'accountTitle:"Account"' }, 'logsTitle:"Single requests",logsDesc:"The list of single requests is on the usage page of the website.",logsOpen:"Open the usage page",unavailable:"Usage is not available right now",'],
  [APP, "使用情况: the single requests are on the website's usage page",
    '(g(),T("button",{key:6,type:"button",class:"sh-btn",disabled:e.loading,"data-testid":"usage-refresh",onClick:c[0]||(c[0]=f=>o("refresh"))},b(r(s)("workbench.usage.refresh")),9,efe))',
    '(g(),T(le,{key:6},[u("button",{type:"button",class:"sh-btn",disabled:e.loading,"data-testid":"usage-refresh",onClick:()=>o("refresh")},b(r(s)("workbench.usage.refresh")),9,efe),ne(" "),u("button",{type:"button",class:"sh-btn","data-testid":"usage-open-website",onClick:()=>window.__fluxgateOpenOfficialSite(()=>no().openUrl(ya+"/usage"),ya+"/usage")},b(r(s)("account.page.logsOpen")),1)],64))'],
  [APP, "使用情况: no row for a usage total the gateway does not give (it always showed --)",
    ',u("dt",null,b(r(s)("workbench.usage.platformUsage")),1),u("dd",Gpe,b(r(ih)(i.value.usage)),1)]', ']'],
  [APP, "no fallback-billing card (the gateway has no such setting)", { from: ',ipe={class:"card svc-group","data-testid":"billing-preference"}', until: "function rC(e){" }, ";"],
  [APP, "workbench billing page without the fallback card", '(g(),q(bpe,{key:r(n).accountId.value??"signed-out"})),', ""],

  // ---- workbench: why the Fluxgate connection is not usable
  [APP, "copy: connection reasons in messages (zh)", { from: '"workbench_key_missing":"没有可用的工作台密钥"', until: '"policy_disabled":"管理策略已禁用这项功能"' }, '"personal_key_refused":"没有可用的 API 密钥，请重新连接","workbench_disconnected":"工作台已断开 Fluxgate 接入","network_error":"暂时连不上 Fluxgate，联网后重新发送即可",'],
  [APP, "copy: connection reasons in messages (en)", { from: '"workbench_key_missing":"no workbench key is available"', until: '"policy_disabled":"a managed policy' }, '"personal_key_refused":"there is no working API key; reconnect","workbench_disconnected":"the workbench is disconnected from Fluxgate","network_error":"Fluxgate could not be reached; send again once you are online",'],
  [APP, "copy: connection state (zh)", { from: 'workbench_key_expired:"密钥已过期，等待重新连接"', until: 'key_missing:"尚未保存 Key"' }, 'personal_key_refused:"没有可用的 API 密钥，请重新连接",workbench_disconnected:"已断开",not_signed_in:"未登录",'],
  [APP, "copy: connection state (en)", { from: 'workbench_key_expired:"Key expired, waiting to reconnect"', until: 'key_missing:"No key saved"' }, 'personal_key_refused:"No working API key. Reconnect.",workbench_disconnected:"Disconnected",not_signed_in:"Signed out",'],
  [APP, "connection states with their own text", 's=["not_signed_in","workbench_key_missing","key_missing","workbench_key_expired","workbench_key_expired_offline","network_error"]', 's=["not_signed_in","personal_key_refused","workbench_disconnected","key_missing"]'],

  // ---- voice input is hidden: the gateway has no transcription endpoint
  [WORKBENCH, "composer: no voice input", "nn.value?{name:\"voice\"", "!1?{name:\"voice\""],
  [APP, "Settings > 功能: no voice section", { from: 'A(Ye,{title:r(t)("wbSettings.features.voiceSection")', until: 'n.value.has("scheduled")?B("",!0)' }, ""],

  // ---- developer page /dev/account
  [DEV_ACCOUNT, "dev page: state", "localToday:m,loggingIn:c,statusLoaded:k,balanceCny:$,todayCny:D,", "loggingIn:c,statusLoaded:k,balanceUsd:$,"],
  [DEV_ACCOUNT, "dev page: shown state", "balanceCny:o($),todayCny:o(D),localToday:o(m),", "balanceUsd:o($),"],
  [DEV_ACCOUNT, "dev page: no login-in-progress dialog", 'e(q,{open:d.value,"timed-out":!1},null,8,["open"]),', ""],
  [DEV_ACCOUNT, "dev page: no login-in-progress button", ',t("button",{type:"button",class:"sh-btn sh-btn-secondary",onClick:n[13]||(n[13]=s=>f())},"登录进行中弹窗")', ""],
  [DEV_ACCOUNT, "dev page: no login-in-progress import", "a6 as q,", ""]
];

/** Settings > 用量. The data calls (Gs) and the page component (Toe) of the bundle. */
// Inserted as one line: a checkout with CRLF would change line breaks and the patch check would not find it.
function usagePage() {
  return `const Gs={subscriptions:()=>xe.get("/integration/subscription"),usage:(e,t)=>xe.get("/integration/usage/"+e+"?range="+t)},Toe=Z({__name:"SettingsUsageSection",setup(){
const {t,locale}=De(),account=no(),{loggedIn,overview,activePlanName,loggingIn,statusLoaded}=account;
const text=(k,v)=>t("account.page."+k,v??{}),count=n=>Vte(n,locale.value==="zh"),money=v=>v==null?"—":bo(v);
const RANGES=["today","7d","30d"],range=L("today"),limits=L([]),summary=L({}),trend=L({}),models=L({}),loading=L(!1),now=L(Date.now());
const plans=M(()=>SS(limits.value,{"5h":text("subWin5h"),daily:text("subWinDay"),weekly:text("subWinWeek"),monthly:text("subWinMonth"),quota:text("subWinQuota"),"1d":text("subWin1d"),"7d":text("subWin7d")}));
let timer=null,run=0;
async function load(){
  if(!loggedIn.value)return;
  const mine=++run,ask=(what,r)=>Gs.usage(what,r).catch(()=>null);loading.value=!0;account.refreshOverview();
  const [l,s,tr,m]=await Promise.all([Gs.subscriptions().catch(()=>[]),Promise.all(RANGES.map(r=>ask("summary",r))),Promise.all(["7d","30d"].map(r=>ask("trend",r))),Promise.all(RANGES.map(r=>ask("models",r)))]);
  if(mine!==run)return;
  limits.value=l;summary.value={today:s[0],"7d":s[1],"30d":s[2]};trend.value={"7d":tr[0],"30d":tr[1]};models.value={today:m[0],"7d":m[1],"30d":m[2]};loading.value=!1;
}
We(()=>{timer=Ro(()=>{now.value=Date.now()},6e4);load()});rt(()=>{run++;clearInterval(timer)});Oe(loggedIn,v=>{v&&load()});
const h=(tag,props,children)=>A(tag,props,children),empty=k=>h("div",{class:"usage-empty-line"},text(k)),skeleton=()=>h("div",{class:"usage-skeleton"});
const signIn=()=>[h("div",{class:"usage-title-row"},[h("h2",{class:"settings-title","data-testid":"usage-section-title"},text("yourUsageTitle"))]),
  h("section",{class:"card usage-login-card","data-testid":"account-login-guide"},[h("h3",{class:"usage-card-title serif"},text("loginGuideTitle")),h("p",{class:"usage-login-desc"},text("loginGuideDesc")),
    h("div",null,[h("button",{type:"button",class:"sh-btn sh-btn-primary",disabled:loggingIn.value,"data-testid":"account-login-btn",onClick:()=>account.startLogin()},t("account.login"))])])];
const limitCard=()=>h("section",{class:["card usage-card",{"is-quiet":!plans.value.length}],"data-testid":"account-card-subscription"},[
  h("div",{class:"usage-card-head"},[h("h3",{class:"usage-card-title serif"},text("subTitle"))]),
  plans.value.length?h("div",{class:"usage-sub-groups","data-testid":"account-sub-list"},plans.value.map((p,i)=>h("div",{key:i,class:"usage-sub-group"},[
    h("div",{class:"usage-sub-group-head"},[h("span",{class:"usage-sub-plan-name"},p.plan_name||""),p.expires_at?h("span",{class:"usage-sub-exp"},text("subExpires",{date:zte(p.expires_at)})):null]),
    h("div",{class:"usage-meter-stack"},p.meters.map(m=>h(Cy,{key:m.key,mode:"quota",label:m.label,used:m.used,limit:m.limit,"resets-at":m.resets_at,"now-ms":now.value})))])))
  :loading.value?skeleton():h("p",{class:"usage-sub-empty","data-testid":"account-sub-empty"},text("subStudioEmpty"))]);
const contact=()=>window.__fluxgateContactDeveloper?.();
const balanceCard=()=>h("section",{class:"card usage-balance-card","data-testid":"account-card-balance"},[
  h("div",{class:"usage-balance-top"},[h("div",{class:"usage-balance-copy"},[h("h3",{class:"usage-card-title serif"},t("account.balance")),h("p",{class:"usage-billing-note","data-testid":"account-billing-note"},text("billingNote"))]),
    h("div",{class:"usage-balance-amount","data-testid":"account-balance-value"},money(overview.value?.balance?.available))]),
  h("div",{class:"usage-balance-foot"},[h("div",{class:"usage-balance-actions"},[
    h("button",{type:"button",class:"sh-btn sh-btn-primary","data-testid":"account-recharge-btn",onClick:contact},t("account.recharge")),
    h("button",{type:"button",class:"sh-btn sh-btn-secondary","data-testid":"account-view-plans-btn",onClick:contact},t("account.viewPlans"))])])]);
const rangeTabs=()=>h("div",{class:"usage-range-cards",role:"tablist","data-testid":"account-usage-range"},RANGES.map((r,i)=>h("button",{key:r,type:"button",role:"tab",class:["usage-range-card",{"is-active":range.value===r}],"aria-selected":range.value===r,"data-testid":"account-range-"+r,onClick:()=>{range.value=r}},[
  h("span",{class:"usage-range-label"},text(["rangeToday","range7d","range30d"][i])),h("span",{class:"usage-range-amount"},money(summary.value[r]?.cost_usd))])));
const trendBlock=()=>{const r=range.value==="30d"?"30d":"7d",rows=trend.value[r],max=Math.max(.01,...(rows??[]).map(d=>d.cost_usd));return h("div",{class:"usage-block"},[
  h("div",{class:"usage-sub-heading-row"},[h("span",{class:"usage-sub-heading"},text("trendTitle")),h("span",{class:"usage-card-sub"},text(r==="30d"?"trendSub30d":"trendSub7d"))]),
  rows?.length?h("div",{class:"usage-chart","data-testid":"account-trend-chart"},[h("div",{class:"usage-chart-bars"},rows.map(d=>h("div",{key:d.date,class:"usage-bar-col",title:d.date+" · "+ml(d.cost_usd)+" · "+d.requests+" req"},[h("div",{class:"usage-bar-track"},[h("div",{class:"usage-bar-fill sh-no-lite-anim",style:{height:(d.cost_usd>0?Math.max(8,Math.round(d.cost_usd/max*100)):4)+"%"}})])]))),
    h("div",{class:"usage-chart-axis"},[...new Set([0,rows.length>>1,rows.length-1])].map(i=>h("span",{key:i},rows[i].date.slice(5))))]):loading.value?skeleton():empty(rows?"trendEmpty":"unavailable")])};
const modelBlock=()=>{const rows=models.value[range.value];return h("div",{class:"usage-block"},[h("div",{class:"usage-sub-heading"},text("modelsTitle")),
  rows?.length?h("div",{class:"usage-table-wrap"},[h("table",{class:"usage-table","data-testid":"account-models-table"},[
    h("thead",null,[h("tr",null,[h("th",null,text("colModel")),h("th",{class:"is-right"},text("colRequests")),h("th",{class:"is-right"},text("colTokens")),h("th",{class:"is-right"},text("colCost"))])]),
    h("tbody",null,rows.map(m=>h("tr",{key:m.model},[h("td",{class:"usage-mono"},m.model),h("td",{class:"is-right usage-tabular"},m.requests.toLocaleString("en-US")),h("td",{class:"is-right usage-tabular usage-muted"},count(m.input_tokens)+" / "+count(m.output_tokens)),h("td",{class:"is-right usage-tabular usage-strong"},ml(m.cost_usd))])))])]):loading.value?skeleton():empty(rows?"modelsEmpty":"unavailable")])};
const requestsBlock=()=>h("div",{class:"usage-block"},[h("div",{class:"usage-sub-heading"},text("logsTitle")),h("p",{class:"usage-login-desc"},text("logsDesc")),
  h("button",{type:"button",class:"sh-btn sh-btn-secondary","data-testid":"account-open-usage-page",onClick:()=>window.__fluxgateOpenOfficialSite(()=>account.openUrl(ya+"/usage"),ya+"/usage")},text("logsOpen"))]);
return()=>h("div",{class:"settings-pane usage-pane","data-testid":"settings-pane-usage"},!statusLoaded.value?[]:!loggedIn.value?signIn():[
  h("div",{class:"usage-title-row"},[h("h2",{class:"settings-title","data-testid":"usage-section-title"},text("yourUsageTitle")),h("span",{class:"usage-plan-pill","data-testid":"usage-plan-badge"},activePlanName.value||t("shell.sidebar.payAsYouGo"))]),
  limitCard(),balanceCard(),
  h("section",{class:"card usage-card","data-testid":"account-card-usage"},[h("div",{class:"usage-card-head"},[h("h3",{class:"usage-card-title serif"},text("spendTitle"))]),rangeTabs(),trendBlock(),modelBlock(),requestsBlock()])]);
}}),`.replace(/\n\s*/g, "");
}
