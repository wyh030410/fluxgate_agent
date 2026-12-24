import { fn_me } from "@/panels/files/lib/fileEditorState.js";

export function fn_Ln2(arg, arg2) {
  return `${arg}:${arg2}`;
}

function fn_Nt(arg) {
  const value = arg.replace(/\\/g, '/').replace(/\/+$/, '').split('/');
  return value[value.length - 1] || arg;
}

export function fn_Ss(arg, arg2 = {}) {
  const state = (arg2.observe ?? (arg3 => arg3))({
    loading: false,
    error: null,
    roots: [],
    nodes: []
  });
  let count = 0,
    value = false;
  const fn = (root2, arg3, readOnly) => ({
    key: fn_Ln2(root2, arg3.path),
    root: root2,
    path: arg3.path,
    name: arg3.name,
    type: arg3.type,
    readOnly,
    expanded: false,
    loading: false,
    error: null,
    children: null,
    truncated: false
  });
  async function load() {
    const value2 = ++count;
    state.loading = true;
    state.error = null;
    state.nodes = [];
    state.roots = [];
    try {
      const value3 = await arg.roots();
      if (value2 !== count || value) return false;
      if (state.roots = value3.roots, value3.roots.length <= 1) {
        const value5 = value3.roots[0];
        if (!value5) return state.loading = false, true;
        const value6 = {
            ...fn(value5.id, {
              path: '',
              name: fn_Nt(value5.path),
              type: 'dir'
            }, value5.readOnly),
            type: 'root',
            expanded: true
          },
          value7 = await fn2(value6, value2);
        return value2 !== count || value ? false : value7 ? (state.nodes = value6.children ?? [], state.loading = false, true) : (state.error = value6.error, state.loading = false, false);
      }
      state.nodes = value3.roots.map(root2 => ({
        ...fn(root2.id, {
          path: '',
          name: fn_Nt(root2.path),
          type: 'dir'
        }, root2.readOnly),
        type: 'root'
      }));
      state.loading = false;
      const value4 = state.nodes[0];
      return value4 && (await expand(value4)), true;
    } catch (error) {
      return value2 !== count || value || (state.error = fn_me(error, 'read'), state.loading = false), false;
    }
  }
  async function fn2(arg3, arg4 = count) {
    arg3.loading = true;
    arg3.error = null;
    try {
      const value2 = await arg.list(arg3.path, {
        root: arg3.root
      });
      if (arg4 !== count || value) return false;
      const readOnly = arg3.readOnly;
      return arg3.children = value2.entries.map(entry => fn(arg3.root, entry, readOnly)), arg3.truncated = value2.truncated, arg3.loading = false, true;
    } catch (error) {
      return arg4 !== count || value || (arg3.error = fn_me(error, 'read'), arg3.loading = false), false;
    }
  }
  async function expand(arg3) {
    return arg3.type === 'file' ? false : (arg3.expanded = true, arg3.children === null && !arg3.loading ? fn2(arg3) : true);
  }
  function collapse(arg3) {
    arg3.expanded = false;
  }
  async function toggle(arg3) {
    return arg3.expanded ? (collapse(arg3), true) : expand(arg3);
  }
  async function refresh(arg3, arg4) {
    const value2 = arg4 === '' && state.roots.length <= 1 ? null : find(arg3, arg4);
    if (value2 === undefined) return false;
    if (value2 === null) {
      const value3 = {
          ...fn(arg3, {
            path: '',
            name: '',
            type: 'dir'
          }, state.roots[0]?.readOnly ?? false),
          type: 'root',
          expanded: true
        },
        value4 = count,
        map2 = new Map(state.nodes.map(node => [node.key, node]));
      return (await fn2(value3, value4)) ? (state.nodes = (value3.children ?? []).map(item => map2.get(item.key) ?? item), true) : false;
    }
    if (value2.children === null) return true;
    const map = new Map(value2.children.map(item => [item.key, item]));
    return (await fn2(value2)) ? (value2.children = (value2.children ?? []).map(item => map.get(item.key) ?? item), true) : false;
  }
  function find(arg3, arg4, arg5 = state.nodes) {
    for (const item of arg5) {
      if (item.root === arg3 && item.path === arg4) return item;
      if (item.children && (arg4 === '' || arg4.startsWith(item.path ? `${item.path}/` : '')) && item.root === arg3) {
        const value2 = find(arg3, arg4, item.children);
        if (value2) return value2;
      }
    }
  }
  async function reveal(arg3, arg4) {
    const value2 = count;
    if (state.roots.length > 1) {
      const value5 = state.nodes.find(node => node.type === 'root' && node.root === arg3);
      if (!value5 || !(await expand(value5)) || value2 !== count) return false;
    }
    const value3 = arg4.split('/').slice(0, -1);
    let value4 = '';
    for (const item of value3) {
      value4 = value4 ? `${value4}/${item}` : item;
      const value5 = find(arg3, value4);
      if (!value5 || value5.type === 'file' || !(await expand(value5)) || value2 !== count) return false;
    }
    return true;
  }
  function rows() {
    const list = [],
      fn3 = (arg3, depth, parentKey) => {
        for (const node of arg3) {
          list.push({
            node,
            depth,
            parentKey
          });
          if (node.expanded && node.children) {
            fn3(node.children, depth + 1, node.key);
          }
        }
      };
    return fn3(state.nodes, 0, null), list;
  }
  function dispose() {
    count++;
    value = true;
  }
  return {
    state,
    load,
    expand,
    collapse,
    toggle,
    refresh,
    reveal,
    find,
    rows,
    dispose
  };
}
