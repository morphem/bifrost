import type { HarnessComparisonRecord, PilotNotice, ToolRecord } from './types.ts';

export function isCalendarDay(value: unknown): value is string {
  if (typeof value !== 'string' || value.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function pilotStatus(notice: Pick<PilotNotice, 'startsAt' | 'endsAt'>, now: Date) {
  const { startsAt, endsAt } = notice;
  if (!isCalendarDay(startsAt) || !isCalendarDay(endsAt) || startsAt > endsAt || !Number.isFinite(now.getTime())) {
    return 'invalid';
  }
  const today = now.toISOString().split('T')[0];
  if (!isCalendarDay(today)) return 'invalid';
  if (today < startsAt) return 'upcoming';
  return today <= endsAt ? 'active' : 'expired';
}

function pendingNote(notice: PilotNotice, status: ReturnType<typeof pilotStatus>): string {
  if (status === 'expired') return `The ${notice.title} ended on ${notice.endsAt} (UTC). This route is pending verification.`;
  if (status === 'upcoming') return `The ${notice.title} starts on ${notice.startsAt} (UTC). This route is pending verification.`;
  return `The dates for the ${notice.title} are unverified. This route is pending verification.`;
}

export function resolveToolPilots(tool: ToolRecord, notices: readonly PilotNotice[], now: Date): ToolRecord {
  let resolved = tool;
  for (const notice of notices) {
    if (!notice.pilotOnlyToolIds.includes(tool.id)) continue;
    const status = pilotStatus(notice, now);
    if (status === 'active') continue;
    const id = notice.policyId;
    const sourceUrl = tool.subscriptions[id].sourceUrl;
    resolved = {
      ...resolved,
      subscriptions: {
        ...resolved.subscriptions,
        [id]: { level: 'unverified', tone: 'dim', summary: pendingNote(notice, status), sourceUrl },
      },
    };
  }
  return resolved;
}

export function resolveHarnessPilots(
  harness: HarnessComparisonRecord, notices: readonly PilotNotice[], now: Date,
): HarnessComparisonRecord {
  let resolved = harness;
  for (const notice of notices) {
    if (!notice.pilotOnlyHarnessIds.includes(harness.id)) continue;
    const status = pilotStatus(notice, now);
    if (status === 'active') continue;
    const id = notice.harnessProviderId;
    const sourceUrl = harness.providers[id].sourceUrl;
    resolved = {
      ...resolved,
      providers: {
        ...resolved.providers,
        [id]: { status: 'unverified', tone: 'dim', summary: pendingNote(notice, status), sourceUrl },
      },
    };
  }
  return resolved;
}
