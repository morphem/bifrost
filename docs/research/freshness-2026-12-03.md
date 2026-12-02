# Data freshness check, 2026-12-03

All 15 tools were checked against GitHub releases, release notes, and merged pull requests since
2026-12-01 (`gh api`). Only stable releases change the "current state" data. Prereleases and
merged but unreleased work are in "Coming soon (unreleased)". All 15 tools now have
`verifiedAt: 2026-12-03`. `npm run refresh:github` refreshed 15 of 15 snapshot entries.

| Tool | Version (old → new) | What changed | Source |
|---|---|---|---|
| Paseo | v0.18.2 → v0.18.2 | No stable release (v0.19.0-beta.1 is a prerelease). No change to current data. New field note for the coming Antigravity quota card. | https://github.com/getpaseo/paseo/releases/tag/v0.19.0-beta.1, https://github.com/getpaseo/paseo/pull/11585 |
| T3 Code | v0.1.13 → v0.1.13 | Nightly builds only. Fixes to ACP, Antigravity skills, schedules, and voice downloads. No data change. | https://github.com/pingdotgg/t3code/releases |
| Orca | v1.4.284 → v1.4.287 | v1.4.287 restores the Antigravity usage meter as an opt-in switch, off by default. When on, it runs headless `agy -p /usage --output-format json`. v1.4.287 also sends the ACP client name `orca` to `agy acp` (before, it sent `zed`). v1.4.285 adds MCP servers and `except=`/`project=` automation filters. v1.4.286 accepts lowercase RRULE schedules. No axis change. | https://github.com/stablyai/orca/releases/tag/v1.4.287, https://github.com/stablyai/orca/pull/53523, https://github.com/stablyai/orca/pull/54404, https://github.com/stablyai/orca/releases/tag/v1.4.285, https://github.com/stablyai/orca/releases/tag/v1.4.286 |
| Herdr | v0.9.5 → v0.9.5 | No release. Desktop app `master` has WSL fixes only. No data change. | https://github.com/herdrdev/herdr/releases, https://github.com/herdrdev/herdr-app/commits/master |
| HAPI | v0.36.7 → v0.37.0 | v0.36.8: `agy` gets the HAPI MCP bridge and a system prompt addition through the ACP extension that `agy` advertises (`_meta.antigravity.systemPrompt.append`); local Cursor sessions import; iOS and Android show CLI account quotas. v0.37.0: spawned sessions group under their leader. No axis change. | https://github.com/tiann/hapi/releases/tag/v0.36.8, https://github.com/tiann/hapi/pull/2562, https://github.com/tiann/hapi/releases/tag/v0.37.0 |
| Happy | cli-1.2.5 → cli-1.2.5 | No release. No data change. | https://github.com/slopus/happy/releases |
| ColliePWA | v1.30.2 → v1.31.0 | Collie reads no agent login token. Usage limits come only from the Claude Code status line and Codex session files. The changelog says Anthropic terms do not let another program use the Claude login. Speech through a Codex sign-in is removed; Whistle (audio stays on the host) is the default. Push text shows what the agent waits on by default, with secrets masked. Experimental Collie API and MCP server. Privacy axis 74 → 78. | https://github.com/AltanS/collie/releases/tag/v1.31.0, https://github.com/AltanS/collie/blob/v1.31.0/docs/voice-and-push.md |
| Conduit | v0.1.3 → v0.1.3 | No release. `main` adds page preview tools. No data change (retired in the lab). | https://github.com/dibstern/conduit/releases |
| Hermes Agent | v0.23.5 → v0.23.6 | Roll-up patch. Some chat platforms move to plugins; two memory providers are removed. No data change. | https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.6 |
| OpenClaw | v2026.11.12 → v2026.12.1 | Large roll-up (also v2026.11.13): Code Mode, Tool Search, Templates, many schedule and Claude CLI fixes. Telemetry and Google provider docs have no change that affects data. No data change. | https://github.com/openclaw/openclaw/releases/tag/v2026.12.1, https://docs.openclaw.ai/releases/2026.12.1 |
| NanoClaw | v2026.11.0 → v2026.11.0 | No release. No data change. | https://github.com/nanocoai/nanoclaw/releases |
| OpenHands Canvas | v1.47.0 → v1.48.0 | Automation factories and grouping; add secrets, MCP servers, and models during a conversation. No data change. | https://github.com/OpenHands/OpenHands/releases/tag/v1.48.0 |
| Zed | v1.30.2 → v1.31.0 | Markdown plans and subagent display for ACP agents; Ultrafast speed for ChatGPT Subscription models; native Windows sandbox. No data change. | https://github.com/zed-industries/zed/releases/tag/v1.31.0 |
| OpenCode | v2.4.3 → v2.4.3 | No release. The built-in Antigravity provider (PR #65489) is still open. No data change. | https://github.com/anomalyco/opencode/pull/65489 |
| Claude Code Remote Control | v2.1.333 → v2.1.334 | Remote Control and dictation bug fixes; cloud scheduled tasks get One-time and Custom (cron) options. No data change. | https://github.com/anthropics/claude-code/releases/tag/v2.1.334 |

Harness version labels in `src/data/harnesses.json` were updated to the newest stable tags
(Claude Code, Codex CLI, Antigravity CLI, OpenCode, Pi, Oh My Pi, Hermes, Deep Agents, Copilot
CLI). Only the labels changed.

## Antigravity

- **Google answer on worker dispatch.** On 2026-12-02 a Google maintainer (repository
  collaborator) wrote in antigravity-cli#2065 that the 2026-12-01 terms update supersedes the
  earlier guidance on calling the harness from another harness. For one user, a coordinating
  agent may delegate tasks to parallel unmodified `agy acp` worker sessions. Manual approval of
  each worker prompt is not necessary. All sessions draw from one personal quota pool, under plan
  rate limits. Conditions: do not bundle or modify `agy`, do not paywall or resell access, and do
  not strip `agy acp` down to a bare model proxy. Source:
  https://github.com/google-antigravity/antigravity-cli/issues/2065#issuecomment-7354368702
- **#1993.** A user asked on 2026-12-01 if the 2026-11-30 answer is superseded. Google has not
  replied in that issue. The `google-ai-pro` policy and the `antigravity-cli` harness note now cite
  the #2065 answer and state that #1993 has no direct reply.
- **#1968** (quota over ACP): no new comment since 2026-11-30. Public `agy` releases do not
  advertise `_meta.antigravity.quota`.
- **Terms and FAQ.** https://antigravity.google/terms §6 and https://antigravity.google/docs/faq
  (third-party software, headless mode) have the same text as the 2026-12-01 version. No change.
- **`agy` 1.5.22** (2026-12-02) adds `agy usage`, a subcommand that shows quota without starting a
  conversation. It gives the same output as `agy -p "/usage"`.
  https://github.com/google-antigravity/antigravity-cli/releases/tag/1.5.22
- **Usage display in tools:** Orca v1.4.287 has an opt-in meter (off by default). HAPI reads quota
  with headless `agy -p /usage` and `agy -p /credits`. Paseo has a manual-refresh card in its
  prerelease only. T3 Code shows no Antigravity limits.

## Coming soon (unreleased)

- **Paseo v0.19 (v0.19.0-beta.1 prerelease):** Antigravity quota card refreshed only when the user
  selects Refresh (PR #11585); one Enable tools switch for orchestration, schedules, PR watching,
  and browser tools, on by default; desktop browser profiles.
- **Orca:** Antigravity account switching and automatic account switching are announced as "coming
  next" in the v1.4.287 notes. Draft PR #54139 reads quota over ACP (`_antigravity/quota`); it waits
  for a public `agy` that advertises the capability.
- **T3 Code:** draft PR #45176 (quota over ACP) was closed as stale on 2026-12-01, branch kept.
  PR #46232 (show why Antigravity limits are not available) is open.
- **OpenCode:** PR #65489 (built-in Google Antigravity provider over `agy acp`) is open.
- **Happy:** `main` has native app build 2026.12.1 with a Happy Cloud onboarding choice behind a
  PostHog feature flag. No GitHub release.
- **Zed v1.32.0-pre:** editor and terminal fixes only. No Antigravity or ACP route change.

## Ranking impact

Only ColliePWA's privacy axis changed (74 → 78). Its `privacy-first` score goes from 85 to 86.
No preset top 3 changed, so `tests/core.test.ts` is unchanged.

## Field notes

Three new vendor notes (dataset now has 60): `paseo-antigravity-usage-manual-refresh` (coming
feature), `orca-acp-client-identity`, and `collie-pwa-no-login-reads`.
