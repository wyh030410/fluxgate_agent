// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { and, eq, isNull } from "drizzle-orm";

var voiceToken = /#[^\s#@，。！？；、：,.!?;:「」“”"'（）()[\]{}<>]{1,100}/u;
function resolveVoiceMentions(prompt, characters2, existingAudio = []) {
  let audioUrls = [...new Set(existingAudio.map((url2) => url2.trim()))], names = [...new Set(characters2.map((c10) => c10.name).filter(Boolean))].sort((a, b) => b.length - a.length), hasVoiceReferences = !1, result2 = "";
  for (let pos = 0; pos < prompt.length; ) {
    if (prompt[pos] !== "#") {
      result2 += prompt[pos++];
      continue;
    }
    let tail2 = prompt.slice(pos), name40 = names.find((name41) => tail2.startsWith(`#${name41}`));
    if (name40 === void 0) {
      let unknown2 = tail2.match(voiceToken);
      if (unknown2?.index === 0 && !/^#\d+$/.test(unknown2[0])) throw new Error(`\u97F3\u8272\u5F15\u7528\u300C${unknown2[0]}\u300D\u65E0\u6548\uFF0C\u8BF7\u9009\u62E9\u5F53\u524D\u5206\u955C\u5DF2\u7ED1\u5B9A\u89D2\u8272\u7684\u97F3\u8272`);
      result2 += prompt[pos++];
      continue;
    }
    let matches = characters2.filter((c10) => c10.name === name40 && c10.bound !== !1);
    if (!matches.length) throw new Error(`\u97F3\u8272\u5F15\u7528\u300C#${name40}\u300D\u65E0\u6548\uFF0C\u8BE5\u89D2\u8272\u672A\u7ED1\u5B9A\u5230\u5F53\u524D\u5206\u955C`);
    if (matches.length > 1) throw new Error(`\u5F53\u524D\u5206\u955C\u5B58\u5728\u540C\u540D\u89D2\u8272\u300C${name40}\u300D\uFF0C\u8BF7\u5148\u4FEE\u6539\u89D2\u8272\u540D\u79F0\u518D\u5F15\u7528\u97F3\u8272`);
    let url2 = matches[0].voiceAudioUrl?.trim();
    if (!url2) throw new Error(`\u89D2\u8272\u300C${name40}\u300D\u5C1A\u672A\u4E0A\u4F20\u97F3\u8272\u6216\u97F3\u8272\u5DF2\u79FB\u9664\uFF0C\u8BF7\u91CD\u65B0\u4E0A\u4F20\u540E\u751F\u6210`);
    let index = audioUrls.indexOf(url2);
    index < 0 && (index = audioUrls.length, audioUrls.push(url2)), hasVoiceReferences = !0, result2 += `${name40}\uFF08\u97F3\u8272\u53C2\u8003\u97F3\u9891${index + 1}\uFF09`, pos += name40.length + 1, prompt.slice(pos).startsWith("\u97F3\u8272") && (pos += 2);
  }
  return { prompt: result2, audioUrls, hasVoiceReferences };
}
async function resolveStoryboardVoiceReferences(prompt, storyboardId, existingAudio) {
  if (!prompt.includes("#")) return { prompt, audioUrls: existingAudio, hasVoiceReferences: !1 };
  if (!storyboardId) {
    if ([...prompt.matchAll(new RegExp(voiceToken, "gu"))].some((match2) => !/^#\d+$/.test(match2[0]))) throw new Error("\u5F15\u7528\u89D2\u8272\u97F3\u8272\u65F6\u5FC5\u987B\u6307\u5B9A\u5F53\u524D\u5206\u955C");
    return { prompt, audioUrls: existingAudio, hasVoiceReferences: !1 };
  }
  let characters2 = await db.select({ name: schema_exports.characters.name, voiceAudioUrl: schema_exports.characters.voiceAudioUrl, boundId: schema_exports.storyboardCharacters.characterId }).from(schema_exports.storyboards).innerJoin(schema_exports.episodes, eq(schema_exports.storyboards.episodeId, schema_exports.episodes.id)).innerJoin(schema_exports.characters, eq(schema_exports.characters.dramaId, schema_exports.episodes.dramaId)).leftJoin(schema_exports.storyboardCharacters, and(eq(schema_exports.storyboardCharacters.storyboardId, schema_exports.storyboards.id), eq(schema_exports.storyboardCharacters.characterId, schema_exports.characters.id))).where(and(eq(schema_exports.storyboards.id, storyboardId), isNull(schema_exports.storyboards.deletedAt), isNull(schema_exports.episodes.deletedAt), isNull(schema_exports.characters.deletedAt)));
  return resolveVoiceMentions(prompt, characters2.map((c10) => ({ ...c10, bound: c10.boundId !== null })), existingAudio);
}

export { resolveStoryboardVoiceReferences, resolveVoiceMentions, voiceToken };
