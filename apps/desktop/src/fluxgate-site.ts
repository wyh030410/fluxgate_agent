import { BUILD_KIND, siteOrigin } from "../../backend/src/workbench/contracts/site-origin";

const FLUXGATE_SITE_ORIGIN = siteOrigin(process.env.FLUXGATE_SITE_ORIGIN);
const FLUXGATE_SITE_HOST = new URL(FLUXGATE_SITE_ORIGIN).hostname;

export { BUILD_KIND, FLUXGATE_SITE_HOST, FLUXGATE_SITE_ORIGIN };
