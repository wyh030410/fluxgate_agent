import { defineAsyncComponent } from "vue";

let const_Ai3 = null;

export function fn_Sd2() {
  return const_Ai3 ??= {
    terminal: defineAsyncComponent(() => import('@/panels/terminal/WorkbenchTerminalPane.vue')),
    files: defineAsyncComponent(() => import('@/panels/files/WorkbenchFilesPane.vue')),
    diff: defineAsyncComponent(() => import('@/panels/diff/DiffPanelHost.vue')),
    browser: defineAsyncComponent(() => import('@/panels/browser/BrowserPanelHost.vue')),
    preview: defineAsyncComponent(() => import('@/panels/preview/PreviewPanelHost.vue')),
    document: defineAsyncComponent(() => import('@/panels/document/WorkbenchDocumentPane.vue')),
    plan: defineAsyncComponent(() => import('@/panels/plan/WorkbenchPlanPane.vue')),
    decisions: defineAsyncComponent(() => import('@/panels/collab-decisions/CollabDecisionsPane.vue')),
    tasks: defineAsyncComponent(() => import('@/panels/tasks/TasksPane.vue'))
  }, const_Ai3;
}
