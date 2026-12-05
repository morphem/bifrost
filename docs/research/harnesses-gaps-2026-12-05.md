# Harness comparison — gap closure (2026-12-05)

This report closes three gaps that the two earlier reports left open:

- `harnesses-capabilities-2026-12-05.md` (report 1)
- `harnesses-providers-copilot-2026-12-05.md` (report 2)

Method: official documentation pages (fetched with `curl` on 2026-12-05, HTTP status recorded), and public source code from shallow clones of each repository at the commit given below. A claim without a primary source has the tag **Unverified**. No harness ran in the lab for this report.

Source commits read (all 2026-12-04 or 2026-12-05):

| Repository | Commit |
|---|---|
| `openai/codex` | `dba4920` |
| `anomalyco/opencode` | `0535cca7` |
| `earendil-works/pi` | `ab8525f` |
| `can1357/oh-my-pi` | `8079c28` |
| `NousResearch/hermes-agent` | `abf1b7d7` |
| `deepseek-ai/deepseek-harness` | `da0d9842` |
| `github/copilot-cli` | `cacfc26` |

## 1. Native Windows vs WSL

Classes: `native` = official native Windows install (PowerShell script, WinGet, `.exe`, or `.zip` binary) without WSL. `wsl` = WSL required or recommended. `partial` = experimental or limited on native Windows. `unverified` = no official statement found.

