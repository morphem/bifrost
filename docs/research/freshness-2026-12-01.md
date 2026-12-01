# Data freshness check, 2026-12-01

All 15 tools were checked against GitHub releases (`gh api`), release notes, and the cited docs.
Every cited source URL was reachable. All 15 tools now have `verifiedAt: 2026-12-01`.

| Tool | Version (old → new) | What changed | Source |
|---|---|---|---|
| Paseo | v0.18.0 → v0.18.2 | Plugins can open public HTTPS tunnels (cloudflared, Tailscale Funnel) on request. Antigravity ACP questions show as native question cards. | https://github.com/getpaseo/paseo/releases/tag/v0.18.2, https://github.com/getpaseo/paseo/pull/11036 |
| T3 Code | v0.1.13 → v0.1.13 | No stable release. Only nightly builds. No data change. | https://github.com/pingdotgg/t3code/releases |
| Orca | v1.4.280 → v1.4.284 | v1.4.282 stops installing `agy` and lists `agy` accounts without a keychain read. v1.4.283 removes Antigravity usage checks. Telemetry docs are unchanged. | https://github.com/stablyai/orca/releases/tag/v1.4.282, https://github.com/stablyai/orca/releases/tag/v1.4.283 |
| Herdr | v0.9.5 → v0.9.5 | Correction: the desktop app (herdr-app) sends a daily usage report by default. Privacy axis 86 → 74, telemetry `none` → `on`. herdr-app README link moved from `main` to `master`. | https://github.com/herdrdev/herdr-app/blob/master/docs/security.md |
| HAPI | v0.36.7 → v0.36.7 | No release. No data change. | https://github.com/tiann/hapi/releases |
| Happy | cli-1.2.5 → cli-1.2.5 | No stable release. No data change. | https://github.com/slopus/happy/releases |
| ColliePWA | v1.30.1 → v1.30.2 | Bug fixes only. No data change. | https://github.com/AltanS/collie/releases/tag/v1.30.2 |
| Conduit | v0.1.3 → v0.1.3 | No release. No data change. | https://github.com/dibstern/conduit/releases |
| Hermes Agent | v0.23.4 → v0.23.5 | Roll-up patch release. No data change. | https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.5 |
| OpenClaw | v2026.11.10 → v2026.11.12 | Telemetry docs now state that the daily check record includes approximate location, and that identifier-free install counts can go by default. | https://github.com/openclaw/openclaw/blob/main/docs/gateway/telemetry.md |
| NanoClaw | v2026.11.0 → v2026.11.0 | No release. No data change. | https://github.com/nanocoai/nanoclaw/releases |
| OpenHands Canvas | v1.46.0 → v1.47.0 | Loopback DNS-rebinding fix and mobile drawer gesture. No data change. | https://github.com/OpenHands/OpenHands/releases/tag/v1.47.0 |
| Zed | v1.30.2 → v1.30.2 | No stable release. No data change. | https://github.com/zed-industries/zed/releases |
| OpenCode | v2.4.2 → v2.4.3 | Desktop Automations view (scheduled and event triggers): schedules `unverified` → `partial`, automation axis 45 → 55. Voice sessions use realtime speech models, dictation is not built: dictation `unverified` → `no`, voice axis 10 → 25. Go now connects through OpenCode account sign-in. | https://github.com/anomalyco/opencode/releases/tag/v2.4.3, https://github.com/anomalyco/opencode/pull/66627, https://github.com/anomalyco/opencode/pull/65466 |
| Claude Code Remote Control | v2.1.332 → v2.1.333 | Remote Control and dictation bug fixes. No data change. | https://github.com/anthropics/claude-code/releases/tag/v2.1.333 |

## Notes

- GitHub marks OpenCode v1.19.6 as the "latest" release. `npm run refresh:github` therefore wrote v1.19.6. The snapshot entry was set by hand to v2.4.3 (2026-11-29), the newest non-prerelease tag.
- The Herdr change moves the `privacy-first` preset top 3 from Paseo, Herdr, HAPI to Paseo, HAPI, Herdr. The test snapshot in `tests/core.test.ts` was updated.
- New field note: `herdr-desktop-telemetry-default` (vendor caveat). The dataset now has 56 field notes.
