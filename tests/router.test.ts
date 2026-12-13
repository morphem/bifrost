import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { DEFAULT_PROFILE, rankTools } from '../src/core/scoring.ts';
import type { HarnessRecord, SubscriptionId, ToolRecord } from '../src/core/types.ts';
import { routesFor } from '../src/ui/bifrostCanvas.ts';

const tools: ToolRecord[] = JSON.parse(readFileSync('src/data/tools.json', 'utf8'));
const harnesses: HarnessRecord[] = JSON.parse(readFileSync('src/data/harnesses.json', 'utf8'));

test('the Optical Router identifies OpenCode’s unnamed ChatGPT harness as unverified', () => {
  const opencode = tools.find(({ id }) => id === 'opencode')!;
  const subscriptions: SubscriptionId[] = ['chatgpt-plus', 'google-ai-pro', 'api-keys'];
  const routes = routesFor(subscriptions, rankTools([opencode], { ...DEFAULT_PROFILE, subscriptions }), harnesses);
  assert.equal(routes[0].harness, 'Harness unverified');
  assert.equal(routes[0].state, 'flowing');
  assert.equal(routes[1].harness, 'Ultra plan sign-in');
  assert.equal(routes[2].harness, 'API connector');
});

test('conditional routes with a dim tone stay flowing in amber', () => {
  const subscriptions: SubscriptionId[] = ['chatgpt-plus', 'claude-pro', 'google-ai-pro', 'github-copilot', 'cursor', 'opencode-go', 'api-keys'];
  const ranked = rankTools(tools, { ...DEFAULT_PROFILE, subscriptions });
  const routes = routesFor(subscriptions, ranked, harnesses);
  const conditional = routes.filter(({ toolId, subscription }) => {
    const { level, tone } = tools.find(({ id }) => id === toolId)!.subscriptions[subscription];
    return level === 'partial' && tone === 'dim';
  });
  assert.ok(conditional.length > 0);
  for (const { state, tone } of conditional) {
    assert.equal(state, 'flowing');
    assert.equal(tone, 'amber');
  }
});
