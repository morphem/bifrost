# Bifrost — requirements

Status: approved by the owner on 2026-11-26.

## Goal

Build an interactive, modern static web application for `bifrost.blinkneuron.eu` that compares AI agent control planes, autonomous agent bots, and ACP-capable editors/harnesses.

A reader can select owned AI subscriptions and adjust workflow priorities to see which control plane fits best, where gaps exist, and how each option handles privacy, voice input, multi-subscription utilization ("token sink"), and daily maintenance.

Bifrost is the sibling of Kvasir (`kvasir.blinkneuron.eu`):
- **Kvasir** answers which **model** to start for a task.
- **Bifrost** answers which **control plane** to use for a workflow.

Bifrost also serves as a public showcase of modern web engineering under the **BlinkNeuron** umbrella brand.

## Confirmed scope and decisions (2026-11-26)

1. **Categories (3 groups, ~10–12 well-researched tools in v1):**
   - **Control planes / multi-agent orchestrators:** Paseo, T3 Code, Orca, HAPI, Conduit (and check Happy Coder / ColliePWA / Claude Code Remote Control / OpenCode Web for inclusion).
   - **Autonomous agents / 24/7 bots:** Hermes Agent (Nous Research), OpenClaw (formerly Clawdbot/Moltbot), and check other notable bot control planes (both open-source and closed-source where relevant).
   - **Native editors & ACP-capable harnesses:** Zed (ACP), OpenCode (Web / TUI / Service), and inspect harness compatibility across Claude Code, Codex, Antigravity (`agy`), OpenCode, Pi (`pi-coding-agent`), Oh My Pi, Hermes, and DeepSeek Harness.
2. **Comparison axes & evaluation criteria:**
   - **Subscription economics & "token sink":** support for ChatGPT Plus (Codex), Claude Pro/Max (Claude Code), Google AI Pro (Antigravity `agy`), OpenCode Go, API keys; multi-subscription limit utilization; explicit Terms of Service boundaries (for example Google AI Pro consumer OAuth forbids driving `agy` as an automated subagent backend).
   - **Workflow & surface:** Web UI, native desktop app, terminal/CLI/TUI, mobile (Android/iOS/PWA), remote transport (Tailscale, LAN, cloud relay, SSH).
   - **Architecture & hosting:** self-hosted local daemon vs cloud-hosted backend, where credentials and sessions live.
   - **Voice & dictation:** built-in dictation/STT, streaming partials, custom STT endpoint support (such as Huginn / local Whisper), voice mode / TTS.
   - **Privacy & transparency:** telemetry defaults, opt-out completeness, local credential/auth file reads (e.g. unsalted account hashing), open-source vs closed-source auditability, network relay/push exposure.
   - **Project vitality & maintenance:** GitHub activity (stars, last commit, release cadence, license), real-world ergonomics, direct links to repositories and demos.
   - **Agentic domains & integrations:** browser use, computer use, CI/CD triggers, webhooks, external tools.
   - **Extensibility & interoperability:** plugins, MCP, skills/rules discovery, session import from other harnesses, supported underlying harnesses (Claude Code, Codex, Antigravity, OpenCode, Pi, Oh My Pi, Hermes, DeepSeek Harness, etc.).
3. **Brand, visual identity, and "wow" interaction:**
   - **BlinkNeuron brand** (`../xreal/brand-blinkneuron.md`): wordmark `blinkneuron` set as HTML text (no logo/symbol), dark and light themes (`bn.theme`, `data-theme`, system preference default, no FOUC), tight display sans vs loose uppercase mono.
   - **Semantic palette:** cyan (`--cyan`) strictly for alignment/fit, violet (`--violet`) strictly for gaps/tension, sky (`--sky`) for delegated/multi-agent capability, amber (`--amber`) for caveats/ToS warnings. Never use cyan or violet as arbitrary decoration.
   - **Mythology gloss tooltip on "Bifrost"** matching Kvasir's accessible hover/focus card explaining why the name was chosen (the rainbow bridge linking realms — here linking one human across harnesses, subscriptions, and devices).
   - **Ecosystem cross-link to Kvasir** (`https://kvasir.blinkneuron.eu`) and BlinkNeuron (`https://blinkneuron.eu`).
   - **Signature interaction — Interactive Bifrost / Token Sink:**
     - Subscription chips (ChatGPT Plus, Claude Pro, Google AI Pro / Antigravity, OpenCode Go, API-only) + workflow priority controls (Mobile vs Desktop, Privacy strictness, Voice/Dictation, Multi-agent orchestration, Browser/Computer Use, Self-hosted control).
     - Live animated Bifrost flow diagram (subscriptions → harnesses → control planes) plus BlinkNeuron **fit-axis** horizontal tracks (hollow marker = your priority, filled marker = tool capability, violet span where gaps occur).
     - Deep inspection drawer/modal & multi-tab comparison views: Verdict & Fit, Subscription & Harness Matrix, Privacy & Telemetry Audit, Capabilities (Voice, Browser/Computer Use, CI/CD, Session Import), and Project Vitality & Demos.
     - Shareable URL state (query params / hash) + `localStorage` persistence for theme and saved profile.
   - **Nano Banana visuals:** generate custom, cohesive dark-tech editorial illustrations / workflow visual motifs via Nano Banana (matching the BlinkNeuron obsidian/ink mood) integrated cleanly into cards and hero/workflow views without violating the wordmark-only brand rule.
   - **Modern web practices:** follow `modern-web-guidance` guidelines (Baseline widely available features + lightweight fallbacks, accessible dialogs/popovers/radiogroups/tabs, View Transitions where supported, reduced-motion respect, fast mobile LCP).
