<script lang="ts">
import { ChevronRightIcon, ScanIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { const_stage3dPoseGroupTorso, const_stage3dPosePresetStand } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { orbitOfCamera } from "@/quick/asset-picker/lib/stage3dDocument.js";
import { GROUND_KINDS, activeCamera, const_bo as const_bo2, const_go as const_go2, const_me, const_vo as const_vo2, fn_Bn, fn_Mo2, fn_Ro, fn_wn, fn_xo, fn_ye, normalizeAngle } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { const_ge, fn_Fo, fn_Io2, fn_Lo, fn_No, fn_Oo2, fn_So, fn_To, fn_qn as fn_qn2, fn_ve, patchCamera } from "@/quick/asset-picker/lib/stage3dCamera.js";
import { fn_th } from "@/stage3d/lib/modelLoaders.js";
import Stage3dField from "@/stage3d/Stage3dField.vue";

function fn_cS(arg, size, ground) {
  const element = document.createElement('canvas');
  element.width = size;
  element.height = size;
  const context = element.getContext('2d');
  if (context === null) return '';
  const value = activeCamera(arg);
  return fn_th(context, {
    size,
    stage: fn_Mo2(arg, {
      labels: false,
      backdrop: {
        sky: ground,
        ground
      }
    }),
    camera: orbitOfCamera(value),
    guides: false,
    frustum: false,
    grid: false
  }), element.toDataURL('image/png');
}
const map = new Map();
const const_Ay2 = {
  x: 1.35,
  y: 0.62,
  z: 3.34,
  targetX: 0,
  targetY: 0.92,
  targetZ: 0,
  fov: 10
};
</script>

<script setup lang="ts">
const props = defineProps({
  stage: {},
  selection: {},
  aspect: {}
});
const emit = defineEmits(['edit', 'settle']);
const {
  t
} = useI18n();
const list = [{
  key: 'x',
  label: 'stage3d.axisX'
}, {
  key: 'y',
  label: 'stage3d.axisY'
}, {
  key: 'z',
  label: 'stage3d.axisZ'
}];
const value = {
  wood: 'stage3d.tintWood',
  dark: 'stage3d.tintDark',
  light: 'stage3d.tintLight'
};
const list2 = [{
  key: 'wide',
  label: 'stage3d.fovWide',
  value: const_go2.wide
}, {
  key: 'normal',
  label: 'stage3d.fovNormal',
  value: const_go2.normal
}, {
  key: 'tele',
  label: 'stage3d.fovTele',
  value: const_go2.tele
}];
const computedValue = computed(() => props.selection?.kind === 'actor' ? props.stage.actors.find(actor => actor.id === props.selection.id) ?? null : null);
const computedValue2 = computed(() => props.selection?.kind === 'prop' ? (props.stage.props ?? []).find(prop => prop.id === props.selection.id) ?? null : null);
const computedValue3 = computed(() => props.selection?.kind === 'camera' ? props.stage.cameras.find(camera => camera.id === props.selection.id) ?? null : null);
const computedValue4 = computed(() => computedValue.value ? fn_wn(computedValue.value.id, props.stage.actors.indexOf(computedValue.value)) : 0);
const computedValue5 = computed(() => computedValue2.value ? fn_wn(computedValue2.value.id, (props.stage.props ?? []).indexOf(computedValue2.value)) : 0);
const computedValue6 = computed(() => computedValue3.value ? fn_wn(computedValue3.value.id, props.stage.cameras.indexOf(computedValue3.value)) : 0);
const computedValue7 = computed(() => props.selection ? fn_Ro(props.stage, props.selection.id) : 'wood');
const computedValue8 = computed(() => fn_Bn(props.stage));
const ariaChecked = computed(() => fn_xo(props.stage));
const fn = arg => `${props.selection?.kind}:${props.selection?.id}:${arg}`;
const computedValue9 = computed(() => computedValue.value ? fn_No(computedValue.value.rig) : null);
const ariaExpanded = ref(false);
const state = ref('shoulderR');
const computedValue10 = computed(() => computedValue.value?.rig.joints[state.value] ?? {
  x: 0,
  y: 0,
  z: 0
});
function fn2(arg) {
  if (computedValue.value) {
    emit('edit', fn_To(props.stage, computedValue.value.id, arg));
  }
}
function fn3(arg, arg2) {
  if (computedValue.value) {
    emit('edit', fn_qn2(props.stage, computedValue.value.id, {
      rig: fn_Fo(computedValue.value.rig, state.value, arg, arg2)
    }), fn(`joint:${state.value}:${arg}`));
  }
}
function fn4(arg, arg2) {
  if (computedValue.value) {
    emit('edit', fn_qn2(props.stage, computedValue.value.id, arg), fn(arg2));
  }
}
function fn5(arg) {
  if (!computedValue.value) return;
  const scale = Math.round(arg) / 100,
    {
      scale: scale2,
      ...value4
    } = computedValue.value,
    value5 = scale === 1 ? value4 : {
      ...value4,
      scale
    };
  emit('edit', {
    ...props.stage,
    actors: props.stage.actors.map(actor => actor.id === value5.id ? value5 : actor)
  }, fn('scale'));
}
function fn6(arg, arg2) {
  if (computedValue2.value) {
    emit('edit', fn_Io2(props.stage, computedValue2.value.id, arg), fn(arg2));
  }
}
function fn7(arg, arg2) {
  const value4 = computedValue2.value;
  if (!value4) return;
  const scaleY = value4.scaleY ?? 1,
    value5 = Math.abs(value4.y - scaleY / 2) < 0.001 && arg.scaleY !== undefined ? arg.scaleY / 2 : value4.y;
  fn6({
    ...arg,
    y: value5
  }, arg2);
}
function fn8(kind) {
  const value4 = computedValue2.value;
  if (!(!value4 || value4.kind === kind)) {
    if (kind === 'sphere') {
      const scaleX = value4.scaleX ?? 1,
        value5 = Math.abs(value4.y - (value4.scaleY ?? 1) / 2) < 0.001;
      emit('edit', fn_Io2(props.stage, value4.id, {
        kind,
        scaleX,
        scaleY: scaleX,
        scaleZ: scaleX,
        y: value5 ? scaleX / 2 : value4.y
      }));
      return;
    }
    emit('edit', fn_Io2(props.stage, value4.id, {
      kind
    }));
  }
}
function fn9(arg, arg2) {
  if (computedValue3.value) {
    emit('edit', patchCamera(props.stage, computedValue3.value.id, arg), arg2 ? fn(arg2) : undefined);
  }
}
const state2 = reactive({});
let value2 = null;
let value3 = false;
function fn10() {
  const value4 = getComputedStyle(document.documentElement).getPropertyValue('--bg-2').trim();
  return /^#[0-9a-f]{6}$/i.test(value4) ? value4 : '#f5f5f5';
}
function fn11() {
  if (value2 !== null) {
    clearTimeout(value2);
  }
  const value4 = fn10(),
    value5 = const_stage3dPosePresetStand.filter(item => {
      const value6 = map.get(`${value4}:${item.id}`);
      return value6 && (state2[item.id] = value6), !value6;
    }),
    fn12 = () => {
      value2 = null;
      const value6 = value5.shift();
      if (!(value3 || !value6)) {
        try {
          const value7 = fn_ye(),
            value8 = fn_To(patchCamera(value7, value7.cameraId, const_Ay2), value7.actors[0].id, value6.id),
            value9 = fn_cS(fn_Oo2(value8, value8.cameraId, 1), 112, value4);
          if (value9) {
            map.set(`${value4}:${value6.id}`, value9);
            state2[value6.id] = value9;
          }
        } catch {}
        value2 = setTimeout(fn12, 16);
      }
    };
  if (value5.length > 0) {
    value2 = setTimeout(fn12, 60);
  }
}
let mutationObserver = null;
onMounted(() => {
  if (computedValue.value) {
    fn11();
  }
  mutationObserver = new MutationObserver(() => {
    if (computedValue.value) {
      fn11();
    }
  });
  mutationObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });
});
watch(() => !!computedValue.value, arg => {
  if (arg) {
    fn11();
  }
});
onBeforeUnmount(() => {
  value3 = true;
  if (value2 !== null) {
    clearTimeout(value2);
  }
  mutationObserver?.disconnect();
});
</script>

