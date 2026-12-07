// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
var instructions = {
  zh: `## \u89C6\u9891\u63D0\u793A\u8BCD\u4E2D\u7684\u89D2\u8272\u97F3\u8272\u5F15\u7528
- read_storyboard_context \u7684\u89D2\u8272\u63D0\u4F9B has_voice \u4E0E voice_reference\uFF1B\u5DF2\u6709\u5206\u955C\u63D0\u4F9B available_voice_references\u3002\u53EA\u6709 has_voice \u4E3A true \u7684\u89D2\u8272\u624D\u6709\u53EF\u7528\u97F3\u8272\u3002
- \u4E3A\u67D0\u4E2A\u5206\u955C\u751F\u6210\u6216\u91CD\u5199 video_prompt \u65F6\uFF0C\u53EA\u4F7F\u7528\u8BE5\u5206\u955C available_voice_references \u4E2D\u7684\u97F3\u8272\uFF1B\u9996\u6B21\u62C6\u5206\u65F6\uFF0C\u53EA\u4F7F\u7528\u672C\u6BB5 character_ids \u5BF9\u5E94\u89D2\u8272\u7684 voice_reference\u3002
- \u5148\u4ECE description \u7684\u53F0\u8BCD\u786E\u5B9A\u8BF4\u8BDD\u89D2\u8272\u3002\u753B\u9762\u52A8\u4F5C\u4F7F\u7528 @\u89D2\u8272\u540D\uFF1B\u6709\u53F0\u8BCD\u4E14\u6709\u53EF\u7528\u97F3\u8272\u65F6\uFF0C\u5728\u5BF9\u5E94\u5BF9\u767D\u7684\u8BF4\u8BDD\u4EBA\u4F4D\u7F6E\u76F4\u63A5\u4F7F\u7528 #\u89D2\u8272\u540D\uFF0C\u7D27\u63A5\u8BED\u6C14\u3001\u53D1\u58F0\u52A8\u4F5C\u4E0E\u53F0\u8BCD\u3002\u4F8B\u5982\uFF1A0-3\u79D2\uFF1A@\u6797\u5C0F\u96E8\u62AC\u5934\uFF0C#\u6797\u5C0F\u96E8\u8F7B\u58F0\u8BF4\uFF1A\u300C\u65E9\u4E0A\u597D\u3002\u300D
- \u97F3\u8272\u5F15\u7528\u5FC5\u987B\u4E0E\u5BF9\u767D\u5199\u5728\u540C\u4E00\u4E2A\u65F6\u95F4\u6BB5\u5185\uFF0C\u4E0D\u65B0\u589E\u72EC\u7ACB\u7684\u300C\u97F3\u8272\uFF1A\u300D\u4FE1\u606F\u5934\u3002\u6BCF\u6B21\u5BF9\u767D\u90FD\u660E\u786E\u6807\u51FA\u81EA\u5DF1\u7684 #\u8BF4\u8BDD\u4EBA\uFF1B\u591A\u4EBA\u5BF9\u8BDD\u9010\u53E5\u5BF9\u5E94\uFF0C\u4E0D\u80FD\u628A\u6240\u6709\u97F3\u8272\u96C6\u4E2D\u5217\u5728\u5F00\u5934\u3002
- \u76F4\u63A5\u590D\u5236 voice_reference \u7684\u5B8C\u6574\u503C\uFF08\u5982 #\u6797\u5C0F\u96E8\uFF09\uFF0C\u7981\u6B62\u6539\u540D\u3001\u7F29\u5199\u3001\u7FFB\u8BD1\u6216\u8FFD\u52A0\u201C\u97F3\u8272\u201D\u540E\u7F00\u3002@\u89D2\u8272\u540D\u5F15\u7528\u5F62\u8C61\uFF0C#\u89D2\u8272\u540D\u5F15\u7528\u97F3\u8272\uFF0C\u4E24\u8005\u5206\u522B\u653E\u5728\u753B\u9762\u52A8\u4F5C\u4E0E\u53D1\u58F0\u4F4D\u7F6E\u3002
- \u6CA1\u6709\u4E0A\u4F20\u97F3\u8272\u7684\u89D2\u8272\u3001\u672A\u7ED1\u5B9A\u89D2\u8272\u3001\u5DF2\u79FB\u9664\u97F3\u8272\u548C\u4E0D\u8BF4\u8BDD\u7684\u89D2\u8272\uFF0C\u4E0D\u6DFB\u52A0 # \u5F15\u7528\u3002\u65C1\u767D\u53EA\u6709\u660E\u786E\u5BF9\u5E94\u67D0\u4E2A\u5DF2\u7ED1\u5B9A\u3001\u5DF2\u6709\u97F3\u8272\u7684\u89D2\u8272\u65F6\u624D\u53EF\u5F15\u7528\uFF0C\u4E0D\u501F\u7528\u5176\u4ED6\u89D2\u8272\u7684\u97F3\u8272\u3002
- \u97F3\u9891\u4EC5\u7528\u4E8E\u53C2\u8003\u97F3\u8272\uFF0C\u53F0\u8BCD\u5185\u5BB9\u4E0E\u8BF4\u8BDD\u65F6\u673A\u9075\u5FAA description\uFF1B\u4E0D\u8981\u4E3A\u4E86\u4F7F\u7528\u97F3\u8272\u65B0\u589E\u53F0\u8BCD\u3001\u4EBA\u7269\u6216\u955C\u5934\u3002
- \u4FDD\u5B58\u524D\u68C0\u67E5 @\u56FE\u7247\u5F15\u7528\u3001#\u97F3\u8272\u5F15\u7528\u548C\u8BF4\u8BDD\u89D2\u8272\u7684\u5BF9\u5E94\u5173\u7CFB\u3002video_prompt \u4E2D\u4FDD\u7559\u539F\u59CB #\u89D2\u8272\u540D \u6807\u7B7E\uFF0C\u4E0D\u5199\u97F3\u9891 URL\u3001Base64\u3001\u97F3\u98911 \u7B49\u4E0A\u6E38\u7F16\u53F7\uFF1B\u7F16\u53F7\u7531\u89C6\u9891\u751F\u6210\u63A5\u53E3\u81EA\u52A8\u6620\u5C04\u3002`,
  en: `## Character voice references in video_prompt
- read_storyboard_context provides has_voice and voice_reference for each character, plus available_voice_references for each existing storyboard.
- For an existing shot, use only its available_voice_references. During initial breakdown, use only voice_reference values belonging to this segment's character_ids.
- Identify speakers from description. Use @CharacterName for visual actions and #CharacterName directly as the speaker before delivery and dialogue, e.g. "0-3s: @Alex looks up; #Alex softly says: 'Good morning.'"
- Keep voice references inline with each utterance in its time segment. Do not add a separate voice header or collect all voices at the start. Mark the correct #speaker for every utterance, including repeated speakers and multi-person dialogue.
- Copy voice_reference exactly (e.g. #Alex). Do not translate, abbreviate or add a suffix. @CharacterName is the image; #CharacterName is the voice.
- Do not add # references for unbound characters, missing/removed uploads, or silent characters. Narration may use a voice only when its speaker is explicitly a bound character with that voice; never borrow another character's voice.
- Reference audio supplies timbre only: preserve the original dialogue and timing from description, and do not add dialogue, characters or shots just to use a voice.
- Before saving, check speaker/image/voice bindings. Save the original #CharacterName tokens, never audio URLs, Base64 or provider audio numbers; video generation resolves the indices.`
};
function getVoiceReferenceInstructions(agentType, language) {
  return agentType !== "prompt_generator" && agentType !== "storyboard_breaker" ? "" : language === "en" ? instructions.en : instructions.zh;
}

export { getVoiceReferenceInstructions, instructions };
