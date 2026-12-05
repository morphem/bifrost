# Coding-agent harness capabilities (verified 2026-12-05)

This report gives the data for a Harness Comparison section in Bifrost. It audits the 11 harnesses in `src/data/harnesses.json`, surveys the wider December 2026 landscape, and recommends a roster of 17 harnesses.

## Method

- **Repository data** (stars, license, releases, last push) comes from the GitHub REST API (`gh api repos/<repo>`, `gh api repos/<repo>/releases`) on 2026-12-05.
- **ACP status** comes from the official ACP registry (`https://github.com/agentclientprotocol/registry`, one folder per agent, `agent.json` shows the launch command).
- **Capabilities** come from official documentation sites and official GitHub repositories, read on 2026-12-05. Some facts come from a shallow clone of the repository at the commit given in the source list.
- A value is `Unverified` when no official page that we read states the fact. `Unverified` does not mean "absent".
- No harness ran in the lab for this report. The lab pilot facts in `CLAUDE.md` stay unchanged.

Value words: **Yes** = documented and shipped. **Partial** = documented with a clear limit (adapter, preview, experimental, plugin only, or a different surface). **No** = the docs say it is absent. **Unverified** = not found.

## Key findings

1. **Cursor is now Grok Build.** Cursor's blog says "Cursor has officially been acquired by SpaceX" (August 2026, [cursor.com/blog/joining-spacex](https://cursor.com/blog/joining-spacex)). `cursor.com/docs/cli/*` returns HTTP 308 to `docs.grok.com/build/...`, and cursor.com shows the banner "Cursor is now Grok Build". The CLI command is now `grok` ([docs.grok.com/build/overview](https://docs.grok.com/build/overview)). The ACP registry still lists both `cursor` (`cursor-agent acp`, build 2026.12.02 from `downloads.cursor.com`) and `grok-build` (v1.0.105, `grok agent stdio`). Whether Cursor paid plans still sign in to `grok` is `Unverified`. The `cursor-agent` entry in `harnesses.json` must be updated.
2. **Gemini CLI is enterprise-only.** Its README says free and Google AI Pro/Ultra access "moved to Antigravity CLI on June 18, 2026". Gemini CLI is now for Gemini Code Assist Standard/Enterprise only and is "not optimized for Gemini 4+" ([README](https://github.com/google-gemini/gemini-cli/blob/main/README.md)). Recommendation: do not add a row; mention it in the `agy` row as the predecessor.
3. **Goose moved** from `block/goose` to `aaif-goose/goose` under the Agentic AI Foundation (AAIF) at the Linux Foundation ([README](https://github.com/aaif-goose/goose)). The ACP registry entry still points to `block/goose` v1.61.1.
4. **Dead or dormant:** Roo Code is archived on GitHub (last release v3.54.0, 2026-05-15). Aider has no release since v0.86.0 (2025-08-09); last push 2026-05-22.
5. **The Agent Skills standard (`SKILL.md`) and lifecycle hooks are now near-universal.** 15 of 17 roster harnesses document skills; 15 document hooks. These columns no longer separate the tools. The columns that separate the tools are: native ACP server, ACP client (driving other agents), worktree-isolated subagents, schedules, OS sandbox, and telemetry default.
6. **Few harnesses act as ACP clients or delegate to other harnesses.** Verified: DeepSeek Harness (`subagent-acp`, `subagent-claude-code`, `subagent-codex`), Qwen Code (Claude Code through `claude-agent-acp`, and Codex executors), Goose (ACP providers, partial). This is the strongest "bridge" signal for Bifrost.
7. **Telemetry on by default:** Claude Code (Anthropic API), Cline, Kilo, Mistral Vibe, Crush, Antigravity CLI (interaction data), Kiro (free and individual tiers). **Off or opt-in by default:** Gemini CLI, Qwen Code, Goose (asks on first use), Deep Agents Code (LangSmith tracing only after a key is added).

## Recommended roster (17)

### Keep (11 existing; one rename)

Claude Code · Codex CLI · Antigravity CLI (`agy`) · OpenCode · Pi · Oh My Pi (`omp`) · Hermes Agent · DeepSeek Harness (`dsh`) · Deep Agents Code (`dcode`) · GitHub Copilot CLI · **Grok Build CLI (formerly Cursor Agent CLI)**.

### Must include (6 additions)

| Harness | Why it belongs |
|---|---|
| **Goose** (`aaif-goose/goose`, 57k stars, Apache-2.0) | Linux Foundation governance; native `goose acp` and `goose serve` (ACP over HTTP/WebSocket); desktop app; cron schedules; local models in-process; telemetry opt-in. |
| **Cline** (`cline/cline`, 72k stars, Apache-2.0) | One engine in CLI, VS Code, JetBrains, desktop, and SDK; native `cline --acp`; agent teams (`/team`); cron schedules; plan/act mode; checkpoints. |
| **Qwen Code** (`QwenLM/qwen-code`, 31k stars, Apache-2.0) | Native `qwen --acp`; also an ACP client that runs Claude Code and Codex as subagents; worktree-pinned subagents; `/loop` and cron; telemetry off by default; local models. |
| **Kilo CLI** (`Kilo-Org/kilocode`, 28k stars, MIT) | OpenCode fork with its own platform; native `kilo acp`; optional OS sandbox (Seatbelt, bubblewrap); Kilo Swarm board; cloud cron triggers. Shows the fork relation to OpenCode. |
| **Mistral Vibe** (`mistralai/mistral-vibe`, 5.6k stars, Apache-2.0) | The European provider's official harness; native `vibe-acp`; up to 32 concurrent subagents; hooks; local OpenAI-compatible servers. |
| **Kiro CLI** (proprietary, AWS) | Successor of Amazon Q Developer CLI ("Kiro CLI is the next update of the Q CLI"); native `kiro-cli acp`; parallel subagents; headless `--no-interactive`. The AWS ecosystem entry. |

### Optional (18th slot)

- **Factory Droid** (proprietary): in the ACP registry through `droid exec --output-format acp-daemon`; specification mode, hooks, skills, plugins, sandbox. Many fields stayed `Unverified` (docs moved to `docs.factory.com`). Add it only after a second pass.

### Skip

| Harness | Reason |
|---|---|
| Gemini CLI | Enterprise Code Assist only since 2026-06-18; consumer users go to `agy`. Mention in the `agy` row. |
| Amp | No native ACP (only the community adapter `tao12345666333/amp-acp`, 111 stars); editor extensions removed in March 2026 ([news](https://ampcode.com/news/the-coding-agent-is-dead)); cloud-thread model with no self-hosting; telemetry opt-out `Unverified`. Re-check if Amp ships native ACP. |
| Crush | No ACP found; FSL-1.1-MIT (source-available, not OSI open source until the MIT conversion); metrics on by default. A strong TUI, but it does not fit a control-plane comparison. |
| Auggie | Thin public docs (most fields `Unverified`); public repo has 298 stars and contains no product source. |
| Roo Code | Archived on GitHub (2026-05-15). |
| Aider | No release since 2025-08-09. |

## Table 1: Identity and vitality

| Harness | Repository | License | Stars | Latest stable release | Source model |
|---|---|---|---|---|---|
| Claude Code | `anthropics/claude-code` | Proprietary (no license file) | 158.2k | v2.1.337 (2026-12-04) | Closed |
| Codex CLI | `openai/codex` | Apache-2.0 | 137.4k | rust-v0.174.0 (2026-12-04) | Open |
| Antigravity CLI (`agy`) | `google-antigravity/antigravity-cli` | None (no license file) | 3.5k | 1.5.25 (2026-12-05) | Closed (repo for releases/issues) |
| OpenCode | `anomalyco/opencode` | MIT | 231.2k | v2.4.5 (2026-12-04) | Open |
| Pi | `earendil-works/pi` | MIT | 125.8k | v1.8.0 (2026-12-03) | Open |
| Oh My Pi (`omp`) | `can1357/oh-my-pi` | MIT | 40.6k | v19.4.5 (2026-12-05) | Open |
| Hermes Agent | `NousResearch/hermes-agent` | MIT | 268.5k | v0.23.6 (2026-12-02) | Open |
| DeepSeek Harness (`dsh`) | `deepseek-ai/deepseek-harness` | MIT | 291.2k | Prerelease only: dsh-v0.2.3-alpha.4 (2026-12-05) | Open (developer preview) |
| Deep Agents / Deep Agents Code | `langchain-ai/deepagents` | MIT | 31.8k | deepagents 0.7.44 (2026-12-01); deepagents-code 0.2.16 (2026-11-28) | Open |
| GitHub Copilot CLI | `github/copilot-cli` | GitHub Copilot CLI License (proprietary) | 11.5k | v1.0.121 (2026-12-04) | Closed |
| Grok Build CLI (formerly Cursor Agent CLI) | None | Proprietary | Not applicable | Registry: `grok-build` 1.0.105; `cursor` 2026.12.02 | Closed |
| Goose | `aaif-goose/goose` | Apache-2.0 | 57.3k | v1.62.0 (2026-12-04) | Open (AAIF / Linux Foundation) |
| Cline | `cline/cline` | Apache-2.0 | 72.1k | v4.1.28 (extension), cli-v3.0.76 (2026-11-26) | Open |
| Qwen Code | `QwenLM/qwen-code` | Apache-2.0 | 31.1k | v0.29.4 (2026-12-04) | Open |
| Kilo CLI | `Kilo-Org/kilocode` | MIT | 28.2k | v7.8.40 (2026-11-27); v7.8.43 prerelease (2026-12-03) | Open (OpenCode fork) |
| Mistral Vibe | `mistralai/mistral-vibe` | Apache-2.0 | 5.6k | v3.2.1 (2026-12-03) | Open (no outside pull requests) |
| Kiro CLI | `kirodotdev/Kiro` (issue tracker only) | Proprietary | 4.5k | Registry: 3.8.2 | Closed |
| *Factory Droid (optional)* | None | Proprietary | Not applicable | Registry: droid 1.28.0 | Closed |

## Table 2: Surfaces

| Harness | Terminal UI | Web UI | Desktop app | IDE extension | Headless mode | SDK | ACP server | ACP client |
|---|---|---|---|---|---|---|---|---|
| Claude Code | Yes | Yes (claude.ai/code) | Yes | Yes (VS Code, JetBrains) | Yes (`-p`) | Yes (Agent SDK: Python, TypeScript) | Partial (adapter `claude-agent-acp`) | Unverified |
| Codex CLI | Yes | Partial (Codex Cloud in ChatGPT) | Yes (ChatGPT desktop) | Yes | Yes (`codex exec`) | Yes (TypeScript, Python) | Partial (adapter `codex-acp` 2.13.0) | Unverified |
| `agy` | Yes | Yes | Yes (Antigravity App) | Yes (VS Code, JetBrains, Zed, Xcode) | Yes (`agy -p`) | Yes (Python) | Yes (`agy acp`) | Unverified |
| OpenCode | Yes | Yes (`opencode serve`, `pair`) | Partial (beta) | Yes (VS Code family) | Yes (`opencode run`) | Yes (`@opencode/sdk`, HTTP API) | Yes (`opencode acp`) | Unverified |
| Pi | Yes | No | Unverified | Unverified | Yes (`-p`, `--mode json`) | Yes (TypeScript SDK, `--mode rpc`) | Partial (adapter `pi-acp`) | Unverified |
| `omp` | Yes | Partial (`/collab` viewer link) | Unverified | Partial (Zed through ACP) | Yes (`-p`) | Yes (`--mode rpc`) | Yes (`omp acp`) | Unverified |
| Hermes Agent | Yes | Partial (admin dashboard) | Yes (Hermes Desktop) | Partial (through ACP) | Yes (`hermes -z`, `chat -q --oneshot`) | Yes (Python library) | Yes (`hermes acp`) | Unverified |
| `dsh` | Unverified | Yes (`dsh web`, main surface) | Partial (build targets only) | Unverified | Unverified | Yes (JSON-RPC TypeScript SDK) | Yes (`packages/acp`, automation only) | Yes (`subagent-acp`) |
| Deep Agents Code | Yes | Unverified | Unverified | Partial (through ACP) | Yes (`-n`) | Yes (Python/JS library) | Yes (`dcode --acp`) | Unverified |
| Copilot CLI | Yes | Partial (`--cloud` sessions) | Partial (`copilot app`) | Partial (through ACP) | Yes (`-p`) | Yes (`microsoft/copilot-sdk`, 6 languages) | Yes (`copilot --acp`, public preview) | Unverified |
| Grok Build CLI | Yes | Unverified | Yes (Agents Window) | Partial | Yes (`grok -p`) | Unverified | Yes (`grok agent stdio`) | Unverified |
| Goose | Yes | Partial (`goose serve` reference client) | Yes | Partial (Zed through ACP) | Yes (`goose run`) | Partial (Rust crates; Python/Kotlin bindings) | Yes (`goose acp`) | Partial (ACP providers) |
| Cline | Yes (`--tui`) | Yes (Cloud Agents) | Yes | Yes (VS Code, JetBrains) | Yes (`cline "prompt"`, `--json`) | Yes (`@cline/sdk`) | Yes (`cline --acp`) | Unverified |
| Qwen Code | Yes | Partial (`qwen serve`, experimental) | Yes | Yes (VS Code, Zed, JetBrains) | Yes (`-p`) | Yes (TypeScript; Python, Java alpha) | Yes (`qwen --acp`) | Yes (`claude-agent-acp` executor) |
| Kilo CLI | Yes | Yes (Cloud Agent) | Yes | Yes (VS Code, JetBrains) | Yes (`kilo run --auto`) | Partial (`@kilocode/sdk` in plugins) | Yes (`kilo acp`) | Unverified |
| Mistral Vibe | Yes | Yes (Vibe Code Web) | Yes | Yes (VS Code) | Yes (`vibe --prompt`) | Partial (experimental JSON-RPC server) | Yes (`vibe-acp`) | Unverified |
| Kiro CLI | Yes | Unverified (README lists a Web surface) | No (CLI desktop app retired in 3.0) | Partial (separate Kiro IDE) | Yes (`--no-interactive`) | Unverified | Yes (`kiro-cli acp`) | Unverified |

## Table 3: Agentic capabilities and delegation

| Harness | Native subagents | Parallel | Worktree isolation | Teams / cross-harness delegation | Plan / read-only mode | Background, cron, schedules |
|---|---|---|---|---|---|---|
| Claude Code | Yes | Yes | Yes (`isolation: worktree`) | Partial (agent teams, experimental flag) | Yes (`--permission-mode plan`) | Yes (`/loop`, cloud and desktop scheduled tasks) |
| Codex CLI | Yes | Yes | Unverified | Partial (own subagents only) | Yes (`/plan`; `read-only` sandbox) | Partial ("Scheduled tasks" feature) |
| `agy` | Yes (`invoke_subagent`) | Yes | Partial (App `branch`; swarm working copies) | Yes (`/swarm`, `/teamwork`) | Partial (`/plan`, no enforced read-only) | Yes (`schedule` tool, cron) |
| OpenCode | Yes (`subagent` tool) | Unverified | Unverified | No | Yes (`plan` agent) | Partial (background shell and subagents; no cron) |
| Pi | No (by design) | No | No | No | No (by design) | Unverified |
| `omp` | Yes (`task`) | Yes | Yes ("isolated worktrees") | Partial (peer messaging, Agent Hub) | Yes (plan mode) | Partial (async jobs; no cron) |
| Hermes Agent | Yes (`delegate_task`) | Yes (10 by default) | Yes (opt-in `worktree_isolation`) | Partial (Kanban across profiles) | Unverified | Yes (built-in cron) |
| `dsh` | Yes | Unverified | Unverified | Yes (Claude Code, Codex, any ACP child; team board) | Partial (`plan` package) | Partial (`schedule`, `jobs` packages) |
| Deep Agents Code | Yes (`task`) | Yes (async subagents) | Unverified | Partial (any LangGraph graph as a subagent) | Partial (`write_todos`; read-only tool list) | Partial (managed service only) |
| Copilot CLI | Yes (built-in and custom agents) | Yes (`/fleet`) | Unverified | Yes (`/delegate` to the cloud agent) | Yes (Shift+Tab plan mode) | Partial (`/every`, `/after`) |
| Grok Build CLI | Yes | Yes | Yes (`--worktree`) | Yes (`/in-cloud`, `/autopilot`) | Yes (plan and ask modes) | Partial (`/loop`, `/tasks`) |
| Goose | Yes | Yes (5 by default) | Unverified | Yes (external agents as subagents through MCP/ACP) | Unverified | Yes (`goose schedule --cron`) |
| Cline | Yes (`spawn_agent`) | Yes | Partial (`--worktree` per task) | Yes (`/team`, CLI only) | Yes (plan/act) | Yes (`cline schedule --cron`) |
| Qwen Code | Yes | Yes | Partial (named subagents through `working_dir`) | Yes (Agent Teams experimental; Claude Code, Codex executors) | Yes (`plan` approval mode) | Yes (`/loop`, cron tools) |
| Kilo CLI | Yes (`task`) | Yes | No (shared directory) | Yes (Kilo Swarm board) | Yes (plan and ask modes) | Yes (cloud cron triggers; background subagents) |
| Mistral Vibe | Yes | Yes (up to 32) | Unverified | Partial (subagents only) | Partial (user-defined `plan` agent; not a boundary) | Partial (background processes; no cron) |
| Kiro CLI | Yes | Yes | Unverified | Yes (custom agents, subagents) | Unverified | Unverified |

## Table 4: Extensibility

| Harness | MCP client | Runs as MCP server | Skills (`SKILL.md`) | Hooks | Rules files | Plugins |
|---|---|---|---|---|---|---|
| Claude Code | Yes | Unverified | Yes | Yes (34 events) | `CLAUDE.md` (reads `AGENTS.md` when present) | Yes (marketplaces) |
| Codex CLI | Yes | No (`codex mcp-server` removed) | Yes (`.agents/skills`) | Yes (14 events) | `AGENTS.md` | Yes |
| `agy` | Yes | Unverified | Yes (`.agents/skills`) | Yes (6 events) | `AGENTS.md`, `GEMINI.md`, `.agents/rules/` | Yes (imports Gemini extensions) |
| OpenCode | Yes | Unverified | Yes (also reads `.claude/skills`, `.agents/skills`) | Partial (plugin hooks) | `AGENTS.md` (falls back to `CLAUDE.md`) | Yes |
| Pi | Yes (opt-in `builtin:mcp`) | Unverified | Yes | Yes (extension events such as `tool_call`, `session_before_compact`) | `AGENTS.md`, `CLAUDE.md` | Yes (extensions, Pi packages) |
| `omp` | Yes | Unverified | Yes | Yes (can block a tool call) | `AGENTS.md`, `CLAUDE.md` | Yes |
| Hermes Agent | Yes | Yes (`mcp-serve` plugin) | Yes (agentskills.io) | Yes | `.hermes.md`, `AGENTS.md`, `CLAUDE.md`, `.cursorrules` | Yes |
| `dsh` | Yes | Unverified | Partial (skill registry; file format Unverified) | Partial | Partial (workspace instructions) | Yes ("everything is a plugin") |
| Deep Agents Code | Yes | Unverified | Yes | Yes (`hooks.json`) | `AGENTS.md` | Yes (marketplaces) |
| Copilot CLI | Yes | Unverified | Yes | Yes (7 events) | `AGENTS.md`, `.github/copilot-instructions.md` | Yes (marketplaces) |
| Grok Build CLI | Yes | Unverified | Yes (also `~/.agents/skills`) | Yes | `AGENTS.md`, `CLAUDE.md`, `.claude/rules/` | Yes (marketplaces) |
| Goose | Yes (extensions are MCP servers) | Unverified | Yes | Yes (`PreToolUse` can block) | `AGENTS.md`, `.goosehints` | Yes |
| Cline | Yes | Unverified | Yes (also reads `.claude/skills`) | Yes (SDK plugin hooks) | `.clinerules/`, `AGENTS.md`, `.cursorrules` | Yes |
| Qwen Code | Yes | Unverified | Yes | Yes | `QWEN.md`, `AGENTS.md` | Yes |
| Kilo CLI | Yes | Unverified | Yes (also `.agents/skills`, `.claude/skills`) | Yes (plugin hook `tool.execute.before`) | `AGENTS.md` | Yes |
| Mistral Vibe | Yes | Unverified | Yes (`.vibe/skills`, `.agents/skills`) | Yes (`hooks.toml`) | `AGENTS.md` | Partial (experimental) |
| Kiro CLI | Yes | Unverified | Unverified | Yes | Steering files | Unverified |

## Table 5: Context management and built-in tools

| Harness | Compaction | Resume / fork / rewind | Web search | Web fetch | Browser / computer use | Sandbox and permission modes |
|---|---|---|---|---|---|---|
| Claude Code | Yes | Yes / Yes (`--fork-session`) / Yes (`/rewind`) | Yes | Yes | Yes (`--chrome`) | Yes: Seatbelt, bubblewrap (opt-in); 6 permission modes |
| Codex CLI | Yes (`/compact`) | Yes / Yes (`/fork`) / Unverified | Yes (`--search`) | Unverified | Yes (browser, computer use) | Yes: Seatbelt, bubblewrap, Windows sandbox; `read-only`, `workspace-write`, `danger-full-access` |
| `agy` | Partial (`/compact`) | Yes / Partial / Unverified | Yes (`search_web`) | Partial (`read_url`) | Yes (browser subagent) | Yes: namespaces, sandbox-exec, AppContainer (`--sandbox`) |
| OpenCode | Yes (automatic) | Yes / Partial (server API) / Partial (revert) | Yes | Yes | Partial (desktop-attached browser) | Partial: allow/ask/deny rules; no OS sandbox |
| Pi | Yes | Yes / Yes (`/fork`, `/tree`) / Partial (tree branching) | No | No | No | No (by design: "no built-in permission system") |
| `omp` | Yes (incl. "snapcompact") | Yes / Yes (`--fork`) / Partial (`/tree`) | Yes | Yes | Yes | Partial: approval modes; no OS sandbox found |
| Hermes Agent | Yes (`/compress`) | Yes / Partial (ACP fork) / Partial (`/undo`) | Yes | Yes | Yes (`browser_exec`) | Yes: local, Docker, SSH, Modal, Daytona, Vercel backends |
| `dsh` | Yes | Partial | Yes | Yes | Partial (`browser-use`, `computer-use` packages) | Yes: bubblewrap, Landlock, Seatbelt backends |
| Deep Agents Code | Yes (`/offload`) | Yes / Unverified / Unverified | Yes (Tavily key) | Unverified | Unverified | Yes: remote sandboxes (Modal, Daytona, Runloop, Vercel, others) |
| Copilot CLI | Yes | Yes / Unverified / Unverified | Partial (Research agent) | Unverified | Partial (preview) | Yes: `/sandbox`; `--allow-tool`, `--deny-tool` |
| Grok Build CLI | Yes | Yes / Yes / Yes (`/rewind`) | Partial | Unverified | Unverified | Yes: `--sandbox <profile>`, allow/deny |
| Goose | Yes | Yes / Yes (`--fork`) / Unverified | Unverified | Unverified | Partial (`computercontroller` extension) | Partial: 3 approval modes; extensions in Docker |
| Cline | Yes (agentic by default) | Yes / Unverified / Yes (checkpoints) | Partial (plugin example) | Yes | Partial | Partial: approval, auto-approve, YOLO |
| Qwen Code | Yes | Yes / Partial (subagent fork) / Unverified | Yes (Qwen/DashScope only) | Unverified | Yes (through MCP) | Yes: Seatbelt, Docker/Podman, bubblewrap; 5 approval modes |
| Kilo CLI | Yes | Yes / Yes / Yes (`/undo`, `/timeline`) | Yes | Yes | Partial | Yes: Seatbelt, bubblewrap (opt-in, not Windows) |
| Mistral Vibe | Yes | Yes / Partial / Partial | Yes (connector) | Unverified | Unverified | Partial: 4 approval policies; no local OS sandbox |
| Kiro CLI | Unverified | Unverified | Yes (`web_search`) | Yes (`web_fetch`) | Unverified | Unverified |

## Table 6: Privacy and deployment

| Harness | Telemetry default | Opt-out | Local-first vs cloud |
|---|---|---|---|
| Claude Code | On (Anthropic API); off on Bedrock, Vertex, Foundry | `DISABLE_TELEMETRY=1`, `DISABLE_ERROR_REPORTING=1` | Local CLI; Anthropic models; cloud sessions optional |
| Codex CLI | Unverified (default "might depend on the client" per source) | `analytics.enabled = false` | Local CLI; `--oss` flag for local models exists in source; Codex Cloud optional |
| `agy` | On (interaction data) | In settings | Local tools; Google-hosted models |
| OpenCode | Unverified | Unverified | Local; many hosted providers; self-hostable server |
| Pi | Unverified (telemetry package is a no-op contract) | Unverified | Local; subscriptions, API keys, local models |
| `omp` | Unverified | Unverified | Local; `--offline`; local tiny models |
| Hermes Agent | Unverified | Unverified | Local; local models and cloud providers |
| `dsh` | Unverified (OTel mount "allocates no provider") | Unverified | Local web UI; DeepSeek sign-in |
| Deep Agents Code | Off (LangSmith tracing only after a key is added) | `--no-tracing` | Local; Ollama, vLLM, llama.cpp |
| Copilot CLI | Unverified | Unverified | Local; BYOK including Ollama and vLLM |
| Grok Build CLI | Unverified (admins can disable) | `requirements.toml`; `/privacy` | Sessions local; inference through Grok proxy; BYOK `base_url` |
| Goose | Opt-in (asked on first use) | `GOOSE_TELEMETRY_ENABLED` | Local; local models in-process |
| Cline | On | `telemetryOptOut`, `DO_NOT_TRACK=1`, `CLINE_TELEMETRY_DISABLED=1` | Local; Ollama, LM Studio |
| Qwen Code | Off | (opt-in with `QWEN_TELEMETRY_ENABLED`) | Local; Ollama, vLLM |
| Kilo CLI | On | `KILO_TELEMETRY_LEVEL=off` | Local; Ollama, LM Studio |
| Mistral Vibe | On | `enable_telemetry = false` | Local; OpenAI-compatible local servers |
| Kiro CLI | On (free and individual tiers) | Unverified | Cloud service |
| *Crush (skipped)* | On (pseudonymous) | `CRUSH_DISABLE_METRICS=1`, `DO_NOT_TRACK=1` | Local; local models |

## Corrections for `src/data/harnesses.json`

| Entry | Field | Current value | Verified value (2026-12-05) |
|---|---|---|---|
| `claude-code` | `latestRelease`, `starsLabel` | v2.1.334, 157k | v2.1.337 (2026-12-04), 158k |
| `claude-code` | `acpNote` | "Apache-2.0 adapter `claude-agent-acp`" | Adapter repo is now `agentclientprotocol/claude-agent-acp` (GitHub: Apache-2.0; the registry `agent.json` says `proprietary`; v0.115.0). Note the mismatch. |
| `codex-cli` | `latestRelease`, `acpNote` | rust-v0.173.0; `codex-acp` v2.12.1 | rust-v0.174.0 (2026-12-04); `codex-acp` 2.13.0 (`agentclientprotocol/codex-acp`) |
| `antigravity-cli` | `latestRelease`, `starsLabel` | 1.5.22, 3.1k | 1.5.25 (2026-12-05), 3.5k |
| `opencode` | `latestRelease` | v2.4.3 | v2.4.5 (2026-12-04) |
| `pi` | `latestRelease` | v1.7.0 | v1.8.0 (2026-12-03). Pi has opt-in MCP (`builtin:mcp`). |
| `oh-my-pi` | `latestRelease` | v19.4.1 | v19.4.5 (2026-12-05) |
| `deepseek-harness` | `latestRelease` | "No GitHub release; last push 2026-11-22" | Prereleases exist: dsh-v0.2.3-alpha.4 (2026-12-05). Main surface is the web UI (`npx @deepseek-ai/dsh web`). |
| `deep-agents` | `acpSupport`, `acpNote` | partial; "Listed in the ACP registry" | Yes: native `dcode --acp`. The registry entry `deepagents` is the JS adapter `deepagents-acp` 0.1.7 (`langchain-ai/deepagentsjs`). |
| `copilot-cli` | `latestRelease` | v1.0.119 | v1.0.121 (2026-12-04). SDK is now `microsoft/copilot-sdk` (MIT, 10.7k stars). |
| `cursor-agent` | `name`, `latestRelease`, `sourceUrl` | Cursor Agent CLI; Unverified; `cursor.com/docs/cli/acp` | Grok Build CLI (`grok`), formerly Cursor Agent CLI. Source URL redirects to `docs.grok.com/build/cli/headless-scripting#acp`. Registry: `cursor` 2026.12.02 and `grok-build` 1.0.105. Plan login after the change: Unverified. |
| `acp-protocol` | `acpNote` | "Registry lists about 48 agents" | Registry has 46 agent folders on 2026-12-05. |

## Sources by harness

Each line gives the fields that the page supports.

**Claude Code** — surfaces, rules: [overview](https://code.claude.com/docs/en/overview) · headless, SDK: [headless](https://code.claude.com/docs/en/headless), [cli-reference](https://code.claude.com/docs/en/cli-reference) · subagents, worktree: [sub-agents](https://code.claude.com/docs/en/sub-agents) · teams: [agent-teams](https://code.claude.com/docs/en/agent-teams) · plan mode: [common-workflows](https://code.claude.com/docs/en/common-workflows) · schedules: [scheduled-tasks](https://code.claude.com/docs/en/scheduled-tasks) · MCP: [mcp](https://code.claude.com/docs/en/mcp) · skills: [skills](https://code.claude.com/docs/en/skills) · hooks, compaction: [hooks](https://code.claude.com/docs/en/hooks) · rewind: [checkpointing](https://code.claude.com/docs/en/checkpointing) · browser: [chrome](https://code.claude.com/docs/en/chrome) · sandbox, web search: [sandboxing](https://code.claude.com/docs/en/sandboxing) · telemetry, web fetch: [data-usage](https://code.claude.com/docs/en/data-usage) · ACP adapter: [registry `claude-acp`](https://github.com/agentclientprotocol/registry/tree/main/claude-acp)

**Codex CLI** (`developers.openai.com/codex/*` redirects to `learn.chatgpt.com`) — surfaces, MCP, rules, web search, resume: [CLI](https://learn.chatgpt.com/docs/codex/cli) · headless: [non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode) · SDK, MCP server removed: [Codex SDK](https://learn.chatgpt.com/docs/codex-sdk) · subagents: [subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) · plan, schedules, browser: [features](https://learn.chatgpt.com/docs/features) · sandbox: [sandboxing](https://learn.chatgpt.com/docs/sandboxing) · skills, plugins: [build skills](https://learn.chatgpt.com/docs/build-skills) · hooks: [hooks](https://learn.chatgpt.com/docs/hooks) · `/fork`, `/compact`, `/plan`: [slash_command.rs @ dac6ca8](https://github.com/openai/codex/blob/dac6ca8ac33ffd40be31617eaaf991f7ff105a38/codex-rs/tui/src/slash_command.rs) · analytics switch: [config/mod.rs @ dac6ca8](https://github.com/openai/codex/blob/dac6ca8ac33ffd40be31617eaaf991f7ff105a38/codex-rs/core/src/config/mod.rs) · ACP adapter: [registry `codex-acp`](https://github.com/agentclientprotocol/registry/tree/main/codex-acp)

**Antigravity CLI** — TUI, telemetry: [README](https://github.com/google-antigravity/antigravity-cli/blob/main/README.md) · headless, resume: [cli/headless](https://antigravity.google/docs/cli/headless) · ACP: [cli/acp](https://antigravity.google/docs/cli/acp) · SDK, local models: [sdk/overview](https://antigravity.google/docs/sdk/overview) · subagents, desktop, browser: [subagents](https://antigravity.google/docs/subagents) · swarm: [swarm](https://antigravity.google/docs/swarm) · plan: [plan](https://antigravity.google/docs/plan) · hooks, schedule, web search: [hooks](https://antigravity.google/docs/hooks) · MCP: [mcp](https://antigravity.google/docs/mcp) · skills, web UI, plugins: [skills](https://antigravity.google/docs/skills) · rules: [rules](https://antigravity.google/docs/rules) · sandbox, `read_url`: [sandbox](https://antigravity.google/docs/sandbox) · IDE, `/compact`: [faq](https://antigravity.google/docs/faq) · Gemini CLI migration: [gcli-migration](https://antigravity.google/docs/cli/gcli-migration)

**OpenCode** — [docs](https://opencode.ai/docs) · [cli](https://opencode.ai/docs/cli) · [web](https://opencode.ai/docs/web) · [ide](https://opencode.ai/docs/ide) · [sdk](https://opencode.ai/docs/sdk) · [server](https://opencode.ai/docs/server) · [acp](https://opencode.ai/docs/acp) · [agents](https://opencode.ai/docs/agents) (subagents, plan) · [tools](https://opencode.ai/docs/tools) (web search, web fetch, browser, background shell) · [mcp-servers](https://opencode.ai/docs/mcp-servers) · [skills](https://opencode.ai/docs/skills) · [plugins](https://opencode.ai/docs/plugins) · [rules](https://opencode.ai/docs/rules) · [compaction](https://opencode.ai/docs/compaction) · [permissions](https://opencode.ai/docs/permissions)

**Pi** — no subagents, no plan mode, no permission system: [README](https://github.com/earendil-works/pi) · CLI, modes, MCP, tools, rules, extensions: [cli.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/cli.md) · RPC: [rpc.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/rpc.md) · sessions, compaction, fork, tree: [sessions.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/sessions.md) · extension events: [extensions.md @ 0c09d43](https://github.com/earendil-works/pi/blob/0c09d43/packages/coding-agent/docs/extensions.md) · local models: [index.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/index.md) · telemetry package: [packages/telemetry](https://github.com/earendil-works/pi/tree/main/packages/telemetry) · ACP adapter: [registry `pi-acp`](https://github.com/agentclientprotocol/registry/tree/main/pi-acp)

**Oh My Pi** — subagents, worktrees, web search, browser, rules: [README](https://github.com/can1357/oh-my-pi) · CLI, ACP, plan, MCP, skills, plugins, resume, approval modes: [cli-reference.md](https://github.com/can1357/oh-my-pi/blob/main/docs/cli-reference.md) · hooks: [hooks.md](https://github.com/can1357/oh-my-pi/blob/main/docs/hooks.md) · compaction: [compaction.md](https://github.com/can1357/oh-my-pi/blob/main/docs/compaction.md)

**Hermes Agent** — TUI, cron, compaction, sandbox backends: [README](https://github.com/NousResearch/hermes-agent) · CLI, headless, dashboard, MCP server plugin, resume: [cli-commands](https://hermes-agent.nousresearch.com/docs/reference/cli-commands) · desktop: [desktop](https://hermes-agent.nousresearch.com/docs/user-guide/desktop) · ACP: [acp](https://hermes-agent.nousresearch.com/docs/user-guide/features/acp) · library: [python-library](https://hermes-agent.nousresearch.com/docs/guides/python-library) · subagents, worktree: [delegation](https://hermes-agent.nousresearch.com/docs/user-guide/features/delegation) · MCP: [mcp](https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp) · skills: [creating-skills](https://hermes-agent.nousresearch.com/docs/developer-guide/creating-skills) · hooks: [hooks](https://hermes-agent.nousresearch.com/docs/user-guide/features/hooks) · rules: [context-files](https://hermes-agent.nousresearch.com/docs/user-guide/features/context-files) · plugins: [plugins](https://hermes-agent.nousresearch.com/docs/user-guide/features/plugins) · web: [web-search](https://hermes-agent.nousresearch.com/docs/user-guide/features/web-search) · browser: [browser](https://hermes-agent.nousresearch.com/docs/user-guide/features/browser) · local models: [local-models](https://hermes-agent.nousresearch.com/docs/user-guide/local-models)

**DeepSeek Harness** — web UI, developer preview, plugins: [README](https://github.com/deepseek-ai/deepseek-harness) · package list (SDK, plan, schedule, jobs, MCP, skill, compaction, web, browser-use, sandbox, account): [packages/](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages) · ACP server: [packages/acp](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/acp/README.md) · ACP client and cross-harness subagents: [packages/subagent](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/subagent/README.md) · telemetry: [docs/subsystems/otel.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/otel.md) · releases: [releases](https://github.com/deepseek-ai/deepseek-harness/releases)

**Deep Agents** — library, subagents, MCP, skills, rules: [overview](https://docs.langchain.com/oss/python/deepagents/overview) · terminal agent, compaction: [cli](https://docs.langchain.com/oss/python/deepagents/cli) · headless, ACP, sandbox, resume: [cli-reference](https://docs.langchain.com/oss/deepagents/code/cli-reference) · hooks: [configuration](https://docs.langchain.com/oss/deepagents/code/configuration) · plugins, web search, tracing: [quickstart](https://docs.langchain.com/oss/deepagents/code/quickstart) · ACP editors: [acp](https://docs.langchain.com/oss/python/deepagents/acp) · local models: [README](https://github.com/langchain-ai/deepagents) · registry entry: [registry `deepagents`](https://github.com/agentclientprotocol/registry/tree/main/deepagents)

**GitHub Copilot CLI** — TUI, headless, plan, compaction, browser, sandbox: [about Copilot CLI](https://docs.github.com/en/copilot/concepts/agents/about-copilot-cli) · subagents, schedules, MCP, rules, resume, BYOK: [use Copilot CLI](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/use-copilot-cli) · `/fleet`, `copilot app`: [command reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference) · `/delegate`: [delegate tasks](https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/delegate-tasks-to-cca) · ACP: [acp-server](https://docs.github.com/en/copilot/reference/acp-server) · skills, plugins: [plugin reference](https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference) · hooks: [hooks](https://docs.github.com/en/copilot/concepts/agents/hooks) · SDK: [microsoft/copilot-sdk](https://github.com/microsoft/copilot-sdk)

**Grok Build CLI (formerly Cursor Agent CLI)** — acquisition: [joining-spacex](https://cursor.com/blog/joining-spacex) · install, sign-in: [overview](https://docs.grok.com/build/overview) · desktop: [build](https://docs.grok.com/build) · TUI, worktree, plugins, rules flag, web search flag: [cli/reference](https://docs.grok.com/build/cli/reference) · headless, ACP: [headless-scripting](https://docs.grok.com/build/cli/headless-scripting) · subagents, skills, hooks, rules: [skills-plugins-marketplaces](https://docs.grok.com/build/features/skills-plugins-marketplaces) · cloud delegation: [agents-window](https://docs.grok.com/build/agents-window/agent/agents-window) · plan, `/loop`, compaction, resume, rewind: [modes-and-commands](https://docs.grok.com/build/modes-and-commands) · MCP: [mcp-servers](https://docs.grok.com/build/features/mcp-servers) · sandbox, telemetry, BYOK: [enterprise](https://docs.grok.com/build/enterprise) · registry: [`cursor`](https://github.com/agentclientprotocol/registry/tree/main/cursor), [`grok-build`](https://github.com/agentclientprotocol/registry/tree/main/grok-build)

**Goose** — AAIF, desktop, ACP, SDK, local models: [README](https://github.com/aaif-goose/goose) · CLI, headless, serve, schedules, plugins, compaction, resume, fork: [CLI commands](https://goose-docs.ai/docs/guides/goose-cli-commands.md) · subagents: [subagents](https://goose-docs.ai/docs/guides/context-engineering/subagents.md) · hooks: [hooks](https://goose-docs.ai/docs/guides/context-engineering/hooks.md) · MCP: [using extensions](https://goose-docs.ai/docs/getting-started/using-extensions.md) · permissions: [permissions](https://goose-docs.ai/docs/guides/managing-tools/goose-permissions.md) · telemetry: [usage data](https://goose-docs.ai/docs/guides/usage-data.md) · skills, rules, ACP providers: [llms.txt](https://goose-docs.ai/llms.txt), [docs map](https://goose-docs.ai/goose-docs-map.md)

**Cline** — IDE, SDK: [README](https://github.com/cline/cline) · CLI, headless, compaction: [cli-reference](https://docs.cline.bot/cli/cli-reference.md) · web: [cloud-agents](https://docs.cline.bot/usage/cloud-agents.md) · desktop: [cline-desktop](https://docs.cline.bot/usage/cline-desktop.md) · ACP: [acp](https://docs.cline.bot/usage/acp.md) · subagents: [subagents](https://docs.cline.bot/features/subagents.md) · teams: [agent-teams](https://docs.cline.bot/cli/agent-teams.md) · plan/act: [plan-and-act](https://docs.cline.bot/core-workflows/plan-and-act.md) · schedules: [scheduling](https://docs.cline.bot/cli/scheduling.md) · MCP: [mcp-overview](https://docs.cline.bot/mcp/mcp-overview.md) · skills: [skills](https://docs.cline.bot/customization/skills.md) · hooks, plugins: [sdk/plugins](https://docs.cline.bot/sdk/plugins.md) · rules: [cline-rules](https://docs.cline.bot/customization/cline-rules.md) · checkpoints: [checkpoints](https://docs.cline.bot/core-workflows/checkpoints.md) · tools: [all-cline-tools](https://docs.cline.bot/tools-reference/all-cline-tools.md) · permissions: [auto-approve](https://docs.cline.bot/features/auto-approve.md) · telemetry: [telemetry](https://docs.cline.bot/enterprise-solutions/monitoring/telemetry.md) · local models: [running-models-locally](https://docs.cline.bot/running-models-locally/overview.md)

**Qwen Code** — TUI, web shell, SDK, teams, schedules, MCP, skills, hooks, rules, browser, local models: [README](https://github.com/QwenLM/qwen-code) · desktop: [desktop-latest](https://github.com/QwenLM/qwen-code/releases/tag/desktop-latest) · headless, compaction, resume: [headless](https://qwenlm.github.io/qwen-code-docs/en/users/features/headless/) · ACP: [integration-zed](https://qwenlm.github.io/qwen-code-docs/en/users/integration-zed/) · subagents, ACP client, plan: [sub-agents](https://qwenlm.github.io/qwen-code-docs/en/users/features/sub-agents/) · sandbox: [sandbox](https://qwenlm.github.io/qwen-code-docs/en/users/features/sandbox/) · web search: [web-search](https://qwenlm.github.io/qwen-code-docs/en/developers/tools/web-search/) · telemetry: [telemetry](https://qwenlm.github.io/qwen-code-docs/en/developers/development/telemetry/)

**Kilo CLI** — OpenCode fork, plan, rules, compaction, resume, telemetry: [cli](https://kilo.ai/docs/code-with-ai/platforms/cli) · TUI, headless, ACP, MCP, web tools: [cli-reference](https://kilo.ai/docs/code-with-ai/platforms/cli-reference) · IDE, browser: [README](https://github.com/Kilo-Org/kilocode) · web, cron: [cloud-agent](https://kilo.ai/docs/code-with-ai/platforms/cloud-agent) · desktop: [desktop](https://kilo.ai/docs/desktop/overview) · subagents: [custom-subagents](https://kilo.ai/docs/customize/custom-subagents) · swarm: [orchestrator-mode](https://kilo.ai/docs/code-with-ai/agents/orchestrator-mode) · skills: [skills](https://kilo.ai/docs/customize/skills) · hooks, plugins, SDK: [plugins](https://kilo.ai/docs/automate/extending/plugins) · sandbox: [sandboxing](https://kilo.ai/docs/getting-started/settings/sandboxing) · local models: [local-models](https://kilo.ai/docs/automate/extending/local-models)

**Mistral Vibe** — TUI: [README](https://github.com/mistralai/mistral-vibe) · web, desktop, IDE: [overview](https://docs.mistral.ai/vibe/code/overview) · headless, JSON-RPC: [programmatic-mode.md](https://github.com/mistralai/mistral-vibe/blob/main/docs/programmatic-mode.md) · ACP: [acp-setup.md](https://github.com/mistralai/mistral-vibe/blob/main/docs/acp-setup.md) · subagents, plan, rules: [agents](https://docs.mistral.ai/vibe/code/cli/agents) · background, compaction, resume, web search, telemetry: [configuration-reference](https://docs.mistral.ai/vibe/code/cli/configuration-reference) · MCP: [mcp-servers](https://docs.mistral.ai/vibe/code/cli/mcp-servers) · skills: [skills](https://docs.mistral.ai/vibe/code/cli/skills) · hooks: [hooks](https://docs.mistral.ai/vibe/code/cli/hooks) · plugins: [plugins](https://docs.mistral.ai/vibe/code/cli/plugins) · permissions: [safety-approvals-permissions](https://docs.mistral.ai/vibe/code/safety-approvals-permissions) · local models: [offline-models](https://docs.mistral.ai/vibe/code/cli/offline-models)

**Kiro CLI** — CLI 3.0, desktop retired: [cli](https://kiro.dev/docs/cli/) · headless, web tools: [headless](https://kiro.dev/docs/cli/headless/) · ACP: [acp](https://kiro.dev/docs/cli/acp/) · subagents: [subagents](https://kiro.dev/docs/custom-agents/subagents/) · hooks, MCP, steering, custom agents, surfaces: [README](https://github.com/kirodotdev/Kiro) · telemetry: [data-protection](https://kiro.dev/docs/privacy-and-security/data-protection/) · Q CLI successor: [migrating-from-q](https://kiro.dev/docs/upgrade-guides/migrating-from-q/)

**Landscape** — Gemini CLI status: [README](https://github.com/google-gemini/gemini-cli/blob/main/README.md) · Roo Code archive: [RooCodeInc/Roo-Code](https://github.com/RooCodeInc/Roo-Code) · Aider: [releases](https://github.com/Aider-AI/aider/releases) · Amp: [threads](https://ampcode.com/docs/threads), [editor extensions removed](https://ampcode.com/news/the-coding-agent-is-dead), [amp-acp adapter](https://github.com/tao12345666333/amp-acp) · Crush: [README](https://github.com/charmbracelet/crush), [metrics](https://crush.charm.land/advanced/metrics), [LICENSE.md](https://github.com/charmbracelet/crush/blob/main/LICENSE.md), subagent tool [agent_tool.go @ 5303294](https://github.com/charmbracelet/crush/blob/53032942c48d498a3cfd108183b2b47ed3d20092/internal/agent/agent_tool.go) · Factory Droid: [droid-exec](https://docs.factory.com/docs/droid-exec/overview), [subagents](https://docs.factory.com/docs/harness/subagents), [specification mode](https://docs.factory.com/docs/autonomy-and-safety/specification-mode), [sandbox](https://docs.factory.com/docs/autonomy-and-safety/sandbox) · Auggie: [acp](https://docs.augmentcode.com/cli/acp/agent.md), [subagents](https://docs.augmentcode.com/cli/subagents.md) · ACP registry: [agentclientprotocol/registry](https://github.com/agentclientprotocol/registry)

## Open items (Unverified)

- **Grok Build CLI:** plan login for former Cursor customers; SDK; telemetry default; whether `cursor-agent` still works. The sign-in page says "A SpaceXSI account" (possibly a typo on the page). Re-check before the dataset change.
- **Telemetry defaults** for Codex CLI, OpenCode, Pi, Oh My Pi, Hermes Agent, DeepSeek Harness, and Copilot CLI. A source-code pass can close these.
- **Worktree isolation** for Codex, OpenCode, Deep Agents, Copilot CLI, Goose, Mistral Vibe, Kiro.
- **ACP client** role for Claude Code, Codex, Hermes (the current `harnesses.json` says "ACP client for Copilot"; this pass did not confirm it).
- **Kiro CLI:** most extensibility rows come only from the README summary sentence. A second pass on `kiro.dev/docs/cli/` subpages is needed.
- Some agent tables used model-made summaries of long pages (Claude Code hook count, Codex hook list, Copilot `/fleet`, Hermes CLI reference tail, Oh My Pi README tail). Spot-check these before they reach the UI.
