// What the model menu shows first: the newest model of each Claude family. Everything else is under "more models".
const FAMILIES = ['opus', 'fable', 'sonnet', 'haiku'];

export function modelFamily(model) {
  return /claude[-\s]*(?:[\d.-]+)?(opus|fable|sonnet|haiku)/i.exec(model?.baseModel || model?.id || '')?.[1].toLowerCase() ?? null;
}

// claude-opus-5-6 -> [5, 6]; a date at the end (claude-haiku-4-5-20251001) is not a version.
function version(model) {
  return (/(?:opus|fable|sonnet|haiku)-(\d{1,2}(?:-\d{1,2})?)(?!\d)/i.exec(model.baseModel || model.id)?.[1] ?? '0').split('-').map(Number);
}

function newer(a, b) {
  const [x, y] = [version(a), version(b)];
  return y[0] - x[0] || (y[1] ?? 0) - (x[1] ?? 0);
}

export function splitModels(models, channelId = null) {
  const quick = FAMILIES.flatMap(family => models
    .filter(model => model.available && modelFamily(model) === family)
    .sort((a, b) => newer(a, b) || (b.channelId === channelId) - (a.channelId === channelId))
    .slice(0, 1));
  return {
    quick,
    more: models.filter(model => !quick.includes(model))
  };
}

export const shortModelName = label => label.replace(/^(?:Claude\s*·\s*)?(?:Claude|Anthropic)\s+(?=\S)/i, '');
