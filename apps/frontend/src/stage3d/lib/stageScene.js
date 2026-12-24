import { fn_Se } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { orbitOfCamera } from "@/quick/asset-picker/lib/stage3dDocument.js";
import { activeCamera, const_Kn, fn_Bn, fn_Mo2, fn_mo, fn_xo } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { const_Wn, fn_Bo, fn_Do, fn_Eo, fn_Fe, fn_Go, fn_Jo2, fn_Ko2, fn_Uo2, fn_Vo, fn_Zo2, fn_wo, toScenePoint } from "@/quick/asset-picker/lib/stage3dCamera.js";
import { fn_JM, fn_Nl, fn_Yu2, fn_ah, fn_ch, fn_dh, fn_el, fn_eo, fn_jM2, fn_lh, fn_oh, fn_uh } from "@/stage3d/lib/stageRenderer.js";

function fn_aS(arg, arg2, arg3, arg4, arg5) {
  let value = null;
  const fn = (selection, arg6, arg7) => {
    if (arg6 > arg7) return;
    const score = arg6 / arg7;
    if (value === null || score < value.score) {
      value = {
        selection,
        score
      };
    }
  };
  for (const actor of arg.actors) {
    const value2 = fn_mo(arg, actor),
      value3 = value2.rotation * Math.PI / 180,
      value4 = fn_Se(actor.rig);
    for (const item of ['head', 'chest', 'hips', 'kneeL', 'kneeR']) {
      const value5 = value4[item],
        list = [(value5[0] * Math.cos(value3) + value5[2] * Math.sin(value3)) * value2.scale + value2.offset[0], value5[1] * value2.scale + value2.offset[1], (-value5[0] * Math.sin(value3) + value5[2] * Math.cos(value3)) * value2.scale + value2.offset[2]],
        value6 = fn_Vo(arg2, list);
      if (value6 !== null) {
        fn({
          kind: 'actor',
          id: actor.id
        }, Math.hypot(value6.x - arg3, value6.y - arg4), Math.max(14, 0.22 * value2.scale * arg2.focal / value6.depth));
      }
    }
  }
  for (const prop of arg.props ?? []) {
    const [value2, value3] = toScenePoint(arg, prop.x, prop.z),
      value4 = fn_Vo(arg2, [value2, prop.y, value3]);
    if (value4 === null) continue;
    const value5 = Math.max(prop.scaleX ?? 1, prop.scaleY ?? 1, prop.scaleZ ?? 1) / 2;
    fn({
      kind: 'prop',
      id: prop.id
    }, Math.hypot(value4.x - arg3, value4.y - arg4), Math.max(14, value5 * arg2.focal / value4.depth));
  }
  if (arg5) for (const camera of arg.cameras) {
    const value2 = fn_Vo(arg2, [camera.x, camera.y, camera.z]);
    if (value2 !== null) {
      fn({
        kind: 'camera',
        id: camera.id
      }, Math.hypot(value2.x - arg3, value2.y - arg4), Math.max(14, 0.24 * arg2.focal / value2.depth));
    }
  }
  return value?.selection ?? null;
}

