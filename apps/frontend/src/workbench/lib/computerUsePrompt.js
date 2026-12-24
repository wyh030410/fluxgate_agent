import { onBeforeUnmount, onMounted, readonly, ref } from "vue";
import { request } from "@/shared/lib/api.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { fn_Vxe2, fn_kce } from "@/shared/lib/computerUseApi.js";

const const_Fa = fn_kce(request);

const const_Ga = ref(null);

let const_Ea = 0;

let const_Qa = false;

let const_ra = 0;

async function fn_SR(arg) {
  let count = 0;
  for (; const_Qa && arg === const_ra;) try {
    const value = await const_Fa.activity(const_Ga.value?.seq ?? 0, 25000);
    if (arg !== const_ra) return;
    const_Ga.value = value;
    count = 0;
  } catch {
    count++;
    await new Promise(resolve => setTimeout(resolve, fn_Vxe2(count)));
  }
}

function fn_IR() {
  if (!const_Qa) {
    const_Qa = true;
    const_ra++;
    fn_SR(const_ra);
  }
}

function fn_PR() {
  const_Qa = false;
  const_ra++;
}

function fn_ER() {
  return typeof document > 'u' ? false : document.visibilityState === 'visible' && document.hasFocus();
}

export function fn_zd(arg = {}) {
  const set21 = new Set(),
    fn = () => {
      const value2 = const_Ga.value?.active?.key;
      !arg.ackWhenVisible || !value2 || set21.has(value2) || !fn_ER() || (set21.add(value2), const_Fa.ackIndicator(value2).catch(() => set21.delete(value2)));
    };
  let value = null;
  return onMounted(() => {
    const_Ea++;
    fn_IR();
    if (arg.ackWhenVisible) {
      value = setInterval2(fn, 200);
    }
  }), onBeforeUnmount(() => {
    if (value) {
      clearInterval(value);
    }
    const_Ea = Math.max(0, const_Ea - 1);
    if (const_Ea === 0) {
      fn_PR();
    }
  }), {
    snapshot: readonly(const_Ga),
    stop: arg2 => const_Fa.stop(arg2),
    answer: (arg2, arg3) => const_Fa.answerAccess(arg2, arg3)
  };
}

const httpsFluxgateTechKey = 'https://fluxgate.tech';

export const destination = `${httpsFluxgateTechKey}/v1/audio/transcriptions`;

const set14 = new Set(['VOICE_AUDIO_INVALID', 'VOICE_AUDIO_TOO_LARGE', 'VOICE_TIMEOUT', 'VOICE_CANCELLED', 'VOICE_PROVIDER_UNAVAILABLE', 'VOICE_CONSENT_REQUIRED', 'VOICE_SERVICE_FAILED', 'VOICE_LANGUAGE_UNAVAILABLE', 'VOICE_SERVICE_UNAVAILABLE']);

