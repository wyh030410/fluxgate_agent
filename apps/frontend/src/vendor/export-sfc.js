/** What the Vue build adds to a component without <script setup>. */
export function exportSfc(component, extras) {
  const target = component.__vccOpts || component;
  for (const [key, value] of extras) target[key] = value;
  return target;
}
