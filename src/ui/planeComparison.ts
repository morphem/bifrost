import { modelCatalogCompareKey } from '../core/planeComparison.ts';
import { SUBSCRIPTION_META, toolExclusions } from '../core/scoring.ts';
import type { ToolRecord, UserProfile } from '../core/types.ts';
import { USE_CASES } from '../data/index.ts';
import type { CompareGroup, CompareRow } from './comparison.ts';
import { badge, el, link, support } from './dom.ts';
import { exclusionList, exclusionMessages, modelCatalogBadge, telemetryBadge } from './tables.ts';

function textRow(label: string, value: (tool: ToolRecord) => string): CompareRow<ToolRecord> {
  return { label, keyValue: value, render: value };
}

// Compare the documented capture path. A completed recording does not establish live preview.
function voicePath(tool: ToolRecord) {
  return el('details', { class: 'plane-evidence' },
    el('summary', {}, tool.capabilities.livePreview ?? 'Unverified'),
    el('p', {}, tool.capabilities.voiceSummary));
}

function modelUpdatePath(tool: ToolRecord) {
  const { escapeHatch, summary, verifiedAt, sourceUrl } = tool.modelCatalog;
  return el('div', { class: 'sbs-cell' },
    modelCatalogBadge(tool),
    el('details', { class: 'plane-evidence' },
      el('summary', {}, 'Model update path'),
      el('p', {}, summary),
      el('p', {}, `Release-day workaround: ${escapeHatch}`),
      el('p', { class: 'muted' }, `Verified ${verifiedAt}`),
      link('Source ↗', sourceUrl)));
}

export function planeGroups(profile: UserProfile): CompareGroup<ToolRecord>[] {
  const workflow = USE_CASES.find(({ id }) => id === profile.useCase);
  const reasons = (tool: ToolRecord) => toolExclusions(tool, profile, workflow);
  const routes = profile.subscriptions.map((plan): CompareRow<ToolRecord> => ({
    label: SUBSCRIPTION_META[plan].label,
    keyValue: (tool) => {
      const { level, tone, summary, tosNote } = tool.subscriptions[plan];
      return JSON.stringify([level, tone, summary, tosNote]);
    },
    render(tool) {
      const route = tool.subscriptions[plan];
      const caution = route.tone === 'amber' || route.tone === 'violet';
      return el('div', { class: 'sbs-cell' },
        route.level === 'yes' && route.tone === 'amber' ? badge('Supported · Check terms', 'amber') : support(route.level, route.tone),
        // Only caveat and conflict tones show the terms note outside the evidence.
        route.tosNote && caution ? el('span', { class: 'plane-caution' }, route.tosNote) : null,
        el('details', { class: 'plane-evidence' }, el('summary', {}, 'Sign-in route'),
          el('p', {}, route.summary), route.tosNote && !caution ? el('p', {}, route.tosNote) : null,
          route.sourceUrl ? link('Route source ↗', route.sourceUrl) : null));
    },
  }));
  return [
    { title: routes.length ? 'Your filters and selected plans' : 'Your filters · No plans selected', rows: [
      {
        label: 'Strict filters',
        keyValue: (tool) => JSON.stringify(exclusionMessages(tool, reasons(tool))),
        render(tool) {
          const failed = reasons(tool);
          return failed.length ? exclusionList(tool, failed) : badge('Passes filters', 'cyan');
        },
      },
      ...routes,
    ] },
    { title: 'Phone and speech', rows: [
      { label: 'Mobile', keyValue: (t) => t.surfaces.mobile, render: (t) => support(t.surfaces.mobile) },
      { label: 'Dictation', keyValue: (t) => t.capabilities.voiceDictation, render: (t) => support(t.capabilities.voiceDictation) },
      { label: 'Custom speech-to-text', keyValue: (t) => t.capabilities.customStt, render: (t) => support(t.capabilities.customStt) },
      { label: 'Live preview', keyValue: (t) => JSON.stringify([t.capabilities.livePreview, t.capabilities.voiceSummary]), render: voicePath },
    ] },
    { title: 'Hosting and data', rows: [
      textRow('Hosting', (t) => t.surfaces.hosting),
      { label: 'Telemetry default', keyValue: (t) => t.privacy.telemetryDefault, render: telemetryBadge },
      textRow('Relay exposure', (t) => t.privacy.relayExposure),
    ] },
    { title: 'Sessions and models', rows: [
      { label: 'Worktrees and delegation', keyValue: (t) => t.capabilities.worktreesDelegation,
        render: (t) => support(t.capabilities.worktreesDelegation) },
      textRow('Manual account selection', (t) => t.capabilities.manualProfiles ?? 'Unverified'),
      {
        label: 'New model updates',
        keyValue: modelCatalogCompareKey,
        render: modelUpdatePath,
      },
      textRow('Session transport', (t) => t.surfaces.transport),
      textRow('Main limitation', (t) => t.keyGap),
    ] },
  ];
}
