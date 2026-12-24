

export function fn_Dd2(arg, arg2) {
  return arg.filter(item => item.status !== 'deleted' && (!arg2 || item.projectId === arg2));
}
