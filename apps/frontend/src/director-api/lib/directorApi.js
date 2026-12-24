import { request } from "@/shared/lib/api.js";
import { fn_fs2 } from "@/shared/lib/assistantStream.js";

export const directorAPI = {
  listProjects: () => request('GET', '/director/projects'),
  createProject: arg => request('POST', '/director/projects', arg),
  getProject: arg => request('GET', `/director/projects/${arg}`),
  updateProject: (arg, arg2) => request('PUT', `/director/projects/${arg}`, arg2),
  deleteProject: arg => request('DELETE', `/director/projects/${arg}`),
  createScene: (arg, arg2) => request('POST', `/director/projects/${arg}/scenes`, arg2),
  updateScene: (arg, arg2) => request('PUT', `/director/scenes/${arg}`, arg2),
  deleteScene: arg => request('DELETE', `/director/scenes/${arg}`),
  createShot: (arg, arg2) => request('POST', `/director/scenes/${arg}/shots`, arg2 || {}),
  updateShot: (arg, arg2) => request('PUT', `/director/shots/${arg}`, arg2),
  deleteShot: (arg, arg2) => request('DELETE', `/director/shots/${arg}${arg2 ? '?cascade=1' : ''}`),
  activateShot: arg => request('POST', `/director/shots/${arg}/activate`, {}),
  duplicateShot: arg => request('POST', `/director/shots/${arg}/duplicate`, {}),
  updateTimeline: (arg, arg2) => request('PUT', `/director/projects/${arg}/timeline`, arg2),
  getProgress: arg => request('GET', `/director/projects/${arg}/progress`),
  generateShot: (arg, arg2) => request('POST', `/director/shots/${arg}/generate`, arg2 || {}),
  createNode: (arg, arg2) => request('POST', `/director/scenes/${arg}/nodes`, arg2),
  updateNode: (arg, arg2) => request('PUT', `/director/nodes/${arg}`, arg2),
  deleteNode: arg => request('DELETE', `/director/nodes/${arg}`),
  createEdge: (arg, arg2) => request('POST', `/director/projects/${arg}/edges`, arg2),
  updateEdge: (arg, arg2) => request('PUT', `/director/edges/${arg}`, arg2),
  deleteEdge: arg => request('DELETE', `/director/edges/${arg}`),
  selectTake: (arg, arg2) => request('POST', `/director/shots/${arg}/takes/${arg2}/select`, {}),
  deleteTake: arg => request('DELETE', `/director/takes/${arg}`),
  polishPrompt: (arg, prompt, params, style) => request('POST', `/director/shots/${arg}/polish`, {
    prompt,
    params,
    style
  }),
  streamPolishPrompt: (arg, prompt, params, style, arg2, signal) => fn_fs2(`/director/shots/${arg}/polish`, {
    method: 'POST',
    body: {
      prompt,
      params,
      style
    },
    signal,
    ...(arg2 || {})
  }),
  importQuickVideo: (arg, quick_message_id) => request('POST', `/director/projects/${arg}/import-video`, {
    quick_message_id
  }),
  exportProject: (arg, arg2) => request('POST', `/director/projects/${arg}/export`, arg2 || {}),
  composeShots: (arg, shot_ids) => request('POST', `/director/projects/${arg}/compose`, {
    shot_ids
  }),
  getExportFilePath: arg => request('GET', `/director/exports/${arg}/file`)
};
