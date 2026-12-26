// The language chosen in the interface, remembered for the main process: native dialogs, the tray, menus and
// notifications follow it. Before the interface has said anything, the language of the system is used.
import fs from "node:fs";
import path from "node:path";

export type UiLocale = "zh" | "en";
export const UI_LOCALE_FILE = "ui-locale.json";
export const UI_LOCALE_CHANNEL = "studio:ui-locale";

export const isUiLocale = (value: unknown): value is UiLocale => value === "zh" || value === "en";

export function createUiLocale(opts: { dir: () => string; systemLocale: () => string; log?: (line: string) => void }) {
  let current: UiLocale | null | undefined;
  const file = () => path.join(opts.dir(), UI_LOCALE_FILE);
  const read = (): UiLocale | null => {
    try {
      const value = JSON.parse(fs.readFileSync(file(), "utf8"))?.locale;
      return isUiLocale(value) ? value : null;
    } catch {
      return null;
    }
  };
  return {
    get(): UiLocale {
      if (current === undefined) current = read();
      if (current) return current;
      try {
        return opts.systemLocale().toLowerCase().startsWith("zh") ? "zh" : "en";
      } catch {
        return "zh";
      }
    },
    /** Returns whether the value was accepted. */
    set(value: unknown): boolean {
      if (!isUiLocale(value)) return false;
      if (current === undefined) current = read();
      if (value === current) return true;
      current = value;
      try {
        fs.writeFileSync(file(), JSON.stringify({ locale: value }), "utf8");
      } catch (err) {
        opts.log?.(`ui locale: not saved: ${(err as Error).message}`);
      }
      return true;
    }
  };
}
