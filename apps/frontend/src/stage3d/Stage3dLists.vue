<script setup lang="ts">
import { BoxIcon, CheckIcon, CircleIcon, PersonStandingIcon, PlusIcon, Trash2Icon, VideoIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { activeCamera, fn_wn } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { fn_Gn } from "@/quick/asset-picker/lib/stage3dCamera.js";

const props = defineProps({
  stage: {},
  selection: {}
});
const emit = defineEmits(['select', 'add', 'remove', 'set-current']);
const {
  t
} = useI18n();
const computedValue = computed(() => props.stage.props ?? []);
const computedValue2 = computed(() => activeCamera(props.stage).id);
function fn(arg, arg2) {
  return props.selection?.kind === arg && props.selection.id === arg2;
}
</script>

<template>
  <div class="s3d-lists" data-testid="stage3d-lists">
    <section class="s3d-list" data-testid="stage3d-list-actor">
      <div class="s3d-list-head">
        <span class="s3d-list-title">{{ t('stage3d.actors') }}</span>
        <button
          type="button"
          class="sh-icon-btn"
          :disabled="!fn_Gn(stage, 'actor')"
          :title="t('stage3d.addActor')"
          :aria-label="t('stage3d.addActor')"
          data-testid="stage3d-add-actor"
          @click="emit('add', 'actor')"
        >
          <PlusIcon :size="16" :stroke-width="1.75" />
        </button>
      </div>
      <div class="sh-list">
        <div
          v-for="(actor, index) in stage.actors"
          :key="actor.id"
          class="sh-row s3d-row"
          :class="{ 'is-active': fn('actor', actor.id) }"
          role="button"
          tabindex="0"
          :aria-pressed="fn('actor', actor.id)"
          :data-testid="`stage3d-row-actor-${actor.id}`"
          @click="emit('select', { kind: 'actor', id: actor.id })"
          @keydown.enter.prevent="emit('select', { kind: 'actor', id: actor.id })"
        >
          <span class="sh-row-icon">
            <PersonStandingIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('stage3d.actorN', { n: fn_wn(actor.id, index) }) }}</span>
          <button
            type="button"
            class="sh-icon-btn s3d-row-act"
            :disabled="stage.actors.length <= 1"
            :title="t('common.delete')"
            :aria-label="t('common.delete')"
            :data-testid="`stage3d-del-actor-${actor.id}`"
            @click.stop="emit('remove', { kind: 'actor', id: actor.id })"
          >
            <Trash2Icon :size="14" :stroke-width="1.75" />
          </button>
        </div>
      </div>
    </section>
    <section class="s3d-list" data-testid="stage3d-list-prop">
      <div class="s3d-list-head">
        <span class="s3d-list-title">{{ t('stage3d.props') }}</span>
        <button
          type="button"
          class="sh-icon-btn"
          :disabled="!fn_Gn(stage, 'prop')"
          :title="t('stage3d.addCube')"
          :aria-label="t('stage3d.addCube')"
          data-testid="stage3d-add-prop"
          @click="emit('add', 'prop')"
        >
          <PlusIcon :size="16" :stroke-width="1.75" />
        </button>
      </div>
      <p v-if="computedValue.length === 0" class="s3d-empty" data-testid="stage3d-props-empty">{{ t('stage3d.noProps') }}</p>
      <div v-else class="sh-list">
        <div
          v-for="(item, index) in computedValue"
          :key="item.id"
          class="sh-row s3d-row"
          :class="{ 'is-active': fn('prop', item.id) }"
          role="button"
          tabindex="0"
          :aria-pressed="fn('prop', item.id)"
          :data-testid="`stage3d-row-prop-${item.id}`"
          @click="emit('select', { kind: 'prop', id: item.id })"
          @keydown.enter.prevent="emit('select', { kind: 'prop', id: item.id })"
        >
          <span class="sh-row-icon">
            <CircleIcon v-if="item.kind === 'sphere'" :size="16" :stroke-width="1.75" />
            <BoxIcon v-else :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t(item.kind === 'sphere' ? 'stage3d.sphereN' : 'stage3d.cubeN', { n: fn_wn(item.id, index) }) }}</span>
          <button
            type="button"
            class="sh-icon-btn s3d-row-act"
            :title="t('common.delete')"
            :aria-label="t('common.delete')"
            :data-testid="`stage3d-del-prop-${item.id}`"
            @click.stop="emit('remove', { kind: 'prop', id: item.id })"
          >
            <Trash2Icon :size="14" :stroke-width="1.75" />
          </button>
        </div>
      </div>
    </section>
    <section class="s3d-list" data-testid="stage3d-list-camera">
      <div class="s3d-list-head">
        <span class="s3d-list-title">{{ t('stage3d.cameras') }}</span>
        <button
          type="button"
          class="sh-icon-btn"
          :disabled="!fn_Gn(stage, 'camera')"
          :title="t('stage3d.addCamera')"
          :aria-label="t('stage3d.addCamera')"
          data-testid="stage3d-add-camera"
          @click="emit('add', 'camera')"
        >
          <PlusIcon :size="16" :stroke-width="1.75" />
        </button>
      </div>
      <div class="sh-list">
        <div
          v-for="(camera, index) in stage.cameras"
          :key="camera.id"
          class="sh-row s3d-row"
          :class="{ 'is-active': fn('camera', camera.id) }"
          role="button"
          tabindex="0"
          :aria-pressed="fn('camera', camera.id)"
          :data-testid="`stage3d-row-camera-${camera.id}`"
          :data-current="camera.id === computedValue2 ? 'true' : 'false'"
          @click="emit('select', { kind: 'camera', id: camera.id })"
          @keydown.enter.prevent="emit('select', { kind: 'camera', id: camera.id })"
        >
          <span class="sh-row-icon">
            <VideoIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('stage3d.cameraN', { n: fn_wn(camera.id, index) }) }}</span>
          <span v-if="camera.id === computedValue2" class="s3d-row-tag">{{ t('stage3d.currentCamera') }}</span>
          <button
            v-else
            type="button"
            class="sh-icon-btn s3d-row-act"
            :title="t('stage3d.setCurrent')"
            :aria-label="t('stage3d.setCurrent')"
            :data-testid="`stage3d-use-camera-${camera.id}`"
            @click.stop="emit('set-current', camera.id)"
          >
            <CheckIcon :size="14" :stroke-width="1.75" />
          </button>
          <button
            type="button"
            class="sh-icon-btn s3d-row-act"
            :disabled="stage.cameras.length <= 1"
            :title="t('common.delete')"
            :aria-label="t('common.delete')"
            :data-testid="`stage3d-del-camera-${camera.id}`"
            @click.stop="emit('remove', { kind: 'camera', id: camera.id })"
          >
            <Trash2Icon :size="14" :stroke-width="1.75" />
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style>
.s3d-lists {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4);
}

.s3d-list-head {
  align-items: center;
  display: flex;
  height: var(--sh-row-h);
  justify-content: space-between;
  padding: 0 2px 0 var(--sp-2);
}

.s3d-list-title {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-weight: 500;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.s3d-row {
  cursor: pointer;
  padding-right: 2px;
}

.s3d-row .sh-row-title {
  flex: 1;
  min-width: 0;
}

.s3d-row-act {
  opacity: 0;
}

.s3d-row.is-active .s3d-row-act,
.s3d-row:focus-within .s3d-row-act,
.s3d-row:hover .s3d-row-act {
  opacity: 1;
}

.s3d-row-act:disabled {
  opacity: 0 !important;
  pointer-events: none;
}

.s3d-row-tag {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  padding: 0 var(--sp-2);
  white-space: nowrap;
}

.s3d-empty {
  color: var(--text-3);
  font-size: var(--sh-font-sub);
  margin: 0;
  padding: 6px var(--sp-2);
}
</style>
