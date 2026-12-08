// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { VOICE_AUDIO_MAX_BYTES, VOICE_PROVIDER } from "../contracts/voice";
import { VoiceRecognitionError } from "./index";
import { Hono } from "hono";

var MAX_JSON_BYTES = Math.ceil(VOICE_AUDIO_MAX_BYTES / 3) * 4 + 1024;
async function readJson4(request) {
  let reader = request.body?.getReader();
  if (!reader) throw new VoiceRecognitionError("VOICE_AUDIO_INVALID");
  let chunks = [], size2 = 0, bytes;
  try {
    for (; ; ) {
      let chunk2 = await reader.read();
      if (chunk2.done) break;
      if (size2 += chunk2.value.byteLength, size2 > MAX_JSON_BYTES)
        throw chunk2.value.fill(0), new VoiceRecognitionError("VOICE_AUDIO_TOO_LARGE");
      chunks.push(chunk2.value);
    }
    bytes = Buffer.concat(chunks);
    try {
      return JSON.parse(bytes.toString("utf8"));
    } catch {
      throw new VoiceRecognitionError("VOICE_AUDIO_INVALID");
    }
  } finally {
    await reader.cancel().catch(() => {
    }), reader.releaseLock();
    for (let chunk2 of chunks) chunk2.fill(0);
    bytes?.fill(0);
  }
}
function voiceRoutes(deps) {
  let app36 = new Hono();
  return app36.post("/transcriptions", async (c10) => {
    c10.header("Cache-Control", "no-store");
    let audio;
    try {
      if (c10.req.header("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json")
        return c10.json({ ok: !1, error: { code: "VOICE_AUDIO_INVALID" } }, 415);
      let accountId = deps.accountId(), body6 = await readJson4(c10.req.raw);
      if (!body6 || typeof body6 != "object" || Array.isArray(body6))
        throw new VoiceRecognitionError("VOICE_AUDIO_INVALID");
      let fields = body6;
      if (Object.keys(fields).some((key) => !["provider", "audioBase64", "remoteConfirmed"].includes(key)) || !Object.values(VOICE_PROVIDER).includes(fields.provider) || typeof fields.audioBase64 != "string" || fields.audioBase64.length < 64 || fields.audioBase64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(fields.audioBase64) || typeof fields.remoteConfirmed != "boolean")
        throw new VoiceRecognitionError("VOICE_AUDIO_INVALID");
      audio = Buffer.from(fields.audioBase64, "base64"), fields.audioBase64 = "";
      let text9 = await deps.serviceForAccount(accountId).recognize({
        provider: fields.provider,
        audio,
        remoteConfirmed: fields.remoteConfirmed,
        signal: c10.req.raw.signal
      });
      return c10.json({ ok: !0, data: { text: text9 } });
    } catch (error48) {
      let code = error48 instanceof VoiceRecognitionError ? error48.code : "VOICE_SERVICE_FAILED", status2 = code === "VOICE_AUDIO_TOO_LARGE" ? 413 : code === "VOICE_CONSENT_REQUIRED" ? 403 : code === "VOICE_AUDIO_INVALID" ? 400 : code === "VOICE_TIMEOUT" ? 504 : 503;
      return c10.json({ ok: !1, error: { code } }, status2);
    } finally {
      audio?.fill(0);
    }
  }), app36;
}

export { MAX_JSON_BYTES, readJson4, voiceRoutes };
