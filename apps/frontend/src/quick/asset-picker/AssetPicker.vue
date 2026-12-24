<script lang="ts">
import { FolderInputIcon, SearchIcon, XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { showError } from "@/shared/lib/diagnostics.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import { const_assetsLibraries, const_myAssets, fn_Txe2, fn_iZ2, fn_xxe } from "@/shared/lib/presetOptions.js";
import QuickParamSelect from "@/quick/param-select/QuickParamSelect.vue";
import AssetPickerGrid from "@/quick/asset-picker/AssetPickerGrid.vue";
import { fn_G, fn_staticAssetLibrary, fn_ue } from "@/quick/asset-picker/lib/staticAssetsApi.js";
import AssetPackPanel from "@/quick/asset-picker/AssetPackPanel.vue";

function fn_Dt(arg) {
  return arg.files.find(file => file.role === 'main') ?? arg.files.find(file => file.role !== 'thumb' && file.role !== 'view') ?? null;
}
function fn_Ps(arg) {
  return arg.files.find(file => file.role === 'thumb') ?? fn_Dt(arg);
}
function fn_zs(arg) {
  return arg.library !== 'pose' ? null : arg.files.find(file => file.role === 'view') ?? null;
}
function fn_Es(arg, arg2) {
  return arg.status === 'withdrawn' || arg.status === 'hidden' || arg2.find(item => item.id === arg.source_id)?.status === 'withdrawn' ? 'withdrawn' : arg.status === 'unavailable' || !fn_Dt(arg) ? 'unavailable' : null;
}
function fn_Os(arg, kind, arg2) {
  const value = fn_Dt(arg);
  if (!value) return null;
  const value2 = arg2.find(item => item.id === arg.source_id),
    value3 = fn_zs(arg);
  return {
    ref: {
      source: 'library',
      library: arg.library,
      item_id: arg.id,
      sha256: value.sha256
    },
    kind,
    title: arg.title,
    thumb: fn_staticAssetLibrary((fn_Ps(arg) ?? value).url),
    file: '',
    ...(value2?.name ? {
      source_name: value2.name
    } : {}),
    ...(value2?.license ? {
      license: value2.license
    } : {}),
    ...(value2?.attribution ? {
      attribution: value2.attribution
    } : {}),
    ...(value3 ? {
      depth: {
        sha256: value3.sha256
      }
    } : {})
  };
}
function fn_Ys(arg, arg2) {
  const lowerCase = (arg2.q ?? '').trim().toLowerCase();
  return arg.filter(item => arg2.category && (item.category ?? '') !== arg2.category || arg2.packId && (item.packId ?? '') !== arg2.packId ? false : lowerCase ? item.title.toLowerCase().includes(lowerCase) || (item.category ?? '').toLowerCase().includes(lowerCase) || (item.tags ?? []).some(tag => tag.toLowerCase().includes(lowerCase)) : true);
}
function fn_Xs(arg) {
  const map2 = new Map();
  for (const item of arg) {
    if (item.category) {
      map2.set(item.category, (map2.get(item.category) ?? 0) + 1);
    }
  }
  return [...map2.entries()].map(([category, count]) => ({
    category,
    count
  }));
}
function fn_Ks(arg, arg2, arg3) {
  const value = Math.max(0, Math.floor(arg2) || 0);
  return {
    page: arg.slice(value, value + arg3),
    next: value + arg3 < arg.length ? value + arg3 : null
  };
}
function fn_de(arg, arg2, arg3) {
  const value = fn_G(arg2.ref);
  return arg3 <= 1 ? {
    next: [arg2],
    full: false
  } : arg.some(item => fn_G(item.ref) === value) ? {
    next: arg.filter(item => fn_G(item.ref) !== value),
    full: false
  } : arg.length >= arg3 ? {
    next: [...arg],
    full: true
  } : {
    next: [...arg, arg2],
    full: false
  };
}
function fn_assetFacets(arg) {
  return `fluxgate-agent:asset-facets:${arg}`;
}
function fn_ws(arg, arg2, arg3) {
  const list = [];
  for (const item of arg) {
    const value = arg3[item.id] ?? [],
      options = item.options.map(option => ({
        id: option.id,
        count: arg2?.[item.id]?.[option.id] ?? 0,
        active: value.includes(option.id)
      })).filter(item2 => item2.count > 0 || item2.active);
    if (options.length > 0) {
      list.push({
        id: item.id,
        options
      });
    }
  }
  return list;
}
function fn_Zs2(arg, arg2, arg3) {
  const value = arg[arg2] ?? [],
    value2 = value.includes(arg3) ? value.filter(item => item !== arg3) : [...value, arg3],
    value3 = {
      ...arg
    };
  return value2.length > 0 ? value3[arg2] = value2 : delete value3[arg2], value3;
}
function fn_Ds(arg) {
  if (arg.length === 0) return {
    state: 'none',
    lastSyncAt: null
  };
  const value = arg.map(item => item.last_sync_at).filter(item => !!item).sort(),
    lastSyncAt = value.length > 0 ? value[value.length - 1] : null;
  return {
    state: arg.some(item => item.last_error) ? 'error' : 'ok',
    lastSyncAt
  };
}
const limit = 48;
const fluxgateAgentAssetPortraitAckKey = 'fluxgate-agent:asset-portrait-ack';
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  kinds: {},
  max: {
    default: 1
  },
  initial: {
    default: () => []
  }
});
const emit = defineEmits(['update:open', 'confirm']);
const {
  t
} = useI18n();
const kind = ref(props.kinds[0] ?? 'people');
const state = ref('library');
const state2 = ref('');
const pack_id = ref('');
const state3 = ref('');
const category = ref('');
const modelValue = ref(0);
const libraries = ref([]);
const state4 = ref(false);
const state5 = ref([]);
const state6 = ref([]);
const categories = ref([]);
const next_cursor = ref(null);
const loading = ref(false);
const disabled = ref(false);
const uploading = ref(false);
const packs = ref(null);
const next = ref([]);
const state7 = ref(null);
const state8 = ref(false);
let value = null;
let count = 0;
const state9 = ref({});
let value2 = '{}';
const facet_counts = ref(null);
const state10 = ref(true);
const computedValue = computed(() => state.value === 'library' && state2.value ? fn_Txe2(state2.value) : []);
const computedValue2 = computed(() => computedValue.value.length > 0 && state10.value);
const computedValue3 = computed(() => computedValue2.value && fn_iZ2(state9.value));
const computedValue4 = computed(() => fn_ws(computedValue.value, facet_counts.value, state9.value));
const computedValue5 = computed(() => props.max > 1 ? props.initial.map(item => fn_G(item.ref)) : []);
function fn(arg) {
  try {
    const item = localStorage.getItem(fn_assetFacets(arg));
    return item ? fn_xxe(fn_Txe2(arg), JSON.parse(item)) : {};
  } catch {
    return {};
  }
}
function fn2(arg, arg2) {
  try {
    if (fn_iZ2(arg2)) {
      localStorage.setItem(fn_assetFacets(arg), JSON.stringify(arg2));
    } else {
      localStorage.removeItem(fn_assetFacets(arg));
    }
  } catch {}
}
let items = null;
const computedValue6 = computed(() => libraries.value.filter(library => library.key === kind.value && library.enabled));
const computedValue7 = computed(() => libraries.value.find(library => library.key === state2.value) ?? null);
const computedValue8 = computed(() => (packs.value ?? []).filter(item => item.kind === kind.value));
const selectedKeys = computed(() => new Set(next.value.map(item => fn_G(item.ref))));
const computedValue9 = computed(() => (state.value === 'library' ? computedValue7.value?.categories ?? [] : categories.value).filter(item => item.category));
const options = computed(() => [{
  value: 0,
  label: t('assets.allSources')
}, ...(computedValue7.value?.sources ?? []).filter(source2 => source2.status !== 'withdrawn').map(item => ({
  value: item.id,
  label: item.name
}))]);
const tiles = computed(() => {
  if (state.value === 'library') {
    const sources = computedValue7.value?.sources ?? [];
    return state5.value.map(item => {
      const picked = fn_Os(item, kind.value, sources);
      return {
        key: picked ? fn_G(picked.ref) : `library:${item.library}:${item.id}`,
        title: item.title,
        thumb: picked?.thumb ?? '',
        block: fn_Es(item, sources),
        picked
      };
    });
  }
  return state6.value.map(item => {
    const picked = fn_ue(item);
    return {
      key: `mine:${item.id}`,
      title: item.title,
      thumb: picked?.thumb ?? fn_staticAssetLibrary(item.thumbUrl),
      block: null,
      picked
    };
  });
});
const emptyText = computed(() => state.value === 'mine' ? state3.value || category.value ? t('assets.noMatch') : '' : state4.value ? computedValue6.value.length === 0 ? t('assets.libraryUnavailable') : state3.value || category.value || modelValue.value || computedValue3.value ? t('assets.noMatch') : t('assets.libraryEmpty') : '');
const computedValue10 = computed(() => {
  const value4 = next.value[next.value.length - 1];
  return !value4 || value4.ref.source !== 'library' ? '' : [value4.source_name, value4.license, value4.attribution].filter(Boolean).join(' · ');
});
const computedValue11 = computed(() => {
  if (disabled.value) return t('assets.sync.syncing');
  const value4 = fn_Ds(libraries.value.filter(library => library.enabled));
  if (value4.state === 'none') return t('assets.sync.none');
  const time = value4.lastSyncAt ? fn3(value4.lastSyncAt) : '';
  return value4.state === 'error' ? time ? t('assets.sync.offlineAt', {
    time
  }) : t('assets.sync.offline') : time ? t('assets.sync.at', {
    time
  }) : t('assets.sync.never');
});
function fn3(arg) {
  const date = new Date(arg);
  if (Number.isNaN(date.getTime())) return '';
  const fn15 = arg2 => String(arg2).padStart(2, '0');
  return `${fn15(date.getMonth() + 1)}-${fn15(date.getDate())} ${fn15(date.getHours())}:${fn15(date.getMinutes())}`;
}
async function fn4() {
  try {
    libraries.value = (await const_assetsLibraries.libraries()).libraries ?? [];
  } catch {
    libraries.value = [];
  }
  state4.value = true;
}
async function fn5(arg = true) {
  if (state.value === 'packs') return;
  const value4 = ++count,
    cursor = arg ? 0 : next_cursor.value ?? 0;
  loading.value = true;
  try {
    if (state.value === 'library') {
      if (!state2.value) {
        state5.value = [];
        next_cursor.value = null;
        return;
      }
      const value6 = await const_assetsLibraries.items(state2.value, {
        q: state3.value.trim(),
        category: computedValue2.value ? '' : category.value,
        source_id: modelValue.value || null,
        facets: computedValue2.value ? state9.value : undefined,
        cursor,
        limit
      });
      if (value4 !== count) return;
      state5.value = arg ? value6.items : [...state5.value, ...value6.items];
      next_cursor.value = value6.next_cursor;
      if (arg && computedValue.value.length > 0) {
        state10.value = value6.facet_counts !== undefined;
        facet_counts.value = value6.facet_counts ?? null;
      }
      return;
    }
    if (arg && (items = null), items === null) {
      const value6 = await const_myAssets.list({
        kind: kind.value,
        q: state3.value.trim(),
        category: category.value,
        pack_id: pack_id.value,
        cursor,
        limit
      });
      if (value4 !== count) return;
      if (value6.next_cursor !== undefined) {
        state6.value = arg ? value6.items : [...state6.value, ...value6.items];
        if (!category.value) {
          categories.value = value6.categories ?? [];
        }
        next_cursor.value = value6.next_cursor ?? null;
        return;
      }
      items = value6.items;
      categories.value = fn_Xs(items);
    }
    const value5 = fn_Ys(items, {
        q: state3.value,
        category: category.value,
        packId: pack_id.value
      }),
      {
        page,
        next: next2
      } = fn_Ks(value5, cursor, limit);
    state6.value = arg ? page : [...state6.value, ...page];
    next_cursor.value = next2;
  } catch (error) {
    if (value4 === count) {
      showError(error);
    }
  } finally {
    if (value4 === count) {
      loading.value = false;
    }
  }
}
function handleMore() {
  if (next_cursor.value !== null && !loading.value) {
    fn5(false);
  }
}
async function fn6() {
  try {
    packs.value = await const_myAssets.packs();
  } catch {
    packs.value = null;
  }
}
function fn7(value4) {
  state.value = 'library';
  state2.value = value4;
  fn10();
  fn8();
  fn5();
}
function fn8() {
  facet_counts.value = null;
  state10.value = true;
  const value4 = state2.value ? fn(state2.value) : {};
  value2 = JSON.stringify(value4);
  state9.value = value4;
}
function fn9(value4) {
  state.value = 'mine';
  pack_id.value = value4;
  fn10();
  fn5();
}
function fn10() {
  state3.value = '';
  category.value = '';
  modelValue.value = 0;
}
async function handleClick() {
  if (!disabled.value) {
    disabled.value = true;
    try {
      await const_assetsLibraries.sync();
    } catch {}
    await fn4();
    disabled.value = false;
    if (state.value === 'library') {
      if (!state2.value || !computedValue6.value.some(item => item.key === state2.value)) {
        state2.value = computedValue6.value[0]?.key ?? '';
        fn8();
      }
      fn5();
    }
  }
}
function handleChanged() {
  fn6();
  items = null;
}
async function fn11() {
  next.value = props.max > 1 ? props.initial.slice(0, props.max).map(item => ({
    ...item
  })) : [];
  state8.value = false;
  pack_id.value = '';
  fn10();
  await Promise.all([fn4(), fn6()]);
  state2.value = computedValue6.value[0]?.key ?? '';
  state.value = state2.value ? 'library' : 'mine';
  fn8();
  await fn5();
}
watch(() => props.open, arg => {
  if (arg) {
    if (!props.kinds.includes(kind.value)) {
      kind.value = props.kinds[0] ?? 'people';
    }
    fn11();
  }
}, {
  immediate: true
});
watch(kind, () => {
  if (props.open) {
    fn11();
  }
});
let value3 = null;
watch(state3, () => {
  if (value3) {
    clearTimeout(value3);
  }
  value3 = setTimeout(() => {
    fn5();
  }, 250);
});
watch([category, modelValue], () => {
  fn5();
});
watch(state9, arg => {
  const value4 = JSON.stringify(arg);
  if (value4 !== value2) {
    value2 = value4;
    if (state2.value) {
      fn2(state2.value, arg);
    }
    fn5();
  }
}, {
  deep: true
});
function handleToggle(arg) {
  if (!arg.picked || arg.block) return;
  const value4 = fn_de(next.value, arg.picked, props.max);
  next.value = value4.next;
  if (value4.full) {
    state8.value = true;
    if (value) {
      clearTimeout(value);
    }
    value = setTimeout(() => {
      state8.value = false;
    }, 2000);
  }
}
function handleConfirm(arg) {
  !arg.picked || arg.block || props.max <= 1 && fn12([arg.picked]);
}
function fn12(arg = next.value) {
  arg.length === 0 && computedValue5.value.length === 0 || (emit('confirm', arg.map(item => ({
    ...item
  }))), emit('update:open', false));
}
function handleClick2() {
  emit('update:open', false);
}
const fileRef = ref(null);
const state11 = ref(false);
function fn13() {
  try {
    return localStorage.getItem(fluxgateAgentAssetPortraitAckKey) === '1';
  } catch {
    return false;
  }
}
function handleUpload() {
  if (kind.value === 'people' && !fn13()) {
    state11.value = true;
    return;
  }
  fileRef.value?.click();
}
function handleClick3() {
  try {
    localStorage.setItem(fluxgateAgentAssetPortraitAckKey, '1');
  } catch {}
  state11.value = false;
  fileRef.value?.click();
}
async function handleChange(arg) {
  const target = arg.target,
    value4 = Array.from(target.files ?? []);
  if (target.value = '', value4.length === 0) return;
  uploading.value = true;
  const list = [];
  try {
    for (const item of value4) {
      list.push(await const_myAssets.upload(kind.value, item, item.name.replace(/\.[^.]+$/, '').slice(0, 40)));
    }
  } catch (error) {
    showError(error, {
      fallback: 'assets.uploadFailed'
    });
  } finally {
    uploading.value = false;
  }
  await fn5();
  for (const item of list) {
    const value5 = fn_ue(item);
    if (value5) {
      next.value = fn_de(next.value.filter(item2 => fn_G(item2.ref) !== fn_G(value5.ref)), value5, props.max).next;
    }
  }
}
async function handleRename(arg, title) {
  if (arg.picked?.ref.source === 'mine') try {
    await const_myAssets.rename(arg.picked.ref.id, title);
    next.value = next.value.map(item => fn_G(item.ref) === arg.key ? {
      ...item,
      title
    } : item);
    await fn5();
  } catch (error) {
    showError(error);
  }
}
async function handleConfirm2() {
  const value4 = state7.value;
  if (state7.value = null, value4?.picked?.ref.source === 'mine') try {
    await const_myAssets.remove(value4.picked.ref.id);
    next.value = next.value.filter(item => fn_G(item.ref) !== value4.key);
    await fn5();
  } catch (error) {
    showError(error);
  }
}
function fn14(arg) {
  arg.key !== 'Escape' || !props.open || state7.value || (state11.value ? state11.value = false : handleClick2());
}
onMounted(() => window.addEventListener('keydown', fn14));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', fn14);
  if (value3) {
    clearTimeout(value3);
  }
  if (value) {
    clearTimeout(value);
  }
});
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="sh-overlay" data-testid="asset-picker" @click.self="handleClick2">
      <section class="sh-dialog ap" role="dialog" aria-modal="true" :aria-label="t('assets.pickerTitle')">
        <header class="sh-dialog-head ap-head">
          <h2 class="sh-dialog-title">{{ t('assets.pickerTitle') }}</h2>
          <div v-if="kinds.length > 1" class="ap-tabs" role="tablist">
            <button
              v-for="value4 in kinds"
              :key="value4"
              type="button"
              role="tab"
              class="ap-tab"
              :class="{ 'is-active': kind === value4 }"
              :aria-selected="kind === value4"
              :data-testid="`asset-kind-${value4}`"
              @click="kind = value4"
            >{{ t(`assets.kind.${value4}`) }}</button>
          </div>
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            data-testid="asset-picker-close"
            @click="handleClick2"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </header>
        <div class="ap-body">
          <nav class="ap-rail sh-scroll" :aria-label="t('assets.sources')">
            <div class="sh-list">
              <div class="sh-group-label">{{ t('assets.library') }}</div>
              <button
                v-for="item in computedValue6"
                :key="item.key"
                type="button"
                class="sh-row"
                :class="{ 'is-active': state === 'library' &amp;&amp; state2 === item.key }"
                :data-testid="`asset-source-library-${item.key}`"
                @click="fn7(item.key)"
              >
                <span class="sh-row-title">{{ item.name || t(`assets.kind.${kind}`) }}</span>
                <span class="sh-row-tail ap-count">{{ item.item_count }}</span>
              </button>
              <button
                v-if="computedValue6.length === 0"
                type="button"
                class="sh-row"
                :class="{ 'is-active': state === 'library' }"
                data-testid="asset-source-library"
                @click="fn7('')"
              >
                <span class="sh-row-title">{{ t(`assets.kind.${kind}`) }}</span>
              </button>
              <div class="sh-group-label ap-group">{{ t('assets.mine') }}</div>
              <button
                type="button"
                class="sh-row"
                :class="{ 'is-active': state === 'mine' &amp;&amp; !pack_id }"
                data-testid="asset-source-mine"
                @click="fn9('')"
              >
                <span class="sh-row-title">{{ t(`assets.kind.${kind}`) }}</span>
              </button>
              <template v-if="packs !== null">
                <button
                  v-for="item in computedValue8"
                  :key="item.id"
                  type="button"
                  class="sh-row"
                  :class="{ 'is-active': state === 'mine' &amp;&amp; pack_id === item.id }"
                  :data-testid="`asset-pack-${item.id}`"
                  @click="fn9(item.id)"
                >
                  <span class="sh-row-title">{{ item.name }}</span>
                  <span class="sh-row-tail ap-count">{{ item.item_count }}</span>
                </button>
                <button
                  type="button"
                  class="sh-row"
                  :class="{ 'is-active': state === 'packs' }"
                  data-testid="asset-packs-open"
                  @click="state = 'packs'"
                >
                  <span class="sh-row-icon">
                    <FolderInputIcon :size="15" :stroke-width="1.75" />
                  </span>
                  <span class="sh-row-title">{{ t('assets.packs.manage') }}</span>
                </button>
              </template>
            </div>
          </nav>
          <AssetPackPanel
            v-if="state === 'packs' &amp;&amp; packs !== null"
            class="ap-main"
            :kind="kind"
            :kinds="kinds"
            :packs="packs"
            @changed="handleChanged"
          />
          <div v-else class="ap-main">
            <div class="ap-toolbar">
              <label class="ap-search">
                <SearchIcon :size="14" :stroke-width="1.75" />
                <input
                  v-model="state3"
                  class="ap-search-input"
                  :placeholder="t('assets.search')"
                  data-testid="asset-search"
                >
              </label>
              <QuickParamSelect
                v-if="state === 'library' &amp;&amp; options.length > 2"
                variant="field"
                placement="bottom"
                :model-value="modelValue"
                :options="options"
                :aria-label="t('assets.sourceFilter')"
                testid="asset-source-filter"
                @update:modelValue="modelValue = Number($event);"
              />
              <button
                v-if="computedValue2"
                type="button"
                class="sh-btn sh-btn-ghost sh-btn-sm ap-clear"
                :class="{ 'is-hidden': !computedValue3 }"
                :disabled="!computedValue3"
                :aria-hidden="!computedValue3"
                data-testid="asset-facets-clear"
                @click="state9 = {}"
              >{{ t('assets.facet.clear') }}</button>
            </div>
            <div v-if="computedValue2" class="ap-facets" data-testid="asset-facets">
              <div
                v-for="item in computedValue4"
                :key="item.id"
                class="ap-facet-row"
                :data-dim="item.id"
                data-testid="asset-facet-row"
              >
                <span class="ap-facet-label">{{ t(`assets.facet.${item.id}.label`) }}</span>
                <div class="ap-facet-chips">
                  <button
                    v-for="option in item.options"
                    :key="option.id"
                    type="button"
                    class="ap-chip"
                    :class="{ 'is-active': option.active }"
                    :aria-pressed="option.active"
                    :data-dim="item.id"
                    :data-opt="option.id"
                    data-testid="asset-facet"
                    @click="state9 = fn_Zs2(state9, item.id, option.id)"
                  >{{ t(`assets.facet.${item.id}.${option.id}`) }}<span class="ap-chip-count">{{ option.count }}</span></button>
                </div>
              </div>
            </div>
            <div v-else-if="computedValue9.length > 0" class="ap-chips" data-testid="asset-categories">
              <button
                type="button"
                class="ap-chip"
                :class="{ 'is-active': category === '' }"
                data-testid="asset-category-all"
                @click="category = ''"
              >{{ t('assets.allCategories') }}</button>
              <button
                v-for="item in computedValue9"
                :key="item.category"
                type="button"
                class="ap-chip"
                :class="{ 'is-active': category === item.category }"
                :data-category="item.category"
                data-testid="asset-category"
                @click="category = item.category"
              >{{ item.category }}</button>
            </div>
            <div class="ap-grid-scroll sh-scroll">
              <AssetPickerGrid
                :tiles="tiles"
                :selected-keys="selectedKeys"
                :numbered="max > 1"
                :upload-tile="state === 'mine' &amp;&amp; !pack_id"
                :editable="state === 'mine'"
                :uploading="uploading"
                :loading="loading"
                :has-more="next_cursor !== null"
                :empty-text="emptyText"
                @toggle="handleToggle"
                @confirm="handleConfirm"
                @upload="handleUpload"
                @rename="handleRename"
                @remove="state7 = $event;"
                @more="handleMore"
              />
            </div>
            <input
              ref_key="fileRef"
              ref="fileRef"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple=""
              class="ap-file"
              data-testid="asset-file-input"
              @change="handleChange"
            >
          </div>
        </div>
        <footer class="sh-dialog-foot ap-foot">
          <div class="ap-foot-info">
            <span v-if="state8" class="ap-attribution" data-testid="asset-max-reached">{{ t('assets.maxReached', { n: max }) }}</span>
            <span v-else-if="computedValue10" class="ap-attribution" data-testid="asset-attribution">{{ computedValue10 }}</span>
            <span v-else class="ap-status" data-testid="asset-sync-status">{{ computedValue11 }} <button
                type="button"
                class="ap-refresh"
                :disabled="disabled"
                data-testid="asset-refresh"
                @click="handleClick"
              >{{ t('assets.refresh') }}</button></span>
          </div>
          <button type="button" class="sh-btn sh-btn-secondary" data-testid="asset-cancel" @click="handleClick2">{{ t('common.cancel') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-primary"
            :disabled="next.length === 0 &amp;&amp; computedValue5.length === 0"
            data-testid="asset-confirm"
            @click="fn12()"
          >{{ max > 1 ? t('assets.chooseN', { n: next.length }) : t('assets.choose') }}</button>
        </footer>
      </section>
      <div
        v-if="state11"
        class="sh-overlay ap-sub"
        data-testid="asset-portrait-ack"
        @click.self="state11 = false"
      >
        <section class="sh-dialog ap-small" role="alertdialog" aria-modal="true">
          <header class="sh-dialog-head">
            <h2 class="sh-dialog-title">{{ t('assets.portraitAck.title') }}</h2>
          </header>
          <div class="sh-dialog-body">
            <p class="ap-text">{{ t('assets.portraitAck.text') }}</p>
          </div>
          <footer class="sh-dialog-foot">
            <button
              type="button"
              class="sh-btn sh-btn-secondary"
              data-testid="asset-ack-cancel"
              @click="state11 = false"
            >{{ t('common.cancel') }}</button>
            <button
              type="button"
              class="sh-btn sh-btn-primary"
              data-testid="asset-ack-confirm"
              @click="handleClick3"
            >{{ t('assets.portraitAck.confirm') }}</button>
          </footer>
        </section>
      </div>
    </div>
    <ConfirmDialog
      :open="state7 !== null"
      :title="t('assets.deleteTitle')"
      :message="t('assets.deleteConfirm', { title: state7?.title || t('assets.untitled') })"
      @confirm="handleConfirm2"
      @cancel="state7 = null"
    />
  </Teleport>
</template>

<style scoped>
.ap {
  height: min(640px,calc(100vh - 48px));
  width: min(960px,calc(100vw - 48px));
}

.ap-head {
  gap: 16px;
}

.ap-head .sh-dialog-title {
  flex-shrink: 0;
}

.ap-tabs {
  display: flex;
  flex: 1;
  gap: 4px;
}

.ap-chip,
.ap-tab {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  height: var(--sh-btn-h-sm);
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.ap-chip:hover,
.ap-tab:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.ap-chip.is-active,
.ap-tab.is-active {
  background: var(--bg-active);
  color: var(--text-0);
}

.ap-head .sh-icon-btn {
  margin-left: auto;
}

.ap-body {
  display: flex;
  flex: 1;
  min-height: 0;
}

.ap-rail {
  border-right: 1px solid var(--border);
  flex-shrink: 0;
  overflow-y: auto;
  padding: 12px 8px;
  width: 200px;
}

.ap-group {
  margin-top: 12px;
}

.ap-count {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
}

.ap-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.ap-toolbar {
  flex-shrink: 0;
  padding: 12px 16px 8px;
}

.ap-search,
.ap-toolbar {
  align-items: center;
  display: flex;
  gap: 8px;
}

.ap-search {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-3);
  flex: 1;
  height: var(--sh-row-h);
  padding: 0 10px;
}

.ap-search:focus-within {
  border-color: var(--border-focus);
}

.ap-search-input {
  background: transparent;
  border: none;
  color: var(--text-0);
  flex: 1;
  font: 400 var(--sh-font-sub)/1.5 var(--font-body);
  min-width: 0;
  outline: none;
}

.ap-search-input::-moz-placeholder {
  color: var(--text-3);
}

.ap-search-input::placeholder {
  color: var(--text-3);
}

.ap-toolbar :deep(.qps-trigger--field) {
  border-radius: var(--sh-radius-sm);
  height: var(--sh-row-h);
}

.ap-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  max-height: 64px;
  overflow: hidden;
  padding: 0 16px 8px;
}

.ap-chips,
.ap-clear {
  flex-shrink: 0;
}

.ap-clear.is-hidden {
  visibility: hidden;
}

.ap-facets {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 4px;
  padding: 0 16px 8px;
}

.ap-facet-row {
  align-items: flex-start;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.ap-facet-label {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: var(--sh-font-xs);
  line-height: var(--sh-btn-h-sm);
  width: 48px;
}

.ap-facet-chips {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 4px;
  min-width: 0;
}

.ap-chip-count {
  color: var(--text-3);
  font-variant-numeric: tabular-nums;
  font-weight: 400;
  margin-left: 6px;
}

.ap-chip.is-active .ap-chip-count {
  color: var(--text-2);
}

.ap-grid-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 16px 16px;
}

.ap-file {
  display: none;
}

.ap-foot-info {
  color: var(--text-3);
  flex: 1;
  font-size: var(--sh-font-xs);
  line-height: 1.5;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ap-attribution {
  color: var(--text-2);
}

.ap-refresh {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  color: var(--text-1);
  cursor: pointer;
  font: inherit;
  margin-left: 8px;
  padding: 0;
  text-decoration: underline;
}

.ap-refresh:disabled {
  color: var(--text-3);
  cursor: default;
}

.ap-sub {
  z-index: 130;
}

.ap-small {
  width: min(440px,calc(100vw - 48px));
}

.ap-text {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  line-height: 1.65;
  margin: 0;
}
</style>

<style>
html.lite .ap-chip,
html.lite .ap-tab {
  transition: none !important;
}
</style>
