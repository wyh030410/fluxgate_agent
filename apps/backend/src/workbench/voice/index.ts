// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { VOICE_AUDIO_MAX_BYTES, VOICE_GATEWAY_URL, VOICE_PROVIDER, VOICE_RECOGNITION_TIMEOUT_MS } from "../contracts/voice";

import { spawn as spawn9 } from "node:child_process";
import { fileURLToPath as fileURLToPath7 } from "node:url";
import { win32 as win322 } from "node:path";
function validateWav(audio) {
  if (!(audio instanceof Uint8Array) || audio.byteLength < 46)
    throw new VoiceRecognitionError("VOICE_AUDIO_INVALID");
  if (audio.byteLength > VOICE_AUDIO_MAX_BYTES) throw new VoiceRecognitionError("VOICE_AUDIO_TOO_LARGE");
  let bytes = Buffer.from(audio.buffer, audio.byteOffset, audio.byteLength);
  if (bytes.toString("ascii", 0, 4) !== "RIFF" || bytes.toString("ascii", 8, 12) !== "WAVE" || bytes.toString("ascii", 12, 16) !== "fmt " || bytes.readUInt32LE(16) !== 16 || bytes.readUInt16LE(20) !== 1 || bytes.readUInt16LE(22) !== 1 || bytes.readUInt32LE(24) !== 16e3 || bytes.readUInt32LE(28) !== 32e3 || bytes.readUInt16LE(32) !== 2 || bytes.readUInt16LE(34) !== 16 || bytes.toString("ascii", 36, 40) !== "data" || bytes.readUInt32LE(4) !== bytes.length - 8 || bytes.readUInt32LE(40) !== bytes.length - 44 || (bytes.length - 44) % 2 !== 0) throw new VoiceRecognitionError("VOICE_AUDIO_INVALID");
}
function abortError(signal) {
  return signal.reason instanceof VoiceRecognitionError ? signal.reason : new VoiceRecognitionError("VOICE_CANCELLED");
}
async function withAbort(operation, signal) {
  if (signal.aborted) throw abortError(signal);
  let onAbort = () => {
  }, aborted2 = new Promise((_resolve, reject3) => {
    onAbort = () => reject3(abortError(signal)), signal.addEventListener("abort", onAbort, { once: !0 });
  });
  try {
    return await Promise.race([Promise.resolve().then(() => {
      if (signal.aborted) throw abortError(signal);
      return operation();
    }), aborted2]);
  } finally {
    signal.removeEventListener("abort", onAbort);
  }
}
function createFluxgateGatewayRecognizer(options4) {
  let fetchImpl = options4.fetchImpl ?? fetch;
  return {
    async recognize(audio, signal) {
      let key = await withAbort(async () => options4.getWorkbenchKey(), signal);
      if (typeof key != "string" || !key.trim())
        throw new VoiceRecognitionError("VOICE_PROVIDER_UNAVAILABLE");
      if (signal.aborted) throw abortError(signal);
      let form = new FormData();
      form.set("model", "whisper-1"), form.set("file", new Blob([Buffer.from(audio)], { type: "audio/wav" }), "recording.wav");
      try {
        let response = await fetchImpl(VOICE_GATEWAY_URL, {
          method: "POST",
          headers: { Authorization: `Bearer ${key}` },
          body: form,
          signal,
          redirect: "error",
          credentials: "omit"
        });
        if (!response.ok || !response.body)
          throw await response.body?.cancel().catch(() => {
          }), new VoiceRecognitionError("VOICE_SERVICE_FAILED");
        let reader = response.body.getReader(), decoder2 = new TextDecoder(), body6 = "", size2 = 0;
        try {
          for (; ; ) {
            let chunk2 = await reader.read();
            if (chunk2.done) break;
            if (size2 += chunk2.value.byteLength, size2 > 64 * 1024) throw new VoiceRecognitionError("VOICE_SERVICE_FAILED");
            body6 += decoder2.decode(chunk2.value, { stream: !0 });
          }
          body6 += decoder2.decode();
          let parsed = JSON.parse(body6);
          if (!parsed || typeof parsed != "object" || !("text" in parsed) || typeof parsed.text != "string" || !parsed.text.trim())
            throw new VoiceRecognitionError("VOICE_SERVICE_FAILED");
          return parsed.text;
        } finally {
          await reader.cancel().catch(() => {
          }), reader.releaseLock();
        }
      } finally {
        form.delete("file");
      }
    }
  };
}
async function runWindowsSpeechRecognizer(audio, { signal, timeoutMs, scriptPath }) {
  if (signal.aborted) throw abortError(signal);
  let resolvedScriptPath = scriptPath ?? fileURLToPath7(new URL("./recognize-windows.ps1", import.meta.url)), systemRoot3 = process.env.SystemRoot ?? process.env.SYSTEMROOT ?? "C:\\Windows", powershellPath2 = win322.join(systemRoot3, "System32", "WindowsPowerShell", "v1.0", "powershell.exe"), allowedEnvironment = /* @__PURE__ */ new Set([
    "SYSTEMROOT",
    "WINDIR",
    "SYSTEMDRIVE",
    "USERPROFILE",
    "APPDATA",
    "LOCALAPPDATA",
    "PROGRAMDATA",
    "TEMP",
    "TMP",
    "COMSPEC"
  ]), environment = Object.fromEntries(Object.entries(process.env).filter(([name40]) => allowedEnvironment.has(name40.toUpperCase())));
  return new Promise((resolve10, reject3) => {
    let settled = !1, stdout = "", child = spawn9(powershellPath2, [...WINDOWS_RECOGNIZER_ARGUMENTS, resolvedScriptPath], {
      windowsHide: !0,
      shell: !1,
      stdio: ["pipe", "pipe", "ignore"],
      env: environment
    }), finish = (error48, result2 = "") => {
      settled || (settled = !0, clearTimeout(timer), signal.removeEventListener("abort", onAbort), stdout = "", error48 ? reject3(error48) : resolve10(result2));
    }, stop = (error48) => {
      child.stdin.destroy(), child.kill(), finish(error48);
    }, onAbort = () => stop(abortError(signal)), timer = setTimeout(() => stop(new VoiceRecognitionError("VOICE_TIMEOUT")), timeoutMs);
    if (child.on("error", () => finish(new VoiceRecognitionError("VOICE_PROVIDER_UNAVAILABLE"))), child.stdin.on("error", () => stop(new VoiceRecognitionError("VOICE_SERVICE_FAILED"))), child.stdout.setEncoding("utf8"), child.stdout.on("data", (chunk2) => {
      if (!settled) {
        if (stdout.length + chunk2.length > 64 * 1024) {
          stop(new VoiceRecognitionError("VOICE_SERVICE_FAILED"));
          return;
        }
        stdout += chunk2;
      }
    }), child.on("close", () => {
      if (!settled)
        try {
          let parsed = JSON.parse(stdout.replace(/^\uFEFF/, "").trim());
          parsed.error === "zh_recognition_pack_missing" ? finish(new VoiceRecognitionError("VOICE_LANGUAGE_UNAVAILABLE")) : parsed.error === "speech_unavailable" ? finish(new VoiceRecognitionError("VOICE_PROVIDER_UNAVAILABLE")) : parsed.ok !== !0 || typeof parsed.text != "string" || !parsed.text.trim() ? finish(new VoiceRecognitionError("VOICE_SERVICE_FAILED")) : finish(void 0, parsed.text);
        } catch {
          finish(new VoiceRecognitionError("VOICE_SERVICE_FAILED"));
        }
    }), signal.addEventListener("abort", onAbort, { once: !0 }), signal.aborted) {
      onAbort();
      return;
    }
    child.stdin.end(Buffer.from(audio.buffer, audio.byteOffset, audio.byteLength).toString("base64"), "ascii");
  });
}
function createWindowsOfflineRecognizer(options4) {
  return {
    async recognize(audio, signal) {
      if ((options4.platform ?? process.platform) !== "win32")
        throw new VoiceRecognitionError("VOICE_PROVIDER_UNAVAILABLE");
      return (options4.runWindowsRecognizer ?? runWindowsSpeechRecognizer)(audio, {
        signal,
        timeoutMs: options4.timeoutMs ?? VOICE_RECOGNITION_TIMEOUT_MS,
        scriptPath: options4.windowsScriptPath
      });
    }
  };
}
function createVoiceRecognitionService(options4) {
  let recognizers = {
    fluxgate_gateway: options4.recognizers?.fluxgate_gateway ?? createFluxgateGatewayRecognizer(options4),
    windows_offline: options4.recognizers?.windows_offline ?? createWindowsOfflineRecognizer(options4)
  }, timeoutMs = options4.timeoutMs ?? VOICE_RECOGNITION_TIMEOUT_MS;
  return {
    async recognize(request) {
      let timer;
      try {
        if (request.signal?.aborted) throw new VoiceRecognitionError("VOICE_CANCELLED");
        if (validateWav(request.audio), !Object.hasOwn(recognizers, request.provider))
          throw new VoiceRecognitionError("VOICE_PROVIDER_UNAVAILABLE");
        if (request.provider === VOICE_PROVIDER.fluxgateGateway && request.remoteConfirmed !== !0)
          throw new VoiceRecognitionError("VOICE_CONSENT_REQUIRED");
        let timeout = new AbortController();
        timer = setTimeout(() => timeout.abort(new VoiceRecognitionError("VOICE_TIMEOUT")), timeoutMs);
        let signal = request.signal ? AbortSignal.any([request.signal, timeout.signal]) : timeout.signal, text9 = await withAbort(() => recognizers[request.provider].recognize(request.audio, signal), signal);
        if (signal.aborted) throw abortError(signal);
        if (typeof text9 != "string" || !text9.trim() || text9.length > 32e3)
          throw new VoiceRecognitionError("VOICE_SERVICE_FAILED");
        return text9;
      } catch (error48) {
        throw request.signal?.aborted ? new VoiceRecognitionError("VOICE_CANCELLED") : error48 instanceof VoiceRecognitionError ? error48 : new VoiceRecognitionError("VOICE_SERVICE_FAILED");
      } finally {
        clearTimeout(timer), request.audio?.fill(0);
      }
    }
  };
}
let VoiceRecognitionError, WINDOWS_RECOGNIZER_ARGUMENTS;


    VoiceRecognitionError = class extends Error {
      constructor(code) {
        super(code);
        this.code = code;
        this.name = "VoiceRecognitionError";
      }
      code;
    };
    WINDOWS_RECOGNIZER_ARGUMENTS = ["-NoProfile", "-NonInteractive", "-File"];

export { VoiceRecognitionError, WINDOWS_RECOGNIZER_ARGUMENTS, abortError, createFluxgateGatewayRecognizer, createVoiceRecognitionService, createWindowsOfflineRecognizer, runWindowsSpeechRecognizer, validateWav, withAbort };
