export interface ChangelogEntry {
  version: string;
  date: string;
  summary: string;
  items: readonly string[];
}

export const VERSION = '0.1.0';

export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '0.1.0',
    date: '2026-11-26',
    summary: 'Initial public release of Bifrost on bifrost.blinkneuron.eu.',
    items: [
      'Added 14 verified tools across Control Planes, Autonomous Bots, and ACP Editors & Harnesses, plus 10 harness profiles and 7 provider policy cards.',
      'Built the Token Sink Studio with a two-way Quick Setup + 5-step Fine-tune Criteria flow covering OpenAI, Claude, Antigravity, GitHub Copilot, Cursor, OpenCode Go, and API keys.',
      'Added the live Bifrost Optical Router canvas, BlinkNeuron fit-axis tracks with explicit shortfall indicators, deep audit drawer, and five searchable comparison tabs.',
      'Shipped zero-tracking static architecture with URL-fragment sharing, dark/light theme sync (bn.theme), and hash-based CSP.',
    ],
  },
];
