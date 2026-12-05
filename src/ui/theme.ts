import { CHANGELOG, VERSION } from '../data/changelog.ts';
import { el } from './dom.ts';

export const THEME_KEY = 'bn.theme';
export const PROFILE_KEY = 'bifrost.profile';
export const SEEN_KEY = 'bifrost.seen';

export function readStorage(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function writeStorage(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Keep the current state when browser storage is unavailable.
  }
}

export function initTheme(onThemeChange?: () => void) {
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const button = document.getElementById('theme') as HTMLButtonElement | null;
  if (!button) return;

  const system = matchMedia('(prefers-color-scheme: dark)');
  type Theme = 'dark' | 'light';

  function valid(value: string | null | undefined): Theme | null {
    return value === 'dark' || value === 'light' ? value : null;
  }
  function systemTheme(): Theme { return system.matches ? 'dark' : 'light'; }

  let override = valid(root.dataset.theme) ?? valid(readStorage(THEME_KEY));
  function apply() {
    if (override) root.dataset.theme = override;
    else delete root.dataset.theme;
    if (meta) meta.content = override ?? 'light dark';
    const effective = override ?? systemTheme();
    button!.dataset.effective = effective;
    button!.setAttribute('aria-label', effective === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    button!.title = button!.getAttribute('aria-label') ?? '';
    onThemeChange?.();
  }

  button.addEventListener('click', () => {
    const effective = override ?? systemTheme();
    const target = effective === 'dark' ? 'light' : 'dark';
    override = target === systemTheme() ? null : target;
    writeStorage(THEME_KEY, override);
    apply();
  });
  system.addEventListener('change', apply);
  window.addEventListener('storage', (event) => {
    if (event.key !== THEME_KEY && event.key !== null) return;
    override = valid(event.newValue);
    apply();
  });
  apply();
  button.hidden = false;
}

export function initChangelog() {
  const versionLink = document.getElementById('version-link') as HTMLButtonElement | null;
  const footerLink = document.getElementById('changelog-link') as HTMLButtonElement | null;
  const dialog = document.getElementById('changelog-dialog') as HTMLDialogElement | null;
  const body = document.getElementById('changelog-body');
  const kicker = document.getElementById('changelog-kicker');
  const closeBtn = document.getElementById('changelog-close') as HTMLButtonElement | null;
  const okBtn = document.getElementById('changelog-ok') as HTMLButtonElement | null;

  if (versionLink) {
    versionLink.textContent = `v${VERSION}`;
    versionLink.hidden = false;
  }
  if (!dialog || !body) return;
  if (kicker) kicker.textContent = `Bifrost v${VERSION}`;

  body.replaceChildren(
    ...CHANGELOG.map((entry) =>
      el('article', { class: 'news-entry' },
        el('div', { class: 'news-entry-head' },
          el('strong', {}, `v${entry.version}`),
          el('span', { class: 'eyebrow' }, entry.date)),
        el('p', { class: 'news-summary' }, entry.summary),
        el('ul', { class: 'news-list' }, ...entry.items.map((item) => el('li', {}, item)))),
    ),
  );

  function openChangelog() {
    if (!dialog!.open) dialog!.showModal();
  }
  function dismissChangelog() {
    writeStorage(SEEN_KEY, VERSION);
    if (dialog!.open) dialog!.close();
  }

  versionLink?.addEventListener('click', openChangelog);
  footerLink?.addEventListener('click', openChangelog);
  closeBtn?.addEventListener('click', dismissChangelog);
  okBtn?.addEventListener('click', dismissChangelog);
  dialog.addEventListener('close', () => writeStorage(SEEN_KEY, VERSION));

  const seen = readStorage(SEEN_KEY);
  if (!seen) {
    writeStorage(SEEN_KEY, VERSION);
  } else if (seen !== VERSION) {
    openChangelog();
  }
}

export function initMyth() {
  const triggerNode = document.getElementById('myth-trigger') as HTMLButtonElement | null;
  const tipNode = document.getElementById('bifrost-myth');
  if (!triggerNode || !tipNode) return;
  const trigger = triggerNode;
  const tip = tipNode;
  const native = typeof tip.showPopover === 'function' && CSS.supports('position-area: block-end');
  let pinned = false;
  let hoverTimer = 0;

  if (native) {
    tip.hidden = false;
    if (tip.popover !== 'hint') tip.popover = 'auto';
    tip.addEventListener('toggle', () => {
      const open = tip.matches(':popover-open');
      if (!open) pinned = false;
      trigger.setAttribute('aria-expanded', String(open));
    });
  } else {
    tip.removeAttribute('popover');
  }

  function show(open: boolean) {
    if (native) {
      if (open && !tip.matches(':popover-open')) tip.showPopover();
      else if (!open && tip.matches(':popover-open')) tip.hidePopover();
    } else {
      tip.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
    }
  }

  function cancelClose() { window.clearTimeout(hoverTimer); }
  function closeIfIdle() {
    cancelClose();
    hoverTimer = window.setTimeout(() => {
      if (!pinned && !trigger.matches(':hover, :focus-visible') && !tip.matches(':hover')) show(false);
    }, 160);
  }

  trigger.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    cancelClose();
    show(true);
  });
  trigger.addEventListener('pointerleave', closeIfIdle);
  tip.addEventListener('pointerenter', cancelClose);
  tip.addEventListener('pointerleave', closeIfIdle);
  trigger.addEventListener('focus', () => {
    if (trigger.matches(':focus-visible')) show(true);
  });
  trigger.addEventListener('blur', closeIfIdle);
  trigger.addEventListener('click', () => {
    pinned = !pinned;
    show(pinned);
  });
  document.addEventListener('pointerdown', (event) => {
    if (event.target instanceof Node && !trigger.contains(event.target) && !tip.contains(event.target)) {
      pinned = false;
      show(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && (native ? tip.matches(':popover-open') : !tip.hidden)) {
      pinned = false;
      show(false);
    }
  });
}
