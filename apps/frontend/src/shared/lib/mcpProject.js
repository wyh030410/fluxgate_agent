/** Which variables of a .mcp.json entry are ticked at first. */
export function startVariables(arg) {
  return Object.fromEntries((arg.variables ?? []).map(variable => [variable.name, variable.allowed && variable.available && !variable.reserved]));
}
/** The rows to show for them. */
export function variableRows(arg) {
  const value = arg.transport !== 'stdio';
  return (arg.variables ?? []).map(variable => {
    const params = {
      name: variable.name,
      fields: variable.fields.join(', '),
      host: arg.destination || arg.url || '',
      command: arg.command ?? ''
    };
    return variable.reserved ? {
      name: variable.name,
      key: 'workbench.ext.mcp.project.variables.reserved',
      params,
      selectable: false
    } : variable.available ? {
      name: variable.name,
      key: `workbench.ext.mcp.project.variables.${value ? 'remote' : 'local'}`,
      params,
      selectable: true
    } : {
      name: variable.name,
      key: 'workbench.ext.mcp.project.variables.unavailable',
      params,
      selectable: false
    };
  });
}
/** The names the user lets the entry have. */
export function allowedVariables(arg, arg2) {
  return (arg.variables ?? []).filter(variable => arg2[variable.name] && variable.available && !variable.reserved).map(item => item.name);
}
