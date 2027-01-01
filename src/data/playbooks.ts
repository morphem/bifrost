import type { HarnessProviderId, SourceRef, SubscriptionId } from '../core/types.ts';

export const playbookHost = 'paseo';
export const playbookWorkflow = 'ind-multi-sub';
export const checked = '2027-01-01';

export const clients = [
  { harnessId: 'codex-cli', providerId: 'chatgpt-plan', planId: 'chatgpt-plus', name: 'Codex CLI · ChatGPT Plus' },
  { harnessId: 'claude-code', providerId: 'claude-plan', planId: 'claude-pro', name: 'Claude Code · Claude Pro' },
] as const satisfies readonly {
  harnessId: string, providerId: HarnessProviderId, planId: SubscriptionId, name: string
}[];

export const clientSources: SourceRef[] = [
  { label: 'Paseo · installed clients', url: 'https://github.com/getpaseo/paseo/blob/v0.17.4/public-docs/providers.md' },
  { label: 'OpenAI · plan access', url: 'https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan' },
  { label: 'OpenAI · usage limits', url: 'https://openai.com/policies/terms-of-use/' },
  { label: 'Anthropic · sign-in', url: 'https://code.claude.com/docs/en/authentication' },
  { label: 'Anthropic · credential rules', url: 'https://code.claude.com/docs/en/legal-and-compliance' },
];

export interface Playbook {
  id: string;
  title: string;
  planes: string[];
  roles: [string, string];
  boundary: string;
  steps: { text: string, copy?: string, label?: string }[];
  caution: string;
  fieldNote?: string;
  sources: SourceRef[];
}

export const playbooks: Playbook[] = [
  {
    id: 'split-review', title: 'Review a change in a second session',
    planes: ['paseo', 't3-code'],
    roles: ['Explorer', 'Controller'],
    boundary: 'Use your own two logins. Give only the Explorer write access to the proposal.',
    steps: [
      { text: 'Commit the goal and acceptance test. Keep the Controller on that clean base. Use a fresh branch and directory.',
        label: 'Copy worktree command', copy: 'git worktree add -b exp/review-demo ../review-demo HEAD' },
      { text: 'Open review-demo in a second Paseo session. Give the Explorer one task.',
        label: 'Copy example task', copy: 'Preserve the selected filter on reload. Change only the filter and its tests. Check that Reset clears it. Commit the change and report the checks and remaining risk.' },
      { text: 'Pause edits. Run the project checks in the proposal worktree. Ask the Controller to inspect the tested change. Repeat the checks after any edit.' },
    ],
    caution: 'Worktrees share network ports. Give each preview a separate port, then check its branch before review.',
    fieldNote: 'paseo-resident-agent-cost',
    sources: [
      { label: 'Git · worktree', url: 'https://git-scm.com/docs/git-worktree' },
      { label: 'Paseo · shared ports', url: 'https://github.com/getpaseo/paseo/blob/v0.17.4/public-docs/parallel-development.md' },
    ],
  },
  {
    id: 'split-providers', title: 'Delegate one task across plans',
    planes: ['paseo', 't3-code', 'orca'],
    roles: ['Lead', 'Test writer'],
    boundary: 'Each plan has its own limits. Stop at a limit. Never rotate logins or pass credentials between clients.',
    steps: [
      { text: 'On the host, start the official clients in separate shells. Sign in to your approved profiles. Check the displayed account in each client.',
        label: 'Copy Codex launch command', copy: 'CODEX_HOME="$HOME/.codex-project" codex' },
      { text: 'Use the same absolute profile paths for the corresponding Paseo provider aliases. Shell settings do not update a running daemon.',
        label: 'Copy Claude launch command', copy: 'CLAUDE_CONFIG_DIR="$HOME/.claude-project" claude' },
      { text: 'Choose each alias manually. Keep design and review with the lead. Check the test diff and run the suite before acceptance.',
        label: 'Copy test task', copy: 'Edit only the filter test file. Cover empty input, an unknown option and Reset. Report the cases and test result. Leave production files unchanged.' },
    ],
    caution: 'Separate folders can still use an OS keyring. Stop if the client shows a different identity.',
    sources: [
      { label: 'Paseo · custom profiles', url: 'https://github.com/getpaseo/paseo/blob/main/docs/custom-providers.md#multiple-profiles-for-the-same-provider' },
      { label: 'Paseo · account scope', url: 'https://github.com/getpaseo/paseo/pull/11149' },
      { label: 'OpenAI · CODEX_HOME', url: 'https://developers.openai.com/codex/config-advanced' },
      { label: 'OpenAI · credential storage', url: 'https://learn.chatgpt.com/docs/auth' },
      { label: 'Anthropic · CLAUDE_CONFIG_DIR', url: 'https://code.claude.com/docs/en/env-vars' },
    ],
  },
  {
    id: 'polish-dictation', title: 'Check Polish dictation on a phone',
    planes: ['paseo', 'orca', 'hapi', 't3-code'],
    roles: ['Draft recipient', 'Optional reviewer'],
    boundary: 'Use an approved speech server. Keep its credentials separate from coding plans. Test with non-sensitive audio.',
    steps: [
      { text: 'On the Paseo host, save a short Polish sample as sample.wav. This example assumes a keyless local test server on port 8000 with model whisper-1.',
        label: 'Copy local endpoint check', copy: 'curl --fail --silent --show-error -F file=@sample.wav -F model=whisper-1 -F language=pl http://127.0.0.1:8000/v1/audio/transcriptions' },
      { text: 'Check the transcript. In Paseo, set the dictation provider to OpenAI, the base URL to the server origin, the model to whisper-1 and the language to pl.' },
      { text: 'Dictate a filename, a number and a negation on the phone. Wait for the final draft. Correct all three before sending. If the draft cannot be edited, type the request instead.' },
    ],
    caution: 'A successful file upload checks batch transcription only. Paseo v0.23.0 widened the OpenAI batch window to 600 s and decoupled recording; verify live streaming and interrupted uploads on your server.',
    fieldNote: 'paseo-dictation-commit-buffer-drop',
    sources: [
      { label: 'Paseo · dictation settings', url: 'https://github.com/getpaseo/paseo/blob/v0.17.4/public-docs/voice.md' },
      { label: 'Paseo · v0.23.0 dictation decoupling', url: 'https://github.com/getpaseo/paseo/releases/tag/v0.23.0' },
      { label: 'OpenAI · transcription request', url: 'https://developers.openai.com/api/docs/guides/speech-to-text/' },
      { label: 'curl · file uploads', url: 'https://curl.se/docs/manpage.html' },
    ],
  },
];
