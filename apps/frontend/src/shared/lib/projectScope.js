import { computed } from "vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";

/** Chats without a folder share one hidden project of the account: "this project" would mean all of them. */
export function useWithoutFolder(projectId) {
  const workbenchHost = useWorkbenchHost();
  return computed(() => !!projectId() && workbenchHost.sessions.value.some(session => session.noFolder === true && session.projectId === projectId()));
}
