// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { FLUXGATE_VOICE_URL } from "./site-urls";

let VOICE_GATEWAY_URL, VOICE_AUDIO_MAX_BYTES, VOICE_RECOGNITION_TIMEOUT_MS, VOICE_PROVIDER;

    VOICE_GATEWAY_URL = FLUXGATE_VOICE_URL, VOICE_AUDIO_MAX_BYTES = 20 * 1024 * 1024, VOICE_RECOGNITION_TIMEOUT_MS = 3e4, VOICE_PROVIDER = {
      fluxgateGateway: "fluxgate_gateway",
      windowsOffline: "windows_offline"
    };

export { VOICE_AUDIO_MAX_BYTES, VOICE_GATEWAY_URL, VOICE_PROVIDER, VOICE_RECOGNITION_TIMEOUT_MS };
