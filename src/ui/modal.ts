import { AXIS_META, SUBSCRIPTION_META } from '../core/scoring.ts';
import type { GitHubSnapshot, HarnessRecord, RankedTool, SubscriptionId } from '../core/types.ts';
import { badge, CATEGORY_LABELS, descriptionList, el, link, sourceList, support } from './dom.ts';
import { renderFitAxes } from './fitAxis.ts';
import { demoList, privacyDetails, snapshotDetails } from './tables.ts';

const PLAN_IDS = Object.keys(SUBSCRIPTION_META) as SubscriptionId[];

export function createAuditDrawer(harnesses: readonly HarnessRecord[]) {
  const title = el('h2', { id: 'audit-title', tabindex: -1, autofocus: true });
  const category = el('p', { class: 'eyebrow' });
  const close = el('button', {
    class: 'icon-button', type: 'button', 'aria-label': 'Close audit',
  }, '×');
  const body = el('div', { class: 'audit-body' });
  const dialog = el('dialog', {
    id: 'tool-audit', class: 'audit-drawer', closedby: 'any', 'aria-labelledby': title.id,
  }, el('header', { class: 'audit-heading' }, el('div', {}, category, title), close), body);
  document.body.append(dialog);
  close.addEventListener('click', () => dialog.close());

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    let outsideAtDown = false;
    function outside(event: MouseEvent): boolean {
      const rect = dialog.getBoundingClientRect();
      return event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right
        || event.clientY < rect.top || event.clientY > rect.bottom);
    }
    dialog.addEventListener('pointerdown', (event) => { outsideAtDown = outside(event); });
    dialog.addEventListener('click', (event) => {
      if (outsideAtDown && outside(event)) dialog.close();
      outsideAtDown = false;
    });
  }

  function group(label: string, ...children: HTMLElement[]): HTMLElement {
    return el('section', { class: 'audit-section' }, el('h3', {}, label), ...children);
  }

  return {
    open(ranked: RankedTool, snapshot: GitHubSnapshot | null | undefined, subscriptions: readonly SubscriptionId[]) {
      const { tool, biggestGap } = ranked;
      const harnessNames = tool.harnesses.map((id) => harnesses.find((harness) => harness.id === id)?.name ?? id);
      title.textContent = tool.name;
      category.textContent = CATEGORY_LABELS[tool.category];
      const routes = PLAN_IDS.map((id) => {
        const route = tool.subscriptions[id];
        return el('li', {},
          el('div', { class: 'route-label' },
            el('strong', {}, SUBSCRIPTION_META[id].label),
            subscriptions.includes(id) ? badge('In your profile') : null,
            support(route.level, route.tone)),
          el('p', {}, route.summary),
          route.tosNote ? el('p', { class: 'route-note' }, route.tosNote) : null);
      });

      body.replaceChildren(
        el('p', { class: 'audit-summary' }, tool.tagline),
        el('div', { class: 'audit-links' },
          link('Official site', tool.homepage),
          tool.repo ? link('GitHub repository', `https://github.com/${tool.repo}`) : null),
        group('Verdict & fit',
          descriptionList([
            ['Fit score', badge(`${ranked.score}/100`, 'cyan')],
            ['Priority fit', `${ranked.priorityScore}/100`],
            ['Subscription fit', `${ranked.subscriptionScore}/100`],
            ['Terms penalty', `${ranked.tosPenalty} points`],
            ['Best for', tool.bestFor],
            ['Key gap', tool.keyGap],
            ['Strongest axis', AXIS_META[ranked.topStrength].label],
            ...(biggestGap ? [['Biggest profile shortfall', `${AXIS_META[biggestGap.axis].label} · ${biggestGap.gap} points`] as const] : []),
          ]),
          renderFitAxes(ranked.axisBreakdown)),
        group('Subscriptions & harnesses',
          el('p', {}, harnessNames.length ? harnessNames.join(', ') : 'No harness is listed.'),
          el('ul', { class: 'audit-routes' }, ...routes)),
        group('Privacy & telemetry', el('p', {}, tool.privacy.summary), privacyDetails(tool)),
        group('Capabilities & surfaces',
          descriptionList([
            ['Web', support(tool.surfaces.web)],
            ['Desktop', support(tool.surfaces.desktop)],
            ['Terminal', support(tool.surfaces.terminal)],
            ['Mobile', support(tool.surfaces.mobile)],
            ['Dictation', support(tool.capabilities.voiceDictation)],
            ['Custom STT', support(tool.capabilities.customStt)],
            ['Browser use', support(tool.capabilities.browserUse)],
            ['Computer use', support(tool.capabilities.computerUse)],
            ['CI & schedules', support(tool.capabilities.cicdSchedules)],
            ['Worktrees & delegation', support(tool.capabilities.worktreesDelegation)],
            ['Session import', support(tool.capabilities.sessionImport)],
          ]),
          el('p', {}, tool.capabilities.voiceSummary),
          el('p', {}, tool.capabilities.domainsSummary)),
        group('Vitality & demos',
          el('p', {}, `${tool.licenseLabel} · Verified ${tool.verifiedAt}`),
          snapshot ? snapshotDetails(snapshot) : el('p', { class: 'muted' }, 'No GitHub snapshot is available.'),
          demoList(tool)),
        ...(tool.labPilot ? [group('Lab pilot', el('p', {}, tool.labNote ?? 'The BlinkNeuron lab piloted this tool.'))] : []),
        group('Sources', sourceList(tool.sources)),
      );

      if (!dialog.open) dialog.showModal();
      body.scrollTop = 0;
      title.focus({ preventScroll: true });
    },
  };
}
