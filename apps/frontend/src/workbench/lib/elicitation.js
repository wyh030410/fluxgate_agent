/** The form an MCP server asks for (backend runners/elicitation.ts): start values, and what does not fit yet. */
export function startAnswers(fields) {
  return Object.fromEntries(fields.map(field => [field.name, field.default ?? (field.type === 'boolean' ? 'false' : field.type === 'choices' ? '[]' : '')]));
}

export function chosen(raw) {
  try {
    const list = JSON.parse(raw || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/** Null, or what is wrong: { code, min, max }. */
export function fieldProblem(field, raw) {
  const problem = code => ({ code, min: field.min, max: field.max }),
    within = value => (field.min === null || value >= field.min) && (field.max === null || value <= field.max),
    range = kind => problem(field.min !== null && field.max !== null ? `${kind}Range` : field.min !== null ? `${kind}Min` : `${kind}Max`);
  if (field.type === 'choices') {
    const count = chosen(raw).length;
    return !count ? field.required ? problem('required') : null : within(count) ? null : range('count');
  }
  if (raw === '') return field.required ? problem('required') : null;
  if (field.type === 'number' || field.type === 'integer') {
    const value = Number(raw);
    if (!raw.trim() || !Number.isFinite(value) || field.type === 'integer' && !Number.isInteger(value)) return problem(field.type);
    return within(value) ? null : range('number');
  }
  if (field.type === 'string') {
    if (!within(raw.length)) return range('length');
    if (field.format === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) return problem('email');
    if (field.format === 'uri' && !URL.canParse(raw)) return problem('uri');
  }
  return null;
}

export const inputType = field => field.type === 'number' || field.type === 'integer' ? 'number' : field.format === 'email' ? 'email' : field.format === 'date' ? 'date' : field.format === 'uri' ? 'url' : 'text';