<template>
  <div class="s3d-inspector" :data-kind="selection?.kind ?? 'scene'" data-testid="stage3d-inspector">
    <template v-if="computedValue">
      <h3 class="s3d-ins-title" data-testid="stage3d-inspector-title">{{ t('stage3d.actorN', { n: computedValue4 }) }}</h3>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.poseLabel') }}</div>
        <div class="s3d-presets" role="listbox" :aria-label="t('stage3d.poseLabel')">
          <button
            v-for="item in const_stage3dPosePresetStand"
            :key="item.id"
            type="button"
            role="option"
            class="s3d-preset"
            :class="{ 'is-active': computedValue9 === item.id }"
            :aria-selected="computedValue9 === item.id"
            :data-testid="`stage3d-preset-${item.id}`"
            @click="fn2(item.id)"
          >
            <span class="s3d-preset-thumb">
              <img v-if="state2[item.id]" :src="state2[item.id]" alt="" draggable="false">
            </span>
            <span class="s3d-preset-name">{{ t(item.labelKey) }}</span>
          </button>
        </div>
      </section>
      <section class="s3d-group">
        <button
          type="button"
          class="s3d-fold"
          :aria-expanded="ariaExpanded"
          data-testid="stage3d-fine-toggle"
          @click="ariaExpanded = !ariaExpanded"
        >
          <ChevronRightIcon
            :size="14"
            :stroke-width="1.75"
            class="s3d-fold-icon"
            :class="{ 'is-open': ariaExpanded }"
          />
          <span>{{ t('stage3d.fine') }}</span>
        </button>
        <div v-if="ariaExpanded" class="s3d-fold-body" data-testid="stage3d-fine-body">
          <label class="s3d-field s3d-field--select">
            <span class="s3d-field-label">{{ t('stage3d.jointLabel') }}</span>
            <select v-model="state" class="sh-input s3d-select" data-testid="stage3d-joint-select" @keydown.stop>
              <optgroup
                v-for="item in const_stage3dPoseGroupTorso"
                :key="item.labelKey"
                :label="t(item.labelKey)"
              >
                <option v-for="value4 in item.joints" :key="value4" :value="value4">{{ t(`stage3d.pose.joint.${value4}`) }}</option>
              </optgroup>
            </select>
          </label>
          <Stage3dField
            v-for="item in list"
            :key="item.key"
            :label="t(item.label)"
            :model-value="computedValue10[item.key]"
            :min="-180"
            :max="180"
            :step="5"
            unit="°"
            :testid="`stage3d-joint-${item.key}`"
            @update:modelValue="fn3(item.key, $event)"
            @settle="emit('settle')"
          />
        </div>
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.position') }}</div>
        <Stage3dField
          :label="t('stage3d.posX')"
          :model-value="computedValue.x"
          :min="-const_ge"
          :max="const_ge"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-actor-x"
          @update:modelValue="fn4({ x: $event }, 'x')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.posZ')"
          :model-value="computedValue.z"
          :min="-const_ge"
          :max="const_ge"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-actor-z"
          @update:modelValue="fn4({ z: $event }, 'z')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.facing')"
          :model-value="normalizeAngle(computedValue.rig.facing)"
          :min="-180"
          :max="180"
          :step="5"
          unit="°"
          testid="stage3d-actor-facing"
          @update:modelValue="fn4({ rig: { ...computedValue.rig, facing: $event } }, 'facing')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.bodyScale')"
          :model-value="Math.round((computedValue.scale ?? 1) * 100)"
          :min="50"
          :max="150"
          :step="1"
          unit="%"
          testid="stage3d-actor-scale"
          @update:modelValue="fn5($event)"
          @settle="emit('settle')"
        />
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.tint') }}</div>
        <div class="s3d-swatches" role="radiogroup" :aria-label="t('stage3d.tint')">
          <button
            v-for="item in GROUND_KINDS"
            :key="item"
            type="button"
            role="radio"
            class="s3d-swatch"
            :class="{ 'is-active': computedValue7 === item }"
            :aria-checked="computedValue7 === item"
            :title="t(value[item])"
            :aria-label="t(value[item])"
            :style="{ '--s3d-swatch': const_vo2[item].body }"
            :data-testid="`stage3d-tint-${item}`"
            @click="emit('edit', fn_ve(stage, computedValue.id, item))"
          />
        </div>
      </section>
    </template>
    <template v-else-if="computedValue2">
      <h3 class="s3d-ins-title" data-testid="stage3d-inspector-title">{{ t(computedValue2.kind === 'sphere' ? 'stage3d.sphereN' : 'stage3d.cubeN', { n: computedValue5 }) }}</h3>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.shape') }}</div>
        <div class="s3d-seg" role="radiogroup" :aria-label="t('stage3d.shape')">
          <button
            type="button"
            role="radio"
            class="s3d-seg-btn"
            :class="{ 'is-active': computedValue2.kind !== 'sphere' }"
            :aria-checked="computedValue2.kind !== 'sphere'"
            data-testid="stage3d-prop-kind-cube"
            @click="fn8('cube')"
          >{{ t('stage3d.cube') }}</button>
          <button
            type="button"
            role="radio"
            class="s3d-seg-btn"
            :class="{ 'is-active': computedValue2.kind === 'sphere' }"
            :aria-checked="computedValue2.kind === 'sphere'"
            data-testid="stage3d-prop-kind-sphere"
            @click="fn8('sphere')"
          >{{ t('stage3d.sphere') }}</button>
        </div>
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.size') }}</div>
        <Stage3dField
          v-if="computedValue2.kind === 'sphere'"
          :label="t('stage3d.diameter')"
          :model-value="computedValue2.scaleX ?? 1"
          :min="0.1"
          :max="5"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-prop-diameter"
          @update:modelValue="fn7({ scaleX: $event, scaleY: $event, scaleZ: $event }, 'size')"
          @settle="emit('settle')"
        />
        <template v-else>
          <Stage3dField
            :label="t('stage3d.width')"
            :model-value="computedValue2.scaleX ?? 1"
            :min="0.1"
            :max="5"
            :step="0.05"
            :digits="2"
            unit="m"
            testid="stage3d-prop-width"
            @update:modelValue="fn7({ scaleX: $event }, 'w')"
            @settle="emit('settle')"
          />
          <Stage3dField
            :label="t('stage3d.height')"
            :model-value="computedValue2.scaleY ?? 1"
            :min="0.1"
            :max="5"
            :step="0.05"
            :digits="2"
            unit="m"
            testid="stage3d-prop-height"
            @update:modelValue="fn7({ scaleY: $event }, 'h')"
            @settle="emit('settle')"
          />
          <Stage3dField
            :label="t('stage3d.depth')"
            :model-value="computedValue2.scaleZ ?? 1"
            :min="0.1"
            :max="5"
            :step="0.05"
            :digits="2"
            unit="m"
            testid="stage3d-prop-depth"
            @update:modelValue="fn7({ scaleZ: $event }, 'd')"
            @settle="emit('settle')"
          />
        </template>
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.position') }}</div>
        <Stage3dField
          :label="t('stage3d.posX')"
          :model-value="computedValue2.x"
          :min="-const_ge"
          :max="const_ge"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-prop-x"
          @update:modelValue="fn6({ x: $event }, 'x')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.posZ')"
          :model-value="computedValue2.z"
          :min="-const_ge"
          :max="const_ge"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-prop-z"
          @update:modelValue="fn6({ z: $event }, 'z')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.posY')"
          :model-value="computedValue2.y"
          :min="0"
          :max="4"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-prop-y"
          @update:modelValue="fn6({ y: $event }, 'y')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.rotation')"
          :model-value="normalizeAngle(computedValue2.rotateY ?? 0)"
          :min="-180"
          :max="180"
          :step="5"
          unit="°"
          testid="stage3d-prop-rotation"
          @update:modelValue="fn6({ rotateY: $event }, 'rot')"
          @settle="emit('settle')"
        />
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.tint') }}</div>
        <div class="s3d-swatches" role="radiogroup" :aria-label="t('stage3d.tint')">
          <button
            v-for="item in GROUND_KINDS"
            :key="item"
            type="button"
            role="radio"
            class="s3d-swatch"
            :class="{ 'is-active': computedValue7 === item }"
            :aria-checked="computedValue7 === item"
            :title="t(value[item])"
            :aria-label="t(value[item])"
            :style="{ '--s3d-swatch': const_bo2[item] }"
            :data-testid="`stage3d-tint-${item}`"
            @click="emit('edit', fn_ve(stage, computedValue2.id, item))"
          />
        </div>
      </section>
    </template>
    <template v-else-if="computedValue3">
      <h3 class="s3d-ins-title" data-testid="stage3d-inspector-title">{{ t('stage3d.cameraN', { n: computedValue6 }) }}</h3>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.fov') }}</div>
        <div class="s3d-seg" role="radiogroup" :aria-label="t('stage3d.fov')">
          <button
            v-for="fov in list2"
            :key="fov.key"
            type="button"
            role="radio"
            class="s3d-seg-btn"
            :class="{ 'is-active': Math.round(computedValue3.fov) === fov.value }"
            :aria-checked="Math.round(computedValue3.fov) === fov.value"
            :data-testid="`stage3d-fov-${fov.key}`"
            @click="fn9({ fov: fov.value })"
          >{{ t(fov.label) }}</button>
        </div>
        <Stage3dField
          :label="t('stage3d.fov')"
          :model-value="computedValue3.fov"
          :min="const_me.min"
          :max="const_me.max"
          :step="1"
          unit="°"
          testid="stage3d-camera-fov"
          @update:modelValue="fn9({ fov: $event }, 'fov')"
          @settle="emit('settle')"
        />
        <button
          type="button"
          class="sh-btn sh-btn-secondary sh-btn-sm s3d-wide-btn"
          data-testid="stage3d-frame-all"
          @click="emit('edit', fn_Oo2(stage, computedValue3.id, aspect))"
        ><ScanIcon :size="14" :stroke-width="1.75" />{{ t('stage3d.frameAll') }}</button>
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.cameraPosition') }}</div>
        <Stage3dField
          :label="t('stage3d.posX')"
          :model-value="computedValue3.x"
          :min="-12"
          :max="12"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-camera-x"
          @update:modelValue="fn9({ x: $event }, 'x')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.posZ')"
          :model-value="computedValue3.z"
          :min="-12"
          :max="12"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-camera-z"
          @update:modelValue="fn9({ z: $event }, 'z')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.posY')"
          :model-value="computedValue3.y"
          :min="0.1"
          :max="8"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-camera-y"
          @update:modelValue="fn9({ y: $event }, 'y')"
          @settle="emit('settle')"
        />
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.cameraTarget') }}</div>
        <Stage3dField
          :label="t('stage3d.posX')"
          :model-value="computedValue3.targetX"
          :min="-12"
          :max="12"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-camera-tx"
          @update:modelValue="fn9({ targetX: $event }, 'tx')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.posZ')"
          :model-value="computedValue3.targetZ"
          :min="-12"
          :max="12"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-camera-tz"
          @update:modelValue="fn9({ targetZ: $event }, 'tz')"
          @settle="emit('settle')"
        />
        <Stage3dField
          :label="t('stage3d.posY')"
          :model-value="computedValue3.targetY"
          :min="0"
          :max="4"
          :step="0.05"
          :digits="2"
          unit="m"
          testid="stage3d-camera-ty"
          @update:modelValue="fn9({ targetY: $event }, 'ty')"
          @settle="emit('settle')"
        />
      </section>
    </template>
    <template v-else>
      <h3 class="s3d-ins-title" data-testid="stage3d-inspector-title">{{ t('stage3d.scene') }}</h3>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.background') }}</div>
        <div class="s3d-seg" role="radiogroup" :aria-label="t('stage3d.background')">
          <button
            type="button"
            role="radio"
            class="s3d-seg-btn"
            :class="{ 'is-active': computedValue8 === 'light' }"
            :aria-checked="computedValue8 === 'light'"
            data-testid="stage3d-bg-light"
            @click="emit('edit', fn_So(stage, 'light'))"
          >{{ t('stage3d.bgLight') }}</button>
          <button
            type="button"
            role="radio"
            class="s3d-seg-btn"
            :class="{ 'is-active': computedValue8 === 'dark' }"
            :aria-checked="computedValue8 === 'dark'"
            data-testid="stage3d-bg-dark"
            @click="emit('edit', fn_So(stage, 'dark'))"
          >{{ t('stage3d.bgDark') }}</button>
        </div>
      </section>
      <section class="s3d-group">
        <div class="s3d-group-label">{{ t('stage3d.grid') }}</div>
        <div class="s3d-seg" role="radiogroup" :aria-label="t('stage3d.grid')">
          <button
            type="button"
            role="radio"
            class="s3d-seg-btn"
            :class="{ 'is-active': ariaChecked }"
            :aria-checked="ariaChecked"
            data-testid="stage3d-grid-on"
            @click="emit('edit', fn_Lo(stage, true))"
          >{{ t('stage3d.on') }}</button>
          <button
            type="button"
            role="radio"
            class="s3d-seg-btn"
            :class="{ 'is-active': !ariaChecked }"
            :aria-checked="!ariaChecked"
            data-testid="stage3d-grid-off"
            @click="emit('edit', fn_Lo(stage, false))"
          >{{ t('stage3d.off') }}</button>
        </div>
      </section>
    </template>
  </div>
