# Research: autonomous agents, ACP editors, and harness ecosystem

- Scope: Bifrost categories 2 and 3, plus the harness and subscription reference.
- Verified on: 2026-11-26. GitHub numbers come from `gh api repos/<owner>/<repo>` at about 12:20 UTC.
- Author: research agent (Claude Opus 5.5), for the Bifrost conductor session.
- Method: GitHub API (repo metadata, README, docs in repo trees), official docs, and web search.
  Each claim has a source. "Unverified" means that we did not find a primary source.
- Legend for status words in tables: **yes** = documented; **partial** = documented with limits;
  **no** = documented as absent or not found in the repo or docs; **unverified** = no primary source.

## 0. Key findings (read this first)

1. **Hermes Agent and OpenClaw are the two strongest category-2 tools.** Both are MIT, self-hosted,
   multi-channel (Telegram, WhatsApp, Slack, Discord, Signal, and more), and very active.
   OpenClaw has more stars (395k) and native mobile apps. Hermes has the clearest documentation
   of subscription billing for each provider.
2. **NanoClaw is the security-first alternative.** Each agent runs in its own container. A
   credential gateway keeps raw keys away from agents. NanoClaw moved from `qwibitai/nanoclaw` to
   `nanocoai/nanoclaw` (GitHub redirect).
3. **OpenHands Agent Canvas is the hybrid comparison.** It is open source (MIT) and self-hosted.
   It also has optional OpenHands Cloud and Enterprise backends. It runs Claude Code, Codex,
   Gemini, Pi, OpenCode, or any ACP agent.
4. **Zed is the reference ACP client.** It has an ACP registry with about 48 agents. It has no
   mobile or web client. Telemetry is **on by default** (`diagnostics: true`, `metrics: true`).
5. **OpenCode 2 is a server first.** `opencode serve` / `opencode service` gives one server for
   the TUI, the web UI, and the desktop app. The built-in `claude-agent` provider runs the local
   Claude Code binary and uses the Claude plan.
6. **Claude Code Remote Control is the closed-source reference.** It is the vendor's own mobile
   path (claude.ai/code and the iOS/Android Claude app). The connection is outbound only. The
   transcript is stored on Anthropic servers.
7. **Provider terms draw three different lines (section 4):**
   - **OpenAI (ChatGPT Plus):** most open. "Sign in with ChatGPT" lets Plus/Pro users use their
     plan in eligible third-party tools. Open-source tools are open to all users.
   - **Anthropic (Claude Pro):** strict. Third-party developers must not offer Claude.ai login or
     route requests through plan credentials for their users. An individual may use the
     unmodified Claude Code binary with their own plan.
   - **Google (Google AI Pro, `agy`):** strictest. A human must drive the session. Another agent,
     loop, or queue must not drive `agy acp` or `agy -p` on consumer OAuth.
8. **Two tools in scope cross the Google line by design.** Oh My Pi ships an `antigravity-cli`
   model provider that drives `agy` with consumer OAuth credentials. Google's Additional Terms §6
   name "OpenClaw with Antigravity OAuth" as an example of a breach. Show both with an **amber**
   ToS warning.
9. **Naming note:** OpenClaw ships a provider plugin `@openclaw/bifrost-provider` (an LLM gateway
   named Bifrost). This is a name collision for search, not a link to this project.

---

## 1. Category 2 — Autonomous agents and 24/7 bots

### 1.1 Summary table

