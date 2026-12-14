import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readPlaneComparison, withPlaneComparison } from '../src/core/planeComparison.ts';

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
