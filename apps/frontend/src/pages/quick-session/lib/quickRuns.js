

const const_Ra2 = ['ecom', 'outfit'];

export function fn_ao(arg) {
  return typeof arg == 'string' && const_Ra2.includes(arg);
}

export function fn_Kt(arg) {
  return !!arg && fn_ao(arg.params?.workflow) && typeof arg.params?.run_id == 'string';
}

export function fn_io(arg) {
  const map = new Map();
  for (const item of arg) {
    if (item.role !== 'assistant' || !fn_Kt(item)) continue;
    const run_id = item.params.run_id,
      value = map.get(run_id);
    if (value) {
      value.push(item);
    } else {
      map.set(run_id, [item]);
    }
  }
  const list = [];
  for (const [runId, item] of map) {
    const value = [...item].sort((value4, value5) => value4.id - value5.id),
      list2 = [],
      map2 = new Map();
    for (const item2 of value) {
      const value4 = String(item2.params?.slot_key ?? '');
      if (!map2.has(value4)) {
        map2.set(value4, []);
        list2.push(value4);
      }
      map2.get(value4).push(item2);
    }
    const tiles = [];
    for (const slotKey of list2) {
      const value4 = map2.get(slotKey);
      value4.forEach((msg, index) => {
        msg.status === 'failed' && index < value4.length - 1 || tiles.push({
          msg,
          slotKey,
          slotLabel: String(msg.params?.slot_label ?? slotKey)
        });
      });
    }
    const value2 = value[0],
      done = tiles.filter(tile => tile.msg.status === 'done').length,
      failed = tiles.filter(tile => tile.msg.status === 'failed').length,
      value3 = tiles.filter(tile => tile.msg.status === 'processing');
    list.push({
      runId,
      workflow: String(value2.params?.workflow ?? ''),
      createdAt: value2.created_at ?? '',
      model: value2.model ?? '',
      configId: value2.config_id ?? null,
      tiles,
      total: tiles.length,
      settled: done + failed,
      done,
      failed,
      active: value3.length > 0,
      cancellable: value3.some(item2 => item2.msg.params?.queued === true || item2.msg.params?.waiting_anchor === true)
    });
  }
  return list.sort((value, value2) => value2.tiles[0].msg.id - value.tiles[0].msg.id || (value.runId < value2.runId ? 1 : -1));
}