function fn_ZR(arg, arg2, arg3 = 16000) {
  if (!arg.length || !Number.isFinite(arg2) || arg2 < 1) throw new Error('VOICE_AUDIO_INVALID');
  const value = arg.reduce((total, item) => total + item.length, 0);
  if (!value) throw new Error('VOICE_AUDIO_INVALID');
  const float32Array = new Float32Array(value);
  let length = 0;
  for (const item of arg) {
    float32Array.set(item, length);
    length += item.length;
  }
  const value2 = Math.max(1, Math.floor(value * arg3 / arg2)),
    int16Array = new Int16Array(value2),
    value3 = arg2 / arg3;
  for (let count = 0; count < value2; count += 1) {
    const value4 = Math.floor(count * value3),
      value5 = Math.min(value, Math.max(value4 + 1, Math.floor((count + 1) * value3)));
    let count2 = 0;
    for (let value7 = value4; value7 < value5; value7 += 1) {
      count2 += float32Array[value7];
    }
    const value6 = Math.max(-1, Math.min(1, count2 / (value5 - value4)));
    int16Array[count] = value6 < 0 ? Math.round(value6 * 32768) : Math.round(value6 * 32767);
  }
  const uint8Array = new Uint8Array(44 + int16Array.byteLength),
    dataView = new DataView(uint8Array.buffer),
    fn = (arg4, arg5) => {
      for (let count = 0; count < arg5.length; count += 1) {
        uint8Array[arg4 + count] = arg5.charCodeAt(count);
      }
    };
  fn(0, 'RIFF');
  dataView.setUint32(4, uint8Array.byteLength - 8, true);
  fn(8, 'WAVE');
  fn(12, 'fmt ');
  dataView.setUint32(16, 16, true);
  dataView.setUint16(20, 1, true);
  dataView.setUint16(22, 1, true);
  dataView.setUint32(24, arg3, true);
  dataView.setUint32(28, arg3 * 2, true);
  dataView.setUint16(32, 2, true);
  dataView.setUint16(34, 16, true);
  fn(36, 'data');
  dataView.setUint32(40, int16Array.byteLength, true);
  for (let count = 0; count < int16Array.length; count += 1) {
    dataView.setInt16(44 + count * 2, int16Array[count], true);
  }
  return float32Array.fill(0), int16Array.fill(0), uint8Array;
}

function fn_eA2(arg) {
  return arg?.name === 'NotAllowedError' || arg?.name === 'SecurityError' ? 'permission_denied' : arg?.name === 'NotFoundError' || arg?.name === 'DevicesNotFoundError' ? 'no_device' : 'capture_failed';
}

