import { api } from "@/shared/lib/api.js";

export function fn_As(arg) {
  if (!arg) return {};
  if (typeof arg == 'string') try {
    const value = JSON.parse(arg);
    return value && typeof value == 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
  return typeof arg == 'object' && !Array.isArray(arg) ? {
    ...arg
  } : {};
}

export const const_dramas6 = {
  get: arg => api.get(`/dramas/${arg}/phases`),
  saveTargets: (arg, targets) => api.put(`/dramas/${arg}/phases/targets`, {
    targets
  })
};
