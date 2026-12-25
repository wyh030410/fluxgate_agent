import { MonitorIcon, SmartphoneIcon, TabletIcon, UnfoldHorizontalIcon } from "lucide-vue-next";

/** The page widths above a page; `null` is the width of the panel. The sizes themselves belong to the desktop side. */
export const PAGE_SIZES = [
  { id: 'fit', size: null, icon: UnfoldHorizontalIcon },
  { id: 'phone', size: 'phone', icon: SmartphoneIcon },
  { id: 'tablet', size: 'tablet', icon: TabletIcon },
  { id: 'desktop', size: 'desktop', icon: MonitorIcon }
];
/** The one in use; none for a size that Claude chose. */
export const sizeIdOf = viewport => viewport ? viewport.preset ?? null : 'fit';

const LOCAL = /^(localhost|.+\.localhost|127(\.\d{1,3}){3}|\[::1\])$/i;
/** 'crashed', 'noServer' (nothing answers on this computer) or 'failed'. */
export function problemOf(tab) {
  if (tab.crashed) return 'crashed';
  let host = '';
  try {
    host = new URL(tab.url).hostname;
  } catch {}
  return LOCAL.test(host) && /ERR_CONNECTION_(REFUSED|RESET|TIMED_OUT)|ERR_EMPTY_RESPONSE/.test(tab.error?.description ?? '') ? 'noServer' : 'failed';
}
