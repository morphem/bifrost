import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { modelCatalogCompareKey, readPlaneComparison, withPlaneComparison } from '../src/core/planeComparison.ts';
import { DEFAULT_PROFILE, rankTools } from '../src/core/scoring.ts';
import type { ToolRecord } from '../src/core/types.ts';

const allowed = ['paseo', 'orca', 't3-code', 'hapi', 'happy'];

test('only distinct known control planes count towards the limit', () => {
  assert.deepEqual(readPlaneComparison('cmp=bot,orca,orca,%20paseo,t3-code,hapi,happy&diff=true', allowed),
    { ids: ['orca', 'paseo', 't3-code', 'hapi'], onlyDifferences: false });
  for (const fragment of ['', '#diff=1', '#cmp=bot,paseo,paseo', '#cmp=,,']) {
    assert.equal(readPlaneComparison(fragment, allowed), null);
  }
});

test('comparison links keep the profile and clear old selection and difference keys', () => {
  const profile = '#req=mobile%2Ccustom-stt&subs=claude-pro&tab=privacy';
  for (const length of [2, 4]) {
    const ids = allowed.slice(0, length);
    const url = withPlaneComparison(profile, ids, true);
    assert.deepEqual(readPlaneComparison(url, allowed), { ids, onlyDifferences: true });
    assert.equal(withPlaneComparison(url, [], true), profile);
    assert.ok(!withPlaneComparison(url, ids, false).includes('diff='));
  }
});

test('the Orca Claude route is a caveat and the Paseo Claude route stays clean', () => {
  const tools = JSON.parse(readFileSync(new URL('../src/data/tools.json', import.meta.url), 'utf8')) as ToolRecord[];
  const ranked = rankTools(tools, { ...DEFAULT_PROFILE, subscriptions: ['claude-pro'] });
  const result = (id: string) => ranked.find(({ tool }) => tool.id === id)!;
  const orca = result('orca');
  const paseo = result('paseo');
  assert.equal(orca.tool.subscriptions['claude-pro'].tone, 'amber');
  assert.equal(orca.tosPenalty, 2);
  assert.deepEqual([orca.cautionSubscriptions, orca.matchedSubscriptions], [['claude-pro'], []]);
  assert.equal(paseo.tool.subscriptions['claude-pro'].tone, 'cyan');
  assert.equal(paseo.tosPenalty, 0);
  assert.deepEqual([paseo.cautionSubscriptions, paseo.matchedSubscriptions], [[], ['claude-pro']]);
});

test('modelCatalogCompareKey collapses identical mode and tone under Show only differences', () => {
  const tools = JSON.parse(readFileSync(new URL('../src/data/tools.json', import.meta.url), 'utf8')) as ToolRecord[];
  const byId = new Map(tools.map((t) => [t.id, t]));

  // Herdr and ColliePWA share pass-through + cyan, so Show only differences must collapse the row.
  assert.equal(modelCatalogCompareKey(byId.get('herdr')!), modelCatalogCompareKey(byId.get('collie-pwa')!));
  // HAPI (dynamic-host + cyan) and Happier (dynamic-host + amber) differ in tone and must stay visible.
  assert.notEqual(modelCatalogCompareKey(byId.get('hapi')!), modelCatalogCompareKey(byId.get('happier')!));
  // Paseo (hardcoded + amber) and T3 Code (remote-manifest + cyan) differ in mode and tone.
  assert.notEqual(modelCatalogCompareKey(byId.get('paseo')!), modelCatalogCompareKey(byId.get('t3-code')!));
});
