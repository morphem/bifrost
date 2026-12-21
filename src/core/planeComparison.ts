import { comparisonIds, setComparison } from './comparison.ts';
import type { ModelCatalogMode, ToolRecord } from './types.ts';

export const MODEL_CATALOG_LABELS: Record<ModelCatalogMode, string> = {
  'pass-through': 'Native CLI',
  'dynamic-host': 'Live discovery',
  'remote-manifest': 'Remote catalog',
  'dynamic-bundled-sdk': 'Bundled runtime',
  hardcoded: 'Static list',
};

// Live discovery and remote catalog share rank 4 because both surface new models
// without requiring a control-plane binary upgrade.
const MODEL_CATALOG_MODE_RANK: Record<ModelCatalogMode, number> = {
  'pass-through': 5,
  'dynamic-host': 4,
  'remote-manifest': 4,
  'dynamic-bundled-sdk': 2,
  hardcoded: 1,
};

export function modelCatalogRank(tool: Pick<ToolRecord, 'modelCatalog'>): number {
  const { mode, tone } = tool.modelCatalog;
  const toneRank = tone === 'cyan' ? 10 : tone === 'amber' ? 5 : 0;
  return toneRank + MODEL_CATALOG_MODE_RANK[mode];
}

export function modelCatalogCompareKey(tool: Pick<ToolRecord, 'modelCatalog'>): string {
  return JSON.stringify([tool.modelCatalog.mode, tool.modelCatalog.tone]);
}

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
