import { reactive } from "vue";
import { fn_SS3 } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { quickAPI } from "@/quick/api/lib/quickApi.js";
import { fn_quick } from "@/projects/session-status/lib/quickSessionStatus.js";

export const quickMediaSubmittedKey = 'quick:media-submitted';

const const_ht = reactive(new Set());

const const_gt = reactive(new Set());

function fn_ro(sessionId, messages) {
  if (!(typeof window > 'u')) {
    window.dispatchEvent(new CustomEvent(quickMediaSubmittedKey, {
      detail: {
        sessionId,
        messages
      }
    }));
  }
}

function fn_qi(arg, arg2) {
  if (!(typeof window > 'u')) {
    window.setTimeout(async () => {
      try {
        const progress = await quickAPI.getProgress(arg);
        if (progress.some(item => item.status === 'processing') || fn_quick().completeMediaForeground(arg), progress.length === 0) return;
        for (const item of progress) if (arg2.has(item.id) && item.status === 'failed' && fn_SS3(item.error)) break;
        fn_ro(arg, progress);
      } catch {}
    }, 900);
  }
}

function fn_Ht(arg, arg2) {
  if (arg2.some(item => item.status === 'processing')) {
    fn_quick().trackMedia(arg);
  }
  fn_qi(arg, new Set(arg2.filter(item => item.status === 'processing').map(item => item.id)));
  for (const item of arg2) if (item.status === 'failed' && fn_SS3(item.error)) break;
  fn_ro(arg, arg2);
  if (typeof window < 'u') {
    window.dispatchEvent(new Event('studio:recent-changed'));
  }
}

async function submitRun(arg, arg2) {
  if (!arg || const_ht.has(arg)) return null;
  const_ht.add(arg);
  try {
    const messages = (await quickAPI.submitWorkflowRun(arg, {
      workflow: arg2.workflow,
      run_id: arg2.runId,
      ...(arg2.configId ? {
        config_id: arg2.configId
      } : {}),
      ...(arg2.model ? {
        model: arg2.model
      } : {}),
      ...(arg2.resolution ? {
        resolution: arg2.resolution
      } : {}),
      ...(arg2.quality ? {
        quality: arg2.quality
      } : {}),
      ...(arg2.anchorNote ? {
        anchor_note: arg2.anchorNote
      } : {}),
      ...(arg2.title ? {
        title: arg2.title
      } : {}),
      jobs: arg2.jobs
    })).messages ?? [];
    return fn_Ht(arg, messages), messages;
  } catch (error) {
    return showError(error, {
      fallback: 'quick.media.submitFailed'
    }), null;
  } finally {
    const_ht.delete(arg);
  }
}

async function cancelRuns(arg, arg2) {
  if (!(!arg || arg2.length === 0 || const_gt.has(arg))) {
    const_gt.add(arg);
    try {
      for (const item of arg2) {
        const value = await quickAPI.cancelWorkflowRun(arg, item);
        fn_Ht(arg, value.messages ?? []);
      }
    } catch (error) {
      showError(error);
    } finally {
      const_gt.delete(arg);
    }
  }
}

async function rerunMessage(arg, arg2) {
  try {
    const value = await quickAPI.rerunWorkflowMessage(arg2);
    fn_Ht(arg, value.messages ?? []);
  } catch (error) {
    showError(error, {
      fallback: 'quick.media.submitFailed'
    });
  }
}

export function useQuickRuns() {
  return {
    submitRun,
    cancelRuns,
    rerunMessage,
    isSubmitting: arg => const_ht.has(arg),
    isCancelling: arg => const_gt.has(arg)
  };
}

export const const_Cs = {
  product: '商品主体',
  packaging: '包装',
  detail: '细节/角度',
  style: '风格参考',
  layout: '版式参考'
};

export const const_uo = [{
  key: 'main',
  label: '主图',
  description: '干净背景，突出商品主体',
  count: 1,
  enabled: true,
  refRole: 'product'
}, {
  key: 'selling-point',
  label: '卖点图',
  description: '用画面展示商品核心卖点',
  count: 2,
  enabled: true,
  refRole: 'product'
}, {
  key: 'scene',
  label: '场景图',
  description: '真实生活或使用场景',
  count: 2,
  enabled: true,
  refRole: 'product'
}, {
  key: 'detail',
  label: '细节图',
  description: '材质、结构或工艺特写',
  count: 1,
  enabled: true,
  refRole: 'detail'
}, {
  key: 'spec',
  label: '规格图',
  description: '尺寸、容量或参数展示',
  count: 1,
  enabled: false,
  refRole: 'product'
}, {
  key: 'model',
  label: '使用图',
  description: '人物上手或穿戴效果',
  count: 1,
  enabled: false,
  refRole: 'product'
}];

export function fn_Pi() {
  return {
    projectId: '',
    projectName: '',
    category: '通用商品',
    platform: '通用',
    language: '中文',
    customLanguage: '',
    size: '1:1',
    whiteBackground: false,
    productName: '',
    promptInfo: '',
    slots: const_uo.map(item => ({
      ...item
    }))
  };
}

export function fn_co(arg) {
  return arg.language === 'custom' ? arg.customLanguage?.trim() ?? '' : arg.language;
}

export function fn_Li(arg, arg2) {
  const value = {
    main: ['以纯净高级背景完整展示商品主体，突出正面与侧面结构、材质和屏幕/镜头等关键设计，商品居中但保留自然阴影和真实比例'],
    'selling-point': ['制作卖点视觉图：用局部放大、功能结果或使用场景形成构图分区，突出核心功能和购买理由，不要只是商品正面照', '制作第二张卖点视觉图：聚焦差异化优势和附加价值，使用与第一张不同的视角、背景、光线和视觉重点'],
    scene: ['制作真实生活场景图：商品自然融入室内或日常环境，加入合理背景道具和环境光，呈现使用氛围，不要白底棚拍', '制作第二张场景图：换成不同环境或使用时刻，如户外、办公或休闲场景，机位、背景、光线和整体氛围必须与第一张明显不同'],
    detail: ['制作微距细节图：近距离突出材质、工艺、接口或结构，浅景深、高细节，构图聚焦局部而非完整商品'],
    spec: ['制作规格信息图：突出尺寸、容量或参数关系，使用清晰的辅助构图和留白，不复制主图构图'],
    model: ['制作人物使用图：展示手持、佩戴或实际使用状态，突出人与商品的交互和真实尺度']
  }[arg.key] ?? ['使用与同组其他图片不同的构图、视角、背景和视觉重点'];
  return value[Math.min(arg2, value.length - 1)];
}

export function fn_Di(arg, arg2) {
  return arg.whiteBackground === true && arg2.key === 'main' ? '1:1' : arg.size;
}

export function fn_Fi(arg, arg2) {
  return arg.whiteBackground !== true || arg2.key !== 'main' ? '' : '主图平台合规硬约束：背景必须是纯白 #FFFFFF，严禁出现任何文字、水印、Logo 叠加、边框、投影、道具、场景或其他颜色；商品正面平铺居中，商品占画面至少 85%，主体边缘完整、不被裁切，不留多余负空间。';
}
