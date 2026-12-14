export const MIN_COMPARE = 2;
export const MAX_COMPARE = 4;

export function comparisonIds(params: URLSearchParams, allowed: (id: string) => boolean): string[] | null {
  const tokens = (params.get('cmp') ?? '').split(',').map((id) => id.trim());
  const ids = [...new Set(tokens.filter(allowed))].slice(0, MAX_COMPARE);
  return ids.length >= MIN_COMPARE ? ids : null;
}

export function setComparison(params: URLSearchParams, ids: readonly string[], differences: boolean) {
  if (ids.length >= MIN_COMPARE) params.set('cmp', ids.slice(0, MAX_COMPARE).join(','));
  else params.delete('cmp');
  if (differences) params.set('diff', '1');
  else params.delete('diff');
}
