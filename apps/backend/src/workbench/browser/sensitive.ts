// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
/** Chinese labels are often drawn with a space between the characters. */
function tight(text) {
  return text.replace(/(?<=[\u2e80-\u9fff])\s+(?=[\u2e80-\u9fff])/g, "");
}
function words(target) {
  return target ? [target.text, target.ariaLabel, target.value, target.name, target.id, target.placeholder, target.className].filter((v10) => typeof v10 == "string" && v10.length > 0).map((v10) => tight(v10.slice(0, 400))).join(" | ") : "";
}
function isSubmitLike(gesture, target) {
  if (gesture === "submit" || gesture === "key") return !0;
  if (gesture !== "click") return !1;
  let tag = target?.tag?.toLowerCase(), type = target?.type?.toLowerCase(), role2 = target?.role?.toLowerCase();
  return tag === "button" || tag === "a" || role2 === "button" || role2 === "link" || type === "submit" || type === "button" || type === "image" || !tag;
}
/** The texts on an element, one by one. */
function labels(target) {
  return [...String(target?.text ?? "").split(" | "), target?.ariaLabel, target?.value].map((v10) => tight(String(v10 ?? "")).replace(/\s+/g, " ").trim()).filter(Boolean);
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
  let text = tight(String(label ?? "")).replace(/\s+/g, " ").trim().toLowerCase();
  if (PAYS_AMOUNT.test(text)) return "purchase";
  if (!text || !isShort(text)) return null;
  let bare = tight(text.replace(AMOUNT, " ").replace(/[^\p{L}\p{N}']+/gu, " ").replace(/\b\d+\b/g, " ").replace(/\s+/g, " ").trim());
  return STARTS_PURCHASE.test(bare) ? "purchase" : STARTS_ACCOUNT.test(bare) ? "account_creation" : null;
}
function isButton(target) {
  return !!target && target.tag !== "summary" && (/^button$/i.test(target.tag ?? "") || /^button$/i.test(target.role ?? "") || /^(submit|button|image)$/i.test(target.type ?? ""));
}
/** A click that may work a form or a button although the element itself is neither: a span in a button, a div with a handler. */
function isPress(gesture, target) {
  if (gesture !== "click" || !target) return !1;
  let around = target.clickable, isField = (t) => t && FIELD_TAGS.test(t.tag ?? "") && !isButton(t);
  return isButton(around) || !isField(target) && !isField(around) && (!!around || String(target.text ?? "").length <= MAX_LABEL);
}
function pathOf(raw2) {
  if (!raw2) return "";
  try {
    return new URL(raw2, "https://x.invalid/").pathname;
  } catch {
    return "";
  }
}
/** `page.hitFrames`: the addresses of the embedded frame that gets the click or the key. */
function detectSensitiveAction(input2) {
  let { gesture, target, page } = input2, around = target?.clickable, text9 = words(target), submits = isSubmitLike(gesture, target), press = !submits && isPress(gesture, target);
  // The element and the control around it are in the same form: its fields count once.
  let lists = [target?.formFields ?? [], around?.formFields ?? []], fields = lists.flat(), hit = page?.hitFrames ?? [], typing = gesture === "type" || gesture === "select";
  if (hit.some((u2) => CAPTCHA_FRAMES.test(u2))) return { kind: "captcha", evidence: "frame" };
  if (hit.some((u2) => PAY_FRAMES.test(String(u2).split(/[?#]/)[0]))) return { kind: typing ? "payment_details" : "purchase", evidence: "frame" };
  if (CAPTCHA_WORDS.test(text9) || CAPTCHA_WORDS.test(words(around)) || CAPTCHA_AROUND.test(tight(target?.near ?? ""))) return { kind: "captcha", evidence: "target" };
  // Filling in the other fields of such a page solves nothing.
  if (gesture !== "other" && !typing && (page?.frameUrls ?? []).some((u2) => CAPTCHA_FRAMES.test(u2) && !UNSEEN_CAPTCHA.test(u2))) return { kind: "captcha", evidence: "frame" };
  if (fields.some((f) => CAPTCHA_WORDS.test(`${f.name ?? ""} ${f.id ?? ""}`)) && (submits || press)) return { kind: "captcha", evidence: "form" };
  if ((typing || gesture === "key") && ((target?.autocomplete?.toLowerCase() ?? "").startsWith("cc-") || PAYMENT_FIELD.test(`${target?.name ?? ""} ${target?.id ?? ""} ${target?.placeholder ?? ""} ${target?.ariaLabel ?? ""}`)))
    return { kind: "payment_details", evidence: "field" };
  // A button counts when it mentions paying or an account, anything else when its label starts just that. Enter in a field presses the button of its form.
  let on = [...labels(target), ...labels(around)], short = on.filter(isShort), inButton = press && isButton(around), broad = submits ? [text9] : inButton ? short : [];
  if ((gesture === "key" || gesture === "submit") && /^input$/i.test(target?.tag ?? "") && !isButton(target) && target.formButton) broad.push(tight(target.formButton));
  let quiet = !around && TEXT_TAGS.test(target?.tag ?? "") || /^tab$/i.test(around?.role ?? target?.role ?? ""), starts = (press || gesture === "drag") && !quiet ? on.map(startsWhat) : [];
  if (broad.some((v10) => PURCHASE_WORDS.test(v10)) || starts.includes("purchase")) return { kind: "purchase", evidence: "label" };
  if (!submits && broad.some((v10) => SIGNUP_WORDS.test(v10)) || starts.includes("account_creation")) return { kind: "account_creation", evidence: "label" };
  // Closing a payment form or changing a number in it pays nothing.
  let onward = short.some((v10) => ONWARD.test(v10));
  if (submits || press && (inButton ? short.length > 0 && !short.some((v10) => ASIDE.test(v10)) : onward)) {
    // Without a form the fields beside the button count, when the button leads on.
    onward && lists.push(target?.nearFields ?? [], around?.nearFields ?? []);
    let paths = [target?.formAction, around?.formAction].map(pathOf);
    fields = lists.flat();
    if (fields.some((f) => (f.autocomplete ?? "").toLowerCase().startsWith("cc-") || PAYMENT_FIELD.test(`${f.name ?? ""} ${f.id ?? ""}`)))
      return { kind: "purchase", evidence: "payment_form" };
    if (paths.some((p) => PURCHASE_PATH.test(p)) || (gesture === "submit" || gesture === "key") && PURCHASE_PATH.test(pathOf(page?.url)))
      return { kind: "purchase", evidence: "path" };
    if (submits && broad.some((v10) => SIGNUP_WORDS.test(v10))) return { kind: "account_creation", evidence: "label" };
    if (fields.some((f) => (f.autocomplete ?? "").toLowerCase() === "new-password") || lists.some((l) => l.filter((f) => (f.type ?? "").toLowerCase() === "password").length >= 2))
      return { kind: "account_creation", evidence: "new_password_form" };
    if (paths.some((p) => SIGNUP_PATH.test(p)) || (gesture === "submit" || gesture === "key") && SIGNUP_PATH.test(pathOf(page?.url)))
      return { kind: "account_creation", evidence: "path" };
  }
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
const AMOUNT = /(?:us)?[$€£¥￥]\s?\d[\d.,]*|\d[\d.,]*\s?(?:元|円|usd|eur|gbp|cny|[$€£])/g;
const PAYS_AMOUNT = /^(?:(?:confirm|slide|swipe|tap|click)(?: (?:to|and))? )*(?:pay|buy|order|donate|subscribe)(?: now)?[ :·-]*(?:us)?[$€£¥￥]\s?\d|^(?:立即|确认|马上|去)*(?:支付|付款|购买|充值)\s*[:：]?\s*[¥￥]\s?\d/;
const LEADS = "(?:(?:(?:i )?(?:agree|accept)\\b.{0,40}?|review(?: and| your| my| the)?|yes|ok|okay|continue|proceed|(?:click|tap|slide|swipe|drag|press|hold)(?: here)?)(?: and| to)? ){0,3}", ZH_LEADS = "(?:我?已?(?:阅读)?(?:并)?同意.{0,14}?并?|选择.{0,6}并|提交并|确认并?|立即|马上|现在|去|点击|滑动|右滑|按住|继续|免费|新用户|一键|登录或?){0,4}";
const STARTS_PURCHASE = new RegExp(`^${LEADS}(?:buy(?: it| this| them| again)?(?: now| today)?|purchase(?: it| this)?(?: now)?|(?:place|complete|confirm|submit|finish)(?: (?:your|my|the|an))? (?:order|purchase|payment|booking)|order(?: it)? now|(?:order|book) and pay|pay(?: now| here| securely| in full)?(?: (?:with|by|and) .{1,24})?|check ?out(?: now| securely)?(?: with .{1,24})?|(?:go )?to (?:checkout|payment)|subscribe(?: now| today| and pay)?|start (?:my |your |a |the )?(?:free |day |days |month )*(?:trial|subscription|membership)(?: now| today)?|upgrade(?: now| plan| my plan| your plan)?|upgrade to (?:pro|premium|plus|business|team)|donate(?: now)?|(?:book|reserve|rent) now)$`
  + `|^${ZH_LEADS}(?:购买|下单|抢购|秒杀|支付|付款|结算|结账|买单|订阅|充值|开通会员|升级会员|续费|捐赠|打赏|预订|提交订单|确认订单)(?:会员|订单|商品|套餐|并支付|并付款)?$`);
const STARTS_ACCOUNT = new RegExp(`^${LEADS}(?:(?:sign ?up|register|join (?:now|free|us)|create (?:an |your |my |a )?(?:new |free )*account|open (?:an )?account)(?: now| here| free| for free| today)?(?: (?:with|and) .{1,24})?|get started (?:free|for free))$`
  + `|^${ZH_LEADS}(?:注册|创建新?(?:账号|帐号|账户|帐户)|开通账号)(?:新?(?:账号|帐号|账户|帐户|用户|会员))?(?:并登录|登录)?$`);
// Labels that lead a form on, and those in a form that do not send it.
const ONWARD = /^(?:continue|next|proceed|submit|confirm|ok|okay|done|finish|complete|agree|go|send|save)\b.{0,24}$|^(?:继续|下一步|提交|确认|确定|完成|同意|发送|保存).{0,8}$/i;
const ASIDE = /^[^\p{L}\p{N}]+$|^(?:x|close|cancel|dismiss|back|previous|remove|delete|edit|change|clear|help|info|show|hide|toggle|scan|increase|decrease|add|plus|minus|apply)\b|^(?:取消|关闭|返回|上一步|删除|移除|修改|编辑|清空|帮助|显示|隐藏|增加|减少|添加|扫描)/iu;
// The boxes and sliders of CAPTCHAs drawn in the page, by the elements around what is used.
const CAPTCHA_AROUND = /captcha|turnstile|geetest|arkose|nc_wrapper|nc-container|i(?:'?m| am) (?:not a robot|human)|you(?:'re| are) (?:a )?human|slide to verify|人机验证|滑块验证|(?:按住|拖动).{0,8}滑块|滑块.{0,6}(?:拖|滑|移)|向右(?:滑动|拖动).{0,8}验证/i;
// A CAPTCHA that works unseen, and the picture puzzles that wait hidden beside it.
const UNSEEN_CAPTCHA = /[?&#]size=invisible|frame=checkbox-invisible|frame=challenge|\/bframe\b|\/invisible\//i;
// Frames of payment services.
const PAY_FRAMES = /^https?:\/\/(?:[^/]*\b(?:checkout|pay|payments?|payment-[\w-]+|paypal)\b|[^/]+\/(?:.*[/_.-])?(?:check-?out|payments?|card-?(?:form|number|fields?)|elements-inner-(?:card|payment|express)[\w-]*)(?:[/_.-]|$))/i;
let CAPTCHA_WORDS, CAPTCHA_FRAMES, PAYMENT_FIELD, PURCHASE_WORDS, SIGNUP_WORDS, PURCHASE_PATH, SIGNUP_PATH;

    CAPTCHA_WORDS = /captcha|recaptcha|hcaptcha|turnstile|geetest|arkose|funcaptcha|i(?:'?m| am) (?:not a robot|human)|verify (?:that )?you(?:'re| are) (?:a )?human|slide to verify|nc_wrapper|nc_iconfont|验证码|人机验证|安全验证|滑块验证|(?:按住|拖动).{0,8}滑块|滑块.{0,6}(?:拖|滑|移)|向右(?:滑动|拖动).{0,8}验证/i, CAPTCHA_FRAMES = /(?:google\.com|recaptcha\.net)\/recaptcha\/|hcaptcha\.com|challenges\.cloudflare\.com|geetest\.com|arkoselabs\.com|funcaptcha\.com|captcha\.(?:qq|tencent)\.com|turing\.captcha/i, PAYMENT_FIELD = /card.?number|cardnum|ccnum|cc-?num|credit.?card|cvv|cvc|\bcsc\b|security.?code|expir|exp-?date|exp-?month|exp-?year|iban|routing.?number|account.?number|卡号|信用卡|银行卡|安全码|有效期|支付密码/i, PURCHASE_WORDS = /\b(?:buy(?: it)?(?: now)?|purchase|place (?:your )?order|complete (?:purchase|order|payment)|confirm (?:purchase|order|payment)|submit (?:order|payment)|pay(?: now)?|checkout|check out|proceed to (?:checkout|payment)|subscribe(?: now)?|start (?:my |your |a )?(?:free )?(?:subscription|trial|plan)|order now|upgrade(?: now| plan)?|donate|book now|reserve now)\b|购买|立即购买|马上购买|抢购|下单|提交订单|确认订单|确认支付|立即支付|去支付|支付|付款|结算|去结算|订阅|开通会员|立即开通|充值|升级会员|立即预订/i, SIGNUP_WORDS = /\b(?:sign ?up|create (?:an |your |new )?account|register|registration|join (?:now|free|us)|get started(?: free)?|open (?:an )?account)\b|注册|创建账号|创建帐号|创建帐户|创建账户|立即注册|免费注册|开通账号/i, PURCHASE_PATH = /\/(?:checkout|payment|pay|purchase|order(?:s)?\/(?:new|confirm|submit)|cart\/checkout|billing)(?:[/?#]|$)/i, SIGNUP_PATH = /\/(?:sign-?up|register|registration|join|create-?account|accounts?\/new)(?:[/?#]|$)/i;

export { CAPTCHA_FRAMES, CAPTCHA_WORDS, PAYMENT_FIELD, PURCHASE_PATH, PURCHASE_WORDS, SIGNUP_PATH, SIGNUP_WORDS, detectSensitiveAction, isSubmitLike, pageIsSensitive, pathOf, startsWhat, words };
