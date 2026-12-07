// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function planLayers(nodeIds, edges) {
  let members = new Set(nodeIds), dependencies = /* @__PURE__ */ new Map(), children = /* @__PURE__ */ new Map();
  for (let id of nodeIds)
    dependencies.set(id, /* @__PURE__ */ new Set()), children.set(id, /* @__PURE__ */ new Set());
  for (let edge of edges)
    !members.has(edge.fromNodeId) || !members.has(edge.toNodeId) || (dependencies.get(edge.toNodeId).add(edge.fromNodeId), children.get(edge.fromNodeId).add(edge.toNodeId));
  let remaining = /* @__PURE__ */ new Map();
  for (let id of nodeIds) remaining.set(id, dependencies.get(id).size);
  let ready = nodeIds.filter((id) => remaining.get(id) === 0), layers = [], done = /* @__PURE__ */ new Set();
  for (; ready.length > 0; ) {
    let layer = ready.splice(0, ready.length);
    layers.push(layer);
    for (let id of layer) done.add(id);
    for (let id of layer)
      for (let child of children.get(id)) {
        if (done.has(child)) continue;
        let left = (remaining.get(child) ?? 0) - 1;
        remaining.set(child, left), left === 0 && ready.push(child);
      }
  }
  let cycle = nodeIds.filter((id) => !done.has(id));
  return { layers, cycle };
}
function nodesOnCycle(cycleIds, edges) {
  let stuck = new Set(cycleIds), outgoing = /* @__PURE__ */ new Map();
  for (let edge of edges) {
    if (!stuck.has(edge.fromNodeId) || !stuck.has(edge.toNodeId)) continue;
    let list = outgoing.get(edge.fromNodeId);
    list === void 0 ? outgoing.set(edge.fromNodeId, [edge.toNodeId]) : list.push(edge.toNodeId);
  }
  let onCycle = [];
  for (let start of cycleIds) {
    let seen = /* @__PURE__ */ new Set(), queue = [...outgoing.get(start) ?? []], closes = !1;
    for (; queue.length > 0; ) {
      let id = queue.shift();
      if (id === start) {
        closes = !0;
        break;
      }
      seen.has(id) || (seen.add(id), queue.push(...outgoing.get(id) ?? []));
    }
    closes && onCycle.push(start);
  }
  return onCycle;
}
function cycleCreatedBy(nodeIds, edges, candidate) {
  let all = [...edges, candidate], plan = planLayers(nodeIds, all);
  if (plan.cycle.length === 0) return [];
  let ring = nodesOnCycle(plan.cycle, all);
  return ring.length > 0 ? ring : plan.cycle;
}

export { cycleCreatedBy, nodesOnCycle, planLayers };
