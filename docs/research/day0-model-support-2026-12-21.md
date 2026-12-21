# Day-0 Model Releases Across Bifrost Tools (2026-12-21)

**Verification date:** `2026-12-21` (~22:00 UTC)  
**Benchmark event:** Anthropic shipped `claude-opus-5-6` and `claude-sonnet-5-6` in Claude Code [`v2.1.354`](https://github.com/anthropics/claude-code/releases/tag/v2.1.354) at `2026-12-21T19:35:06Z`.  
**Scope:** All 19 curated tools in `src/data/tools.json` (13 control planes, 2 ACP editors, and 4 autonomous bots).

## Five Architectural Patterns on Day 0

Checking all 19 repositories ~2.5 hours after Claude Code `v2.1.354` shipped shows that Day-0 lag depends on two architectural decisions: **where the model list lives** and **whether the tool bundles its own CLI/SDK binary**.

| Mode (`modelCatalog.mode`) | Plain-English Label | Pattern | Tools |
| :--- | :--- | :--- | :--- |
| `pass-through` | Native CLI | Wraps native CLI TUI/arguments or forwards arbitrary model strings with no model catalog | Herdr, ColliePWA, Agent of Empires *(host)*, NanoClaw *(container SDK range caveat)* |
| `dynamic-host` | Live discovery | Queries the host `claude` binary or live provider `/v1/models` API at runtime | Agent Orchestrator, HAPI, OpenClaw, Orca *(cache bug caveat)*, Happier *(24-h cache + effort caveat)*, Claude Code Remote Control *(mobile sync caveat)* |
| `remote-manifest` | Remote catalog | Fetches a curated manifest from a remote JSON feed (5 min – 1 h cache) without requiring a binary upgrade | OpenCode *(5-min `models.dev`)*, T3 Code *(1-h `main` manifest)*, Hermes Agent *(20-min remote JSON)* |
| `dynamic-bundled-sdk` | Bundled runtime | Runs dynamic discovery against a pinned bundled SDK or ACP adapter, so new models wait for an adapter/SDK bump unless overridden | Zed *(ACP adapter; built-in Anthropic uses `/v1/models`)*, Codeg *(via `claude-agent-acp`)*, Conduit *(exact-pinned SDK `0.3.337` on `main`, no override)* |
| `hardcoded` | Static list | Stores the model catalog in compiled client/server code that requires a pull request and release | Paseo *(config `additionalModels` workaround)*, OpenHands Agent Canvas *(Advanced Custom Model + ACP)*, Happy *(CLI SDK bumped release day, mobile pickers static)* |

## Control Planes (13)

| Tool | Mode | Tone | Day-0 Escape Hatch | Opus / Sonnet 5.6 Status (`2026-12-21`) | Primary Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Agent Orchestrator** | `dynamic-host` | `cyan` | Direct arbitrary model ID entry in UI combobox (`CustomModelEntryDirect`), `ao spawn --model`, `ao agent default set` | Ready Day 0 (zero hardcoded Claude list; live LiteLLM pricing; Cloud on-demand refresh PR `#12231` open) | [model-catalogs.md](https://github.com/OrchestratorInc/agent-orchestrator/blob/main/docs/harnesses/model-catalogs.md) |
| **HAPI** | `dynamic-host` | `cyan` | `hapi claude --model <id>`, local TUI `/model`, `~/.claude/settings.json` | Ready Day 0 (probes host `claude` binary with 5-min TTL; static versions removed in PR `#1948`) | [claudeModels.ts](https://github.com/tiann/hapi/blob/main/cli/src/modules/common/claudeModels.ts) |
| **Herdr** | `pass-through` | `cyan` | Native `claude --model` or `/model` inside terminal pane | Ready Day 0 (PTY multiplexer with no model catalog) | [claude.toml](https://github.com/herdrdev/herdr/blob/master/distribution/agent-detection/claude.toml) |
| **ColliePWA** | `pass-through` | `cyan` | Native `/model` and `/effort` lifted to cards; `launchers.toml` or `POST /api/launch` | Ready Day 0 (zero static catalogs; sensitive only to TUI chrome layout changes) | [switch-model.ts](https://github.com/AltanS/collie/blob/main/web/src/lib/harness/claude/switch-model.ts) |
| **Agent of Empires** | `pass-through` | `cyan` | `agent_extra_args`, `/model`, `[acp.acp_defaults.<agent>].model`, `agent_acp_cmd` | Ready Day 0 on host (tmux pass-through + ACP injects host `CLAUDE_CODE_EXECUTABLE`; Docker sandboxes lag until rebuilt) | [resolve_command.rs](https://github.com/agent-of-empires/agent-of-empires/blob/main/src/acp/acp_client/resolve_command.rs) |
| **T3 Code** | `remote-manifest` | `cyan` | Settings UI `customModels` editor and `launchArgs` | Live in `main` (PR `#62362` merged `19:36Z`); existing `v0.1.17` servers auto-fetch `model-manifest.json` within 1 h (5 min manual refresh) | [ModelManifest.ts](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/provider/ModelManifest.ts) |
| **Orca** | `dynamic-host` | `amber` | Manual Refresh button; `--model`/`-m` in agent launch args; PTY terminal `/model` | Hit Day-0 cache bug (`#76492`): `claude` omitted from 15-min expiry; fix PR `#76496` and pricing/minVersion PR `#76493` open | [Issue #76492](https://github.com/stablyai/orca/issues/76492) |
| **Happier** | `dynamic-host` | `amber` | Freeform custom model ID in UI (`supportsFreeform: true`); `happier session set-model` | Usable Day 0 via live `/v1/models` (24-h cache) or freeform; uncataloged freeform IDs hide effort controls | [resolveClaudeModelCatalog.ts](https://github.com/happier-dev/happier/blob/dev/apps/cli/src/backends/claude/models/resolveClaudeModelCatalog.ts) |
| **Codeg** | `dynamic-bundled-sdk` | `amber` | Settings → Model Providers `pickerModels` JSON; `~/.claude/settings.json`; `env_json` | No hardcoded Claude list, but delegates to `claude-agent-acp` (which bundles SDK `0.3.353`) | [claude_model_picker.rs](https://github.com/spacering-net/codeg/blob/main/src-tauri/crates/codeg-acp/src/acp/claude_model_picker.rs) |
| **Claude Code Remote Control** | `dynamic-host` | `amber` | Host CLI `--model <id>`, `/model <id>`, `ANTHROPIC_MODEL`, `settings.json` | Shipped Day 0 in CLI `v2.1.354`; mobile/web picker has documented parity and sync bugs (`#116246`, `#117827`, `#109641`) | [model-config.md](https://code.claude.com/docs/en/model-config.md) |
| **Paseo** | `hardcoded` | `amber` | `~/.paseo/config.json` `agents.providers.claude.additionalModels` + daemon restart | Blocked out of the box (PR `#14371` closed → `#9231`); workaround hits label bug `#14375` (`Opus 5`) | [PR #14371](https://github.com/getpaseo/paseo/pull/14371) |
| **Happy** | `hardcoded` | `violet` | `happy --model <id>` (requires CLI with SDK `^0.3.354`), `$CLAUDE_CONFIG_DIR/settings.json` | CLI `main` bumped SDK (`53f8243b`), but iOS/Android pickers remain hardcoded to Opus 5.5 / Fable 5.2 | [Commit 53f8243b](https://github.com/slopus/happy/commit/53f8243b) |
| **Conduit** | `dynamic-bundled-sdk` | `violet` | None in UI; no production override to swap bundled SDK for host `claude` | Blocked on exact-pinned `@anthropic-ai/claude-agent-sdk@0.3.337` (from `2026-12-09`) | [claude-capabilities-probe.ts](https://github.com/dibstern/conduit/blob/main/src/lib/provider/claude/claude-capabilities-probe.ts) |

## ACP Editors (2) & Autonomous Bots (4)

| Tool | Mode | Tone | Day-0 Escape Hatch | Opus / Sonnet 5.6 Status (`2026-12-21`) | Primary Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenCode** | `remote-manifest` | `cyan` | `providers.<id>.models.<name>` in `opencode.jsonc`, `--model`, `/models` | Live in `models.dev` / `models.opencode.ai` within 3–5 min of launch (5-min client refresh); protocol PR `#74753` open | [models-dev.ts](https://github.com/anomalyco/opencode/blob/dev/packages/core/src/models-dev.ts) |
| **Zed** | `dynamic-bundled-sdk` | `amber` | Built-in: `language_models.anthropic.available_models`; ACP: `CLAUDE_CODE_EXECUTABLE=/path/to/claude` | Built-in `/v1/models` lists 5.6 immediately (`supports_fast_mode` static); ACP `claude-agent-acp v0.119.0` bundles SDK `0.3.353` | [claude-cli.ts](https://github.com/agentclientprotocol/claude-agent-acp/blob/main/src/claude-cli.ts) |
| **Hermes Agent** | `remote-manifest` | `cyan` | `model.default`, `HERMES_MODEL`, `-m`, `/model <id>`, `hermes model --refresh` | Merged on `main` (PR `#174277`, `20:18Z`); remote `model-catalog.json` auto-propagates (20-min TTL) | [PR #174277](https://github.com/NousResearch/hermes-agent/pull/174277) |
| **OpenClaw** | `dynamic-host` | `cyan` | `agents.defaults.model.primary`, `models.providers`, `openclaw models set`, `/model` | Usable Day 0 via live `claude-cli` discovery and forward-compat resolver; native 5.6 profile merged (`#229816`, `22:01Z`) | [PR #229816](https://github.com/openclaw/openclaw/pull/229816) |
| **NanoClaw** | `pass-through` | `amber` | `NANOCLAW_DEFAULT_MODEL`, `ncl groups config update --model <id>` | Arbitrary model strings pass through unvalidated; container image pins SDK `^0.3.325` until rebuilt | [claude-config.ts](https://github.com/nanocoai/nanoclaw/blob/main/container/agent-runner/src/providers/claude-config.ts) |
| **OpenHands Agent Canvas** | `hardcoded` | `amber` | Settings → Advanced → free-text Custom Model (`llm.model`); ACP live discovery | `VERIFIED_MODELS` ends at 5.5 (no 5.6 PR yet); Advanced UI accepts arbitrary IDs | [llm-settings.tsx](https://github.com/OpenHands/OpenHands/blob/main/src/routes/llm-settings.tsx) |

## Archived Field Notes Replaced in `v0.19.0`

To stay within the per-tool cap of 3 friction/caveat notes in `src/data/field-notes.json` while adding 2026-12-21 release-day findings, three older 2026-11-27 friction notes (none referenced by playbooks) were archived here:

- `paseo-windows-timeouts` (`paseo`, 2026-11-27): Daemon and provider timeouts occurred with many Git workspaces on Windows ([Paseo discussion #2671](https://github.com/getpaseo/paseo/discussions/2671)).
- `orca-dense-sidebar` (`orca`, 2026-11-27): With many repositories, the dense worktree sidebar made active sessions hard to find.
- `happy-codex-resume` (`happy`, 2026-11-27): Resuming Codex locally after a phone session was difficult.
