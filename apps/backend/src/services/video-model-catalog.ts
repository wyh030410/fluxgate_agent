// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { isLoggedIn } from "../integration/fluxgate";
import { largestRemainder } from "./episode-plan";
import { isPlatformConfigSettings, isProviderLocked, parsePlatformClientKind } from "../utils/provider-lock";
import { now } from "../utils/response";
import { and, eq } from "drizzle-orm";

var tr4 = (lang, zh2, en) => lang === "en" ? en : zh2;
var VIDEO_MODEL_CATALOG = [
  {
    provider: "volcengine",
    model: "doubao-seedance-2-0-260128",
    name: "Seedance 2.0",
    min_segment_sec: 4,
    max_segment_sec: 15,
    max_reference_images: 9,
    first_last_frame: !1,
    speed_tier: "standard",
    strengths: {
      zh: ["\u591A\u6A21\u6001\u53C2\u8003\uFF08\u56FE\u7247\u22649\u3001\u89C6\u9891\u22643\u3001\u97F3\u9891\u22643\uFF09\uFF0C\u9002\u5408\u7528\u89D2\u8272/\u573A\u666F\u53C2\u8003\u56FE\u4FDD\u6301\u4EBA\u7269\u4E00\u81F4", "Seedance 2.0 \u7CFB\u5217\u7684\u6807\u51C6\u7248"],
      en: ["Multimodal references (\u22649 images, \u22643 videos, \u22643 audio clips), good for keeping characters consistent with reference images", "Standard tier of the Seedance 2.0 family"]
    },
    notes: {
      zh: "\u672C\u9879\u76EE\u53EA\u5F00\u653E\u591A\u6A21\u6001\u53C2\u8003\u6A21\u5F0F\uFF08\u4E0D\u652F\u6301\u9996\u5C3E\u5E27\u6A21\u5F0F\uFF09\u3002\u753B\u8D28/\u901F\u5EA6/\u4EF7\u683C\u4EE5\u706B\u5C71\u5F15\u64CE\u5B98\u65B9\u8BF4\u660E\u4E3A\u51C6\u3002",
      en: "Only the multimodal reference mode is available in this app (no first/last-frame mode). Quality, speed and price per Volcengine documentation."
    }
  },
  {
    provider: "volcengine",
    model: "doubao-seedance-2-0-fast-260128",
    name: "Seedance 2.0 Fast",
    min_segment_sec: 4,
    max_segment_sec: 15,
    max_reference_images: 9,
    first_last_frame: !1,
    speed_tier: "fast",
    strengths: {
      zh: ["\u591A\u6A21\u6001\u53C2\u8003\uFF08\u56FE\u7247\u22649\u3001\u89C6\u9891\u22643\u3001\u97F3\u9891\u22643\uFF09", "\u578B\u53F7\u540D\u6807\u660E\u4E3A\u5FEB\u901F\u7248\uFF0C\u9002\u5408\u5927\u91CF\u5206\u955C\u5FEB\u901F\u51FA\u7247"],
      en: ["Multimodal references (\u22649 images, \u22643 videos, \u22643 audio clips)", "Marked as the fast variant; suits producing many segments quickly"]
    },
    notes: {
      zh: "\u4E0E\u6807\u51C6\u7248\u76F8\u6BD4\u7684\u753B\u8D28\u5DEE\u5F02\u4E0E\u4EF7\u683C\u4EE5\u5B98\u65B9\u8BF4\u660E\u4E3A\u51C6\u3002\u4EC5\u591A\u6A21\u6001\u53C2\u8003\u6A21\u5F0F\u3002",
      en: "Quality and price differences versus the standard tier per official documentation. Multimodal reference mode only."
    }
  },
  {
    provider: "volcengine",
    model: "doubao-seedance-2-0-mini-260615",
    name: "Seedance 2.0 Mini",
    min_segment_sec: 4,
    max_segment_sec: 15,
    max_reference_images: 9,
    first_last_frame: !1,
    speed_tier: "fast",
    strengths: {
      zh: ["\u591A\u6A21\u6001\u53C2\u8003\uFF08\u56FE\u7247\u22649\u3001\u89C6\u9891\u22643\u3001\u97F3\u9891\u22643\uFF09", "\u672C\u9879\u76EE\u706B\u5C71\u89C6\u9891\u7684\u9ED8\u8BA4\u578B\u53F7\uFF0C\u8F7B\u91CF\u7248\uFF0C\u9002\u5408\u8BD5\u7247\u4E0E\u6210\u672C\u654F\u611F\u7684\u9879\u76EE"],
      en: ["Multimodal references (\u22649 images, \u22643 videos, \u22643 audio clips)", "Default Volcengine video model in this app; lightweight tier for drafts and cost-sensitive projects"]
    },
    notes: {
      zh: "\u300C\u8F7B\u91CF/\u6210\u672C\u4F4E\u300D\u6309\u578B\u53F7\u5B9A\u4F4D\u63A8\u65AD\uFF0C\u5177\u4F53\u753B\u8D28\u4E0E\u4EF7\u683C\u4EE5\u5B98\u65B9\u8BF4\u660E\u4E3A\u51C6\u3002\u4EC5\u591A\u6A21\u6001\u53C2\u8003\u6A21\u5F0F\u3002",
      en: "The lightweight/low-cost positioning is inferred from the model name; check official documentation for quality and price. Multimodal reference mode only."
    }
  },
  {
    provider: "minimax",
    model: "MiniMax-H3",
    name: "MiniMax H3",
    min_segment_sec: 4,
    max_segment_sec: 15,
    max_reference_images: 9,
    first_last_frame: !0,
    speed_tier: null,
    strengths: {
      zh: ["\u652F\u6301\u9996\u5E27/\u5C3E\u5E27\u4E0E\u53C2\u8003\u56FE\uFF08\u56FE\u7247\u22649\u3001\u89C6\u9891\u22643\u3001\u97F3\u9891\u22643\uFF0C\u5408\u8BA1\u226412\uFF09", "\u539F\u751F\u97F3\u753B\u540C\u6B65\u751F\u6210"],
      en: ["First/last frame and reference images (\u22649 images, \u22643 videos, \u22643 audio clips, \u226412 in total)", "Native audio-video generation"]
    },
    notes: {
      zh: "\u5206\u8FA8\u7387\u53EA\u6709 768P / 2K \u4E24\u6863\u3002\u901F\u5EA6\u4E0E\u4EF7\u683C\u4EE5 MiniMax \u5B98\u65B9\u8BF4\u660E\u4E3A\u51C6\u3002",
      en: "Only 768P and 2K resolutions. Speed and price per MiniMax documentation."
    }
  },
  {
    provider: "aliyun",
    model: "wan3.0-video",
    name: "Wan 3.0",
    min_segment_sec: 2,
    max_segment_sec: 30,
    max_reference_images: 10,
    first_last_frame: !0,
    speed_tier: null,
    strengths: {
      zh: ["\u5355\u6BB5\u65F6\u957F\u8303\u56F4\u6700\u5BBD\uFF082\u201330 \u79D2\uFF09\uFF0C\u957F\u955C\u5934\u3001\u957F\u5BF9\u767D\u6BB5\u843D\u66F4\u4ECE\u5BB9", "\u652F\u6301\u9996\u5E27/\u5C3E\u5E27\u4E0E\u53C2\u8003\u56FE\uFF08\u56FE\u7247\u226410\u3001\u89C6\u9891\u22645\u3001\u97F3\u9891\u22645\uFF09"],
      en: ["Widest per-segment range (2\u201330 s), comfortable for long takes and long dialogue", "First/last frame and reference images (\u226410 images, \u22645 videos, \u22645 audio clips)"]
    },
    notes: {
      zh: "\u5206\u8FA8\u7387 480P/720P/1080P\u3002\u901F\u5EA6\u4E0E\u4EF7\u683C\u4EE5\u963F\u91CC\u4E91\u767E\u70BC\u5B98\u65B9\u8BF4\u660E\u4E3A\u51C6\u3002",
      en: "Resolutions 480P/720P/1080P. Speed and price per Alibaba Cloud Model Studio documentation."
    }
  },
  {
    provider: "aliyun",
    model: "wan3.0-video-prime",
    name: "Wan 3.0 Prime",
    min_segment_sec: 2,
    max_segment_sec: 30,
    max_reference_images: 10,
    first_last_frame: !0,
    speed_tier: null,
    strengths: {
      zh: ["\u5355\u6BB5 2\u201330 \u79D2", "\u652F\u6301\u9996\u5E27/\u5C3E\u5E27\u4E0E\u53C2\u8003\u56FE\uFF08\u56FE\u7247\u226410\u3001\u89C6\u9891\u22645\u3001\u97F3\u9891\u22645\uFF09", "Wan 3.0 \u7684 prime \u578B\u53F7"],
      en: ["2\u201330 s per segment", "First/last frame and reference images (\u226410 images, \u22645 videos, \u22645 audio clips)", "Prime variant of Wan 3.0"]
    },
    notes: {
      zh: "prime \u4E0E\u6807\u51C6\u7248\u7684\u753B\u8D28/\u901F\u5EA6/\u4EF7\u683C\u5DEE\u5F02\u672A\u5728\u672C\u9879\u76EE\u5185\u6838\u5B9E\uFF0C\u4EE5\u5B98\u65B9\u8BF4\u660E\u4E3A\u51C6\u3002",
      en: "Quality/speed/price differences between prime and the standard model are not verified in this app; see official documentation."
    }
  }
], norm = (s) => (s || "").trim().toLowerCase();
function findCatalogModel(provider2, model) {
  return VIDEO_MODEL_CATALOG.find((c10) => c10.provider === norm(provider2) && norm(c10.model) === norm(model)) || null;
}
function parseModels(raw2) {
  if (!raw2) return [];
  try {
    let v10 = JSON.parse(raw2);
    return Array.isArray(v10) ? v10.map(String).filter(Boolean) : [];
  } catch {
    return raw2.split(",").map((s) => s.trim()).filter(Boolean);
  }
}
function fromCapability(c10, lang) {
  return {
    segment_sec: c10 ? { min: c10.min_segment_sec, max: c10.max_segment_sec } : null,
    max_reference_images: c10?.max_reference_images ?? null,
    first_last_frame: c10 ? c10.first_last_frame : null,
    speed_tier: c10?.speed_tier ?? null,
    strengths: c10 ? c10.strengths[lang] : []
  };
}
function listVideoModelCandidates(lang = "zh") {
  let locked = isProviderLocked();
  if (locked && !isLoggedIn()) return [];
  let configs = db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.serviceType, "video")).all().filter((c10) => c10.isActive !== !1 && (!locked || isPlatformConfigSettings(c10.settings) && norm(c10.provider) === "fluxgate" && parsePlatformClientKind(c10.settings, "video", c10.provider) !== null)).sort((a, b) => (b.priority || 0) - (a.priority || 0) || a.id - b.id), out2 = [], seen = /* @__PURE__ */ new Set();
  for (let cfg of configs) {
    let priceMeta = null;
    try {
      priceMeta = cfg.settings ? JSON.parse(cfg.settings)?.price : null;
    } catch {
      priceMeta = null;
    }
    for (let model of parseModels(cfg.model)) {
      let key = `${norm(cfg.provider)}|${norm(model)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      let cap = findCatalogModel(cfg.provider || "", model), minSec = Number(priceMeta?.min_seconds), maxSec = Number(priceMeta?.max_seconds), maxRefs = Number(priceMeta?.max_refs);
      out2.push({
        provider: norm(cfg.provider),
        model,
        name: locked ? cfg.name || cap?.name || model : cap?.name || model,
        configured: !0,
        config_id: cfg.id,
        config_name: cfg.name,
        ...cap ? fromCapability(cap, lang) : {
          segment_sec: Number.isFinite(minSec) && Number.isFinite(maxSec) ? { min: minSec, max: maxSec } : null,
          max_reference_images: Number.isFinite(maxRefs) ? maxRefs : null,
          first_last_frame: null,
          speed_tier: null,
          strengths: []
        },
        notes: cap ? cap.notes[lang] : locked ? tr4(lang, "\u5E73\u53F0\u89C6\u9891\u751F\u6210\u6A21\u578B\uFF0C\u6309\u5B9E\u9645\u7528\u91CF\u4ECE\u8D26\u6237\u4F59\u989D\u7ED3\u7B97\u3002", "Platform video generation model billed from account balance.") : tr4(lang, "\u5185\u7F6E\u7279\u6027\u8868\u91CC\u6CA1\u6709\u8FD9\u4E2A\u6A21\u578B\uFF0C\u80FD\u529B\u672A\u77E5", "Not in the built-in capability table; capabilities unknown")
      });
    }
  }
  if (!locked)
    for (let cap of VIDEO_MODEL_CATALOG) {
      let key = `${cap.provider}|${norm(cap.model)}`;
      seen.has(key) || out2.push({
        provider: cap.provider,
        model: cap.model,
        name: cap.name,
        configured: !1,
        config_id: null,
        config_name: null,
        ...fromCapability(cap, lang),
        notes: `${cap.notes[lang]}${tr4(lang, "\uFF08\u5C1A\u672A\u5728\u8BBE\u7F6E\u9875\u6DFB\u52A0\u6B64\u6A21\u578B\uFF09", " (not configured in Settings yet)")}`
      });
    }
  return out2;
}
function validateVideoModelRecommendations(input2, candidates, lang = "zh") {
  let errors = [], list = Array.isArray(input2) ? input2 : [];
  (list.length < 1 || list.length > 3) && errors.push(tr4(lang, `\u9700\u8981\u63A8\u8350 1\u20133 \u4E2A\u89C6\u9891\u6A21\u578B\uFF08\u6536\u5230 ${list.length} \u4E2A\uFF09`, `Recommend 1\u20133 video models (got ${list.length})`));
  let seen = /* @__PURE__ */ new Set(), resolved = [];
  for (let item of list) {
    let key = `${norm(item?.provider)}|${norm(item?.model)}`, candidate = candidates.find((c10) => `${norm(c10.provider)}|${norm(c10.model)}` === key);
    if (!candidate) {
      errors.push(tr4(
        lang,
        `\u89C6\u9891\u6A21\u578B ${item?.provider}/${item?.model} \u4E0D\u5728 video_model_candidates \u91CC\uFF0Cprovider \u4E0E model \u5FC5\u987B\u7167\u6284\u5019\u9009`,
        `Video model ${item?.provider}/${item?.model} is not in video_model_candidates; copy provider and model exactly`
      ));
      continue;
    }
    if (seen.has(key)) {
      errors.push(tr4(lang, `\u89C6\u9891\u6A21\u578B ${item.model} \u91CD\u590D`, `Video model ${item.model} appears twice`));
      continue;
    }
    seen.add(key);
    let score = Number(item?.score);
    (!Number.isFinite(score) || score <= 0) && errors.push(tr4(lang, `\u89C6\u9891\u6A21\u578B ${item.model} \u7684 score \u5FC5\u987B\u662F\u6B63\u6570`, `Video model ${item.model}: score must be a positive number`));
    let reason = String(item?.reason || "").trim();
    reason || errors.push(tr4(lang, `\u89C6\u9891\u6A21\u578B ${item.model} \u7F3A\u5C11 reason`, `Video model ${item.model}: reason is required`)), resolved.push({ candidate, score, reason });
  }
  if (errors.length) return { ok: !1, errors, items: [] };
  let scores = largestRemainder(resolved.map((r) => r.score), 100), items = resolved.map((r, i) => ({
    provider: r.candidate.provider,
    model: r.candidate.model,
    config_id: r.candidate.config_id,
    configured: r.candidate.configured,
    score: scores[i],
    reason: r.reason
  })).sort((a, b) => b.score - a.score);
  return { ok: !0, errors: [], items };
}
function saveVideoModelRecommendations(dramaId, items) {
  let ts2 = now();
  db.transaction((tx) => {
    tx.delete(schema_exports.dramaModelRecommendations).where(and(eq(schema_exports.dramaModelRecommendations.dramaId, dramaId), eq(schema_exports.dramaModelRecommendations.kind, "video"))).run();
    for (let it of items)
      tx.insert(schema_exports.dramaModelRecommendations).values({
        dramaId,
        kind: "video",
        configId: it.config_id,
        provider: it.provider,
        model: it.model,
        configured: it.configured,
        score: it.score,
        reason: it.reason,
        createdAt: ts2
      }).run();
  });
}
function listVideoModelRecommendations(dramaId, lang = "zh") {
  let rows = db.select().from(schema_exports.dramaModelRecommendations).where(and(eq(schema_exports.dramaModelRecommendations.dramaId, dramaId), eq(schema_exports.dramaModelRecommendations.kind, "video"))).all().sort((a, b) => b.score - a.score || a.id - b.id), candidates = listVideoModelCandidates(lang);
  return {
    created_at: rows[0]?.createdAt || null,
    items: rows.map((r) => {
      let live = candidates.find((c10) => norm(c10.provider) === norm(r.provider) && norm(c10.model) === norm(r.model)), cap = findCatalogModel(r.provider, r.model);
      return {
        provider: r.provider,
        model: r.model,
        name: live?.name || cap?.name || r.model,
        score: r.score,
        reason: r.reason || "",
        configured_at_plan_time: !!r.configured,
        configured: !!live?.configured,
        config_id: live?.configured ? live.config_id : null,
        config_name: live?.configured ? live.config_name : null,
        capability: cap ? {
          segment_sec: { min: cap.min_segment_sec, max: cap.max_segment_sec },
          max_reference_images: cap.max_reference_images,
          first_last_frame: cap.first_last_frame,
          speed_tier: cap.speed_tier,
          strengths: cap.strengths[lang],
          notes: cap.notes[lang]
        } : null
      };
    })
  };
}

export { VIDEO_MODEL_CATALOG, findCatalogModel, fromCapability, listVideoModelCandidates, listVideoModelRecommendations, norm, parseModels, saveVideoModelRecommendations, tr4, validateVideoModelRecommendations };
