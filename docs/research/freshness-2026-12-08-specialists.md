# Freshness check: specialist control planes (2026-12-08)

Baseline: `src/data/github-snapshot.json`, fetched 2026-12-04 14:23 UTC.
Live data: GitHub API, read on 2026-12-08 at about 12:39 UTC.

## Summary

- Four of the five repositories published a stable release or had merged work. `dibstern/conduit` did not change.
- No `LICENSE` file changed in the five repositories.
- Agent Orchestrator Cloud adds paid surfaces (yearly plans, usage credits, bring-your-own compute, a free first hour).
- **Review this first:** Agent Orchestrator nightly builds add a cloud route for Antigravity in which an Orchestrator model proxy holds the Google token. This conflicts with the Google boundary that Bifrost documents.
- Radar: Multica and Paradev (formerly Superset) are large projects that Bifrost does not track.

## Snapshot difference

| Repository | Stars (04 → 08) | Latest stable release (04 → 08) | Last push (04 → 08) | Merged PRs since 12-04 |
|---|---|---|---|---|
| [OrchestratorInc/agent-orchestrator](https://github.com/OrchestratorInc/agent-orchestrator) | 15451 → 15579 (+128) | v0.15.9 → [v0.15.10](https://github.com/OrchestratorInc/agent-orchestrator/releases/tag/v0.15.10) (12-06) | 12-04 → 12-08 | [271](https://github.com/OrchestratorInc/agent-orchestrator/pulls?q=is%3Apr+is%3Amerged+merged%3A%3E%3D2026-12-04) |
| [spacering-net/codeg](https://github.com/spacering-net/codeg) | 4847 → 4902 (+55) | v0.51.1 → [v0.52.0](https://github.com/spacering-net/codeg/releases/tag/v0.52.0) (12-06) | 12-03 → 12-08 | [11](https://github.com/spacering-net/codeg/pulls?q=is%3Apr+is%3Amerged+merged%3A%3E%3D2026-12-04) |
| [agent-of-empires/agent-of-empires](https://github.com/agent-of-empires/agent-of-empires) | 5287 → 5382 (+95) | v1.26.0 → [v1.27.0](https://github.com/agent-of-empires/agent-of-empires/releases/tag/v1.27.0) (12-05) | 12-04 → 12-08 | [76](https://github.com/agent-of-empires/agent-of-empires/pulls?q=is%3Apr+is%3Amerged+merged%3A%3E%3D2026-12-04) |
| [AltanS/collie](https://github.com/AltanS/collie) | 1737 → 1744 (+7) | v1.31.0 → [v1.32.0](https://github.com/AltanS/collie/releases/tag/v1.32.0) (12-06) | 12-03 → 12-08 | [6](https://github.com/AltanS/collie/pulls?q=is%3Apr+is%3Amerged+merged%3A%3E%3D2026-12-04) |
| [dibstern/conduit](https://github.com/dibstern/conduit) | 15 → 15 | [v0.1.3](https://github.com/dibstern/conduit/releases/tag/v0.1.3) (04-01), no change | 12-02, no change | [0](https://github.com/dibstern/conduit/pulls?q=is%3Apr+is%3Amerged+merged%3A%3E%3D2026-12-04) |

## 1. Agent Orchestrator

### Releases since 2026-12-04

- Stable: [v0.15.10](https://github.com/OrchestratorInc/agent-orchestrator/releases/tag/v0.15.10).
- Release candidate: [v0.15.10-rc.1](https://github.com/OrchestratorInc/agent-orchestrator/releases/tag/v0.15.10-rc.1).
- Nightly: six builds, the newest is [v0.15.11-nightly.202612080913](https://github.com/OrchestratorInc/agent-orchestrator/releases/tag/v0.15.11-nightly.202612080913). See [all releases](https://github.com/OrchestratorInc/agent-orchestrator/releases).

### In stable v0.15.10

v0.15.10 is v0.15.9 plus 57 selected PRs ([#9849](https://github.com/OrchestratorInc/agent-orchestrator/pull/9849)). The same PR lists 67 PRs that stayed out.

- Harnesses: session import from more agents, which includes `agy` ([#7654](https://github.com/OrchestratorInc/agent-orchestrator/pull/7654)).
- Automation: `ao serve` and `ao service` ([#8799](https://github.com/OrchestratorInc/agent-orchestrator/pull/8799)); `ao task start/status/wait` with exit codes ([#8800](https://github.com/OrchestratorInc/agent-orchestrator/pull/8800)).
- Limits: a usage-limited Chat resumes after an early reset ([#8137](https://github.com/OrchestratorInc/agent-orchestrator/pull/8137)) and can move to another account ([#9053](https://github.com/OrchestratorInc/agent-orchestrator/pull/9053)).
- Mobile: many chat and board improvements; mobile 2.5.0 ([#9518](https://github.com/OrchestratorInc/agent-orchestrator/pull/9518)).
- Privacy: more telemetry. Events carry the AO Cloud plan ([#9241](https://github.com/OrchestratorInc/agent-orchestrator/pull/9241), [telemetry doc](https://github.com/OrchestratorInc/agent-orchestrator/blob/v0.15.10/docs/telemetry.md)); first app version and session state rollups ([#9647](https://github.com/OrchestratorInc/agent-orchestrator/pull/9647), [#9734](https://github.com/OrchestratorInc/agent-orchestrator/pull/9734)); a first-day exit feedback prompt ([#9208](https://github.com/OrchestratorInc/agent-orchestrator/pull/9208)).
- Updates: the default is the Stable channel with automatic updates on ([#9269](https://github.com/OrchestratorInc/agent-orchestrator/pull/9269)).

### Merged to `main`, not in stable

- **Privacy:** desktop click, submit, and change autocapture is on for each install that shares usage analytics. Masked session replay is in the code, but a feature flag keeps it off by default ([#7660](https://github.com/OrchestratorInc/agent-orchestrator/pull/7660), [nightly telemetry doc](https://github.com/OrchestratorInc/agent-orchestrator/blob/v0.15.11-nightly.202612080913/docs/telemetry.md)). A hashed machine key goes on events ([#9852](https://github.com/OrchestratorInc/agent-orchestrator/pull/9852)).
- **Remote:** an optional **Use Tailscale** switch stops the Orchestrator tunnel and uses tailnet HTTPS. It is off by default ([#8993](https://github.com/OrchestratorInc/agent-orchestrator/pull/8993)).
- **Mobile:** live Cloud browser on the phone ([#8940](https://github.com/OrchestratorInc/agent-orchestrator/pull/8940)); shared Cloud sessions ([#9822](https://github.com/OrchestratorInc/agent-orchestrator/pull/9822)); iOS and Android devices per session ([#9608](https://github.com/OrchestratorInc/agent-orchestrator/pull/9608)).
- **Automation:** Cloud API keys for scripts, CI, and bots ([#9868](https://github.com/OrchestratorInc/agent-orchestrator/pull/9868)); event webhook ([#9855](https://github.com/OrchestratorInc/agent-orchestrator/pull/9855)); public `ao mcp` ([#9735](https://github.com/OrchestratorInc/agent-orchestrator/pull/9735)); **Run now** for automations ([#9798](https://github.com/OrchestratorInc/agent-orchestrator/pull/9798)).
- **Harnesses:** subagent team views for many agents, for example Antigravity ([#8951](https://github.com/OrchestratorInc/agent-orchestrator/pull/8951)); a Connectors tab for Claude Code and Codex tool servers ([#9816](https://github.com/OrchestratorInc/agent-orchestrator/pull/9816)).

### Antigravity in Orchestrator Cloud (terms risk)

- [#9593](https://github.com/OrchestratorInc/agent-orchestrator/pull/9593) offers `agy` as a Cloud agent. The Google sign-in uses the OAuth client and scopes of `agy`. The PR says that the cloud VM gets a placeholder sign-in, and that **the model proxy holds the real token and refreshes it**.
- [#10161](https://github.com/OrchestratorInc/agent-orchestrator/pull/10161) moves the code exchange to the Orchestrator control plane, which holds the `agy` client secret.
- The desktop code for this is in the 12-08 nightly and not in v0.15.10. The control plane is a separate repository. Its deployment state is unverified.
- Inference: this is an Antigravity OAuth token inside third-party software with a model proxy. The [Antigravity terms](https://antigravity.google/terms) boundary in Bifrost forbids that. The local `agy acp` route does not change.
- Also: saved `agy` accounts and `agy` quota readings are still in nightly builds only.

### Pricing and licensing

- License: Apache-2.0, no change.
- Yearly AO Cloud prices: Starter $200 and Pro $400 per year. The client code is in v0.15.10 and shows them only when the control plane offers them ([#9159](https://github.com/OrchestratorInc/agent-orchestrator/pull/9159)).
- Starter is $20 per month in the desktop price line ([#9666](https://github.com/OrchestratorInc/agent-orchestrator/pull/9666)).
- Nightly only: free first hour of Cloud and in-app Cloud suggestions ([#9666](https://github.com/OrchestratorInc/agent-orchestrator/pull/9666)); usage credits through Stripe and bring-your-own compute ([#9708](https://github.com/OrchestratorInc/agent-orchestrator/pull/9708)); Cloud plan usage page ([#9438](https://github.com/OrchestratorInc/agent-orchestrator/pull/9438)).
- These prices come from PR text. This check did not read the vendor pricing page.

## 2. Codeg

- Release: [v0.52.0](https://github.com/spacering-net/codeg/releases/tag/v0.52.0). No prereleases.
  - Guidance to a running board task or delegated work.
  - **Create PR** from a board card, with an optional agent-written title and description.
  - Eight bundled agents updated, which includes Antigravity 1.5.25; `claude-agent-acp` 0.115.0; better Kimi Code support.
  - Less background work in hidden windows.
- Community work in the release: [#1425](https://github.com/spacering-net/codeg/pull/1425), [#1427](https://github.com/spacering-net/codeg/pull/1427), [#1399](https://github.com/spacering-net/codeg/pull/1399).
- Unreleased on `main`:
  - Native mid-turn steering for `agy acp` and Devin ([#1438](https://github.com/spacering-net/codeg/pull/1438)).
  - Check of the Claude native binary after npm install ([#1447](https://github.com/spacering-net/codeg/pull/1447)).
  - ZCode compaction cards ([#1445](https://github.com/spacering-net/codeg/pull/1445)).
  - Rust backend split into a Cargo workspace ([#1431](https://github.com/spacering-net/codeg/pull/1431)).
- Axes: no new voice, mobile, browser, or auth surface found in the release notes.
- Wording check: Codeg installs a pinned, official `agy` binary from the Google release page ([registry.rs](https://github.com/spacering-net/codeg/blob/v0.52.0/src-tauri/src/acp/registry.rs)). Bifrost says "the user's own `agy acp`".
- Pricing and licensing: no change. [`LICENSE`](https://github.com/spacering-net/codeg/blob/v0.52.0/LICENSE) is the same.

## 3. Agent of Empires

- Release: [v1.27.0](https://github.com/agent-of-empires/agent-of-empires/releases/tag/v1.27.0). Nightly builds 12-04 to 12-07 are on the [releases page](https://github.com/agent-of-empires/agent-of-empires/releases).
- In v1.27.0:
  - **Default structured path changed:** a fresh install now defaults to the bundled `aoe-agent` on Otari, the model gateway of Mozilla AI. A user with no provider key gets the Otari account steps ([#5935](https://github.com/agent-of-empires/agent-of-empires/pull/5935), [quickstart](https://github.com/agent-of-empires/agent-of-empires/blob/v1.27.0/docs/structured-view/quickstart.md)).
  - Suggested sessions ([#5599](https://github.com/agent-of-empires/agent-of-empires/pull/5599)).
  - Plugins can register MCP servers ([#5342](https://github.com/agent-of-empires/agent-of-empires/pull/5342)); sessions get the `aoe` MCP server with a scoped credential ([#6507](https://github.com/agent-of-empires/agent-of-empires/pull/6507)).
  - Mobile web: phone typing bar and compose ([#6470](https://github.com/agent-of-empires/agent-of-empires/pull/6470), [#6558](https://github.com/agent-of-empires/agent-of-empires/pull/6558)).
  - Remote: `aoe serve --tailnet` route watch ([#6250](https://github.com/agent-of-empires/agent-of-empires/pull/6250), [#6304](https://github.com/agent-of-empires/agent-of-empires/pull/6304)).
  - Turns that stop on a usage limit are parked ([#6054](https://github.com/agent-of-empires/agent-of-empires/pull/6054)).
- Merged after v1.27.0:
  - OAuth login to MCP servers and MCP toggles ([#6610](https://github.com/agent-of-empires/agent-of-empires/pull/6610)).
  - `aoe serve` starts in the background by default ([#6525](https://github.com/agent-of-empires/agent-of-empires/pull/6525)).
  - Plugins can add an ACP agent ([#6168](https://github.com/agent-of-empires/agent-of-empires/pull/6168)).
- Privacy: telemetry stays opt-in. The snapshot adds counts for suggested sessions ([telemetry doc](https://github.com/agent-of-empires/agent-of-empires/blob/v1.27.0/docs/telemetry.md)).
- Antigravity stays a terminal-view tool ([structured view doc](https://github.com/agent-of-empires/agent-of-empires/blob/v1.27.0/docs/structured-view.md)).
- Pricing and licensing: no change to [`LICENSE`](https://github.com/agent-of-empires/agent-of-empires/blob/v1.27.0/LICENSE).

## 4. ColliePWA

- Releases: [v1.32.0-edge.2](https://github.com/AltanS/collie/releases/tag/v1.32.0-edge.2) (12-04) and [v1.32.0](https://github.com/AltanS/collie/releases/tag/v1.32.0) (12-06).
- In v1.32.0:
  - Suggested prompt chips and `@` file picker.
  - Session tree: a child session sits under its parent.
  - Codex panes on the Herdr core, tmux, or zellij can get Chat and History.
  - Experimental Collie API gains seven functions.
  - Fixes for sends to Claude Code.
  - A token at level `see` no longer reads the last error line of a trick (security fix).
- Community work: [#891](https://github.com/AltanS/collie/pull/891), [#892](https://github.com/AltanS/collie/pull/892), [#894](https://github.com/AltanS/collie/pull/894), [#902](https://github.com/AltanS/collie/pull/902).
- Voice and telemetry documents are the same as in v1.31.0 ([voice](https://github.com/AltanS/collie/blob/v1.32.0/docs/voice-and-push.md), [telemetry](https://github.com/AltanS/collie/blob/v1.32.0/telemetry/README.md)).
- Pricing and licensing: [`LICENSE`](https://github.com/AltanS/collie/blob/v1.32.0/LICENSE) and `TRADEMARKS.md` are the same.

## 5. Conduit

- No release, merged PR, or push since the baseline ([commits](https://github.com/dibstern/conduit/commits/main)).
- No change to the Bifrost record. The lab retirement note stays valid.

## Ecosystem radar

Limits of this check: repository search for new projects (created since October 2026) found no new control plane of significant size. Star growth rates were not measured. Projects below are large and active, but they are not new.

1. **[multica-ai/multica](https://github.com/multica-ai/multica)** (about 59,600 stars, [v0.14.2](https://github.com/multica-ai/multica/releases/tag/v0.14.2) on 12-08). A team board for coding agents, with web, desktop, mobile, and self-hosting. **License change on 12-08:** the `ee/` directories get interim terms that allow free use; later versions can use other terms ([#12244](https://github.com/multica-ai/multica/pull/12244)). The main [license](https://github.com/multica-ai/multica/blob/main/LICENSE) is Apache-2.0 with added conditions: a hosted or embedded service for third parties needs a commercial license. Do not label it "open source" without this note.
2. **[ParadevAI/Paradev](https://github.com/ParadevAI/Paradev)**, formerly Superset (about 17,300 stars, active on 12-08). The rename reached the CLI and mobile app on 12-07 ([#10702](https://github.com/ParadevAI/Paradev/pull/10702), [#10709](https://github.com/ParadevAI/Paradev/pull/10709)). [MIT license](https://github.com/ParadevAI/Paradev/blob/main/LICENSE.md) (relicensed in November, [#9356](https://github.com/ParadevAI/Paradev/pull/9356)). The [README](https://github.com/ParadevAI/Paradev#readme) says that remote access, automations, and mobile apps need the paid Pro plan.
3. **[paperclipai/paperclip](https://github.com/paperclipai/paperclip)** (about 120,400 stars, MIT). "App to manage agents at work". Active, with release [v2026.1207.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1207.0). Its fit to the Bifrost categories needs a separate review.
4. **[BloopAI/vibe-kanban](https://github.com/BloopAI/vibe-kanban)**: the [README](https://github.com/BloopAI/vibe-kanban#readme) says that the project is sunsetting. Do not add it. The date of that notice was not checked.

## Recommended Bifrost updates

Priority order:

1. **Agent Orchestrator, Google AI Pro:** add an amber note. Local `agy acp` is the clean route. The nightly AO Cloud `agy` route puts the Google token in an Orchestrator proxy; do not recommend it.
2. **Agent Orchestrator, privacy and pricing:** update to v0.15.10. Add the AO Cloud paid plans. Note that autocapture comes with the next release if it ships as merged. Do not raise `mobileRemote` or `privacy` scores for the Tailscale switch until it is in stable.
3. **Agent of Empires:** update to v1.27.0. Add the Otari default for structured sessions. The terminal view stays the clean route for subscription plans. Axis scores can stay.
4. **Codeg and ColliePWA:** update release sources and `verifiedAt`. Scores can stay. Correct the Codeg `agy` wording if the source review confirms it.
5. **Conduit:** no change.
6. **Snapshot:** run `npm run refresh:github`.
7. **Backlog:** evaluate Multica and Paradev as new tool entries.
