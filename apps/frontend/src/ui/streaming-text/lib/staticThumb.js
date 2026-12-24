

export function createStreamingText(arg) {
  const value = {
      active: false,
      streamingText: '',
      step: '',
      charsReceived: 0
    },
    fn = () => {
      arg?.({
        ...value
      });
    };
  return {
    get state() {
      return value;
    },
    begin(step = 'starting') {
      value.active = true;
      value.streamingText = '';
      value.step = step;
      value.charsReceived = 0;
      fn();
    },
    setStep(step) {
      if (value.active) {
        value.step = step;
        fn();
      }
    },
    pushDelta(streamingText) {
      return !value.active || !streamingText || (value.streamingText += streamingText, value.charsReceived += streamingText.length, fn()), value.streamingText;
    },
    resetText() {
      if (value.active) {
        value.streamingText = '';
        value.charsReceived = 0;
        fn();
      }
    },
    abort() {
      value.active = false;
      value.streamingText = '';
      value.step = '';
      value.charsReceived = 0;
      fn();
    },
    fail() {
      value.active = false;
      value.streamingText = '';
      value.step = '';
      value.charsReceived = 0;
      fn();
    },
    async commit(arg2, arg3) {
      const value2 = typeof arg2 == 'string' && arg2.length > 0 ? arg2 : value.streamingText;
      return value.active = false, value.streamingText = '', value.step = '', value.charsReceived = 0, fn(), await arg3.applyDraft(value2), arg3.markSaved && (await arg3.markSaved(value2)), value2;
    }
  };
}

const const_h = [160, 320, 480, 640, 960];

const const_L = /\.(png|jpe?g|webp|gif|bmp|avif)$/i;

function fn_O(arg) {
  for (const item of const_h) if (item >= arg) return item;
  return const_h[const_h.length - 1];
}

export function fn_staticThumb(arg, arg2 = 320) {
  if (!arg) return '';
  const value = String(arg);
  if (/^(data:|blob:|https?:)/i.test(value)) return value;
  const value2 = value.split('?')[0].replace(/^\/+/, '');
  return !value2.startsWith('static/') || !const_L.test(value2) ? value : `/static-thumb/${value2}?w=${fn_O(arg2)}`;
}
