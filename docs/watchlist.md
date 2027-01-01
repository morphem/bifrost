# Control plane watchlist

This file lists candidate control planes that Bifrost does not track yet. A candidate enters `src/data/tools.json` only after a full review with primary sources, a category-fit decision, and owner approval.

- **Last check:** 2027-01-01.
- **Rule:** The numbers below are a snapshot. Verify them again before you add a tool.

## Promoted to `src/data/tools.json` (`v0.20.0`, 2027-01-01)

- **Multica** ([multica-ai/multica](https://github.com/multica-ai/multica)) — Promoted on 2027-01-01 (`v0.19.2`, ~62,600 stars, source-available Multica License + `ee/` interim terms, `openSource: false`).
- **Paradev, formerly Superset** ([ParadevAI/Paradev](https://github.com/ParadevAI/Paradev)) — Promoted on 2027-01-01 (`desktop-v2.2.0`, ~17,800 stars, MIT license with Pro paywall for remote/mobile/automations and `amber` ToS caveats for Managed router + auto-skip).

## Active candidates (December 2026 radar)

| Project | Snapshot (2027-01-01) | License | Notes |
|---|---|---|---|
| [anywhere-labs/Agents-Anywhere](https://github.com/anywhere-labs/Agents-Anywhere) | ~4,450 stars · `v3.0.1` | Apache-2.0 | Cross-device workbench (macOS, Windows, Linux, iOS, iPadOS, Android, Web + Docker self-host, 19 built-in agents). High-signal mobile/remote candidate. |
| [leepokai/Codync](https://github.com/leepokai/Codync) | ~3,100 stars · active | Apache-2.0 | Mobile-first control plane (iOS App Store, macOS, Windows) with no paid tier, wrapping BYO subscription agents. |
| [loopx-project/loopx](https://github.com/loopx-project/loopx) | ~6,920 stars · active | Apache-2.0 | Self-hosted control plane for 24/7 always-on agents across Codex, Claude Code, and custom runtimes. |
| [builderz-labs/mission-control](https://github.com/builderz-labs/mission-control) | ~6,630 stars · active | MIT | Self-hosted task dispatch, run review, and spend tracking across OpenClaw, Claude Code, and Codex. |
| [zeronsh/zeron](https://github.com/zeronsh/zeron) | ~4,030 stars · active | MIT | Native control plane for Claude Code, Codex, Cursor, and Devin. |
| [compozy/compozy](https://github.com/compozy/compozy) | ~2,960 stars · active | MIT | Autonomous control plane to inspect and steer Claude Code, Codex, and Cursor sessions. |

Note: [openclaw/acpx](https://github.com/openclaw/acpx) (~3,600 stars, MIT) is a headless CLI client for stateful ACP sessions (infrastructure bridge rather than a GUI control plane).

## Deferred or rejected

| Project | Status | Reason |
|---|---|---|
| [paperclipai/paperclip](https://github.com/paperclipai/paperclip) | Deferred | ~126,000 stars, MIT, active ([v2026.1221.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1221.0)). Multi-agent "company" org-chart and spend-budget orchestrator ("manage business goals, not pull requests"). Outside the current `control-plane` and `autonomous-bot` scope. |
| [BloopAI/vibe-kanban](https://github.com/BloopAI/vibe-kanban) | Rejected | Sunsetting banner added on 2026-04-24 ([commit 9f101503](https://github.com/BloopAI/vibe-kanban/commit/9f101503)). Security-only patch `v0.1.48` on 2026-12-05; do not add. |
