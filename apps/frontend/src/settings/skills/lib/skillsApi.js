import { request } from "@/shared/lib/api.js";
import { fn_lbe } from "@/shared/lib/mcpApi.js";

const workbenchSkillsPath = '/workbench/skills';

export const const_skillImport = {
  // `source`: { folderHandle } | { recordId } | { home: true }
  scan: source => request('POST', `${workbenchSkillsPath}/scan`, source),
  home: () => request('GET', `${workbenchSkillsPath}/home`),
  sourceState: id => request('GET', `${workbenchSkillsPath}/imported/${encodeURIComponent(id)}/source`),
  listImported: arg => request('GET', `${workbenchSkillsPath}/imported${arg ? `?projectId=${encodeURIComponent(arg)}` : ''}`),
  getImported: arg => request('GET', `${workbenchSkillsPath}/imported/${encodeURIComponent(arg)}`),
  import: request2 => fn_lbe('skill.import', {
    request: request2
  }),
  remove: recordId => fn_lbe('skill.remove', {
    recordId
  }),
  hookToggle: (recordId, hookId, enabled) => fn_lbe('skill.hook_toggle', {
    recordId,
    hookId,
    enabled
  })
};
