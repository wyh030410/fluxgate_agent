import { fn_Xs, fn_projectCreate, fn_sessionCreate } from "@/workbench/lib/sessionCreate.js";
import { fluxgateWorkbenchChildDraftKey, fn_EP, fn_IP, fn_PP, fn_SP2 } from "@/workbench/lib/sideSession.js";

export const fluxgateWorkbenchNewSessionDraftText = 'fluxgate.workbench.newSessionDraft';

export const fluxgateWorkbenchLastFolderText = 'fluxgate.workbench.lastFolder';

export function fn_lo() {
  try {
    return typeof localStorage < 'u' ? localStorage : null;
  } catch {
    return null;
  }
}

(() => {
  try {
    const value = fn_lo();
    if (!value) return;
    value.removeItem(fluxgateWorkbenchNewSessionDraftText);
    value.removeItem(fluxgateWorkbenchLastFolderText);
    for (let value2 = value.length - 1; value2 >= 0; value2--) {
      const value3 = value.key(value2);
      if (value3 && value3.startsWith(fluxgateWorkbenchChildDraftKey) && !value3.slice(fluxgateWorkbenchChildDraftKey.length).includes(':')) {
        value.removeItem(value3);
      }
    }
  } catch {}
})();

export class Class_Rs extends Error {
  code;
  hint;
  constructor(arg) {
    super(arg.message || arg.code);
    this.code = arg.code;
    this.hint = arg.hint ?? null;
  }
}

async function fn_Ra(arg, arg2, arg3 = {}) {
  const value = await arg.command(arg2, arg3);
  if (!value.ok) throw new Class_Rs(value.error);
  return value.data && typeof value.data == 'object' ? value.data : value;
}

function fn_Ki2(arg, arg2) {
  if (typeof arg[arg2] != 'string' || !arg[arg2]) throw new Class_Rs({
    code: 'ENGINE_PROTOCOL_ERROR'
  });
  return arg[arg2];
}

function fn_Aa(arg) {
  return arg.folder?.noFolder && arg.runner !== 'ssh' ? '__no_folder__' : arg.folder?.projectId ?? arg.folder?.folderHandle ?? arg.folder?.sshEnvironmentId ?? arg.folder?.rootPath ?? '';
}

export function fn_messageSend(arg, arg2 = () => globalThis.crypto.randomUUID(), arg3 = {}) {
  let value = null;
  const map2 = new Map(),
    map3 = new Map();
  let value2 = null;
  return {
    get checkpoint() {
      return value2 ? {
        ...value2,
        ids: {
          ...value2.ids
        }
      } : null;
    },
    start(arg4, arg5 = {}) {
      if (value) return value;
      if (!arg4.folder) return Promise.reject(new Class_Rs({
        code: 'PROJECT_DIR_INVALID'
      }));
      const value3 = JSON.parse(JSON.stringify(arg4)),
        value4 = JSON.stringify({
          projectName: value3.projectName,
          folder: fn_Aa(value3),
          runner: value3.runner ?? 'local',
          environmentId: value3.environmentId,
          thinking: value3.thinking,
          permissionMode: value3.permissionMode,
          model: value3.model,
          effort: value3.effort,
          touched: value3.touched,
          worktreeMode: value3.worktreeMode,
          text: value3.text,
          attachmentIds: value3.attachmentIds,
          mentions: value3.mentions
        });
      if (value2?.sessionId && value2.key !== value4 && !value2.sent) return Promise.reject(new Class_Rs({
        code: 'SESSION_BUSY'
      }));
      if (!value2 || value2.key !== value4) {
        const value6 = fn_Aa(value3);
        if (!map3.has(value6)) {
          map3.set(value6, arg2());
        }
        value2 = {
          key: value4,
          projectId: null,
          sessionId: null,
          sent: false,
          ids: {
            project: map3.get(value6),
            session: arg2(),
            message: arg2()
          }
        };
      }
      const value5 = value2;
      return value = (async () => {
        const folder = value3.folder,
          noFolder = !!(folder.noFolder && value3.runner !== 'ssh');
        if (!noFolder && !value5.projectId) {
          value5.projectId = folder.projectId ?? map2.get(fn_Aa(value3)) ?? arg.projects.value.find(project => fn_Xs(project.rootPath, folder.displayPath))?.id ?? null;
          let value6 = false;
          if (!value5.projectId) {
            value5.projectId = fn_Ki2(await fn_Ra(arg, fn_projectCreate(folder, value3.projectName), {
              commandId: value5.ids.project
            }), 'projectId');
            value6 = true;
            await arg3.projectCreated?.(value5.projectId, value3).catch(() => {});
          }
          await arg3.projectReady?.(value5.projectId, value3, value6).catch(() => {});
          map2.set(fn_Aa(value3), value5.projectId);
        }
        if (value5.sessionId || (value5.sessionId = fn_Ki2(await fn_Ra(arg, fn_sessionCreate(noFolder ? null : value5.projectId, value3), {
          commandId: value5.ids.session
        }), 'sessionId'), await arg3.sessionCreated?.(value5.sessionId, value5.projectId ?? '', value3)), arg.activeSessionId.value = value5.sessionId, !!(value3.text.trim() || value3.attachmentIds?.length) && !value5.sent) {
          const value6 = {
            type: 'message.send',
            sessionId: value5.sessionId,
            text: value3.text
          };
          if (value3.attachmentIds?.length && (value6.attachmentIds = value3.attachmentIds), value3.mentions?.length && (value6.mentions = value3.mentions), arg5.backgroundSend) {
            const sessionId = value5.sessionId,
              commandId = value5.ids.message,
              retry = async () => {
                fn_EP(sessionId);
                try {
                  const value7 = await fn_Ra(arg, value6, {
                    commandId
                  });
                  value5.sent = true;
                  fn_IP(sessionId, typeof value7.messageId == 'string' ? value7.messageId : null);
                } catch (error) {
                  const code = error instanceof Class_Rs ? error.code : 'NETWORK_ERROR',
                    message = arg5.formatError ? arg5.formatError(error) : error instanceof Error ? error.message : code;
                  fn_PP(sessionId, {
                    code,
                    message,
                    retry
                  });
                  arg5.onBackgroundSendError?.(sessionId, error);
                }
              };
            return fn_SP2(sessionId, {
              localId: `optimistic:${commandId}`,
              commandId,
              text: value3.text,
              attachmentIds: value3.attachmentIds ?? [],
              attachments: arg5.attachments ?? [],
              mentions: value3.mentions ?? [],
              ts: new Date().toISOString(),
              projectId: noFolder ? null : value5.projectId,
              title: '',
              model: value3.model ?? null,
              effort: value3.effort ?? null,
              permissionMode: value3.permissionMode,
              noFolder,
              retry,
              restore: null
            }), retry(), value5.sessionId;
          }
          await fn_Ra(arg, value6, {
            commandId: value5.ids.message
          });
        }
        return value5.sent = true, value5.sessionId;
      })().finally(() => {
        value = null;
      }), value;
    },
    reset() {
      if (!value) {
        value2 = null;
      }
    }
  };
}
