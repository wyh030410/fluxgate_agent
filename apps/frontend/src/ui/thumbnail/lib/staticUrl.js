

export function thumbUrl(arg) {
  return !arg || !arg.includes('/static/') || !/\.(png|jpe?g|webp|gif)$/i.test(arg) ? arg : arg.replace(/\.[^./]+$/, '_thumb.webp');
}

export function useImageFallback(arg, src) {
  const target = arg.target;
  !target || target.dataset.fbk || !src || (target.dataset.fbk = '1', target.src = src);
}

export function fn_static(arg) {
  return !arg || !arg.includes('/static/') || !/\.(mp4|webm|mov)$/i.test(arg) ? '' : arg.replace(/\.[^./]+$/, '_poster.jpg');
}
