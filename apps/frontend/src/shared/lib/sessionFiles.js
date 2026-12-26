// Reading and saving the files of a session (Files panel, document panel).
import { apiHeaders } from "@/shared/lib/api.js";

const apiV1WorkbenchFilesPath = '/api/v1/workbench/files';
export class FileRequestError extends Error {
  code;
  hint;
  status;
  detail;
  retryable;
  constructor(arg, arg2 = {}) {
    super(arg);
    this.name = 'FileRequestError';
    this.code = arg2.code ?? null;
    this.hint = arg2.hint ?? null;
    this.status = arg2.status ?? 0;
    this.detail = arg2.detail ?? null;
    this.retryable = arg2.retryable ?? false;
  }
}
/** `write` gives a file back its line ends and the mark at its beginning: `read` hands out the text with plain line ends. */
export function fn_vs(arg) {
  const {
      sessionId
    } = arg,
    fetcher = arg.fetcher ?? ((arg2, arg3) => globalThis.fetch(arg2, arg3)),
    fn = arg2 => {
      const uRLSearchParams = new URLSearchParams({
        sessionId
      });
      if (arg.projectId) {
        uRLSearchParams.set('projectId', arg.projectId);
      }
      for (const [item, item2] of Object.entries(arg2)) {
        if (item2 !== undefined) {
          uRLSearchParams.set(item, item2);
        }
      }
      return uRLSearchParams.toString();
    };
  const shapes = new Map(), shapeKey = (root, path) => `${root ?? 'cwd'}\0${path}`;
  async function fn2(arg2, arg3 = {}) {
    let value;
    try {
      value = await fetcher(arg2, {
        ...arg3,
        headers: {
          ...apiHeaders(!!arg3.body),
          ...(arg3.headers ?? {})
        }
      });
    } catch (error) {
      throw error?.name === 'AbortError' ? error : new FileRequestError(error instanceof Error ? error.message : String(error), {
        code: null,
        status: 0,
        retryable: true
      });
    }
    let value2 = null;
    try {
      value2 = await value.json();
    } catch {
      value2 = null;
    }
    if (!value.ok || !value2?.ok || value2.data === undefined) {
      const error = value2?.error;
      throw new FileRequestError(error?.message || `File request failed (${value.status})`, {
        code: error?.code ?? null,
        hint: error?.hint ?? null,
        status: value.status,
        detail: error?.detail ?? null,
        retryable: !!error?.retryable
      });
    }
    return value2.data;
  }
  return {
    sessionId,
    roots: arg2 => fn2(`${apiV1WorkbenchFilesPath}/roots?${fn({})}`, {
      signal: arg2?.signal
    }),
    list: (path, arg2) => fn2(`${apiV1WorkbenchFilesPath}/list?${fn({
      root: arg2?.root,
      path
    })}`, {
      signal: arg2?.signal
    }),
    read: async (path, arg2) => {
      const file = await fn2(`${apiV1WorkbenchFilesPath}/read?${fn({
        root: arg2?.root,
        path
      })}`, {
        signal: arg2?.signal
      });
      const crlf = file.content.split('\r\n').length - 1, lines = file.content.split('\n').length - 1;
      shapes.set(shapeKey(arg2?.root, path), { crlf: crlf > lines / 2, bom: file.bom === true });
      return { ...file, content: file.content.replace(/\r\n/g, '\n') };
    },
    probe: (path, arg2) => fn2(`${apiV1WorkbenchFilesPath}/probe?${fn({
      root: arg2?.root,
      path
    })}`, {
      signal: arg2?.signal
    }),
    write: (path, content, expectedSha256, arg2, shape = shapes.get(shapeKey(arg2?.root, path))) => fn2(`${apiV1WorkbenchFilesPath}/write`, {
      method: 'PUT',
      body: JSON.stringify({
        sessionId,
        ...(arg.projectId ? {
          projectId: arg.projectId
        } : {}),
        root: arg2?.root ?? 'cwd',
        path,
        content: shape?.crlf ? content.replace(/\n/g, '\r\n') : content,
        ...(shape?.bom ? { bom: true } : {}),
        expectedSha256
      })
    })
  };
}
/** Texts not saved yet, kept while the panel is closed. */
export const drafts = (() => {
  const map = new Map();
  return {
    get: arg => map.get(arg),
    set: (arg, arg2) => {
      map.set(arg, arg2);
    },
    delete: arg => {
      map.delete(arg);
    }
  };
})();
