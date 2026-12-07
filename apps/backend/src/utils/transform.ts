// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function toSnakeCase2(obj2) {
  let result2 = {};
  for (let [key, value] of Object.entries(obj2)) {
    let snakeKey = key.replace(/[A-Z]/g, (m) => "_" + m.toLowerCase());
    result2[snakeKey] = value;
  }
  return result2;
}
function toSnakeCaseArray(arr) {
  return arr.map(toSnakeCase2);
}

export { toSnakeCase2, toSnakeCaseArray };
