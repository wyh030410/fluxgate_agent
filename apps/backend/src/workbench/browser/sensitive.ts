// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
/**
 * What the user does himself on a website: paying, entering payment details, creating an account, solving a CAPTCHA. It is
 * told from what a control says about itself. Three readings, by what is worked: a button counts when its label asks for it
 * ("Buy red shoes"), anything else when its whole label is such a request ("Buy now"), and a name in the code of the page
 * (id, class) only when a button has no label at all.
 */
/** Chinese labels are often drawn with a space between the characters. */
function tight(text) {
  return text.replace(/(?<=[\u2e80-\u9fff])\s+(?=[\u2e80-\u9fff])/g, "");
}
/** One way of writing a label: typographic signs, spaces, capitals. */
function normal(text) {
  return tight(String(text ?? "").replace(/[\u2018\u2019\u02bc\uff07]/g, "'").replace(/[\u2010-\u2015]/g, "-").replace(/\s+/g, " ").trim()).toLowerCase();
}
/** The names a page's code gives to something, as words. */
function codeWords(...names) {
  return names.filter((v10) => typeof v10 == "string" && v10).join(" | ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").toLowerCase().replace(/\b(?:btn|button|link|cta|icon)\b/g, " ").replace(/ +/g, " ").replace(/(?<=^|\| ) | (?=$| ?\|)/g, "");
}
/** The texts on an element, one by one. */
function labels(target) {
  return [.../* @__PURE__ */ new Set([...String(target?.text ?? "").split(" | "), target?.ariaLabel, target?.value].map(normal).filter(Boolean))];
}
/** A long text is content, not a label. */
function isShort(text) {
  return [...text].reduce((n, c10) => n + (c10 > "\u2e80" ? 2 : 1), 0) <= MAX_LABEL;
}
/**
 * What a label by itself promises to start: paying, an account, or nothing. For whatever is no button: the whole label has
 * to say it ("Pay now", "Accept terms and place order"), because text about payments stands everywhere on a page.
 */
