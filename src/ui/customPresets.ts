import type { UserProfile } from '../core/types.ts';
import { decodeProfileFragment, encodeProfileFragment } from '../core/urlState.ts';
import { el } from './dom.ts';

/**
 * Custom presets are named profile fragments in browser storage. They never leave the browser:
 * export and import go through a text field that the reader copies or pastes.
 */
export interface SavedPreset {
  id: string;
  name: string;
  /** Profile fragment from `encodeProfileFragment`, without the active tab. */
  fragment: string;
  createdAt: string;
}

export interface CustomPresetsBarOptions {
  /** Return the current profile when the reader saves it. */
  getProfile: () => UserProfile;
  /** Apply a saved profile. */
  onLoad: (profile: UserProfile, preset: SavedPreset) => void;
  /** Show a short status message (for example the shared toast). */
  announce?: (message: string) => void;
}

export interface CustomPresetsBar {
  element: HTMLElement;
  /** Render the chips again, for example after the profile changes. */
  refresh: () => void;
}

const STORAGE_KEY = 'bifrost.customPresets.v1';
const MAX_PRESETS = 12;
const MAX_NAME = 40;

function profileFragment(profile: UserProfile): string {
  return encodeProfileFragment(profile);
}

function normalizeFragment(fragment: string): string {
  return profileFragment(decodeProfileFragment(fragment).profile);
}

function newId(): string {
  return globalThis.crypto?.randomUUID?.()
    ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function cleanName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
}

function isPreset(value: unknown): value is SavedPreset {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === 'string' && typeof item.name === 'string'
    && typeof item.fragment === 'string' && typeof item.createdAt === 'string';
}

function sanitize(items: readonly unknown[]): SavedPreset[] {
  return items.filter(isPreset)
    .map((item) => ({ ...item, name: cleanName(item.name), fragment: normalizeFragment(item.fragment) }))
    .filter((item) => item.name)
    .slice(0, MAX_PRESETS);
}

function writePresets(presets: readonly SavedPreset[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
    return true;
  } catch {
    return false;
  }
}

export function loadCustomPresets(): SavedPreset[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? sanitize(parsed) : [];
  } catch {
    return [];
  }
}

/** Save the profile under a name. A preset with the same name is replaced. */
export function saveCustomPreset(name: string, profile: UserProfile): SavedPreset | null {
  const label = cleanName(name);
  if (!label) return null;
  const others = loadCustomPresets().filter((item) => item.name.toLowerCase() !== label.toLowerCase());
  if (others.length >= MAX_PRESETS) return null;
  const preset: SavedPreset = {
    id: newId(), name: label, fragment: profileFragment(profile), createdAt: new Date().toISOString(),
  };
  return writePresets([...others, preset]) ? preset : null;
}

export function deleteCustomPreset(id: string): void {
  writePresets(loadCustomPresets().filter((item) => item.id !== id));
}

export function exportCustomPresetsJson(): string {
  return JSON.stringify(loadCustomPresets(), null, 2);
}

/** Merge presets from JSON text. Returns the number of added presets, or -1 for invalid input. */
export function importCustomPresetsJson(raw: string): number {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return -1;
  }
  if (!Array.isArray(parsed)) return -1;
  const current = loadCustomPresets();
  const names = new Set(current.map((item) => item.name.toLowerCase()));
  const added = sanitize(parsed)
    .filter((item) => !names.has(item.name.toLowerCase()))
    .slice(0, Math.max(0, MAX_PRESETS - current.length))
    .map((item) => ({ ...item, id: newId() }));
  if (added.length && !writePresets([...current, ...added])) return -1;
  return added.length;
}

let barCount = 0;

export function renderCustomPresetsBar(opts: CustomPresetsBarOptions): CustomPresetsBar {
  const prefix = `custom-presets-${++barCount}`;
  // Use one status channel only, so screen readers do not hear each message twice.
  const status = el('p', { class: 'visually-hidden', role: 'status' });
  const say = opts.announce ?? ((message: string) => { status.textContent = message; });

  const nameInput = el('input', {
    id: `${prefix}-name`, class: 'custom-presets-input', type: 'text', maxlength: MAX_NAME,
    placeholder: 'Name this profile', autocomplete: 'off', required: true,
  });
  const form = el('form', { class: 'custom-presets-form' },
    el('label', { class: 'visually-hidden', for: nameInput.id }, 'Preset name'),
    nameInput,
    el('button', { class: 'button custom-presets-save', type: 'submit' }, 'Save current'));

  const list = el('ul', { class: 'custom-presets-list', 'aria-label': 'Saved presets' });

  const transferField = el('textarea', {
    id: `${prefix}-json`, class: 'custom-presets-json', rows: 4, spellcheck: false,
    placeholder: '[{ "name": "…", "fragment": "#subs=…" }]',
  });
  const exportButton = el('button', { class: 'text-button', type: 'button' }, 'Copy JSON');
  const importButton = el('button', { class: 'text-button', type: 'button' }, 'Import JSON');
  const transfer = el('details', { class: 'custom-presets-transfer' },
    el('summary', {}, 'Export or import'),
    el('label', { for: transferField.id }, 'Presets as JSON'),
    transferField,
    el('div', { class: 'custom-presets-actions' }, exportButton, importButton),
    el('p', { class: 'control-note' }, 'Presets stay in this browser. Copy the JSON to move them to another device.'));

  function refresh() {
    const presets = loadCustomPresets();
    const current = profileFragment(opts.getProfile());
    list.replaceChildren(...presets.map((preset) => {
      const load = el('button', {
        class: 'custom-preset-load', type: 'button', 'aria-pressed': preset.fragment === current ? 'true' : 'false',
      }, preset.name);
      load.addEventListener('click', () => {
        opts.onLoad(decodeProfileFragment(preset.fragment).profile, preset);
        refresh();
        say(`Loaded preset ${preset.name}.`);
      });
      const remove = el('button', {
        class: 'custom-preset-remove', type: 'button', 'aria-label': `Delete preset ${preset.name}`,
      }, '×');
      remove.addEventListener('click', () => {
        deleteCustomPreset(preset.id);
        refresh();
        nameInput.focus();
        say(`Deleted preset ${preset.name}.`);
      });
      return el('li', { class: 'custom-preset-chip' }, load, remove);
    }));
    list.hidden = presets.length === 0;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const saved = saveCustomPreset(nameInput.value, opts.getProfile());
    if (!saved) {
      say(cleanName(nameInput.value)
        ? `Cannot save. The limit is ${MAX_PRESETS} presets, or browser storage is unavailable.`
        : 'Type a name for the preset.');
      return;
    }
    nameInput.value = '';
    refresh();
    say(`Saved preset ${saved.name}.`);
  });

  exportButton.addEventListener('click', async () => {
    transferField.value = exportCustomPresetsJson();
    try {
      await navigator.clipboard.writeText(transferField.value);
      say('Presets JSON copied.');
    } catch {
      transferField.select();
      say('Copy the selected presets JSON.');
    }
  });

  importButton.addEventListener('click', () => {
    const added = importCustomPresetsJson(transferField.value);
    if (added < 0) {
      say('Cannot import. Paste the JSON that Copy JSON made.');
      return;
    }
    refresh();
    say(added === 1 ? 'Imported 1 preset.' : `Imported ${added} presets.`);
  });

  refresh();
  const element = el('div', { class: 'custom-presets', role: 'group', 'aria-label': 'Custom presets' },
    el('p', { class: 'plan-sublabel custom-presets-title' }, 'Your presets'),
    form, list, transfer, status);
  return { element, refresh };
}
