// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AliyunWanVideoAdapter } from "./aliyun-wan-video";
import { GeminiImageAdapter } from "./gemini-image";
import { MiniMaxVideoAdapter } from "./minimax-video";
import { MuseImageAdapter, MuseVideoAdapter } from "./muse";
import { OpenAIImageAdapter } from "./openai-image";
import { FluxgateMediaImageAdapter, FluxgateMediaVideoAdapter } from "./fluxgate-media";
import { VolcEngineImageAdapter } from "./volcengine-image";
import { VolcEngineVideoAdapter } from "./volcengine-video";
import { isProviderLocked } from "../../utils/provider-lock";
import { assertMediaCreationEnabled } from "../media-retired";

var imageAdapters = {
  openai: new OpenAIImageAdapter(),
  gemini: new GeminiImageAdapter(),
  volcengine: new VolcEngineImageAdapter(),
  muse: new MuseImageAdapter(),
  fluxgate: new FluxgateMediaImageAdapter()
}, videoAdapters = {
  volcengine: new VolcEngineVideoAdapter(),
  minimax: new MiniMaxVideoAdapter(),
  aliyun: new AliyunWanVideoAdapter(),
  muse: new MuseVideoAdapter(),
  fluxgate: new FluxgateMediaVideoAdapter()
};
function getImageAdapter(provider2) {
  assertMediaCreationEnabled(); // media creation is retired: no adapter may reach an image/video provider
  let key = (provider2 || "").toLowerCase();
  if (isProviderLocked() && key !== "fluxgate")
    throw new Error(`Provider locked: unsupported image provider ${provider2}`);
  let adapter = imageAdapters[key];
  if (!adapter) throw new Error(`Unsupported image provider: ${provider2}`);
  return adapter;
}
function getVideoAdapter(provider2) {
  assertMediaCreationEnabled(); // media creation is retired: no adapter may reach an image/video provider
  let key = (provider2 || "").toLowerCase();
  if (isProviderLocked() && key !== "fluxgate")
    throw new Error(`Provider locked: unsupported video provider ${provider2}`);
  let adapter = videoAdapters[key];
  if (!adapter) throw new Error(`Unsupported video provider: ${provider2}`);
  return adapter;
}

export { getImageAdapter, getVideoAdapter, imageAdapters, videoAdapters };