| Harness | Class | Install path and caveat | Primary source |
|---|---|---|---|
| Claude Code | `native` | PowerShell `irm https://claude.ai/install.ps1 \| iex`, or WinGet. Windows 10 1809+ / Server 2019+. The setup page has separate "Install on native Windows" and "Install in WSL" sections. | <https://code.claude.com/docs/en/setup> |
| Codex CLI | `native` | PowerShell `irm https://chatgpt.com/codex/install.ps1 \| iex`. A native Windows sandbox runs "instead of requiring WSL or a virtual machine". WSL2 is optional, for Linux-native tooling. | [README](https://github.com/openai/codex/blob/dba4920/README.md), <https://learn.chatgpt.com/codex/windows/windows-sandbox>, <https://learn.chatgpt.com/codex/windows/wsl> |
| Antigravity CLI (`agy`) | `native` | README has "Windows PowerShell" and "Windows CMD" install sections. | [README](https://github.com/google-antigravity/antigravity-cli/blob/main/README.md) |
| OpenCode | `native` | Standalone `opencode-windows-x64.zip` / `-arm64.zip` (and x64 baseline) plus Desktop `.exe`. Caveat: "Windows package managers are not supported." The web service uses port 28894 on Windows (49374 on WSL). | <https://opencode.ai/docs> ([source](https://github.com/anomalyco/opencode/blob/0535cca7/services/site/src/docs/content/index.mdx)) |
| Pi | `native` | PowerShell `irm https://pi.dev/install.ps1 \| iex`; installer can install Node.js 22.19+. | [README](https://github.com/earendil-works/pi/blob/ab8525f/README.md) |
| Oh My Pi (`omp`) | `native` | PowerShell installer to `%LOCALAPPDATA%\omp\omp.exe`; README section "Unapologetically native. Even on Windows." | [README](https://github.com/can1357/oh-my-pi/blob/8079c28/README.md) |
| Hermes Agent | `native` | PowerShell one-liner; "Native Windows is fully supported" (CLI, gateway, TUI, tools); WSL2 is optional. Caveat: some antivirus tools flag the bundled `uv.exe`. | [README](https://github.com/NousResearch/hermes-agent/blob/abf1b7d7/README.md) |
| DeepSeek Harness (`dsh`) | `partial` | Desktop app has a documented Windows installer and signing. The CLI/Web path is `npx @deepseek-ai/dsh web` (Node.js); the README states no Windows support or caveat for it. Windows `pwsh` tools exist. Treat CLI on Windows as **Unverified**. | [README](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842/README.md), [Desktop README](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842/apps/desktop/README.md) |
| Deep Agents Code (`dcode`) | `unverified` | Docs show only `curl -LsSf https://langch.in/dcode \| bash`. The installer script detects `MINGW*/MSYS*/CYGWIN*` (Git Bash), but no doc states Windows support. | <https://docs.langchain.com/oss/python/deepagents/cli> |
| GitHub Copilot CLI | `native` | `winget install GitHub.Copilot` (or `.Prerelease`), or npm. Requires PowerShell 6+ on Windows. | [README](https://github.com/github/copilot-cli/blob/cacfc26/README.md), <https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/install-copilot-cli> |
| Grok Build CLI | `native` | Separate "Windows (PowerShell)" and "macOS / Linux / WSL" installers. "On Windows, use PowerShell or WSL." | <https://docs.grok.com/build/overview> |
| Goose | `native` | Desktop installer or portable ZIP; native CLI needs Git Bash (recommended) or PowerShell. | <https://goose-docs.ai/docs/getting-started/installation> |
| Cline | `partial` | CLI: `npm install -g cline`, no Windows statement for the CLI (**Unverified**). Desktop app: "Windows is currently in beta". | <https://docs.cline.bot/cli/installation> |
| Qwen Code | `native` | README has a PowerShell install section; Desktop for Windows. | [README](https://github.com/QwenLM/qwen-code/blob/main/README.md) |
| Kilo CLI | `native` | `kilo-windows-x64.zip` (and `-baseline`). Windows-specific keybindings (Ctrl+Z is input undo; no terminal suspend). Sandbox is not available on Windows (report 1). | <https://kilo.ai/docs/code-with-ai/platforms/cli> |
| Mistral Vibe | `native` | Install `uv` with PowerShell, then install Vibe. | [README](https://github.com/mistralai/mistral-vibe/blob/main/README.md) |
| Kiro CLI | `native` | "CLI - macOS, Windows 11 (PowerShell), or Linux". Windows 10 is not listed for the CLI. | <https://kiro.dev/docs/getting-started/installation/> |

Result: 13 `native`, 2 `partial` (DeepSeek Harness, Cline), 1 `unverified` (Deep Agents Code), 0 `wsl`. No roster harness requires WSL.

## 2. Telemetry defaults and opt-out (report 1 `Unverified` rows)

| Harness | Default | Opt-out / control | Evidence |
|---|---|---|---|
| Codex CLI | **On** (OpenAI analytics) | `config.toml`: `[analytics] enabled = false`. Custom OTLP metrics stay on; set `otel.metrics_exporter = "none"` for them. `[feedback] enabled` also defaults to `true`. OTLP trace/log exporters default to `none`. | The TUI starts analytics with `default_analytics_enabled = true` ([startup_orchestration.rs:781](https://github.com/openai/codex/blob/dba4920/codex-rs/tui/src/startup_orchestration.rs#L781)); schema text "When `false`, disables OpenAI analytics across Codex product surfaces" ([config.schema.json](https://github.com/openai/codex/blob/dba4920/codex-rs/core/config.schema.json)); [otel.rs](https://github.com/openai/codex/blob/dba4920/codex-rs/core/src/config/otel.rs). No user-facing docs page found; source only. |
| OpenCode | **None** (no product telemetry found) | Not applicable. Logs go to a local file; OTLP export only when the user sets `OTEL_EXPORTER_OTLP_ENDPOINT`. | [G11-telemetry.md](https://github.com/anomalyco/opencode/blob/0535cca7/packages/cli-rs/parity/deviations/G11-telemetry.md), [telemetry.rs](https://github.com/anomalyco/opencode/blob/0535cca7/packages/cli-rs/crates/cli/src/telemetry.rs). No analytics SDK (PostHog, Sentry, Segment, Statsig) in `packages/`. "None" is a negative finding from source search. |
| Pi | **Opt-in** (off) | `enableAnalytics` setting, default `false`; the experimental first-run setup asks. `@earendil-works/pi-telemetry` is a contract package with "no exporter". | [settings.md](https://github.com/earendil-works/pi/blob/ab8525f/packages/coding-agent/docs/settings.md), [settings-defaults.ts](https://github.com/earendil-works/pi/blob/ab8525f/packages/coding-agent/src/core/settings-defaults.ts), [telemetry README](https://github.com/earendil-works/pi/blob/ab8525f/packages/telemetry/README.md) |
| Oh My Pi (`omp`) | **None** (local OTLP only if configured) | OTLP export starts only when an `OTEL_*` endpoint is set. Disable with `telemetry.otlpExportEnabled: false` (`/settings` → Providers → Privacy) or `OTEL_SDK_DISABLED=true`. No vendor analytics SDK found. | [environment-variables.md §11](https://github.com/can1357/oh-my-pi/blob/8079c28/docs/environment-variables.md), [telemetry-settings.ts](https://github.com/can1357/oh-my-pi/blob/8079c28/packages/coding-agent/src/telemetry-settings.ts) |
| Hermes Agent | **Opt-in** (asks on first run) | `config.yaml`: `telemetry.shared_metrics.enabled` and `.send`, both default `false`. First-run offer "Share with Nous" / "No thanks"; `hermes setup telemetry`. Counters only, "Never prompts, files, paths". Bundled `cua-driver` PostHog telemetry is forced off (`cua_telemetry: false`). | [config_defaults.py](https://github.com/NousResearch/hermes-agent/blob/abf1b7d7/hermes_cli/config_defaults.py), [shared_metrics_consent.py](https://github.com/NousResearch/hermes-agent/blob/abf1b7d7/hermes_cli/observability/shared_metrics_consent.py), <https://hermes-agent.nousresearch.com/docs/developer-guide/relay-shared-metrics> |
| DeepSeek Harness (`dsh`) | **Minimal / split.** Session telemetry: feedback-gated (uploads only when the user runs `/feedback`). Desktop product analytics: **on**, no user-facing control. Web clients: none. | `DSH_TELEMETRY_MODE=DISABLED` (or any non-empty `DSH_TELEMETRY_DISABLED`) for session telemetry; `FULL` can export complete session content. Desktop analytics: `product-analytics.enabled = false` in Cordis config (no UI toggle). | [telemetry-default-off note](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842/.agents/notes/archived/feature/2026-08-10-telemetry-default-off.md), [product-analytics README](https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842/packages/client/product-analytics/README.md) |
| GitHub Copilot CLI | **On** (client telemetry) | `--disable-client-telemetry` flag (CLI 1.0.100+, 2026-10-19). "Does not affect server-side telemetry." No documented env var or settings key. | <https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-command-reference>, [changelog 1.0.100](https://github.com/github/copilot-cli/blob/cacfc26/changelog.md) |
| Grok Build CLI | **Unverified** | No telemetry setting in the CLI reference or settings reference. Only Privacy Mode (no training, ZDR) is documented: "on by default for Enterprise teams". | <https://docs.grok.com/build/agents-window/enterprise/privacy-and-data-governance>, <https://docs.grok.com/build/cli/reference> |

Change from report 1: Codex moves to "On"; Copilot CLI moves to "On"; Pi and Hermes move to "Opt-in"; OpenCode and Oh My Pi move to "None"; DeepSeek Harness is split; Grok Build stays `Unverified`.

## 3. Canonical URLs (HTTP status on 2026-12-05)

| Item | Canonical URL | Status | Notes |
|---|---|---|---|
| Copilot Fusion GA announcement (2026-10-28) | <https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/> | 200 | `github.blog` redirects to `blog.github.com`; the page's `rel=canonical` is `https://blog.github.com/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/`. Text: "GitHub Copilot Fusion is generally available"; "In the Artificial Analysis Coding Agent Index, Copilot Fusion Max scored 60, within two points of Claude Code with Opus 5.5 Max" (GitHub's claim). |
| Copilot Fusion docs | <https://docs.github.com/en/copilot/concepts/models/copilot-fusion> | 200 | Router/orchestrator; patterns Single, Cascade, Critique; tiers Standard, High, Max (+ Fast, VS Code inline chat only). 30% model-cost discount on paid plans through 2026-12-31. |
| Copilot Fusion in Copilot CLI | <https://docs.github.com/en/copilot/how-tos/copilot-cli/use-copilot-cli/choose-a-model> | 200 | `--model fusion --fusion-tier standard\|high\|max`. CLI changelog has Fusion entries from 1.0.105 (2026-10-27). |
| Predecessor: Project HydraFusion | <https://github.blog/ai-and-ml/github-copilot/project-hydrafusion-frontier-quality-via-multi-model-orchestration/> | 200 | Research preview; also <https://github.blog/changelog/2026-10-14-hydrafusion-updates-and-new-max-option/>. |
| Artificial Analysis Coding Agent Index | <https://artificialanalysis.ai/agents/coding-agents> | 200 | `https://artificialanalysis.ai/evaluations/coding-agent-index` returns **404**. Page shows "Artificial Analysis Coding Agent Index v2.1" (composite of 3 benchmarks); `rel=canonical` matches. `https://artificialanalysis.ai/agents/coding` redirects here. |
| Grok Build docs | <https://docs.grok.com/build/overview> | 200 | Also <https://docs.grok.com/build> and <https://docs.grok.com/build/cli/headless-scripting> (200). Machine index: <https://docs.grok.com/llms.txt>. |
| Cursor joins SpaceX | <https://cursor.com/blog/joining-spacex> | 200 | Confirms report 1. |

**Fusion availability (docs, "Policies and availability")**: generally available in Visual Studio Code, Visual Studio, **Copilot CLI**, GitHub Copilot app, JetBrains IDEs, Copilot in the cloud on GitHub.com, and GitHub Mobile. Both Copilot CLI and VS Code are confirmed.

Fusion tier by plan:

| Tier | Free | Student | Pro | Pro+ | Max | Business | Enterprise |
|---|---|---|---|---|---|---|---|
| Standard | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| High | No | No | No | Yes | Yes | Yes | Yes |
| Max | No | No | No | Yes | Yes | Yes | Yes |
| Fast (VS Code inline chat) | Yes | Yes | Yes | Yes | Yes | Yes | Yes |

Local models in Fusion Standard (MAI Code 1.1 Flash on Windows; Qwen3.8 Flash Next through Ollama in Copilot CLI) are public preview and need `--experimental` or `/experimental on` in Copilot CLI.

## Still open

- Grok Build CLI telemetry default and opt-out.
- DeepSeek Harness CLI on native Windows; Cline CLI on native Windows; Deep Agents Code on Windows.
- Codex analytics default comes from source only; no user-facing OpenAI docs page was found for `[analytics] enabled`.
