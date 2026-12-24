import { ref } from "vue";

/**
 * The file search of the `@` menu. The project is searched on the backend, so a file is found however
 * large the project is. `known` keeps every path that was offered: a path in the text counts as a mention
 * only when it is one of them.
 */
export function createMentionSearch(search, { delay = 90, limit = 30 } = {}) {
  const results = ref([]);
  const known = ref([]);
  const loading = ref(false);
  let timer = null;
  let turn = 0;
  function query(text) {
    const mine = ++turn;
    if (timer) clearTimeout(timer);
    loading.value = true;
    timer = setTimeout(async () => {
      timer = null;
      try {
        const found = await search(text, limit);
        if (mine !== turn) return;
        results.value = found ?? [];
        const all = new Set(known.value);
        for (const item of results.value) all.add(item.path);
        if (all.size !== known.value.length) known.value = [...all];
      } catch {
        if (mine === turn) results.value = [];
      } finally {
        if (mine === turn) loading.value = false;
      }
    }, delay);
  }
  return { results, known, loading, query, dispose: () => { turn++; if (timer) clearTimeout(timer); } };
}