</template>

<style>
.s3d-ins-title {
  color: var(--text-0);
  font: 600 var(--sh-font-body)/1.4 var(--font-body);
  margin: 0 0 var(--sp-4);
}

.s3d-group {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  margin-bottom: var(--sp-5);
}

.s3d-group:last-child {
  margin-bottom: 0;
}

.s3d-group-label {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-weight: 500;
}

.s3d-field {
  align-items: center;
  display: grid;
  gap: var(--sp-2);
  grid-template-columns: 56px minmax(0,1fr) 68px;
  min-height: var(--sh-btn-h-sm);
}

.s3d-field--select {
  grid-template-columns: 56px minmax(0,1fr);
}

.s3d-field-label {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.s3d-select {
  font-size: var(--sh-font-xs);
  height: var(--sh-btn-h-sm);
  padding: 0 6px;
}

.s3d-wide-btn {
  align-self: flex-start;
}

.s3d-presets {
  display: grid;
  gap: var(--sp-2);
  grid-template-columns: repeat(3,minmax(0,1fr));
}

.s3d-preset {
  align-items: stretch;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px 4px 6px;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.s3d-preset:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.s3d-preset.is-active {
  border-color: var(--border-focus);
  color: var(--text-0);
}

.s3d-preset:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.s3d-preset-thumb {
  aspect-ratio: 1;
  background: var(--bg-2);
  border-radius: 6px;
  display: block;
  overflow: hidden;
}

.s3d-preset-thumb img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.s3d-preset-name {
  font-size: var(--sh-font-xs);
  line-height: 1.3;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.s3d-fold {
  align-items: center;
  align-self: flex-start;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font: 500 var(--sh-font-xs)/1 var(--font-body);
  gap: 4px;
  height: var(--sh-btn-h-sm);
  margin-left: -4px;
  padding: 0 6px 0 4px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.s3d-fold:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.s3d-fold-icon {
  transition: transform var(--sh-dur-panel) var(--sh-ease);
}

.s3d-fold-icon.is-open {
  transform: rotate(90deg);
}

.s3d-fold-body {
  flex-direction: column;
}

.s3d-fold-body,
.s3d-swatches {
  display: flex;
  gap: var(--sp-2);
}

.s3d-swatch {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--s3d-swatch);
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  cursor: pointer;
  height: 24px;
  padding: 0;
  width: 24px;
}

.s3d-swatch.is-active {
  outline: 2px solid var(--border-focus);
  outline-offset: 2px;
}

.s3d-swatch:focus-visible {
  outline: 2px solid var(--button-focus);
  outline-offset: 2px;
}
</style>
