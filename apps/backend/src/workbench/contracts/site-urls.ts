// The Fluxgate site (sub2api). Pages opened from the UI are listed in tools/media-retire/site-edits.json.
const FLUXGATE_SITE_ORIGIN: string = (process.env.FLUXGATE_SITE_ORIGIN?.trim() || "https://fluxgate.tech").replace(/\/+$/, "");
const FLUXGATE_SITE_HOST: string = new URL(FLUXGATE_SITE_ORIGIN).host;
const FLUXGATE_VOICE_URL = `${FLUXGATE_SITE_ORIGIN}/v1/audio/transcriptions`;
const FLUXGATE_TOOLS_DOWNLOAD_BASE = `${FLUXGATE_SITE_ORIGIN}/downloads/fluxgate-agent/tools/`;

export { FLUXGATE_SITE_HOST, FLUXGATE_SITE_ORIGIN, FLUXGATE_TOOLS_DOWNLOAD_BASE, FLUXGATE_VOICE_URL };
