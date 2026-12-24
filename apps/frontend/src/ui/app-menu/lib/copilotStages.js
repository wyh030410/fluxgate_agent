

export function targetKey(arg) {
  return arg ? arg.type === 'storyboard_field' ? `${arg.type}:${arg.id}:${arg.field || ''}` : `${arg.type}:${arg.id}` : '';
}

export function sameTarget(arg, arg2) {
  return !!arg && !!arg2 && targetKey(arg) === targetKey(arg2);
}

function fn_W(arg, arg2) {
  if (!arg2) return -1;
  const value = arg.indexOf(arg2);
  return value < 0 || arg.indexOf(arg2, value + 1) >= 0 ? -1 : value;
}

function locateHunk(arg, arg2) {
  if (arg2.old_text) {
    if (arg.slice(arg2.start, arg2.start + arg2.old_text.length) === arg2.old_text && fn_W(arg, arg2.old_text) === arg2.start) return {
      start: arg2.start,
      end: arg2.start + arg2.old_text.length
    };
    const start2 = fn_W(arg, arg2.old_text);
    return start2 < 0 ? null : {
      start: start2,
      end: start2 + arg2.old_text.length
    };
  }
  const insert = arg2.insert;
  if (!insert || 'at' in insert) {
    const start2 = insert?.at === 'start' ? 0 : arg.length;
    return {
      start: start2,
      end: start2
    };
  }
  const value = fn_W(arg, insert.anchor);
  if (value < 0) return null;
  const start = insert.side === 'before' ? value : value + insert.anchor.length;
  return {
    start,
    end: start
  };
}

export function placeHunks(arg, arg2) {
  const list = [],
    list2 = [];
  for (const hunk of arg2) {
    if (hunk.decision !== 'pending') continue;
    const value = locateHunk(arg, hunk);
    if (value) {
      list.push({
        hunk,
        ...value
      });
    } else {
      list2.push(hunk);
    }
  }
  list.sort((value, value2) => value.start - value2.start || value.hunk.idx - value2.hunk.idx);
  const list3 = [];
  let end = 0;
  for (const item of list) {
    if (item.start < end) {
      list2.push(item.hunk);
      continue;
    }
    if (item.start > end) {
      list3.push({
        kind: 'text',
        text: arg.slice(end, item.start)
      });
    }
    const oldText = arg.slice(item.start, item.end);
    list3.push({
      kind: 'hunk',
      hunk: item.hunk,
      oldText,
      newText: item.hunk.new_text,
      parts: fn_ee(oldText, item.hunk.new_text)
    });
    end = item.end;
  }
  if (end < arg.length || !list3.length) {
    list3.push({
      kind: 'text',
      text: arg.slice(end)
    });
  }
  for (const hunk of list2) {
    list3.push({
      kind: 'stale',
      hunk
    });
  }
  return list3;
}

const const_Se = 1500000;

const const_ke = 2;

