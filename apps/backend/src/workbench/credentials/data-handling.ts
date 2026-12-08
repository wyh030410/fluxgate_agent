// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_SITE_HOST } from "../contracts/site-urls";
import { MACHINE_OWNER } from "./schema";

function dataHandlingNotice(mode, store2) {
  let m = MODE_ITEMS[mode], acked = store2 ? store2.getState(MACHINE_OWNER, ackKey(mode)) : null;
  return {
    version: DATA_HANDLING_VERSION,
    mode,
    destination: { host: m.host, operatorZh: m.operatorZh, operatorEn: m.operatorEn },
    executionLocation: "local",
    items: [...COMMON_ITEMS, ...m.items],
    acknowledged: acked === DATA_HANDLING_VERSION
  };
}
function acknowledgeDataHandling(store2, mode, version4) {
  return version4 !== DATA_HANDLING_VERSION ? !1 : (store2.setState(MACHINE_OWNER, ackKey(mode), version4), !0);
}
let DATA_HANDLING_VERSION, COMMON_ITEMS, MODE_ITEMS, ackKey;


    DATA_HANDLING_VERSION = 1, COMMON_ITEMS = [
      {
        id: "runs_locally",
        zh: "\u5DE5\u4F5C\u53F0\u5728\u8FD9\u53F0\u7535\u8111\u4E0A\u8FD0\u884C Claude Code\uFF1A\u8BFB\u5199\u6587\u4EF6\u3001\u6267\u884C\u547D\u4EE4\u90FD\u5728\u672C\u673A\u5B8C\u6210\uFF0CTrans \u670D\u52A1\u5668\u4E0D\u8FD0\u884C\u4F60\u7684\u4EE3\u7801\u3001\u4E0D\u4FDD\u5B58\u4F60\u7684\u9879\u76EE\u6587\u4EF6\u3002",
        en: "The workbench runs Claude Code on this computer: files are read and written and commands run locally. Fluxgate servers do not run your code or keep your project files."
      },
      {
        id: "sent_to_model",
        zh: "\u4F60\u53D1\u9001\u7684\u6D88\u606F\u3001Claude Code \u8BFB\u53D6\u7684\u6587\u4EF6\u5185\u5BB9\u3001\u547D\u4EE4\u8F93\u51FA\u548C\u9644\u4EF6\u4F1A\u4F5C\u4E3A\u5BF9\u8BDD\u5185\u5BB9\u53D1\u9001\u7ED9\u5F53\u524D\u63A5\u5165\u7684\u6A21\u578B\u901A\u9053\u3002",
        en: "Your messages, file contents Claude Code reads, command output and attachments are sent as conversation content to the model channel of the current sign-in."
      },
      {
        id: "local_history",
        zh: "\u4F1A\u8BDD\u8BB0\u5F55\u4FDD\u5B58\u5728\u672C\u673A\uFF08\u5DE5\u4F5C\u53F0\u6570\u636E\u5E93\u548C\u6BCF\u79CD\u767B\u5F55\u65B9\u5F0F\u72EC\u7ACB\u7684\u914D\u7F6E\u76EE\u5F55\uFF09\u3002",
        en: "Session history stays on this computer (workbench database and a separate config folder per sign-in method)."
      },
      {
        id: "no_secret_logs",
        zh: "\u65E5\u5FD7\u4E0D\u8BB0\u5F55 Key\u3001\u4EE4\u724C\u548C\u6587\u4EF6\u6B63\u6587\u3002",
        en: "Logs never contain keys, tokens or file contents."
      }
    ], MODE_ITEMS = {
      fluxgate: {
        host: FLUXGATE_SITE_HOST,
        operatorZh: "Fluxgate \u5E73\u53F0\u7F51\u5173",
        operatorEn: "Fluxgate platform gateway",
        items: [
          {
            id: "fluxgate_gateway",
            // Retention wording beyond "usage for billing" needs the owner's confirmation (report: open issues).
            zh: `\u6A21\u578B\u8BF7\u6C42\u53EA\u53D1\u5F80 ${FLUXGATE_SITE_HOST}\uFF0C\u7531 Fluxgate \u7F51\u5173\u8F6C\u53D1\u7ED9\u4E0A\u6E38\u6A21\u578B\u670D\u52A1\u5546\uFF08Claude \u6216 GPT \u7B49\uFF09\uFF0C\u6309\u5E73\u53F0\u4EF7\u683C\u8BA1\u8D39\uFF1B\u7F51\u5173\u8BB0\u5F55\u7528\u91CF\u4FE1\u606F\uFF08\u65F6\u95F4\u3001\u6A21\u578B\u3001token \u6570\uFF09\u7528\u4E8E\u8BA1\u8D39\u3002`,
            en: `Model requests go only to ${FLUXGATE_SITE_HOST}; the Fluxgate gateway forwards them to the upstream model provider (Claude, GPT, \u2026) and bills at platform prices. The gateway records usage (time, model, tokens) for billing.`
          },
          {
            id: "fluxgate_key",
            zh: "\u5DE5\u4F5C\u53F0\u4F7F\u7528\u77ED\u671F\u3001\u53EA\u9650\u5DE5\u4F5C\u53F0\u5206\u7EC4\u7684\u4E13\u7528 Key\uFF0C\u53EF\u5728\u7F51\u7AD9\u4E0A\u540A\u9500\uFF1B\u4E0D\u4F7F\u7528\u4F60\u7684\u957F\u671F\u5E73\u53F0 Key\u3002",
            en: "The workbench uses a short-lived key limited to the workbench group, which you can revoke on the website; your long-term platform keys are not used."
          }
        ]
      },
      official: {
        host: "claude.ai / api.anthropic.com",
        operatorZh: "Anthropic\uFF08Claude \u5B98\u65B9\u767B\u5F55\uFF09",
        operatorEn: "Anthropic (official Claude sign-in)",
        items: [
          {
            id: "official_direct",
            zh: "\u6A21\u578B\u8BF7\u6C42\u7531 Claude Code \u76F4\u63A5\u53D1\u5F80 Anthropic\uFF0C\u9002\u7528\u4F60 Claude \u8D26\u53F7\u7684\u6761\u6B3E\uFF1B\u767B\u5F55\u4EE4\u724C\u53EA\u4FDD\u5B58\u5728 Claude Code \u81EA\u5DF1\u7684\u914D\u7F6E\u76EE\u5F55\uFF0C\u5DE5\u4F5C\u53F0\u4E0D\u8BFB\u53D6\u3001\u4E0D\u8F6C\u53D1\u3002",
            en: "Claude Code sends model requests directly to Anthropic under your Claude account terms. The sign-in token stays in Claude Code's own config folder; the workbench never reads or forwards it."
          },
          {
            id: "official_network",
            zh: "\u4E2D\u56FD\u5927\u9646\u9700\u8981\u53EF\u8BBF\u95EE\u6D77\u5916\u7684\u7F51\u7EDC\u3002",
            en: "From mainland China this needs overseas network access."
          }
        ]
      },
      anthropic_key: {
        host: "api.anthropic.com",
        operatorZh: "Anthropic API\uFF08\u4F60\u7684 Key\uFF09",
        operatorEn: "Anthropic API (your key)",
        items: [
          {
            id: "key_direct",
            zh: "\u6A21\u578B\u8BF7\u6C42\u53EA\u53D1\u5F80 api.anthropic.com\uFF0C\u6309\u4F60\u7684 Anthropic \u8D26\u6237\u8BA1\u8D39\uFF1BKey \u52A0\u5BC6\u4FDD\u5B58\u5728\u672C\u673A\uFF0C\u754C\u9762\u53EA\u663E\u793A\u672B\u56DB\u4F4D\u3002",
            en: "Model requests go only to api.anthropic.com and are billed to your Anthropic account. The key is stored encrypted on this computer and shown only by its last four characters."
          },
          {
            id: "key_network",
            zh: "\u4E2D\u56FD\u5927\u9646\u9700\u8981\u53EF\u8BBF\u95EE\u6D77\u5916\u7684\u7F51\u7EDC\u3002",
            en: "From mainland China this needs overseas network access."
          }
        ]
      }
    }, ackKey = (mode) => `notice.data_handling.${mode}`;

export { COMMON_ITEMS, DATA_HANDLING_VERSION, MODE_ITEMS, ackKey, acknowledgeDataHandling, dataHandlingNotice };
