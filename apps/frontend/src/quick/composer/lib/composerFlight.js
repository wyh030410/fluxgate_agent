

export const const_Os = 760;

export const const_As = 280;

export function fn_Ls(arg) {
  return !(arg.pendingFromHome || arg.hasSentInSession || arg.isStreaming || arg.isSubmitting || arg.messageCount > 0 || !arg.sessionLoaded);
}

export function fn_Bs(arg, arg2) {
  if (!arg || !arg2 || !Number.isFinite(arg.top) || !Number.isFinite(arg2.top) || arg.width <= 0 || arg2.width <= 0) return null;
  const value = arg.left + arg.width / 2,
    value2 = arg2.left + arg2.width / 2,
    deltaX = Math.round(value - value2),
    deltaY = Math.round(arg.top - arg2.top);
  return Math.abs(deltaY) < 4 && Math.abs(deltaX) < 4 ? null : {
    deltaX,
    deltaY,
    originWidth: Math.round(arg.width)
  };
}
