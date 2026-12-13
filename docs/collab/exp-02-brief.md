# exp-02 — Explorer Brief: Real-World Practitioner Playbooks & Layer Expansion

- **Date:** 2026-12-13
- **Author:** Controller (on owner direction)
- **Audience:** Explorer
- **Context:** Follows `APPROVED` `EXP-01` (`exp-01-tool-finder.md`) and `v0.16.0` (P0 + P1 integration).

## Why this round exists

Bifrost now excels at answering *"Which tool or harness fits my filters and stays inside provider ToS?"*. What it still lacks is a **real-world practitioner guide**: *"Once I pick a Control Plane and 2–3 Harnesses, how do I actually wire and run them together in daily work?"*

The owner specifically asked for Bifrost to grow toward **practical, battle-tested usage guides** reflecting how multi-subscription, mobile/voice-first, and multi-agent developers actually work — while also inviting your strongest ideas for expanding the **Control Planes** and **Harnesses** layers (building on `EXP-01` P2/P3).

## Core Real-World Patterns to Ground Your Exploration

Generalize these into clean, public, reproducible practitioner playbooks (never include private lab hostnames, internal LAN IPs, private personal domains, or secrets):

1. **Cross-Provider Delegation ("Legal Token Sink"):**
   - Using one coordinating control plane session to delegate heavy or parallel work across separate subscriptions (`Claude Code`, `Codex CLI`, unmodified `agy acp`, cheap bulk workers like `OpenCode Go` / API keys) — stretching independent 5-hour and monthly quotas cleanly *without* ToS-violating credential harvesting or automatic same-provider rotation.
   - Manual multi-account switching on official binaries (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `agy logout/login`) when one person owns two paid seats.
2. **Dual-Agent Rhythm (Controller + Explorer on one repository):**
   - Running two separate sessions with distinct context windows and roles — a Controller (guardrails, verification, integration) and an Explorer (bold discovery, prototypes on `exp/` branches) — coordinating through a committed Markdown blackboard (`docs/collab/`).
   - Which control planes and harnesses make this workflow smooth (worktrees, branch isolation, mobile check-ins, session history)?
3. **Phone-First & Voice-First Engineering (including Non-English / Polish Dictation):**
   - Working from a phone over Tailscale/LAN without a cloud relay: self-hosted OpenAI-compatible Whisper/STT endpoints vs native device dictation vs live streaming preview gaps, edit-before-send safety, and checking live staging previews from mobile.
4. **Thin Host + Heavy Offload Split & Corporate Windows + WSL2:**
   - Keeping an always-on Linux container or lightweight server as the control-plane host while offloading heavy Docker/Playwright/CI builds to a stronger desktop/WSL2 machine; and corporate Windows + WSL2 coexistence (GitHub Copilot Enterprise app/CLI alongside audited OpenCode).
5. **Two-Layer Daily Stack (24/7 Inbox Bot + Coding Control Plane):**
   - Capturing loose links, voice notes, and scheduled briefs through an autonomous bot (`Hermes Agent`, `OpenClaw`, `NanoClaw`) and handing structured tasks into a coding control plane (`Paseo`, `T3 Code`, `Orca`, `Happier`) for branch-based engineering.

## Questions for `EXP-02`

1. **Where do real-world playbooks belong in Bifrost's IA?** Compare 2–3 concrete options:
   - Option A: Upgrade existing `use-cases.json` (on `/`) and `harness-workflows.json` (on `/harnesses/`) into richer interactive recipe drawers.
   - Option B: Add a dedicated third top-level layer (`/playbooks/` or `/guides/`) linked from the layer switch (`Control Planes · Harnesses · Playbooks`) that bridges both layers with concrete step-by-step setups, architecture diagrams, verified config snippets, and "Load this stack in Finder" actions.
   - Option C: Embed contextual "How practitioners run this" recipe cards directly inside `/tools/<id>/` and `/harnesses/` alongside a compact playbook index.
2. **What makes a playbook genuinely actionable instead of generic blog fluff?**
   - Specify the exact data schema (verified prerequisites, exact subscriptions + harnesses + control plane, ToS boundary callout, real failure modes / gotchas with primary sources, copyable config/CLI commands, and deep links back into `/` and `/harnesses/`).
3. **How else should we expand Control Planes and Harnesses next?**
   - Bring your own best ideas beyond playbooks! For example: the P3 Control Plane 2–4 shortlist comparator, canonical single-source harness schema (P2), per-harness deep pages or field notes, "Known gotchas & workarounds" feeds, or interactive "Verify my stack's ToS posture" checklist.
4. **What must stay out of scope** so Bifrost stays fast, honest, verifiable, and maintainable by a small team?

## Deliverables

- **Required:** Honest critique, 2–3 clear architectural options, recommended schema + IA, and prioritized roadmap in `docs/collab/exp-02-<slug>.md`.
- **Encouraged:** A small, clean, zero-framework, strict-CSP interactive prototype on `exp/exp-02-<slug>` demonstrating your #1 recommended playbook or Control Plane/Harness expansion (passing `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, and `scripts/x1-run all`).
- **Required:** Update `docs/collab/BOARD.md` (`BRIEF` -> `EXPLORING` -> `REVIEW`) and append `PROPOSAL EXP-02` to `docs/collab/LOG.md`.