4. **Data model & freshness:**
   - Structured JSON data files in the repository (`src/data/`) with verified source URLs, verification date (`verifiedAt`), and real lab pilot notes clearly tagged.
   - Automated build-time script (`scripts/refresh-github.mjs`) runnable in CI to refresh GitHub repository metadata (stars, license, latest release tag/date, last push date, open issues) with graceful offline fallback to the checked-in snapshot.
5. **Hosting, security, and CI/CD:**
   - Public static site at `https://bifrost.blinkneuron.eu` (no Authelia, no login, no backend DB, no user tracking/analytics).
   - Static files built to `dist/` (and mirrored/copied for lab preview in `publish/` during development).
   - Containerized nginx (`Dockerfile`) with strict security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and `/health` endpoint.
   - Full house deploy path: GitHub Actions CI + GHCR image build (`ghcr.io/morphem/bifrost:latest`), Unraid template (`unraid/my-Bifrost.xml`), SWAG site config (`deploy/bifrost.blinkneuron.eu.conf`), and `deploy/install-unraid.sh` using Unraid `update_container`.
6. **UI language:**
   - English first (matching Kvasir and `CLAUDE.md`). Polish toggle deferred to a future iteration.

## Orchestration plan

- Main session (Gemini 4 Neon) acts as conductor: specifies schemas, spawns parallel cross-provider agents via `paseo run --no-wait` (GPT-6.2 Sol high and Claude Opus 5.5 medium), reviews every artifact, runs verification, and integrates cleanly.
- Research outputs are persisted in `docs/research/` before data modeling begins (`CONSTITUTION.md` §10).
- Do not commit, push, or touch Node304 SWAG/Unraid live state until verified and confirmed with the owner (or deploy script ready for execution).

## UX & provider refinements (owner feedback 2026-11-26)

- **Provider subscriptions by type, not fixed $20 pricing:** Cover major subscription providers (`OpenAI / ChatGPT`, `Anthropic / Claude`, `Google / Antigravity`, `GitHub Copilot`, `Cursor`) plus optional/pay-per-token routes (`OpenCode Go`, `Direct API keys`) without assuming a fixed $20/mo tier.
- **Two-section bidirectional Studio UX:**
  1. **Quick Setup (3 numbered steps):** `01 Starting focus` (presets that configure criteria and agent style without wiping selected provider plans, displaying an explicit `Custom / edited from …` badge when modified), `02 Provider plans` (major subscriptions separated from optional/API routes), and `03 Agent style` (category + open-source filter).
  2. **Fine-tune Criteria:** Separate visual section synced bidirectionally with Step 01, replacing 1%-step sliders with **5 discrete tactile levels** (`0 Off`, `25 Low`, `50 Med`, `75 High`, `100 Must`) for thumb-friendly phone control.

## Backlog (v0.2+)

- **Save custom user presets — shipped in v0.7.0:** The Studio saves, names, loads, and deletes custom presets in `localStorage` (`bifrost.customPresets.v1`, maximum 12). Export and import use JSON text. No preset goes to a server (`src/ui/customPresets.ts`).
- **Tool guide pages — shipped in v0.2.0, extended in v0.7.0:** `scripts/generate-tool-pages.mjs` writes one static page per tool at `/tools/<id>/`, and `src/toolPage.ts` renders it. v0.7.0 adds the "From the field" notes (`src/data/field-notes.json`) and use-case workflow chips (`src/data/use-cases.json`).
- **Tool finder with hard requirements (owner request, 2026-12-03):** Next to the Studio wizard, add a search mode with filters that remove tools, not only lower their score. Examples: "must have a phone app" removes tools without a mobile surface; "must accept voice input" removes tools without dictation or custom speech-to-text. Today the `Must` level in Part 2 is only the top weight (`src/core/scoring.ts`); it does not remove a tool. Keep filters in the URL fragment, show why each tool was removed, and use the existing capability data (`capabilities`, `surfaces`, subscription routes). Planned after v0.10.0 (new tools).
- **Polish UI language toggle:** Optional PL/EN switch matching `blinkneuron.eu`.
- **Control plane watchlist (2026-12-08):** [`watchlist.md`](watchlist.md) lists candidate tools (Multica, Paradev) and deferred or rejected projects (Paperclip, Vibe Kanban). A candidate goes into `tools.json` only after a full source review and owner approval.

