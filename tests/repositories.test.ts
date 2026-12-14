import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readData, repositorySet, validateData } from '../scripts/validate-data.mjs';

test('tool and harness snapshots cover the exact product union', () => {
  assert.equal(validateData().repositories, 32);
  const registry = readData('harnesses.json');
  const repos = repositorySet(readData('tools.json'), registry);
  assert.deepEqual(new Set(Object.keys(readData('github-snapshot.json'))), repos);
  assert.ok(!repos.has('agentclientprotocol/agent-client-protocol'));
  assert.ok(repos.has('openai/codex'));
});

test('reject malformed repositories before refresh and skip products with no repository', () => {
  const clients = [{ kind: 'harness', repo: 'one/product' }, { kind: 'harness', repo: null }];
  assert.deepEqual([...repositorySet([{ repo: 'one/product' }], clients)], ['one/product']);
  assert.throws(() => repositorySet([{ repo: 'bad/path/extra' }], clients));
  assert.throws(() => repositorySet([{ repo: null }], [{ kind: 'protocol', id: 'hidden' }]));
});
