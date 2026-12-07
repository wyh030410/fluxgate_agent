// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function byTopLeft(source, other) {
  return source.y !== other.y ? source.y - other.y : source.x !== other.x ? source.x - other.x : source.id < other.id ? -1 : source.id > other.id ? 1 : 0;
}
function byLeftTop(source, other) {
  return source.x !== other.x ? source.x - other.x : source.y !== other.y ? source.y - other.y : source.id < other.id ? -1 : source.id > other.id ? 1 : 0;
}
function horizontalOverlap(source, other) {
  let left = Math.max(source.x, other.x);
  return Math.min(source.x + source.width, other.x + other.width) - left;
}
function nestedWithin(source, other) {
  return source.y >= other.y && source.y + source.height <= other.y + other.height;
}
function sharesRow(source, other) {
  let offset = Math.abs(source.y - other.y), shorter = Math.min(source.height, other.height), narrower = Math.min(source.width, other.width), overlap = horizontalOverlap(source, other), window2 = Math.min(
    Math.max(0.5 * shorter, 64),
    240
  );
  if (overlap > 0) {
    let inner = nestedWithin(source, other) ? source : nestedWithin(other, source) ? other : void 0;
    if (inner !== void 0) {
      let host = inner === source ? other : source;
      if (Math.abs(inner.y - host.y) < window2) return !0;
    }
  }
  return overlap >= 0.5 * narrower && offset >= 0.25 * shorter ? !1 : offset < window2;
}
function rowMajorOrder(items) {
  let rows = [];
  for (let item of [...items].sort(byTopLeft)) {
    let row = rows.find((candidate) => candidate.every((member) => sharesRow(item, member)));
    row === void 0 ? rows.push([item]) : row.push(item);
  }
  return rows.flatMap((row) => [...row].sort(byLeftTop));
}
function entirelyAbove(source, other) {
  return source.y + source.height <= other.y;
}
function liftAbove(base7) {
  let count4 = base7.length, edges = base7.map(() => []), waited = new Array(count4).fill(0);
  for (let before2 = 0; before2 < count4; before2 += 1)
    for (let after2 = 0; after2 < count4; after2 += 1)
      before2 !== after2 && entirelyAbove(base7[before2], base7[after2]) && (edges[before2].push(after2), waited[after2] += 1);
  let placed = new Array(count4).fill(!1), ordered = [];
  for (let step = 0; step < count4; step += 1) {
    let pick2 = -1;
    for (let index = 0; index < count4; index += 1)
      if (!placed[index] && waited[index] === 0) {
        pick2 = index;
        break;
      }
    if (pick2 === -1) {
      for (let index = 0; index < count4; index += 1)
        if (!placed[index]) {
          pick2 = index;
          break;
        }
    }
    placed[pick2] = !0, ordered.push(base7[pick2]);
    for (let next of edges[pick2]) waited[next] -= 1;
  }
  return ordered;
}
function orderByPosition(items) {
  return liftAbove(rowMajorOrder(items));
}

export { byLeftTop, byTopLeft, entirelyAbove, horizontalOverlap, liftAbove, nestedWithin, orderByPosition, rowMajorOrder, sharesRow };