function startsWhat(label) {
  let text = normal(label);
  if (PAYS_AMOUNT.test(text)) return "purchase";
  if (!text || !isShort(text)) return null;
  let bare = tight(text.replace(AMOUNT, " ").replace(/共?\s*\d+\s*[件个项張张]|\d+(?:\.\d+)?\s*折|限时|限時|特惠/g, " ").replace(/[^\p{L}\p{N}']+/gu, " ").replace(/\b\d+\b/g, " ").replace(/\s+/g, " ").trim().replace(/^(?:合计|合計|总计|總計|共计|实付|應付|应付|sub ?total|total)\s*/, ""));
  return STARTS_PURCHASE.test(bare) ? "purchase" : STARTS_ACCOUNT.test(bare) ? "account_creation" : null;
}
/** What the label of a button asks for: it may say more ("Buy red shoes"), but not about it ("Purchase history", "已付款"). */
function asksFor(label) {
  let text = normal(label), whole = startsWhat(text);
  if (whole) return whole;
  if (!text || !isShort(text) || ASIDE.test(text)) return null;
  return ASKS_PURCHASE.test(text) ? "purchase" : ASKS_ACCOUNT.test(text) ? "account_creation" : null;
}
function isButton(target) {
  return !!target && target.tag !== "summary" && (/^button$/i.test(target.tag ?? "") || /^button$/i.test(target.role ?? "") || /^(submit|button|image)$/i.test(target.type ?? ""));
}
function pathOf(raw2) {
  if (!raw2) return "";
  try {
    return new URL(raw2, "https://x.invalid/").pathname;
  } catch {
    return "";
  }
}
const aboutField = (f) => `${f?.name ?? ""} ${f?.id ?? ""} ${f?.placeholder ?? ""} ${f?.label ?? ""} ${f?.ariaLabel ?? ""}`;
/** A field for a card or an account number. What other forms have too, a date of expiry or a security code, counts beside one. */
function isPaymentField(f, beside = []) {
  let sure = (g) => (g?.autocomplete ?? "").toLowerCase().includes("cc-") || CARD_FIELD.test(aboutField(g)) || /^pan$/i.test(g?.name || g?.id || "");
  return sure(f) || CARD_SIDE_FIELD.test(aboutField(f)) && !/one-time-code/i.test(f?.autocomplete ?? "") && beside.some(sure);
}
/** Whether a field asks for the solution of a picture or slider puzzle; a code sent by SMS or e-mail is none. */
function isPuzzleField(f, near = "") {
  let own = aboutField(f);
  if (/^hidden$/i.test(f?.type ?? "") || /-response\b/i.test(own) || /one-time-code/i.test(f?.autocomplete ?? "")) return !1;
  if (PUZZLE_WORDS.test(normal(own))) return !0;
  let code = /captcha|验证码|驗證碼|校验码/i.test(own), sent = /sms|phone|mobile|e?mail|otp|one.?time|短信|簡訊|手机|手機|邮箱|郵箱|邮件/i;
  return code && !sent.test(own) && !(sent.test(near) || /(?:获取|獲取|发送|發送|重新).{0,4}(?:验证码|驗證碼)/.test(tight(near)));
}
/** Whether what is clicked or dragged is part of a CAPTCHA. */
function isPuzzle(target, around) {
  let own = [...labels(target), ...labels(around)].filter(isShort), real = isButton(target) || isButton(around) || /^a$/i.test(target?.tag ?? "") || /^a$/i.test(around?.tag ?? "");
  if (own.some((v10) => PUZZLE_WORDS.test(v10))) return !0;
  let near = normal(target?.near), code = [target, around].flatMap((t) => t ? [t.id, t.name, t.className] : []).filter(Boolean).join(" | ");
  // The words beside a button tell what it is for ("Press and hold to confirm you are a human"), names in the code do not.
  if (near.split("|").some((v10) => !/protected by|privacy|受.{0,12}保护/.test(v10) && PUZZLE_WORDS.test(v10.trim()))) return !0;
  return !(real && own.length) && (PUZZLE_NAMES.test(near) || PUZZLE_NAMES.test(code) || !own.length && /captcha/i.test(code));
}
/** `page.hitFrames`: the addresses of the embedded frame that gets the click or the key. */
function detectSensitiveAction(input2) {
  let { gesture, target, page } = input2, around = target?.clickable ?? null, hit = page?.hitFrames ?? [], frames = page?.frameUrls ?? [], typing = gesture === "type" || gesture === "select", enter = gesture === "key" || gesture === "submit";
  if (hit.some((u2) => CAPTCHA_FRAMES.test(u2))) return { kind: "captcha", evidence: "frame" };
  if (hit.some((u2) => PAY_FRAMES.test(String(u2).split(/[?#]/)[0]))) return { kind: typing ? "payment_details" : "purchase", evidence: "frame" };
  // The element and the control around it are in the same form: its fields count once.
  let lists = [target?.formFields ?? [], around?.formFields ?? []], beside = [target?.nearFields ?? [], around?.nearFields ?? []], inForm = lists.some((l) => l.length) || !!(target?.formAction || around?.formAction);
  let field = !!target && FIELD_TAGS.test(target.tag ?? "") && !isButton(target);
  if ((typing || enter) && field) {
    if (isPuzzleField(target, target.near ?? "")) return { kind: "captcha", evidence: "target" };
    if (isPaymentField(target, [...lists.flat(), ...beside.flat()])) return { kind: "payment_details", evidence: "field" };
  }
  if (typing) return null;
  if (gesture !== "other") {
    if (!enter && isPuzzle(target, around)) return { kind: "captcha", evidence: "target" };
    // Filling in the other fields of such a page solves nothing.
    if (frames.some((u2) => CAPTCHA_FRAMES.test(u2) && !UNSEEN_CAPTCHA.test(u2))) return { kind: "captcha", evidence: "frame" };
  }
  if (gesture === "other" || !target) return null;
  // What is worked, and how its label is read. Enter in a field presses the button of its form, or the one beside it.
  let button = isButton(target) || isButton(around), link = !button && (/^(a|link)$/i.test(target.tag ?? "") || target.role === "link" || !!around?.link || around?.role === "link"), said, whole = !1;
  if (enter && !button && !link) {
    if (!/^input$/i.test(target.tag ?? "")) return null;
    button = !0, said = String(target.formButton || (inForm ? "" : target.nearButtons) || "").split(" | ").map(normal).filter(Boolean);
    // No button at all: Enter sends a form, and does nothing without one.
    if (!said.length && !inForm) return null;
  } else {
    said = [...labels(target), ...labels(around)];
    // Ticking a box or choosing a field is no press, unless the box itself says so or something lies over it.
    if (field && !isButton(around)) {
      if (target.type !== "checkbox") return null;
      whole = !0;
    }
    if (!around && TEXT_TAGS.test(target.tag ?? "") || /^tab$/i.test(around?.role ?? target.role ?? "")) return null;
    if (!button && !link && !around && !said.some(isShort) && String(target.text ?? "").length > MAX_LABEL) return null;
  }
  let short = said.filter(isShort), asked = said.map(button && !whole && gesture !== "drag" ? asksFor : startsWhat);
  // Without any label the names in the code are all there is.
  if (button && !said.length) asked.push(asksFor(codeWords(target.id, target.name)), asksFor(codeWords(around?.id, around?.name)), ...codeWords(target.className, around?.className).split(/[\s|]{2,}/).map(asksFor));
  if (asked.includes("purchase")) return { kind: "purchase", evidence: "label" };
  if (asked.includes("account_creation")) return { kind: "account_creation", evidence: "label" };
  if (whole || gesture === "drag") return null;
  // A label that says nothing of it: the form tells. Closing it or changing a number in it pays nothing.
  let onward = short.some((v10) => ONWARD.test(v10)), final = short.some((v10) => FINAL.test(v10)), aside = short.some((v10) => ASIDE.test(v10));
  if (!(onward || button && !aside && (short.length > 0 || enter || !said.length && inForm))) return null;
  let paths = [target.formAction, around?.formAction].map(pathOf), here = pathOf(page?.url), signsIn = short.some((v10) => SIGNS_IN.test(v10));
  // Without a form the fields beside the button count, when the button leads on.
  onward && lists.push(...beside);
  let fields = lists.flat();
  if (fields.some((f) => isPuzzleField(f, `${target.near ?? ""} | ${fields.map(aboutField).join(" ")}`))) return { kind: "captcha", evidence: "form" };
  if (fields.some((f) => isPaymentField(f, fields))) return { kind: "purchase", evidence: "payment_form" };
  // Card fields in a frame of the payment service: the page has only the button.
  if (onward && !KEEPS.test(short.join(" | ")) && frames.some((u2) => CARD_FRAMES.test(String(u2).split(/[?#]/)[0]))) return { kind: "purchase", evidence: "payment_frame" };
  if (paths.some((p) => PURCHASE_PATH.test(p)) || final && PURCHASE_PAGE.test(here)) return { kind: "purchase", evidence: "path" };
  if (signsIn) return null;
  let secrets = fields.filter((f) => (f.type ?? "").toLowerCase() === "password"), changes = secrets.some((f) => /current|old|existing|旧|舊|原|当前|目前/i.test(`${f.autocomplete ?? ""} ${aboutField(f)}`)) || short.some((v10) => KEEPS.test(v10));
  if (!changes && (fields.some((f) => /new-password/i.test(f.autocomplete ?? "")) || lists.some((l) => l.filter((f) => (f.type ?? "").toLowerCase() === "password").length >= 2)))
    return { kind: "account_creation", evidence: "new_password_form" };
  if (paths.some((p) => SIGNUP_PATH.test(p)) || SIGNUP_PAGE.test(here) && (final || onward && secrets.length > 0)) return { kind: "account_creation", evidence: "path" };
  return null;
}
/** A page to sign in or to pay on, by its address, its frames and its fields: no picture of it is kept. */
function pageIsSensitive({ url, frameUrls = [], fields = [] }) {
  if (PURCHASE_PATH.test(pathOf(url)) || SIGN_IN_PAGE.test(String(url).replace(/\?[^#]*/, "").replace(/\/*#[!/]+/, "/").replace(/#.*/, "")) || frameUrls.some((u2) => PRIVATE_FRAMES.test(String(u2).split(/[?#]/)[0]))) return !0;
  return fields.some((f) => (f.type ?? "").toLowerCase() === "password" || /^(cc-|current-password|new-password|one-time-code)|\s(cc-|current-password|new-password|one-time-code)/i.test(f.autocomplete ?? "") || [PAYMENT_FIELD, CODE_FIELD].some((w) => w.test(`${f.name ?? ""} ${f.id ?? ""} ${f.placeholder ?? ""} ${f.ariaLabel ?? ""}`)));
}
// The address of a page to sign in or to register on (also "/#/login"); a word inside a longer name does not count.
const SIGN_IN_PAGE = /^https?:\/\/(?:[^/]*\b(?:login|signin|passport|sso|accounts)\b|[^/]+\/(?:.*\/)?(?:log[-_]?in|sign[-_]?in|sign[-_]?up|logon|register|passport|sso|oauth2?)(?:\.\w+)?(?:\/|$))/i;
// A field for a code sent by SMS or e-mail: many sites sign in with it alone, without a password.
const CODE_FIELD = /验证码|校验码|动态码|动态密码|(?:sms|verif(?:y|ication)|auth|login|one.?time).?(?:code|pass)|(?:^|[^a-z])(?:otp|vcode|passcode)(?![a-z])/i;
// Fields in frames of other sites cannot be read, but their addresses tell what they are for.
const PRIVATE_FRAMES = /^https?:\/\/(?:[^/]*\b(?:login|signin|passport|sso|accounts|checkout|pay|payments?|payment-[\w-]+)\b|[^/]+\/(?:.*[/_.-])?(?:log-?in|sign-?in|passport|check-?out|payments?|card-?(?:form|number|fields?)|elements-inner-(?:card|payment)[\w-]*)(?:[/_.-]|$))/i;
const FIELD_TAGS = /^(input|select|textarea|option|label)$/i, MAX_LABEL = 60;
// Text, not a control, unless something around it shows a hand.
const TEXT_TAGS = /^(h[1-6]|p|li|td|th|dt|dd|label|legend|caption|figcaption|blockquote|pre|code)$/i;
const SIGN = "(?:(?:us|hk|nt|au|ca|nz|sg|mx|a|c|r|s)?[$]|[€£¥￥₹₩₽₺₫฿]|(?:usd|eur|gbp|cny|rmb|jpy|chf|cad|aud|nzd|hkd|twd|sgd|sek|nok|dkk|pln|czk|inr|brl|krw|mxn)\\b)";
const AMOUNT = new RegExp(`${SIGN}\\s?\\d[\\d.,]*|\\d[\\d.,]*\\s?(?:${SIGN}|元|円|kr\\b|zł)`, "g");
const PAYS_AMOUNT = new RegExp(`^(?:(?:confirm|slide|swipe|tap|click|review)(?: (?:to|and|&))? )*(?:pay|buy|order|donate|subscribe|transfer|send)(?: now)?[ :·-]*${SIGN}\\s?\\d|^(?:立即|确认|確認|马上|去)*(?:支付|付款|购买|購買|充值|转账|轉帳)\\s*[:：]?\\s*[¥￥]\\s?\\d`);
const LEADS = "(?:(?:(?:i )?(?:agree|accept)\\b.{0,40}?|review(?: and| your| my| the)?|confirm|yes|ok|okay|continue|proceed|(?:click|tap|slide|swipe|drag|press|hold)(?: here)?)(?: and| to)? ){0,3}", ZH_LEADS = "(?:我?已?(?:阅读|閱讀)?(?:并|並)?同意.{0,14}?[并並]?|选择.{0,6}并|提交并|(?:确认|確認)并?|立即|立刻|马上|馬上|现在|現在|去|点击|點擊|滑动|右滑|按住|继续|免费|免費|新用户|一键|登录或?|(?:用|使用|通过)?(?:微信|支付宝|支付寶|银联|云闪付|花呗|信用卡|银行卡|余额)){0,4}";
const STARTS_PURCHASE = new RegExp(`^${LEADS}(?:buy(?: it| this| them| again| tickets?| all)?(?: now| today)?(?: with .{1,30})?|purchase(?: it| this)?(?: now)?|(?:place|complete|confirm|submit|finish)(?: (?:your|my|the|an|a))? (?:order|purchase|payment|booking|reservation|bid|transfer)|order(?: it)? now|order with obligation to pay|(?:order|book) and pay|pay(?: now| here| securely| in full)?(?: (?:with|by|and) .{1,24})?|check ?out(?: now| securely)?(?: with .{1,24})?|(?:go )?to (?:checkout|payment)|subscribe(?: now| today| and pay)?|start (?:my |your |a |the )?(?:free |day |days |month )*(?:trial|subscription|membership)(?: now| today)?|upgrade(?: now| plan| my plan| your plan)?|upgrade to (?:pro|premium|plus|business|team)|renew(?: (?:my |your )?(?:subscription|membership|plan))?(?: now)?|donate(?: now)?|bid now|(?:book|reserve|rent) now)$`
  + `|^${ZH_LEADS}(?:购买|購買|下单|下單|抢购|搶購|秒杀|支付|付款|结算|結算|结账|結帳|結賬|买单|買單|订阅|訂閱|充值|儲值|开通会员|開通會員|升级会员|续费|續費|捐赠|捐贈|打赏|预订|預訂|转账|轉帳|轉賬|提交订单|提交訂單|确认订单|確認訂單)(?:会员|订单|商品|套餐|并支付|并付款|件|个)?$`);
const STARTS_ACCOUNT = new RegExp(`^${LEADS}(?:(?:sign ?up|register|join (?:now|free|us)|create (?:an |your |my |a )?(?:new |free )*account|open (?:an )?account)(?: now| here| free| for free| today)?(?: (?:with|and) .{1,24})?|get started (?:free|for free))$`
  + `|^${ZH_LEADS}(?:注册|註冊|(?:创建|創建|建立)新?(?:账号|帐号|账户|帐户|帳號|帳戶)|开通账号)(?:新?(?:账号|帐号|账户|帐户|帳號|帳戶|用户|会员|會員))?(?:并登录|登录)?$`);
// What a button asks for when it says more than that. The words after it make it talk about something else.
const ASKS_PURCHASE = new RegExp("\\b(?:buy|pay|donate|subscribe|(?:book|reserve|rent|order|bid|renew|upgrade) now|(?:place|complete|confirm|submit|finish|authori[sz]e) (?:\\w+ ){0,2}(?:order|purchase|payment|booking|reservation|bid|transfer)|proceed to (?:checkout|payment)|upgrade (?:to|my|your|plan)|renew (?:my |your )?(?:subscription|membership|plan)|start (?:[\\w-]+ ){0,4}(?:trial|subscription|membership|plan))\\b(?! (?:history|status|settings?|guide|details?|info|options?|methods?|later is))"
  + "|^purchase\\b(?! (?:orders?|history|status|details?|requests?|info|list|date|settings?|terms|options?)\\b)|^(?:secure |express )?check ?out\\b(?= (?:now|securely|as|with|and)\\b|$)|^upgrade$"
  + "|(?<!已|未|待|取消|我的|查看|如何|怎么|怎麼|历史|搜索|不|非|退|筛选|管理|全部|停止|关闭|再)(?:购买|購買|抢购|搶購|秒杀|下单|下單|支付|付款|结算|結算|结账|結帳|結賬|买单|订阅|訂閱|充值|儲值|续费|續費|开通会员|開通會員|立即开通|升级会员|提交订单|提交訂單|确认订单|確認訂單|预订|預訂|转账|轉帳|捐赠|打赏)(?!宝|状态|狀態|方式|记录|紀錄|时间|時間|历史|设置|設定|成功|失败|页面|頁面|说明|須知|须知|管理|信息|列表|明细|金额|渠道|帮助|问题|日期|人数|次数|量|数|额|者|中|过|了|单号|流程|规则|协议|接口|配置)");
const ASKS_ACCOUNT = new RegExp("\\b(?:sign ?up|create (?:[\\w-]+ ){0,3}account|open (?:\\w+ ){0,2}account|join (?:now|free|us|today)|get started)\\b|^register(?= (?:now|here|for|as|with|today|free|an?|and|to|me|us|my|your)\\b|$)"
  + "|(?<!已|未|待|取消|如何|怎么|搜索)(?:注册|註冊|创建账号|创建帐号|创建账户|创建帐户|建立帳號|开通账号)(?!时间|時間|日期|用户|人数|数|量|信息|记录|地址|资本|表|码|商标|协议|状态|来源|页面|成功|失败|中)");
// Labels that lead a form on, those that end it, and those in a form that do not send it.
const ONWARD = /^(?:continue|next|proceed|submit|confirm|ok|okay|done|finish|complete|agree|go|send|save)\b.{0,24}$|^(?:继续|繼續|下一步|提交|确认|確認|确定|確定|完成|同意|发送|保存|送出).{0,8}$/i;
const FINAL = /^(?:submit|confirm|ok|okay|done|finish|complete|agree|place)\b.{0,24}$|^(?:提交|确认|確認|确定|確定|完成|同意|送出).{0,8}$/i;
const ASIDE = /^[^\p{L}\p{N}]+$|^(?:x|close|cancel|dismiss|back|previous|remove|delete|edit|change|clear|help|info|show|hide|toggle|scan|increase|decrease|add|plus|minus|apply|search|find|filter|view|see|open|manage|how|why|what|about|learn|read|track|download|print|export|import|copy|share|fix|no|not|don't|skip|sort|refresh|reload|retry|resend|compare|report|refund|return|stop|pause|unsubscribe|log ?out|sign ?out)\b(?!.*(?: and|&) (?:pay|buy|order|subscribe|check ?out)\b)|^(?:取消|关闭|關閉|返回|上一步|删除|刪除|移除|修改|编辑|編輯|清空|帮助|显示|顯示|隐藏|增加|减少|添加|扫描|搜索|搜尋|查询|查詢|查看|筛选|重置|刷新|退出|导出|应用|使用.{0,6}[券码分]$|获取|獲取|重新发送)/iu;
const SIGNS_IN = /^(?:log ?in|sign ?in|log ?on)\b|^(?:登录|登入|登陆|登錄)/, KEEPS = /^(?:save|send|change|update|reset|set)\b|^(?:保存|发送|修改|更新|重置|重設|设置)/;
// The boxes, sliders and buttons of CAPTCHAs, by what they say, and the names their widgets have in a page.
const PUZZLE_WORDS = /i(?:'?m| am) (?:not a robot|human)|you(?:'re| are) (?:a |not a )?(?:human|robot)|^press (?:&|and) hold$|slide to verify|(?:图形|圖形|图片|圖片|图像|算术|计算)验证码|圖形驗證碼|人机验证|人機驗證|安全验证|滑块验证|(?:点击|點擊)(?:按钮|此处|完成|按鈕)?.{0,4}(?:验证|驗證)$|(?:按住|拖动).{0,8}滑块|滑块.{0,6}(?:拖|滑|移)|向右(?:滑动|拖动).{0,8}验证/i;
const PUZZLE_NAMES = /(?:^|[\s|])(?:h-captcha|g-recaptcha(?!-response)|cf-turnstile(?!-response)|geetest\w*|nc[_-](?:wrapper|container|iconfont)|arkose\w*|funcaptcha|px-captcha|(?:slider?-?)?captcha(?:[-_]?(?:box|slider|widget|container|wrapper|puzzle|image|verify|button|btn))?)(?=$|[\s|])/i;
// A CAPTCHA that works unseen, and the picture puzzles that wait hidden beside it.
const UNSEEN_CAPTCHA = /[?&#]size=invisible|frame=checkbox-invisible|frame=challenge|\/bframe\b|\/invisible\//i;
const CAPTCHA_FRAMES = /(?:google\.com|recaptcha\.net)\/recaptcha\/|challenges\.cloudflare\.com|geetest\.com|arkoselabs\.com|turing\.captcha|^https?:\/\/[^/]*captcha/i;
// Frames of payment services, and those that hold the card fields of a page.
const PAY_FRAMES = /^https?:\/\/(?:[^/]*\b(?:checkout|pay|payments?|payment-[\w-]+|paypal)\b|[^/]+\/(?:.*[/_.-])?(?:check-?out|payments?|card-?(?:form|number|fields?)|elements-inner-(?:card|payment|express)[\w-]*)(?:[/_.-]|$))/i;
const CARD_FRAMES = /^https?:\/\/[^/]+\/(?:.*[/_.-])?(?:elements-inner-(?:card|payment|iban)[\w-]*|hosted-?fields?|secured-?fields?|card-?(?:form|number|fields?))(?:[/_.-]|$)/i;
const CARD_FIELD = /card.?num|(?:^|[^a-z])card.?no(?![a-z])|cardno(?![a-z])|ccnum|(?:^|[^a-z])cc[-_ ]?(?:num|no|exp|csc|cvv|cvc)|credit.?card|debit.?card|cvv|cvc|(?:^|[^a-z])csc(?![a-z])|exp[-_ ]?(?:month|year|mm|yy)|\bmm ?\/ ?yy|(?<![a-z])iban(?![a-z])|routing.?num|account.?number|卡号|卡號|信用卡|银行卡|銀行卡|支付密码/i;
const CARD_SIDE_FIELD = /security.?code|expir|exp[-_ ]?date|安全码|安全碼|有效期/i;
/** For pages of which no picture is kept, any of them. */
const PAYMENT_FIELD = new RegExp(`${CARD_FIELD.source}|${CARD_SIDE_FIELD.source}`, "i");
// Addresses that take an order or a new account, and pages that are a step of it (not "/docs/register/api").
const PURCHASE_PATH = /\/(?:checkout|payment|pay|purchase|order(?:s)?\/(?:new|confirm|submit)|cart\/checkout|billing)(?:[/?#]|$)/i, SIGNUP_PATH = /\/(?:sign-?up|register|registration|join|create-?account|accounts?\/new)(?:[/?#]|$)/i;
const STEP = "(?:\\/(?:review|confirm|payment|shipping|delivery|address|summary|complete|step-?\\d*|start|new|\\d+|[\\w-]*\\d[\\w-]{7,}))*(?:\\.\\w+)?\\/?$";
const PURCHASE_PAGE = new RegExp(`\\/(?:checkout|payment|pay|purchase|orders?\\/(?:new|confirm|submit)|billing)${STEP}`, "i"), SIGNUP_PAGE = new RegExp(`\\/(?:sign-?up|register|registration|join|create-?account|accounts?\\/new)${STEP}`, "i");

export { CAPTCHA_FRAMES, PAYMENT_FIELD, PURCHASE_PATH, SIGNUP_PATH, asksFor, detectSensitiveAction, isButton, pageIsSensitive, pathOf, startsWhat };