function fn_ee(text, text2) {
  if (!text) return text2 ? [{
    op: 'ins',
    text: text2
  }] : [];
  if (!text2) return [{
    op: 'del',
    text
  }];
  const value = Array.from(text),
    value2 = Array.from(text2);
  let count = 0;
  for (; count < value.length && count < value2.length && value[count] === value2[count];) {
    count++;
  }
  let count2 = 0;
  for (; count2 < value.length - count && count2 < value2.length - count && value[value.length - 1 - count2] === value2[value2.length - 1 - count2];) {
    count2++;
  }
  const value3 = value.slice(count, value.length - count2),
    value4 = value2.slice(count, value2.length - count2),
    list = [{
      op: 'del',
      text
    }, {
      op: 'ins',
      text: text2
    }];
  if (value3.length * value4.length > const_Se) return list;
  const value5 = value4.length + 1,
    uint32Array = new Uint32Array((value3.length + 1) * value5);
  for (let value6 = value3.length - 1; value6 >= 0; value6--) for (let value7 = value4.length - 1; value7 >= 0; value7--) {
    uint32Array[value6 * value5 + value7] = value3[value6] === value4[value7] ? uint32Array[(value6 + 1) * value5 + value7 + 1] + 1 : Math.max(uint32Array[(value6 + 1) * value5 + value7], uint32Array[value6 * value5 + value7 + 1]);
  }
  if (count + count2 + uint32Array[0] < Math.max(value.length, value2.length) * 0.3) return list;
  const list2 = [],
    fn = (arg, op, text5) => {
      if (!text5) return;
      const value6 = arg[arg.length - 1];
      if (value6 && value6.op === op) {
        value6.text += text5;
      } else {
        arg.push({
          op,
          text: text5
        });
      }
    };
  let count3 = 0,
    count4 = 0;
  for (; count3 < value3.length || count4 < value4.length;) {
    if (count3 < value3.length && count4 < value4.length && value3[count3] === value4[count4]) {
      fn(list2, 'same', value3[count3]);
      count3++;
      count4++;
    } else {
      if (count4 >= value4.length || count3 < value3.length && uint32Array[(count3 + 1) * value5 + count4] >= uint32Array[count3 * value5 + count4 + 1]) {
        fn(list2, 'del', value3[count3]);
        count3++;
      } else {
        fn(list2, 'ins', value4[count4]);
        count4++;
      }
    }
  }
  const list3 = [];
  fn(list3, 'same', value.slice(0, count).join(''));
  let text3 = '',
    text4 = '';
  const fn2 = () => {
    fn(list3, 'del', text3);
    fn(list3, 'ins', text4);
    text3 = '';
    text4 = '';
  };
  return list2.forEach((item, index) => {
    if (item.op === 'del') {
      text3 += item.text;
    } else {
      if (item.op === 'ins') {
        text4 += item.text;
      } else {
        if (Array.from(item.text).length <= const_ke && (text3 || text4) && index < list2.length - 1) {
          text3 += item.text;
          text4 += item.text;
        } else {
          fn2();
          fn(list3, 'same', item.text);
        }
      }
    }
  }), fn2(), fn(list3, 'same', value.slice(value.length - count2).join('')), list3;
}

export function fn_Oe(arg, arg2) {
  const value = arg.split(`
`),
    value2 = arg2.split(`
`);
  let count = 0;
  for (; count < value.length && count < value2.length && value[count] === value2[count];) {
    count++;
  }
  let count2 = 0;
  for (; count2 < value.length - count && count2 < value2.length - count && value[value.length - 1 - count2] === value2[value2.length - 1 - count2];) {
    count2++;
  }
  const list = [],
    fn = arg3 => arg3.join(`
`);
  return count && list.push({
    op: 'same',
    text: fn(value.slice(0, count)) + (count < value.length || count < value2.length ? `
` : '')
  }), list.push(...fn_ee(fn(value.slice(count, value.length - count2)), fn(value2.slice(count, value2.length - count2)))), count2 && list.push({
    op: 'same',
    text: `
` + fn(value.slice(value.length - count2))
  }), list;
}

const fn_P = arg => Math.round(arg).toLocaleString('en-US');

export function fn_De(arg, arg2) {
  const list = [`${arg2.input} ${fn_P(arg.input_tokens)}`],
    value = Math.round((arg.cache_hit_rate || 0) * 100);
  list.push(`${arg2.cacheHit} ${fn_P(arg.cache_read_tokens)}${arg.cache_read_tokens ? ` (${value}%)` : ''}`);
  if (arg.cache_creation_tokens) {
    list.push(`${arg2.cacheWrite} ${fn_P(arg.cache_creation_tokens)}`);
  }
  list.push(`${arg2.output} ${fn_P(arg.output_tokens)}`);
  const cost_usd = arg.cost_usd || 0;
  return list.push(`${arg.estimated ? '≈ ' : ''}$${cost_usd >= 0.1 ? cost_usd.toFixed(2) : cost_usd.toFixed(3)}`), list.join(' · ');
}

export async function fn_Ke(arg) {
  const value = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(arg));
  return Array.from(new Uint8Array(value), arg2 => arg2.toString(16).padStart(2, '0')).join('');
}

export const const_copilotStagePlan = {
  plan: 'copilot.stage.plan',
  rewrite: 'copilot.stage.rewrite',
  assets: 'copilot.stage.assets',
  storyboard: 'copilot.stage.storyboard',
  ep_script: 'copilot.stage.ep_script',
  ep_assets: 'copilot.stage.ep_assets',
  ep_videos: 'copilot.stage.ep_videos',
  ep_storyboard: 'copilot.stage.ep_storyboard'
};
