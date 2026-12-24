import { ref } from "vue";
import { request } from "@/shared/lib/api.js";

/** Counts up when skills or sub-agents changed: the menus of the message box ask again. */
export const libraryVersion = ref(0);
/** Section of the extensions page to open next ('skills', 'agents', 'hooks', …), e.g. for a typed /skills. */
export const requestedSection = ref(null);

const call = (name, body) => request('POST', `/workbench/library/${name}`, body);
const changing = (name, body) => call(name, body).then(value => {
  libraryVersion.value++;
  return value;
});

// `where`: { sessionId } | { projectId } | {}; an item is { kind, scope, id }.
export const libraryApi = {
  list: where => call('list', where),
  read: (where, item) => call('read', { ...where, ...item }),
  save: (where, item) => changing('save', { ...where, ...item }),
  remove: (where, item) => changing('remove', { ...where, ...item }),
  setVisibility: (name, visibility) => changing('visibility', { name, visibility })
};
export const errorHint = error => error?.data?.error?.hint ?? error?.error?.hint ?? error?.hint ?? null;
