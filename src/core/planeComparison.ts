import { comparisonIds, setComparison } from './comparison.ts';

export function readPlaneComparison(fragment: string, allowed: readonly string[]) {
  const params = new URLSearchParams(fragment.replace(/^#/, ''));
  const ids = comparisonIds(params, (id) => allowed.includes(id));
  return ids ? { ids, onlyDifferences: params.get('diff') === '1' } : null;
}

export function withPlaneComparison(fragment: string, ids: readonly string[], onlyDifferences: boolean) {
  const params = new URLSearchParams(fragment.replace(/^#/, ''));
  setComparison(params, ids, ids.length >= 2 && onlyDifferences);
  return params.size ? `#${params}` : '';
}