| Axis | Hermes Agent | OpenClaw | NanoClaw | OpenHands Agent Canvas |
|---|---|---|---|---|
| Repo | [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | [openclaw/openclaw](https://github.com/openclaw/openclaw) | [nanocoai/nanoclaw](https://github.com/nanocoai/nanoclaw) (was `qwibitai/nanoclaw`) | [OpenHands/OpenHands](https://github.com/OpenHands/OpenHands) |
| Stars / forks | 266,250 / 60,397 | 395,268 / 82,986 | 31,167 / 12,622 | 94,389 / 12,652 |
| License | MIT | MIT | MIT | MIT |
| Latest release | v0.23.4 (2026-11-24) | v2026.11.10 (2026-11-25) | v2026.11.0 (2026-11-20) | v1.46.0 (2026-11-25) |
| Last push | 2026-11-26 | 2026-11-26 | 2026-11-26 | 2026-11-26 |
| Open issues + PRs | 54,677 | 9,209 | 1,066 | 1,257 |
| Owner | Nous Research (company) | OpenClaw Foundation (501(c)(3)) | NanoCo (company, free account portal) | OpenHands (company, cloud offer) |
| Open / closed | Open source | Open source | Open source + optional account portal | Open source + optional cloud (hybrid) |
| Hosting | Self-hosted (local, Docker, SSH, Modal, Daytona, Vercel Sandbox) | Self-hosted Gateway; optional cloud sessions (Crabbox) | Self-hosted, Docker per agent | Local by default; Docker, VM, OpenHands Cloud/Enterprise |
| Chat channels | Telegram, Discord, Slack, WhatsApp, Signal, Email, Home Assistant | WhatsApp, Telegram, Slack, Discord, Google Chat, Signal, iMessage, Teams, Matrix, 20+ more | WhatsApp, Telegram, Discord, Slack, Teams, Signal, iMessage, Matrix, GitHub, Linear, email, and more | Slack (automations), GitHub, Linear, Notion |
| Web UI | yes (`hermes dashboard`, `127.0.0.1:9119`) | yes (Control UI) | partial (portal for perks only) | yes (Agent Canvas) |
| Desktop app | yes (Hermes Desktop: macOS, Windows, Linux) | yes (macOS, Windows, Linux apps) | no | no (web frontend) |
| Mobile | partial (Termux APT package on Android; mobile via chat apps) | yes (native iOS and Android apps) | via chat apps only | unverified |
| Terminal | yes (TUI) | yes (CLI + TUI) | yes (terminal channel) | yes (`agent-canvas` CLI) |
| Voice | yes (CLI push-to-talk, wake word, voice replies, Discord voice channels, streaming STT) | yes (Talk mode, voice wake, voice calls, Discord voice) | partial (Dial: SMS and voice calls) | unverified |
| Custom STT endpoint | yes (`STT_OPENAI_BASE_URL`, local Faster-Whisper, command STT) | unverified (Deepgram, Azure, local TTS plugins exist) | unverified | unverified |
| Browser use | yes (browser toolset, Browser Use cloud via Nous Portal) | yes (browser plugin + browser control) | partial (web search and fetch) | unverified |
| Computer use | yes (`computer_use` toolset via `cua-driver`, macOS/Windows/Linux) | yes (`computer` tool on Gateway or paired node; Peekaboo or CUA) | no | unverified |
| Scheduling / CI | yes (cron scheduler, webhooks, GitHub PR review guide) | yes (cron jobs, webhooks) | yes (scheduled tasks with script gates) | yes (schedule + webhook automations) |
| MCP | yes | yes (`openclaw mcp serve`, MCP plugins) | yes (MCP tools in templates) | unverified |
| ACP | yes (Hermes as ACP server; ACP client for Copilot) | yes (`openclaw acp` server; `/acp spawn` runs Codex/Claude/Gemini via `acpx`) | no | yes (runs any ACP agent) |
| Session/config import | yes (`hermes import-agent` from OpenClaw, Claude Code, Codex, Cursor) | yes (`migrate-claude`, `migrate-hermes` plugins) | partial (v1 → v2 migration only) | unverified |
| Default telemetry | No product telemetry found; usage analytics stay local; optional OTLP and community plugins | Daily update check (version, OS, Node, arch) **on**; anonymous feature stats **off**; `update.checkOnStart: false` stops both | Setup/uninstall diagnostics **on**; account portal is opt-in but default "yes" in setup | unverified |

### 1.2 Hermes Agent (Nous Research)

- **What it is:** a self-improving personal agent. It has a learning loop: it writes and improves
  skills, keeps memory, and searches past sessions. It runs as a CLI/TUI, a desktop app, and a
  messaging gateway from one process.
  Source: [README](https://github.com/NousResearch/hermes-agent).
- **Subscriptions and token sink** (source: [providers.md](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/integrations/providers.md), "Subscription plans" table):
  - **ChatGPT Plus (Codex):** yes. ChatGPT device-code OAuth. It stores credentials in
    `~/.hermes/auth.json`. It can import `~/.codex/auth.json`. Plan-quota semantics are "not
    currently documented".
  - **Claude Pro:** **no**. "Pro subscribers cannot use the OAuth path." Use an
    `ANTHROPIC_API_KEY` instead.
  - **Claude Max:** only with purchased **extra usage** credits. The base Max allowance is not used.
  - **Google AI Pro:** **no** documented path. The `gemini` provider is API-key only. Vertex AI
    uses GCP billing.
  - **OpenCode Go:** unverified as a named provider; an OpenAI-compatible custom endpoint is possible.
  - **Other:** Nous Portal subscription (300+ models + Tool Gateway for search, images, TTS,
    browser), OpenRouter, xAI SuperGrok OAuth, Qwen OAuth, MiniMax OAuth, Vertex, local models.
  - **Subagent routing:** Desktop lets the user pick provider, model, and limits for subagents.
- **Auth-file reads (privacy):** "Borrowed CLI logins". By default (`auth.adopt_external_logins:
  true`) Hermes can read and refresh `~/.codex/auth.json` and `~/.claude/.credentials.json`
  (or the Keychain entry). The docs warn that two programs on one rotating refresh-token family
  log each other out. Set `adopt_external_logins: false` to stop this.
  Source: [security.md#borrowed-cli-logins](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/security.md).
- **Security controls:** command approval, DM pairing, container isolation (security guide).
- **Voice:** CLI push-to-talk (Ctrl+B), wake word ("hey hermes"), spoken replies on Telegram and
  Discord, Discord voice channels. STT: local Faster-Whisper (no key), Groq, OpenAI, or a custom
  OpenAI-compatible endpoint (`STT_OPENAI_BASE_URL`). Streaming STT with partials
  (`stt.streaming: true`) in CLI, TUI, and Desktop dictation pill.
  Source: [voice-mode.md](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/features/voice-mode.md).
  **Fit note:** a Huginn OpenAI-compatible STT bridge can plug in through `STT_OPENAI_BASE_URL`
  (unverified in the lab).
- **Computer use:** background desktop control on macOS, Windows, Linux through
  [`cua-driver`](https://github.com/trycua/cua) over MCP. Works with any tool-capable model.
  Source: [computer-use.md](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/features/computer-use.md).
- **ACP:** Hermes runs as an ACP server over stdio with a curated `hermes-acp` toolset.
  Source: [acp.md](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/features/acp.md).
- **Dashboard:** `hermes dashboard` binds `127.0.0.1:9119`. Docs: "no data leaves localhost".
  Hosted mode uses Nous Portal OAuth.
- **Telemetry:** no default product telemetry found in docs or repo tree. Usage and cost analytics
  are computed locally from session history. Telemetry exists only as opt-in plugins (for example
  community `hermes-telemetry`, local SQLite).
- **Platforms:** Linux, macOS, WSL2, native Windows, Android via Termux APT repo.
- **Demo / docs:** <https://hermes-agent.nousresearch.com/docs/>

### 1.3 OpenClaw (formerly Clawdbot / Moltbot)

- **What it is:** a personal assistant with a local **Gateway** as control plane for sessions,
  tools, events, and channels. Control UI, CLI, TUI, and companion apps connect to the Gateway.
  Built with Pi (the README thanks Mario Zechner for [pi](https://github.com/earendil-works/pi)).
  Source: [README](https://github.com/openclaw/openclaw).
- **Governance:** OpenClaw Foundation, an independent 501(c)(3). Donors include Amazon, OpenAI,
  Red Hat, NVIDIA (infra). README: "OpenAI is a donor, not an owner."
- **Subscriptions and token sink** (source: [docs/concepts/oauth.md](https://github.com/openclaw/openclaw/blob/main/docs/concepts/oauth.md)):
  - **ChatGPT Plus (Codex):** yes. ChatGPT/Codex OAuth under provider id `openai`. An official
    `codex` plugin runs turns through the Codex app-server harness
    ([codex-harness.md](https://github.com/openclaw/openclaw/blob/main/docs/plugins/codex-harness.md)).
  - **Claude Pro/Max:** OpenClaw says it reuses the Claude CLI login and `claude -p`. Its doc says
    "Anthropic staff told us this usage is allowed again". **Amber:** Anthropic's current legal page
    says third-party developers must not route requests through plan credentials for their users
    (section 4.2). OpenClaw itself recommends API keys for Anthropic in production.
  - **Google AI Pro:** OpenClaw ships a `gemini-cli` provider with Google OAuth. **Amber/violet:**
    Google's Antigravity Additional Terms §6 cite "using OpenClaw with Antigravity OAuth" as a
    breach (quoted in [antigravity-cli#1493](https://github.com/google-antigravity/antigravity-cli/issues/1493)).
  - **OpenCode Go:** yes, an `opencode-go` extension exists in `extensions/`.
  - **Other:** 100+ provider plugins (OpenRouter, Bedrock, Ollama, LM Studio, vLLM, Copilot, xAI, and more).
- **Harnesses:** built-in harness, Codex app-server plugin, and ACP agents via `acpx`
  (`/acp spawn` for Codex, Claude Code, Gemini). Source: [cli/acp.md](https://github.com/openclaw/openclaw/blob/main/docs/cli/acp.md).
- **Surfaces:** Control UI (web), CLI, TUI, native macOS/Windows/Linux, **iOS and Android apps**
  (`apps/ios`, `apps/android`), and 20+ chat channels.
- **Voice:** Talk mode, voice wake (macOS overlay), voice calls plugin, Discord voice channels,
  local TTS (`tts-local-cli`, `macos-mlx-tts`), Deepgram and Azure speech plugins.
- **Computer use:** one `computer` tool. It controls the Gateway desktop or a paired node. macOS
  default provider: Peekaboo; CUA as option. Source: [nodes/computer-use.md](https://github.com/openclaw/openclaw/blob/main/docs/nodes/computer-use.md).
- **Telemetry:** a daily update check is **on** by default (version, OS, Node.js, CPU arch, request
  surface). Update outcome reports are on by default. Anonymous feature statistics are **opt-in**.
  `openclaw telemetry show` prints the payload. `update.checkOnStart: false` stops all automatic
  requests. Source: [gateway/telemetry.md](https://github.com/openclaw/openclaw/blob/main/docs/gateway/telemetry.md).
- **Security posture (violet):**
  - Tools run on the host for the main session unless the user configures sandboxing (README).
  - DM channels pair unknown senders by default.
  - **CVE-2026-25253** / [GHSA-g8p2-7wf7-98mq](https://github.com/advisories/GHSA-g8p2-7wf7-98mq)
    (high): 1-click RCE through auth-token exfiltration from `gatewayUrl`, published 2026-02-02.
  - The repo has 100+ published security advisories (GitHub API page limit reached).
  - "ClawHavoc" supply-chain campaign: Koi Security found 341 malicious skills out of 2,857 on
    ClawHub (early 2026). Later counts vary by source. Secondary sources:
    [Dark Reading](https://www.darkreading.com/cyber-risk/malicious-openclaw-skills-clawhub-threaten-ai-supply-chain),
    [eSecurity Planet](https://esecurityplanet.com/threats/hundreds-of-malicious-skills-found-in-openclaws-clawhub).
  - Exposed-gateway counts (21k–42k) appear only in secondary sources: **unverified**.
- **Demo / docs:** <https://docs.openclaw.ai>, <https://openclaw.ai>

### 1.4 NanoClaw

- **What it is:** a small always-on assistant. Each agent runs in its own Linux container on the
  user's machine. Written as a reaction to OpenClaw size ("nearly half a million lines of code").
  Customization is done by code changes through a coding agent.
  Source: [README](https://github.com/nanocoai/nanoclaw).
- **Harnesses:** Claude through the official Claude Agent SDK (default). Codex (ChatGPT
  subscription or API key), Cursor, and OpenCode through `/add-*` skills.
  **Amber:** the default Claude runtime uses the Agent SDK. Anthropic's legal page says developers
  "including those using the Agent SDK, should use API key authentication".
- **Credential security:** a credential gateway injects keys at request time; agents never hold
  raw API keys.
- **Channels:** WhatsApp, Telegram, Discord, Slack, Teams, Mattermost, Signal, iMessage, Matrix,
  Google Chat, Webex, Linear, GitHub, WeChat, Delta Chat, Dial (SMS + voice calls), Emacs, email.
- **What leaves the machine:** without an account, only setup/uninstall diagnostics (steps, timing,
  errors, choices). The free account portal (`portal.nanoclaw.dev`) is offered with "yes" as the
  default in setup. It receives hostname, checkout name, email, host id, OS, and more.
  Source: README, "Accounts and what leaves your machine".
- **Surfaces:** chat apps and terminal only. No own web UI, desktop app, or mobile app.
- **Docs:** <https://docs.nanoclaw.dev>, <https://nanoclaw.dev>

### 1.5 OpenHands Agent Canvas (hybrid comparison)

- **What it is:** "the self-hosted developer control center for coding agents and automations".
  It runs the OpenHands agent and third-party agents: Claude Code, Codex, Gemini CLI, Pi,
  OpenCode, or any ACP agent. Backends: local, Docker, VM, OpenHands Cloud, or Enterprise.
  Source: [README](https://github.com/OpenHands/OpenHands).
- **Automations:** schedule or webhook triggers; integrations with Slack, GitHub, Linear, Notion.
- **Install:** `npm install -g @openhands/agent-canvas`. Without a sandbox, the agent has full
  filesystem access (README warning).
- **Subscriptions:** "Bring your own model" (LLM profiles). Subscription pass-through depends on the
  ACP agent it runs (for example Claude Code with its own login). Plan-level details: unverified.
- **Fit:** belongs between category 1 (control plane) and category 2 (24/7 automation). Good as the
  open-source-plus-cloud contrast to Hermes and OpenClaw.
- **Docs:** <https://docs.openhands.dev>

### 1.6 Rejected or not verified candidates

- **"Grok Bot" / "OpenBot":** no notable verified agent control plane under these names found.
  xAI Grok appears as a model provider (SuperGrok OAuth in Hermes, `xai` plugin in OpenClaw) and as
  `grok-build` in the ACP registry. Not included.
- **Closed-source 24/7 comparison:** Claude Code Remote Control (section 2.4) and Codex Web
  (`chatgpt.com/codex`) cover the vendor-hosted side. Codex Web was not researched in depth.

---

## 2. Category 3 — Native editors and ACP-capable harnesses

### 2.1 Summary table

| Axis | Zed | OpenCode 2 | Claude Code Remote Control |
|---|---|---|---|
| Repo | [zed-industries/zed](https://github.com/zed-industries/zed) | [anomalyco/opencode](https://github.com/anomalyco/opencode) | [anthropics/claude-code](https://github.com/anthropics/claude-code) (issues/plugins only) |
| Stars | 95,769 | 229,319 | 157,158 |
| License | GPL-3.0-or-later (Apache-2.0 parts); API shows `NOASSERTION` | MIT | No license file (proprietary binary) |
| Latest release | v1.30.2 (2026-11-25) | v2.4.2 (2026-11-26) — note: the GitHub "latest" flag still points to v1.19.6 | v2.1.332 (2026-11-25) |
| Open / closed | Open source (company: Zed Industries) | Open source (company: Anomaly) | Closed source |
| Surfaces | Desktop (macOS, Linux, Windows) | TUI, web UI, desktop app (beta), CLI, server | CLI, desktop, VS Code, claude.ai/code, iOS/Android Claude app |
| Mobile | **no** (web client tracked in discussion #26195) | partial (web UI with mobile e2e tests; no native app verified) | **yes** (official iOS/Android app and web) |
| Remote transport | SSH remote development (headless Zed server) | Localhost by default; one-time pairing links/QR; SSH port forward; CORS config | Outbound HTTPS only through Anthropic servers; no inbound ports |
| ACP role | **Client** (ACP registry, External Agents) | **Agent** (`opencode acp`) | Agent through [claude-agent-acp](https://github.com/agentclientprotocol/claude-agent-acp) (Apache-2.0) |
| Multi-agent | Parallel Agents (Threads Sidebar, Git worktrees) | Subagents, agent profiles | Subagents (native) |
| Voice | no built-in dictation found | unverified | Mobile app voice input: unverified for Remote Control |
| Default telemetry | **on** (`diagnostics: true`, `metrics: true`); off via settings | unverified | Claude Code telemetry; `DISABLE_TELEMETRY` mentioned in Remote Control docs |

### 2.2 Zed

- **ACP client:** install agents from the ACP Registry (External Agents page). Common agents:
  Claude Agent, Codex, OpenCode, Copilot, Cursor, Gemini CLI, Pi, Poolside. Each external agent
  owns its own auth and billing. Source: [external-agents.md](https://github.com/zed-industries/zed/blob/main/docs/src/ai/external-agents.md).
- **Subscriptions** (source: [use-an-existing-subscription.md](https://github.com/zed-industries/zed/blob/main/docs/src/ai/use-an-existing-subscription.md)):
  - **ChatGPT Plus/Pro:** native "ChatGPT Subscription" model provider in Zed Agent, plus Codex
    as an external agent.
  - **Claude Pro/Max:** no direct Zed LLM provider. Use Claude Agent (ACP) or Claude Code in a
    Terminal Thread. Zed links its blog post
    [What Anthropic's New Claude Billing Means for Zed Users](https://zed.dev/blog/anthropic-subscription-changes).
  - **OpenCode Zen/Go:** first-class provider with an OpenCode API key (no OAuth).
  - **Google AI Pro:** Gemini CLI as external agent (Google login). `agy acp` in Zed is
    explicitly allowed when a human drives it (antigravity-cli#1493).
  - Zed Pro/Business/Student: Zed-hosted models.
- **Parallel agents:** Threads Sidebar runs many agent threads and Terminal Threads at once,
  with Git worktree isolation. Source: [parallel-agents.md](https://github.com/zed-industries/zed/blob/main/docs/src/ai/parallel-agents.md).
- **Remote development:** UI runs locally; language servers, tasks, and terminals run on a remote
  headless Zed server over SSH. Source: [remote-development.md](https://github.com/zed-industries/zed/blob/main/docs/src/remote-development.md).
- **Other:** MCP, rules, skills, sandboxing, tool permissions (docs in `docs/src/ai/`).
- **Telemetry:** client-side diagnostics (crash minidumps) and metrics are **on by default**
  (`assets/settings/default.json`). Data goes to Sentry and Snowflake; Hex and Amplitude read it.
  Server-side telemetry is required for hosted AI and collaboration.
  Source: [telemetry.md](https://github.com/zed-industries/zed/blob/main/docs/src/telemetry.md).
- **Mobile gap (violet):** no mobile or web client.
- **Site:** <https://zed.dev>

### 2.3 OpenCode 2

- **Architecture:** one server powers TUI, web UI, and desktop app. Web UI is on by default and
  password-protected. `opencode pair` prints a one-time link and QR code (expires in 5 minutes;
  sessions last 30 days). Default bind: localhost (port 49374 on macOS/Linux/WSL).
  Source: [docs/cli/web.mdx](https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/cli/web.mdx).
  Lab note: the lab runs `opencode serve --service` on `:8447` (handoff 2026-11-25).
- **Built-in `claude-agent` provider:** runs the local Claude Code binary (≥ 2.1.248) as the model
  caller. OpenCode supplies tools, permissions, compaction, and subagents. Claude Code settings,
  `CLAUDE.md`, hooks, and MCP servers are **not** loaded. With a Claude subscription, "your plan
  covers it". Source: [claude-agent.mdx](https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/claude-agent.mdx).
  **Amber:** the doc page is `noindex: true`. Whether this matches Anthropic's "ordinary use of
  Claude Code" wording is not stated by Anthropic: **unverified**.
- **Codex / ChatGPT:** OpenCode is reported as a "Sign in with ChatGPT" open-source partner
  (secondary sources only; see section 4.1). Lab: `openai/gpt-6.2-sol#high` works through the
  `openai` provider.
- **OpenCode Go:** $10/month (Go), $40/month (Go Plus), $20/member/month (Go Teams, minimum 2).
  API key from the OpenCode Console. Privacy settings block paid endpoints that train on request
  data by default; default regions are Europe and United States.
  Source: [console/go.mdx](https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/console/go.mdx).
- **Antigravity:** no Antigravity provider found in OpenCode 2 docs. Google AI Pro consumer OAuth
  in OpenCode would breach §6 (see section 4.3).
- **ACP:** `opencode acp` (docs `cli/acp.mdx`). Registered in the ACP registry as `opencode`.
- **Policies:** `policies` can deny providers (for example deny `openai` everywhere); a Console
  workspace can deliver them. Source: `policies.mdx`.
- **Other:** MCP servers, skills, plugins, agents, web search.
- **Telemetry:** not verified in this pass (no `telemetry` doc page found in the v2 docs list).
- **Site:** <https://opencode.ai>

### 2.4 Claude Code Remote Control (closed-source reference)

- **What it is:** "Remote Control connects claude.ai/code or the Claude app for iOS and Android to
  a Claude Code session running on your machine."
  Source: [code.claude.com/docs/en/remote-control](https://code.claude.com/docs/en/remote-control).
- **Plans:** Pro, Max, Ultra, Team, Enterprise. **API keys are not supported.** Team/Enterprise
  owners must enable it first. Not available with Zero Data Retention or HIPAA configuration.
- **Transport and privacy:** the local session "makes outbound HTTPS requests only and never opens
  inbound ports". The transcript (messages, responses, tool activity) is stored on Anthropic
  servers. Execution and files stay local. The computer must stay on.
- **Push notifications:** yes ("Push when Claude decides", "Push when actions required" in `/config`).
- **Harness lock-in (violet):** Claude only. No Codex, Gemini, or OpenCode.
- **Why this pick over Pi as the third tool:** it is the vendor-native mobile control path and
  the clearest closed-source contrast to Paseo/T3/OpenCode. Pi is covered in section 3.

---

## 3. Harness compatibility reference

### 3.1 Harness table

| Harness | Repo / stars / license | Latest | Subscription login | ACP | Notes |
|---|---|---|---|---|---|
| **Claude Code** | [anthropics/claude-code](https://github.com/anthropics/claude-code) / 157k / none (proprietary) | v2.1.332 (2026-11-25) | Claude Pro/Max/Ultra/Team/Enterprise | via `claude-agent-acp` (ACP registry `claude-acp`) | Remote Control, `claude -p`, Agent SDK |
| **Codex CLI** | [openai/codex](https://github.com/openai/codex) / 136k / Apache-2.0 | rust-v0.172.0 (2026-11-24) | ChatGPT Plus/Pro (and others) | via `codex-acp` v2.12.1 (OpenAI, JetBrains, Zed) | Also `codex app` desktop and Codex Web; app-server used by OpenClaw and Hermes |
| **Antigravity CLI (`agy`)** | [google-antigravity/antigravity-cli](https://github.com/google-antigravity/antigravity-cli) / 3.1k / none | 1.5.18 (2026-11-26) | Google AI Free/Plus/Pro/Ultra (consumer OAuth), Gemini API key, Google Cloud | native `agy acp` (registry `antigravity-acp`) | Strict human-driven rule on consumer OAuth (4.3) |
| **OpenCode** | [anomalyco/opencode](https://github.com/anomalyco/opencode) / 229k / MIT | v2.4.2 (2026-11-26) | OpenCode Go/Zen (API key), Claude plan via `claude-agent`, ChatGPT | native `opencode acp` | Server + web UI + desktop |
| **Pi** (`pi-coding-agent`) | [earendil-works/pi](https://github.com/earendil-works/pi) (was `badlogic/pi-mono`) / 124k / MIT | v1.6.1 (2026-11-25) | OAuth modules: Anthropic (Claude Pro/Max), OpenAI ChatGPT, OpenAI Codex, GitHub Copilot, Kimi, OpenRouter, xAI. No Google OAuth module found | registry `pi-acp` | Minimal; no built-in subagents or plan mode; RPC + SDK; base of OpenClaw |
| **Oh My Pi** (`omp`) | [can1357/oh-my-pi](https://github.com/can1357/oh-my-pi) / 40k / MIT | v19.2.1 (2026-11-25) | 60+ providers, including an **`antigravity-cli` provider that drives `agy` with consumer OAuth** | yes (native ACP, works in Zed) | Fork of Pi by Stencil Labs; subagents, Agent Hub, browser + computer helpers, `/collab` relay, reads 8 rule formats (Cursor, Cline, Codex, Copilot) |
| **Hermes Agent** | see 1.2 | v0.23.4 | ChatGPT (Codex OAuth), Claude Max + extra usage only, Nous Portal, SuperGrok | ACP server | Also a category-2 bot |
| **DeepSeek Harness** (`dsh`) | [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) / 287k / MIT | no GitHub release; last push 2026-11-22 | DeepSeek API; `pi-ai` adapter (other providers through Pi's layer: unverified) | ACP automation server (`packages/acp`) | **Developer preview**, "not undergone a security audit"; Web UI on `127.0.0.1:3080`, desktop app; browser-use and computer-use packages; product-analytics telemetry package exists (default state unverified) |
| **Deep Agents** | [langchain-ai/deepagents](https://github.com/langchain-ai/deepagents) / 31.6k / MIT | 0.7.42 (2026-11-26) | Any tool-calling LLM through API (no consumer-plan login found) | registry `deepagents` | LangGraph library + "Deep Agents Code" terminal agent; LangSmith tracing |
| **ACP** (protocol) | [agentclientprotocol/agent-client-protocol](https://github.com/agentclientprotocol/agent-client-protocol) / 4.7k / Apache-2.0 | schema-v1.35.0 (2026-11-23) | n/a | stable protocol version **1** | SDKs: TypeScript, Python, Rust, Kotlin, Java. [Registry](https://github.com/agentclientprotocol/registry) lists ~48 agents |

Note on the requirement name "DeepSeek Harness / DeepAgents": these are two different projects.
DeepSeek Harness is by DeepSeek AI. Deep Agents is by LangChain. List them as separate rows.

ACP registry entries on 2026-11-26 (directory names): `agoragentic-acp amp-acp antigravity-acp
auggie autohand bob claude-acp cline codebuddy-code codex-acp cortex-code corust-agent crow-cli
cursor deepagents devin dimcode dirac factory-droid fast-agent gemini github-copilot-cli
github-copilot glm-acp-agent goose grok-build harn junie kilo kimchi kimi-code kimi kiro
minimax-code minion-code mistral-vibe muse-code nova opencode pi-acp poolside qoder qwen-code
sigit stakpak vtcode`. Hermes, OpenClaw, and Oh My Pi speak ACP but are not in the registry.

### 3.2 Who imports or wraps whom

| Wrapper | Wraps or imports |
|---|---|
| OpenClaw | Pi (core), Codex app-server, ACP agents via `acpx` (Codex, Claude Code, Gemini); migrates Claude and Hermes config |
| Hermes | Codex app-server transport, Copilot via ACP client; imports OpenClaw, Claude Code, Codex, Cursor config |
| NanoClaw | Claude Agent SDK (default), Codex, Cursor, OpenCode |
| OpenHands Agent Canvas | OpenHands, Claude Code, Codex, Gemini CLI, Pi, OpenCode, any ACP agent |
| Zed | Any ACP agent from the registry; Claude Code/Codex in Terminal Threads |
| OpenCode | Claude Code binary (`claude-agent` provider) |
| Oh My Pi | Pi (fork); `agy` (antigravity-cli provider); Codex Security cloud scans |
| DeepSeek Harness | `pi-ai` provider adapter |

---

## 4. Subscriptions and provider terms

### 4.1 Plan to harness map (owner's stack: ChatGPT Plus, Claude Pro, Google AI Pro, OpenCode Go)

| Plan (approx. price) | Native harness | Sanctioned third-party use | Hard line |
|---|---|---|---|
| **ChatGPT Plus** ($20/mo) | Codex CLI, Codex app, Codex Web | **Yes.** "Sign in with ChatGPT": Plus and Pro users can use the plan in eligible commercial tools; open-source tools are open to all users. Requests count toward the plan's ChatGPT Work and Codex usage. Per-app caps; overage credits off by default. Sources: [OpenAI Help 20001542](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites), [learn.chatgpt.com](https://learn.chatgpt.com/docs/sign-in-with-chatgpt) | Partner list changes; check the official partner directory. Launch partners (reported 16, including Pi, OpenCode, OpenClaw): secondary sources only, **unverified** |
| **Claude Pro** ($20/mo) | Claude Code (CLI, desktop, IDE, Remote Control) | **Narrow.** The user may sign in to the **unmodified Claude Code binary** with their own plan. Agent SDK and `claude -p` signed in with the plan draw from subscription limits ([support article](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan), update 2026-10-07) | [Legal and compliance](https://code.claude.com/docs/en/legal-and-compliance): OAuth is for "ordinary use of Claude Code and other native Anthropic applications". "Anthropic does not permit third-party developers to offer Claude.ai login into their own applications" or route requests "through Free, Pro, Max, or Ultra plan credentials on behalf of their users". Agent SDK developers "should use API key authentication". Enforcement "without prior notice" |
| **Google AI Pro** ($19.99/mo list) | Antigravity app, `agy` CLI, official IDE extensions | **Human-driven only.** Any interactive ACP v1 client (Zed, JetBrains, Xcode, custom UI such as Paseo) may launch the **unmodified** `agy acp` when a human drives the session. Own deterministic scripts, Git hooks, or CI with `agy -p` on one account are allowed | Another agent, autonomous loop, or background queue must not drive `agy acp` or `agy -p` on consumer OAuth. No personal or single-account carve-out. No system-identity override, no account rotation. Enforcement: rate limits or suspension. Use a Gemini API key or Google Cloud instead. Source: Google maintainer answer in [antigravity-cli#1493](https://github.com/google-antigravity/antigravity-cli/issues/1493) (2026-11-12), [Antigravity terms](https://antigravity.google/terms) |
| **OpenCode Go** ($10/mo) | OpenCode | **Yes.** It is an API key; any tool that accepts an OpenCode provider key can use it (Zed: first-class provider; OpenClaw: `opencode-go` plugin) | Workspace privacy defaults block training endpoints and limit regions to EU + US |
| **API keys** (pay per token) | any | Yes | Normal API terms; no plan limits |

### 4.2 Anthropic policy timeline (for the "ToS" tab)

- 2026-02: Anthropic legal page said OAuth tokens from Free/Pro/Max must not be used in any other
  product, tool, or service, including the Agent SDK. Secondary:
  [The Register, 2026-02-20](https://www.theregister.com/software/2026/02/20/anthropic-clarifies-ban-on-third-party-tool-access-to-claude/5014546).
- 2026-04: secondary sources report enforcement against OpenClaw-style use. **Unverified** at source.
- 2026-06-15: the announced Agent SDK credit change was **paused** (support article).
- 2026-10-07: Max, Ultra, and Team plans include monthly API credits for the SDK when run with a
  linked Console API key. Plan sign-in still uses subscription limits (support article).
- 2026-11-26 (current legal page): wording in the table above. The page has no date.
- Tool claims that conflict with this: OpenClaw ("Anthropic staff told us this usage is allowed
  again"). Hermes takes the strict reading (Pro: no; Max: extra usage only).

### 4.3 Practical token-sink rules for Bifrost scoring

1. **Codex (ChatGPT Plus)** is the safest subagent and background backend in third-party tools.
2. **OpenCode Go** is a plain API key: safe for background and bulk work.
3. **Claude Pro** is safe inside the unmodified Claude Code binary (direct, Remote Control, or a
   control plane that spawns the real `claude` binary for a human-driven session). Wrappers that
   replace Claude Code tools (OpenCode `claude-agent`) or use the Agent SDK with plan login
   (NanoClaw default) are **amber**. Wrappers that extract the OAuth token are **violet**.
4. **Google AI Pro** is safe only for human-driven `agy` sessions. Mark as **violet** any tool that
   drives `agy` from an agent or schedule on consumer OAuth: Oh My Pi `antigravity-cli` provider,
   OpenClaw Google OAuth path, and any orchestrator subagent route to `agy`.
   This matches the lab rule in `../lab/docs/handoff-paseo-2026-11-25.md` §1.

---

## 5. Lab pilot notes (tag as `labNote` in data)

- Paseo 0.17.4 in the lab runs Claude Code 2.1.332, Codex 0.172.0, OpenCode 2.3.2, and `agy`
  1.5.17 as providers. Antigravity stays human-driven (handoff §1–2).
- OpenCode 2 in the lab has `claude-agent` connected (12 Claude Pro models) and subagent profiles
  for GPT-6.2 Sol, GPT-6.1 Terra, Opus, Sonnet, and GLM 5.3 via OpenCode Go (handoff §2).
- Hermes, OpenClaw, NanoClaw, OpenHands, Zed, Oh My Pi, DeepSeek Harness, and Deep Agents have
  **no lab pilot**. Do not show lab badges for them.

## 6. Open items (unverified)

- OpenCode 2 telemetry defaults.
- DeepSeek Harness product-analytics default and supported subscription logins.
- OpenHands Agent Canvas voice, browser use, computer use, and mobile support.
- Codex usage accounting for Hermes (Hermes docs: "not currently documented").
- Official "Sign in with ChatGPT" partner list (exact names and count).
- Whether OpenCode `claude-agent` counts as "ordinary use of Claude Code" for Anthropic.
- OpenClaw exposed-instance counts and later ClawHub malware counts (secondary sources only).
- Voice input inside Claude Code Remote Control on mobile.

## 7. Source index (all checked 2026-11-26)

- GitHub API metadata: `gh api repos/<repo>` and `/releases` for every repo listed above.
- Hermes: README; `website/docs/integrations/providers.md`; `user-guide/security.md`;
  `features/voice-mode.md`; `features/computer-use.md`; `features/acp.md`; `features/web-dashboard.md`.
- OpenClaw: README; `docs/concepts/oauth.md`; `docs/gateway/telemetry.md`; `docs/plugins/codex-harness.md`;
  `docs/cli/acp.md`; `docs/nodes/computer-use.md`; GHSA-g8p2-7wf7-98mq.
- NanoClaw: README. OpenHands: README.
- Zed: `docs/src/ai/external-agents.md`; `use-an-existing-subscription.md`; `parallel-agents.md`;
  `remote-development.md`; `telemetry.md`; `assets/settings/default.json`.
- OpenCode: README; `services/site/src/docs/content/{claude-agent,console/go,cli/web,cli/acp,policies}.mdx` (branch `dev`).
- Pi: README; `packages/coding-agent/docs/providers.md`; `packages/ai/src/auth/oauth/*`.
- Oh My Pi: README; `packages/ai/src/providers/antigravity-cli*`; `packages/agent/src/telemetry.ts`.
- DeepSeek Harness: README; `SAFETY.md`; `packages/{acp,telemetry,llm}/README.md` (branch `master`).
- Deep Agents: README. ACP: README; registry repo.
- Antigravity: README; issue #1493 (maintainer answer 2026-11-12).
- Anthropic: [legal and compliance](https://code.claude.com/docs/en/legal-and-compliance);
  [Agent SDK with your plan](https://support.claude.com/en/articles/15036540-use-the-claude-agent-sdk-with-your-claude-plan);
  [Remote Control](https://code.claude.com/docs/en/remote-control).
- OpenAI: [Using your ChatGPT plan in other apps](https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites);
  [Sign in with ChatGPT](https://learn.chatgpt.com/docs/sign-in-with-chatgpt).
