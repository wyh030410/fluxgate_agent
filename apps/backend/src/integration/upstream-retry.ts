// Retries are deliberately limited to fetch failures and unconsumed responses.
// Callers must inspect or stream the returned response only after this resolves.
import { logTaskWarn } from "../utils/task-logger";

const RETRYABLE_STATUSES = new Set([429, 500, 502, 503, 504, 529]);
const MAX_RETRIES = 3;
const MAX_RETRY_AFTER_MS = 60_000;

function retryAfterMs(headers: Headers | { get?: (name: string) => string | null } | undefined, now = Date.now()) {
  const value = headers?.get?.("retry-after")?.trim();
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.round(seconds * 1_000);
  const date = Date.parse(value);
  return Number.isNaN(date) ? null : Math.max(0, date - now);
}

function abortableSleep(ms: number, signal?: AbortSignal) {
  if (!signal) return new Promise<void>((resolve) => setTimeout(resolve, ms));
  if (signal.aborted) return Promise.reject(signal.reason);
  const activeSignal = signal;
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(done, ms);
    const abort = () => {
      clearTimeout(timer);
      activeSignal.removeEventListener("abort", abort);
      reject(activeSignal.reason);
    };
    function done() {
      activeSignal.removeEventListener("abort", abort);
      resolve();
    }
    activeSignal.addEventListener("abort", abort, { once: true });
  });
}

type RetryOptions = {
  signal?: AbortSignal;
  scope?: string;
  now?: () => number;
  random?: () => number;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  /** Called before each backoff wait (e.g. to show a "retrying" phase). Errors are ignored. */
  onRetry?: (info: { attempt: number; delayMs: number; status: number | "network" }) => void;
};

async function retryUpstream<T extends Response>(call: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const now = options.now ?? Date.now;
  const random = options.random ?? Math.random;
  const sleep = options.sleep ?? abortableSleep;
  const scope = options.scope ?? "Upstream";

  for (let attempt = 0; ; attempt++) {
    if (options.signal?.aborted) throw options.signal.reason;
    let response: T | undefined;
    let failure: unknown;
    try {
      response = await call();
    } catch (error) {
      if (options.signal?.aborted) throw options.signal.reason ?? error;
      failure = error;
    }

    const retryable = failure !== undefined || !!response && RETRYABLE_STATUSES.has(response.status);
    if (!retryable || attempt >= MAX_RETRIES) {
      if (failure !== undefined) throw failure;
      return response!;
    }

    const headerDelay = response ? retryAfterMs(response.headers, now()) : null;
    if (headerDelay !== null && headerDelay > MAX_RETRY_AFTER_MS) {
      return response!;
    }
    const delayMs = headerDelay ?? Math.round(1_000 * 2 ** attempt * (0.8 + random() * 0.4));
    logTaskWarn(scope, "upstream-retry", { status: response?.status ?? "network", attempt: attempt + 1, delayMs });
    try {
      options.onRetry?.({ attempt: attempt + 1, delayMs, status: response?.status ?? "network" });
    } catch {
      // A status callback must not change retry behavior.
    }
    await sleep(delayMs, options.signal);
  }
}

export { MAX_RETRIES, MAX_RETRY_AFTER_MS, RETRYABLE_STATUSES, abortableSleep, retryAfterMs, retryUpstream };
