// The proxy the operating system uses, for the backend's requests. Chromium's resolver knows the Windows and macOS
// settings and evaluates PAC files; the backend process has no such resolver. Only the answer ("PROXY host:port",
// never a password) is handed over, and it is not written to the log.
export const SYSTEM_PROXY_CHANNEL = "workbench.proxy";
const GENERAL_URL = "https://api.anthropic.com/";
const CHECK_EVERY_MS = 30_000;
const FIRST_ANSWER_MS = 3_000;

export interface SystemProxy { gateway: string; general: string }
export interface SystemProxyOptions {
  resolveProxy: (url: string) => Promise<string>;
  gatewayUrl: string;
  /** Called for each answer that differs from the last one. */
  onChange: (proxy: SystemProxy) => void;
  log: (line: string) => void;
  setTimer?: (fn: () => void, ms: number) => { unref?: () => void };
}

export function createSystemProxy(opts: SystemProxyOptions) {
  let last: SystemProxy | null = null, checking: Promise<void> | null = null, failed = false;
  const check = () => (checking ??= (async () => {
    try {
      const [gateway, general] = await Promise.all([opts.resolveProxy(opts.gatewayUrl), opts.resolveProxy(GENERAL_URL)]);
      failed = false;
      if (last?.gateway === gateway && last.general === general) return;
      last = { gateway, general };
      opts.log(`system proxy: gateway ${/^\s*DIRECT/i.test(gateway) ? "direct" : "through a proxy"}`);
      opts.onChange(last);
    } catch (err) {
      if (!failed) opts.log(`system proxy: not resolved: ${(err as Error)?.message ?? err}`);
      failed = true;
    } finally {
      checking = null;
    }
  })());
  return {
    /** The last answer, for a backend that starts now. */
    current: () => last,
    check,
    /** First answer; waits a moment at most, because a PAC file can be slow to arrive. */
    async start() {
      const again = () => {
        const timer: any = (opts.setTimer ?? setTimeout)(() => void check().finally(again), CHECK_EVERY_MS);
        timer?.unref?.();
      };
      again();
      await Promise.race([check(), new Promise<void>((resolve) => { setTimeout(resolve, FIRST_ANSWER_MS).unref?.(); })]);
    }
  };
}
