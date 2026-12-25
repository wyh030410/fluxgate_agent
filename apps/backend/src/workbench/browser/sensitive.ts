// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function words(target) {
  return target ? [target.text, target.ariaLabel, target.value, target.name, target.id, target.placeholder, target.className].filter((v10) => typeof v10 == "string" && v10.length > 0).map((v10) => v10.slice(0, 400)).join(" | ") : "";
}
function isSubmitLike(gesture, target) {
  if (gesture === "submit" || gesture === "key") return !0;
  if (gesture !== "click") return !1;
  let tag = target?.tag?.toLowerCase(), type = target?.type?.toLowerCase(), role2 = target?.role?.toLowerCase();
  return tag === "button" || tag === "a" || role2 === "button" || role2 === "link" || type === "submit" || type === "button" || type === "image" || !tag;
}
function pathOf(raw2) {
  if (!raw2) return "";
  try {
    return new URL(raw2, "https://x.invalid/").pathname;
  } catch {
    return "";
  }
}
function detectSensitiveAction(input2) {
  let { gesture, target, page } = input2, text9 = words(target), fields = target?.formFields ?? [];
  if (CAPTCHA_WORDS.test(text9)) return { kind: "captcha", evidence: "target" };
  if (gesture !== "other" && (page?.frameUrls ?? []).some((u2) => CAPTCHA_FRAMES.test(u2))) return { kind: "captcha", evidence: "frame" };
  if (fields.some((f) => CAPTCHA_WORDS.test(`${f.name ?? ""} ${f.id ?? ""}`)) && isSubmitLike(gesture, target)) return { kind: "captcha", evidence: "form" };
  if ((gesture === "type" || gesture === "select" || gesture === "key") && ((target?.autocomplete?.toLowerCase() ?? "").startsWith("cc-") || PAYMENT_FIELD.test(`${target?.name ?? ""} ${target?.id ?? ""} ${target?.placeholder ?? ""} ${target?.ariaLabel ?? ""}`)))
    return { kind: "payment_details", evidence: "field" };
  if (isSubmitLike(gesture, target)) {
    if (PURCHASE_WORDS.test(text9)) return { kind: "purchase", evidence: "label" };
    if (fields.some((f) => (f.autocomplete ?? "").toLowerCase().startsWith("cc-") || PAYMENT_FIELD.test(`${f.name ?? ""} ${f.id ?? ""}`)))
      return { kind: "purchase", evidence: "payment_form" };
    if (PURCHASE_PATH.test(pathOf(target?.formAction)) || (gesture === "submit" || gesture === "key") && PURCHASE_PATH.test(pathOf(page?.url)))
      return { kind: "purchase", evidence: "path" };
    if (SIGNUP_WORDS.test(text9)) return { kind: "account_creation", evidence: "label" };
    let passwords = fields.filter((f) => (f.type ?? "").toLowerCase() === "password");
    if (fields.some((f) => (f.autocomplete ?? "").toLowerCase() === "new-password") || passwords.length >= 2)
      return { kind: "account_creation", evidence: "new_password_form" };
    if (SIGNUP_PATH.test(pathOf(target?.formAction)) || (gesture === "submit" || gesture === "key") && SIGNUP_PATH.test(pathOf(page?.url)))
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
let CAPTCHA_WORDS, CAPTCHA_FRAMES, PAYMENT_FIELD, PURCHASE_WORDS, SIGNUP_WORDS, PURCHASE_PATH, SIGNUP_PATH;

    CAPTCHA_WORDS = /captcha|recaptcha|hcaptcha|turnstile|geetest|arkose|funcaptcha|i'?m not a robot|i am not a robot|验证码|人机验证|安全验证|滑块验证|拖动滑块/i, CAPTCHA_FRAMES = /(?:google\.com|recaptcha\.net)\/recaptcha\/|hcaptcha\.com|challenges\.cloudflare\.com|geetest\.com|arkoselabs\.com|funcaptcha\.com|captcha\.(?:qq|tencent)\.com|turing\.captcha/i, PAYMENT_FIELD = /card.?number|cardnum|ccnum|cc-?num|credit.?card|cvv|cvc|\bcsc\b|security.?code|expir|exp-?date|exp-?month|exp-?year|iban|routing.?number|account.?number|卡号|信用卡|银行卡|安全码|有效期|支付密码/i, PURCHASE_WORDS = /\b(?:buy(?: it)?(?: now)?|purchase|place (?:your )?order|complete (?:purchase|order|payment)|confirm (?:purchase|order|payment)|submit (?:order|payment)|pay(?: now)?|checkout|check out|proceed to (?:checkout|payment)|subscribe(?: now)?|start (?:subscription|trial|plan)|upgrade(?: now| plan)?|donate|book now|reserve now)\b|购买|立即购买|马上购买|下单|提交订单|确认订单|确认支付|立即支付|去支付|支付|付款|结算|去结算|订阅|开通会员|立即开通|充值|升级会员|立即预订/i, SIGNUP_WORDS = /\b(?:sign ?up|create (?:an |your |new )?account|register|registration|join (?:now|free|us)|get started(?: free)?|open (?:an )?account)\b|注册|创建账号|创建帐号|创建帐户|创建账户|立即注册|免费注册|开通账号/i, PURCHASE_PATH = /\/(?:checkout|payment|pay|purchase|order(?:s)?\/(?:new|confirm|submit)|cart\/checkout|billing)(?:[/?#]|$)/i, SIGNUP_PATH = /\/(?:sign-?up|register|registration|join|create-?account|accounts?\/new)(?:[/?#]|$)/i;

export { CAPTCHA_FRAMES, CAPTCHA_WORDS, PAYMENT_FIELD, PURCHASE_PATH, PURCHASE_WORDS, SIGNUP_PATH, SIGNUP_WORDS, detectSensitiveAction, isSubmitLike, pageIsSensitive, pathOf, words };
