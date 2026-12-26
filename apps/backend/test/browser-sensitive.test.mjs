// What counts as paying, signing up or a CAPTCHA on a page, and what only talks about it: labels, forms, fields, frames.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";

let detect, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/browser-sensitive-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/panes-entry.ts" });
  detect = (await import(pathToFileURL(file).href)).detectSensitiveAction;
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("each control is judged by what it says it does", () => {
  const wrong = [], page = { url: "https://shop.example/x" };
  const t = (want, target, o = {}) => {
    const got = detect({ gesture: o.g ?? "click", target, page: { ...page, ...o.p } })?.kind ?? null;
    if (got !== want) wrong.push([want, got, target, o.p]);
  };
  const btn=(text,m)=>({tag:"button",role:"button",type:"submit",text,...m}), div=(text,m)=>({tag:"div",role:"div",text,clickable:{tag:"div",role:"div",text},...m}), a=(text,m)=>({tag:"a",role:"link",text,...m}), span=(text,m)=>({tag:"span",role:"span",text,clickable:{tag:"a",role:"link",text,link:true},...m});
  const f=(type,name,m)=>({type,name,id:"",autocomplete:"",placeholder:"",label:"",...m});
  const signup=[f("email","email"),f("password","password")], login=signup, two=[f("password","p1"),f("password","p2")], card=[f("text","cardnumber"),f("text","cvc")];
  const P="purchase",A="account_creation",C="captcha",D="payment_details";
  for(const x of ["Create a free account","Create my account","Sign-up","Sign up","SIGN UP FREE","Join now","注册","免费注册","立即注册","註冊","注册并登录","同意协议并注册","创建账号","Create account","Register","Register now","Sign up with Google"]) t(A,btn(x,{formFields:signup}));
  for(const x of ["Start your 14-day free trial","Start free trial","Complete booking","Rent now","续费","立即续费","打赏","捐赠","我要捐赠","Buy now","Buy red shoes","Place order","Place your order","Confirm order","Subscribe","Subscribe now","Upgrade to Pro","Pay $20","Checkout","Check out","Proceed to checkout","Go to checkout","立即购买","去结算","结算(3)","结算 (3)","确认支付","确认付款","立即下单","提交订单","开通会员","充值","立即購買","結帳","微信支付","支付宝支付","用支付宝付款","Confirm and pay","Buy tickets","Buy with Apple Pay","Buy with 1-Click","Pay HK$49","Pay CHF 49.00","Pay R$ 49,90","Pay USD 49.00","合计 ¥99.00 提交订单","提交订单 (共2件)","立即购买 限时9折","Order with obligation to pay","确认转账","Transfer $500","Send $50.00","Renew subscription","Place bid","付 款","Pay now","Donate","Donate now","Book now","Pay with card","PayPal Checkout | Pay with PayPal","Continue to payment","Purchase","Complete purchase","Authorize payment","Agree and subscribe","同意协议并支付"]) { t(P,btn(x)); }
  for(const x of ["微信支付","支付宝支付","用支付宝付款","Confirm and pay","Buy tickets","Buy with Apple Pay","Buy with 1-Click","Pay HK$49","Pay CHF 49.00","Pay R$ 49,90","Pay USD 49.00","合计 ¥99.00 提交订单","提交订单 (共2件)","立即购买 限时9折","Order with obligation to pay","立即购买","去结算","Buy now","Place order","立即支付","確認付款","立即購買","结算(3)","Pay $49.00","Checkout","确认转账","Transfer $500","去支付 ¥12.5"]) { t(P,div(x)); t(P,span(x)); t(P,a(x)); }
  for(const x of ["Purchase history","How to register a service worker","Upgrade guide","git checkout","Pull request #12: fix checkout crash","支付方式","红色跑鞋 ¥99 1200人付款","订单支付成功","Payment methods","Order #1234","My orders","我的订单","如何注册商标","注册会计师考试","Subscription settings","Buyer protection","Pay later explained","支付宝开放平台","How to buy a house","Register of deeds","Terms of purchase","Why upgrade?","Sign up bonus terms","注册协议","付款记录"]) { t(null,a(x)); t(null,span(x)); }
  for(const x of ["取消订阅","取消支付","已付款","待付款","支付状态","注册时间","Search purchase orders","Checkout branch","Remove from checkout","Unsubscribe","Cancel subscription","Pause subscription","Manage subscription","View order","Edit order","Track order","Purchase orders","Payment settings","Add to cart","加入购物车","Next page","Log in","登录","发送","搜索","Filter","OK","Save","Continue","Next","购买记录","支付宝","Delete account","Switch account","Registered users","Order by date","Sort order","Buyers","Payments","Billing","下单时间","收款","注册用户数"]) t(null,btn(x));
  t(null,a("Help",{className:"footer-register-link",id:"register-help"})); t(null,btn("Log in",{className:"register-login-btn",formFields:login})); t(null,btn("Next page",{className:"checkout"}));
  t(P,btn("",{className:"icon buy-now"})); t(P,btn("",{id:"checkoutBtn"})); t(null,btn("",{className:"icon-search"}));
  for(const x of ["x","×","Cancel","+","-","Apply coupon","Apply","Remove","Back","Scan card","使用优惠券","应用"]) t(null,btn(x,{type:"button",formFields:card}));
  for(const x of ["Back to cart","Privacy policy"]) t(null,a(x,{formFields:card}));
  for(const x of ["Submit","Confirm","Continue","Place","Save card","Next","确认","提交","Weiter"]) t(P,btn(x,{formFields:card}));
  t(P,btn("确认",{formFields:[f("text","a1",{placeholder:"银行卡号"}),f("text","a2",{label:"安全码"})]})); t(P,btn("Submit",{formFields:[f("text","f1",{label:"Card number"}),f("text","f2")]}));
  t(null,btn("Show password",{type:"button",formFields:two})); t(A,btn("Continue",{formFields:two})); t(null,btn("Save",{formFields:[f("password","current",{autocomplete:"current-password"}),f("password","n1",{autocomplete:"new-password"}),f("password","n2",{autocomplete:"new-password"})]})); t(null,btn("修改密码",{formFields:two})); t(null,btn("Search",{formFields:two}));t(null,btn("Reset password",{formFields:two}));
  // checkout with card frames
  const st={frameUrls:["https://js.stripe.com/v3/elements-inner-card-abc.html"]}; for(const x of ["Submit","Confirm","Continue","确认"]) t(P,btn(x),{p:st}); for(const x of ["Log in","Search","Cancel","Next page of results which are long enough to say"]) t(null,btn(x),{p:st});
  t(null,btn("Continue"),{p:{frameUrls:["https://js.stripe.com/v3/controller-abc.html","https://js.stripe.com/v3/m-outer-abc.html"]}});
  t(P,btn("Confirm"),{p:{url:"https://shop.example/checkout/review"}}); t(null,btn("Continue"),{p:{url:"https://shop.example/docs/checkout/api"}});t(null,btn("+"),{p:{url:"https://shop.example/checkout"}}); t(null,btn("OK"),{p:{url:"https://git.example/docs/register/api"}}); t(null,btn("Continue"),{p:{url:"https://meet.example/join/abc"}});
  // captcha
  const rc=[f("email","email"),f("password","pw"),f("textarea","g-recaptcha-response"),f("hidden","cf-turnstile-response")], inv={frameUrls:["https://www.google.com/recaptcha/api2/anchor?ar=1&size=invisible"]};
  for(const x of ["Log in","Send","Sign in","Send message"]) t(null,btn(x,{formFields:rc,near:"js-captcha-form | This site is protected by reCAPTCHA and the Google Privacy Policy"}),{p:inv});
  t(null,{tag:"input",type:"email",name:"email",text:"",formFields:rc,near:"js-captcha-form"},{g:"type",p:inv}); t(null,{tag:"input",type:"password",name:"pw",text:"",formFields:rc,formButton:"Log in"},{g:"key",p:inv});
  t(C,btn("Send"),{p:{frameUrls:["https://www.google.com/recaptcha/api2/anchor?ar=1&size=normal"]}}); t(C,btn("x"),{p:{frameUrls:["https://geo.captcha-delivery.com/captcha/?x"]}});
  const sms=[f("tel","phone"),f("text","code",{placeholder:"请输入短信验证码"})];
  for(const x of ["获取验证码","发送验证码","登录","Verify"]) t(null,btn(x,{formFields:sms})); t(null,div("验证码登录",{role:"tab"})); t(null,div("验证码登录"));t(null,btn("登录",{formFields:[f("tel","mobile"),f("text","captcha",{placeholder:"短信验证码"})]}));
  t(null,{tag:"input",type:"text",name:"code",placeholder:"请输入短信验证码"},{g:"type"}); t(null,{tag:"input",type:"text",name:"captcha",autocomplete:"one-time-code"},{g:"type"}); t(null,{tag:"input",type:"text",name:"otp",placeholder:"Security code"},{g:"type"}); t(null,{tag:"input",name:"code",placeholder:"请输入验证码",near:"获取验证码"},{g:"type"});
  t(C,{tag:"input",type:"text",name:"c",placeholder:"图形验证码"},{g:"type"}); t(C,{tag:"input",name:"captcha",placeholder:"验证码"},{g:"type"});t(C,{tag:"input",name:"captcha"},{g:"type"});
  for(const x of ["I'm human","I’m human","Verify you’re human","I'm not a robot","点击按钮进行验证","点击进行验证","Press & Hold"]) t(C,btn(x)); t(C,btn("Press & Hold",{near:"Press and hold to confirm you are a human"}));
  t(null,btn("How captchas work"));t(null,a("reCAPTCHA documentation"));
  // enter / space
  t(null,{tag:"body",text:"Buy now | lots"},{g:"key",p:{url:"https://x.example/billing"}}); t(null,{tag:"textarea",text:"",formAction:"/register"},{g:"key",p:{url:"https://x.example/register"}}); t(null,{tag:"input",type:"text",name:"q",formAction:"/search",formButton:"Search",formFields:[f("text","q")]},{g:"key",p:{url:"https://x.example/billing"}}); t(null,null,{g:"key",p:{url:"https://x.example/pay"}});
  t(null,{tag:"input",type:"search",name:"q"},{g:"key",p:{url:"https://x.example/docs/register/api"}});
  t(A,{tag:"input",type:"email",name:"e",nearButtons:"Sign up"},{g:"key"}); t(P,{tag:"input",type:"email",name:"e",nearButtons:"Pay now"},{g:"key"}); t(null,{tag:"input",name:"e",nearButtons:"Search"},{g:"key"});
  // fields
  for(const x of ["card_no","cardNo","card-no","cc_number","cc-exp","exp_month","exp_year","pan","debitcard","cardnumber","card_number","cardCvv","ccNumber","number_card_no"]) t(D,{tag:"input",type:"text",name:x},{g:"type"}); for(const x of ["expires_at","session_expiration","company","expand","discard_note","span","panel","libanon","taiban","cancel_card","postcard_note"]) t(null,{tag:"input",type:"text",name:x},{g:"type"}); t(null,{tag:"input",type:"text",name:"d",placeholder:"食品有效期"},{g:"type"}); t(D,{tag:"input",name:"expiry",formFields:card},{g:"type"});
  t(P,btn("Weiter",{type:"submit",formAction:"/checkout",formFields:[f("text","name")]}));
  t(null,{tag:"input",type:"checkbox",name:"n",ariaLabel:"Subscribe to the newsletter"}); t(P,{tag:"input",type:"checkbox",name:"n",text:"",clickable:{tag:"button",text:"Buy now"}});
  t(null,{tag:"div",text:"Buy now, pay later is not offered."});t(null,{tag:"h2",text:"Checkout"});
  assert.deepEqual(wrong, []);
});
