# Control plane watchlist

This file lists candidate control planes that Bifrost does not track yet. A candidate goes into `src/data/tools.json` only after a full review with primary sources, a category-fit decision, and owner approval.

- **Last check:** 2026-12-08.
- **Source:** [`research/freshness-2026-12-08-specialists.md`](research/freshness-2026-12-08-specialists.md), section "Ecosystem radar".
- **Rule:** The numbers below are a snapshot. Verify them again before you add a tool.

## Active candidates

### Multica

- **Repository:** [multica-ai/multica](https://github.com/multica-ai/multica)
- **Size and release:** About 59,600 stars. Latest release [v0.14.2](https://github.com/multica-ai/multica/releases/tag/v0.14.2) (2026-12-08).
- **What it is:** A team board for coding agents, with web, desktop, and mobile clients and a self-hosting option.
- **License:** The main [LICENSE](https://github.com/multica-ai/multica/blob/main/LICENSE) is Apache-2.0 with added conditions. A hosted or embedded service for third parties needs a commercial license. On 2026-12-08, the `ee/` directories got interim terms that allow free use; later versions can use other terms ([#12244](https://github.com/multica-ai/multica/pull/12244)).
- **Caution:** Do not label Multica "open source" without a note about the commercial hosting restriction and the interim `ee/` terms.
- **Open questions:** Which harnesses run, and how each one signs in to a subscription. Telemetry default. Voice input. Fit to the `control-plane` category.

### Paradev (formerly Superset)

- **Repository:** [ParadevAI/Paradev](https://github.com/ParadevAI/Paradev)
- **Size and activity:** About 17,300 stars. Active on 2026-12-08. The rename reached the CLI and the mobile app on 2026-12-07 ([#10702](https://github.com/ParadevAI/Paradev/pull/10702), [#10709](https://github.com/ParadevAI/Paradev/pull/10709)).
- **License:** [MIT](https://github.com/ParadevAI/Paradev/blob/main/LICENSE.md), after a relicense in November 2026 ([#9356](https://github.com/ParadevAI/Paradev/pull/9356)).
- **Caution:** The [README](https://github.com/ParadevAI/Paradev#readme) says that remote access, automations, and the mobile apps need the paid Pro plan. The `mobileRemote` and `automation` axes must show this limit.
- **Open questions:** What the free tier includes. Telemetry default. Subscription routes for each harness.

## Deferred or rejected

| Project | Status | Reason |
|---|---|---|
| [paperclipai/paperclip](https://github.com/paperclipai/paperclip) | Deferred | About 120,400 stars, MIT, active ([v2026.1207.0](https://github.com/paperclipai/paperclip/releases/tag/v2026.1207.0)). It is an "app to manage agents at work". Its fit to the Bifrost categories needs a separate review. |
| [BloopAI/vibe-kanban](https://github.com/BloopAI/vibe-kanban) | Rejected | The [README](https://github.com/BloopAI/vibe-kanban#readme) says that the project is sunsetting. Do not add it. The date of the notice is not verified. |
