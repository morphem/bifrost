import { pilotStatus } from '../core/notices.ts';
import type { PilotNotice } from '../core/types.ts';
import { el, link } from './dom.ts';

export function watchPilotWindows(notices: readonly PilotNotice[], onChange: (now: Date) => void): void {
  let previous: string | undefined;
  let timer: number;
  function refresh() {
    window.clearTimeout(timer);
    const now = new Date();
    const states = notices.map((notice) => pilotStatus(notice, now)).join(',');
    if (states !== previous) {
      previous = states;
      onChange(now);
    }
    const midnight = new Date(now);
    midnight.setUTCHours(24, 0, 0, 0);
    timer = window.setTimeout(refresh, midnight.getTime() - now.getTime());
  }
  document.addEventListener('visibilitychange', refresh);
  refresh();
}

export function renderPilotNotices(
  root: HTMLElement, notices: readonly PilotNotice[], now: Date,
  target: string, label: string, navigate: () => void,
): void {
  root.replaceChildren(...notices.filter((notice) => pilotStatus(notice, now) === 'active').map((notice) => {
    const title = `notice-${notice.id}`;
    const action = el('a', { class: 'terms-notice-link', href: `#${target}` }, label);
    action.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate();
    });
    return el('aside', { class: 'terms-notice', 'aria-labelledby': title },
      el('p', { class: 'terms-notice-tag', id: title }, notice.title),
      el('p', { class: 'terms-notice-text' },
        'Through ', el('time', { datetime: notice.endsAt }, notice.endsAt), ' (UTC). ',
        notice.summary, ' Verified ', el('time', { datetime: notice.verifiedAt }, notice.verifiedAt), '. ',
        ...notice.sources.flatMap(({ label, url }) => [link(label, url), ' '])),
      action);
  }));
}