export function fn_tA({
  mediaDevices = globalThis.navigator?.mediaDevices,
  createAudioContext = () => new globalThis.AudioContext(),
  transcribe,
  confirmRemote = async () => false,
  onTranscript = () => {},
  onState = () => {},
  onError = () => {},
  timeoutMs = 45000,
  maxRecordingMs = 120000
}) {
  let value = 'idle',
    count = 0,
    value2,
    value3,
    mediaStreamSource,
    scriptProcessor,
    list = [],
    sampleRate = 0,
    abortController,
    value4,
    value5,
    value6;
  const fn = arg => {
      value = arg;
      onState(arg);
    },
    fn2 = () => {
      for (const item of value2?.getTracks?.() ?? []) {
        item.stop();
      }
      value2 = undefined;
    },
    fn3 = ({
      discardSamples = true
    } = {}) => {
      if (discardSamples) {
        for (const item of list) {
          item.fill(0);
        }
        list = [];
      }
      if (scriptProcessor) {
        scriptProcessor.onaudioprocess = null;
      }
      scriptProcessor?.disconnect?.();
      mediaStreamSource?.disconnect?.();
      scriptProcessor = undefined;
      mediaStreamSource = undefined;
      const value8 = value3;
      value3 = undefined;
      if (value8 && value8.state !== 'closed') {
        value8.close().catch(() => {});
      }
    },
    cancel = () => {
      count += 1;
      abortController?.abort();
      abortController = undefined;
      clearTimeout(value6);
      value6 = undefined;
      value5?.fill(0);
      value5 = undefined;
      value4?.(false);
      value4 = undefined;
      fn2();
      fn3();
      fn('idle');
    };
  function fn4(arg, arg2) {
    return new Promise((resolve, reject) => {
      const fn5 = () => reject(new Error('VOICE_CANCELLED'));
      if (arg2.aborted) {
        fn5();
        return;
      }
      arg2.addEventListener('abort', fn5, {
        once: true
      });
      Promise.resolve().then(() => {
        if (arg2.aborted) throw new Error('VOICE_CANCELLED');
        return arg();
      }).then(resolve, reject).finally(() => {
        arg2.removeEventListener('abort', fn5);
      });
    });
  }
  async function start(arg) {
    if (!['idle', 'error'].includes(value)) return;
    if (!['fluxgate_gateway', 'windows_offline'].includes(arg)) {
      onError('VOICE_PROVIDER_UNAVAILABLE');
      fn('error');
      return;
    }
    if (!mediaDevices?.getUserMedia) {
      onError('capture_unavailable');
      fn('error');
      return;
    }
    const value8 = ++count;
    abortController = new AbortController();
    fn('requesting');
    try {
      const userMedia = await mediaDevices.getUserMedia({
        audio: true
      });
      if (value8 !== count) {
        for (const track of userMedia.getTracks()) {
          track.stop();
        }
        return;
      }
      if (value2 = userMedia, value3 = createAudioContext(), sampleRate = value3.sampleRate, mediaStreamSource = value3.createMediaStreamSource(value2), scriptProcessor = value3.createScriptProcessor(4096, 1, 1), scriptProcessor.onaudioprocess = arg2 => {
        if (value8 === count && value === 'recording') {
          list.push(new Float32Array(arg2.inputBuffer.getChannelData(0)));
        }
        arg2.outputBuffer?.getChannelData?.(0)?.fill(0);
      }, mediaStreamSource.connect(scriptProcessor), scriptProcessor.connect(value3.destination), value3.state === 'suspended' && (await value3.resume()), value8 !== count) return;
      fn('recording');
      value7 = arg;
      value6 = setTimeout(() => {
        stop();
      }, maxRecordingMs);
    } catch (error) {
      if (value8 !== count) return;
      fn2();
      fn3();
      onError(fn_eA2(error));
      fn('error');
    }
  }
  let value7 = 'fluxgate_gateway';
  async function stop() {
    if (value !== 'recording') return;
    const value8 = count,
      provider = value7;
    clearTimeout(value6);
    value6 = undefined;
    fn('processing');
    fn2();
    fn3({
      discardSamples: false
    });
    let audio;
    try {
      audio = fn_ZR(list, sampleRate);
    } catch {
      for (const item of list) {
        item.fill(0);
      }
      list = [];
      onError('capture_failed');
      fn('error');
      return;
    }
    value5 = audio;
    for (const item of list) {
      item.fill(0);
    }
    list = [];
    const value9 = abortController ?? new AbortController();
    abortController = value9;
    let value10,
      remoteConfirmed = provider !== 'fluxgate_gateway';
    try {
      if (provider === 'fluxgate_gateway') {
        fn('confirming');
        const promise = await new Promise(resolve => {
          value4 = resolve;
          Promise.resolve(confirmRemote({
            destination
          })).then(resolve).catch(() => resolve(false));
        });
        if (value8 === count && (value4 = undefined), !promise || value8 !== count) {
          if (value8 === count) {
            fn('idle');
          }
          return;
        }
        remoteConfirmed = true;
        fn('processing');
      }
      value10 = setTimeout(() => value9.abort(), timeoutMs);
      const value11 = await fn4(() => transcribe({
        provider,
        audio,
        mimeType: 'audio/wav',
        remoteConfirmed,
        signal: value9.signal
      }), value9.signal);
      if (value8 === count && !value9.signal.aborted) {
        const value12 = typeof value11 == 'string' ? value11 : value11?.text;
        if (typeof value12 != 'string' || !value12.trim()) throw new Error('VOICE_SERVICE_FAILED');
        onTranscript(value12);
        fn('idle');
      }
    } catch (error) {
      if (value8 === count) {
        const value11 = set14.has(error?.code) ? error.code : 'recognition_failed';
        onError(value9.signal.aborted ? 'recognition_timeout' : value11);
        fn('error');
      }
    } finally {
      clearTimeout(value10);
      audio?.fill(0);
      if (value5 === audio) {
        value5 = undefined;
      }
      if (value8 === count) {
        abortController = undefined;
      }
    }
  }
  return {
    get state() {
      return value;
    },
    start,
    stop,
    cancel,
    destroy() {
      cancel();
    }
  };
}