export function fn_oS(arg) {
  const {
    canvas
  } = arg;
  let stage = null,
    value = null,
    value2 = 'free',
    value3 = 16 / 9,
    width = 2,
    height = 2,
    value4 = null,
    value5 = null,
    value6 = false;
  const value7 = fn_ah(),
    fn = () => {
      const value9 = typeof window < 'u' && window.devicePixelRatio || 1;
      return Math.max(1, Math.min(arg.lite() ? 1 : 2, value9));
    },
    frame = () => fn_Eo(width, height, value3),
    fn2 = () => (value4 === null && (value4 = stage === null ? {
      yaw: 22,
      pitch: 12,
      distance: 4.2,
      target: [0, 0.92, 0]
    } : fn_Ko2(stage)), value4),
    view = () => {
      if (value2 === 'camera' && stage !== null) {
        const value10 = activeCamera(stage);
        return {
          eye: [value10.x, value10.y, value10.z],
          target: [value10.targetX, value10.targetY, value10.targetZ],
          focal: fn_Uo2(frame().height, value10.fov),
          width,
          height
        };
      }
      const value9 = fn2();
      return {
        eye: fn_Go(value9),
        target: value9.target,
        focal: fn_Uo2(height, const_Wn),
        width,
        height
      };
    },
    fn3 = () => {
      const value9 = arg.theme();
      return fn_Mo2(stage, value2 === 'free' ? {
        labels: true,
        backdrop: {
          sky: value9.sky,
          ground: value9.ground
        },
        nameOf: arg.nameOf
      } : {
        labels: false
      });
    },
    fn4 = () => value2 === 'free' ? {
      visible: true,
      color: arg.theme().grid
    } : {
      visible: fn_xo(stage),
      color: fn_Nl(const_Kn[fn_Bn(stage)].ground)
    },
    value8 = fn_JM({
      paint(arg2) {
        value5 = '2d';
        const ratio = fn(),
          width2 = Math.round(width * ratio),
          height2 = Math.round(height * ratio);
        if (canvas.width !== width2 || canvas.height !== height2) {
          canvas.width = width2;
          canvas.height = height2;
        }
        const context = canvas.getContext('2d');
        if (context === null || stage === null) return;
        const view2 = view(),
          value9 = fn4();
        fn_dh({
          ctx: context,
          width,
          height,
          ratio,
          stage,
          renderStage: arg2.stage,
          view: view2,
          poseCamera: value2 === 'camera' ? orbitOfCamera(activeCamera(stage)) : fn_Do(fn2(), const_Wn),
          grid: value9.visible,
          cameras: value2 === 'free',
          marker: value2 === 'free' ? fn_Yu2(stage, value) : null,
          accent: arg.theme().accent
        });
      },
      pick: () => null
    }),
    fn5 = arg2 => {
      const value9 = fn2();
      arg2.framed = true;
      arg2.orbitState.yaw = value9.yaw;
      arg2.orbitState.pitch = value9.pitch;
      arg2.orbitState.distance = value9.distance;
      arg2.orbitState.target.set(value9.target[0], value9.target[1], value9.target[2]);
    };
  return {
    rendererKind: () => value5,
    setSize(arg2, arg3) {
      width = Math.max(2, Math.round(arg2));
      height = Math.max(2, Math.round(arg3));
    },
    setMode(arg2) {
      value2 = arg2;
    },
    setAspect(arg2) {
      if (Number.isFinite(arg2) && arg2 > 0) {
        value3 = arg2;
      }
    },
    setStage(arg2) {
      stage = arg2;
    },
    setSelection(arg2) {
      value = arg2;
    },
    render: () => {
      if (value6 || stage === null || width < 2 || height < 2) return;
      const value9 = fn(),
        stage2 = fn3(),
        value10 = {
          canvas,
          stage: stage2,
          mode: value2 === 'free' ? 'director' : 'camera',
          camera: fn_Do(fn2(), const_Wn),
          size: Math.round(width * value9),
          height: Math.round(height * value9),
          pano: null,
          guides: false,
          draft: null
        },
        value11 = fn_eo(canvas),
        value12 = value11 === undefined ? null : fn_el(value11);
      if (value12 !== null) {
        fn5(value12);
      }
      value8.renderer.paint(value10);
      const value13 = fn_eo(canvas);
      if (value13 === undefined) return;
      value5 = '3d';
      const value14 = fn_el(value13);
      if (value14 === null) return;
      if (value12 === null) {
        fn5(value14);
        value13.render(stage2);
      }
      const value15 = fn4();
      fn_ch(value14, !arg.lite());
      fn_oh(value14, value7, stage);
      fn_lh(value14, value15.visible, value15.color);
      fn_jM2(value14, value7, value2 === 'free' ? fn_Yu2(stage, value) : null, arg.theme().accent);
      if (value2 === 'camera') {
        value14.camera.fov = fn_Bo(view().focal, height);
        value14.camera.updateProjectionMatrix();
      }
      value14.renderer.render(value14.scene, value14.camera);
    },
    pick(arg2, arg3) {
      if (stage === null) return null;
      const value9 = value5 === '3d' ? fn_eo(canvas) : undefined;
      if (value9 !== undefined) {
        const value10 = value9.pick(arg2, arg3);
        return value10 === null ? null : value10.target === 'object' ? {
          kind: 'prop',
          id: value10.id
        } : {
          kind: value10.target,
          id: value10.id
        };
      }
      return fn_aS(stage, view(), arg2, arg3, value2 === 'free');
    },
    pointOnPlane: (arg2, arg3, arg4) => fn_Jo2(view(), arg2, arg3, arg4),
    view,
    frame,
    orbit(arg2, arg3) {
      value4 = fn_wo(fn2(), arg2, arg3);
    },
    zoom(arg2) {
      value4 = fn_Zo2(fn2(), arg2);
    },
    pan(arg2, arg3) {
      const value9 = fn2(),
        value10 = view(),
        {
          right,
          up
        } = fn_Fe(value10),
        value11 = value9.distance / value10.focal,
        value12 = -arg2 * value11,
        value13 = arg3 * value11;
      value4 = {
        ...value9,
        target: [value9.target[0] + right[0] * value12 + up[0] * value13, Math.max(0, value9.target[1] + right[1] * value12 + up[1] * value13), value9.target[2] + right[2] * value12 + up[2] * value13]
      };
    },
    resetFreeView() {
      value4 = stage === null ? null : fn_Ko2(stage);
    },
    dispose() {
      if (!value6) {
        value6 = true;
        fn_uh(value7);
        value8.dispose();
      }
    }
  };
}
