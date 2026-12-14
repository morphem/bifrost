# exp-04 — Explorer Brief: Watchlist & Radar (Track A) + Structured Routes & Playbooks 4–5 (Track B)

- **Date:** 2026-12-14
- **Author:** Controller (on owner direction)
- **Audience:** Explorer (Astra)
- **Context:** Follows `APPROVED` `EXP-03` (`v0.18.0`, shipping now). All foundational tracks (P0, P1, P2, P3, and 30-tool scale readiness) are complete.

## Why this round combines two big tracks

The owner explicitly asked for a deep, comprehensive round covering **both** the upcoming catalog expansion research (**Track A**) and the remaining structural/playbook architecture (**Track B**), so we can validate everything cleanly before deciding what ships in `v0.19.0`+.

---

## Track A — Watchlist Deep Dive & December 2026 Ecosystem Radar

Do **NOT** add new tools to production `src/data/tools.json` yet (owner approval gate!). Deliver verified primary-source dossiers ready for a quick `Include / Defer / Reject` decision:

1. **Multica (`multica-ai/multica`):**
   - Verify exact license terms (Apache-2.0 commercial hosting restriction + `ee/` interim terms — exact files, commits/PRs, dates). Confirm whether `openSource: true` or `false` is honest under Bifrost's standard.
   - Verify supported harnesses, exact subscription routes (`ChatGPT`, `Claude`, `Google AI`, `Copilot`, `Cursor`, `OpenCode Go`, `API keys`), ToS posture, default telemetry/privacy, mobile/desktop/web/terminal surfaces, self-hosting vs cloud relay, voice/custom STT, multi-account switching, and whether it fits `control-plane` cleanly.
   - Draft proposed axis scores and key strengths/gaps with primary HTTPS citations.
2. **Paradev, formerly Superset (`ParadevAI/Paradev`):**
   - Verify MIT license and exact boundary between free tier and paid Pro plan (remote access, mobile apps, automations — how `mobileRemote`, `automation`, and `hosting` must represent paid gates honestly).
   - Verify supported harnesses, subscription routes, ToS posture, default telemetry/privacy, voice/custom STT, and category fit.
   - Draft proposed axis scores and key strengths/gaps with primary HTTPS citations.
3. **Paperclip (`paperclipai/paperclip`) & Watchlist Re-check:**
   - Re-evaluate `Paperclip` (currently `Deferred` in `docs/watchlist.md`) — does it fit `control-plane` or `autonomous-bot`, or is it an adjacent org/workflow tool that stays out of scope?
   - Confirm `Vibe Kanban` remains sunset/rejected.
4. **December 2026 Ecosystem Radar:**
   - Scan for any notable, high-signal new or surging **control planes**, **autonomous bots**, or **coding harnesses** (especially anything gaining traction around ACP, Google AI Ultra pilot's 7 apps such as `Amp` / `fx`, or mobile-first/voice-first control planes) that Bifrost does not yet track. For any serious candidate, provide a crisp 5-line radar entry with repo, license, primary URL, and why it matters.
   - Note: `Amp` and `fx` are explicitly named on Google's 7-app Ultra pilot list (`ai.dev/connect`) — check whether either merits a harness catalog review!

---

## Track B — Structured `via` Routes, Playbooks 4–5 & License Audit

Build on `EXP-03`'s "Remaining route work" and `EXP-02`'s remaining procedures. Prototype the highest-leverage cohesive slice cleanly on a dedicated `exp/exp-04-<slug>` branch (based on `v0.18.0`):

1. **Structured `via` route model (`tools.json` + Optical Router + Playbooks):**
   - Design and implement the optional `via` tagged union on `SubscriptionRoute` (as outlined in `exp-03-ecosystem.md`):
     - `{ kind: 'harness', harnessId, providerId?, auth?, sourceUrl, verifiedAt }`
     - `{ kind: 'direct' | 'api' | 'pilot', sourceUrl, verifiedAt, noticeId? }`
   - Validate `via` strictly in `scripts/validate-data.mjs` (harness exists in `tool.harnesses` and `harnesses.json`, provider matches harness, pilot `noticeId` exists in `notices.json`, blocked routes cannot declare a harness).
   - Replace the regex heuristics in `src/ui/bifrostCanvas.ts` (`PLAN_HARNESS` / summary regexes) wherever structured `via` exists, and remove the hardcoded native tuple in `src/data/playbooks.ts` + `scripts/validate-data.mjs` once Paseo's verified `via` routes drive the playbook validator directly.
   - Add regression tests covering blocked, API, direct, delegated, expiring-pilot, and unknown paths (proving prose edits cannot alter route identity!).
2. **Playbooks 4 & 5 (Phone-Friendly, Zero Private Lab Leakage):**
   - **Playbook 4 — Thin Host + Heavy Offload / Corporate Windows + WSL2:** Generalize into clean, reproducible practitioner steps (always-on Linux control-plane host offloading heavy Docker/Playwright builds to a stronger desktop/WSL2 machine, plus corporate Windows + WSL2 GitHub Copilot Enterprise / audited OpenCode coexistence) with verified CLI snippets, failure recovery, and compare links.
   - **Playbook 5 — Two-Layer Daily Stack (24/7 Inbox Bot -> Human-Reviewed Brief -> Coding Control Plane):** Show how an always-on chat bot (`OpenClaw` / `Hermes Agent`) captures loose inputs and scheduled summaries *without* repo write access or coding credentials, handing a human-reviewed brief into a coding control plane (`Paseo` / `T3 Code` / `Orca`). Include explicit prompt-injection / untrusted-note safety boundary.
   - Decide cleanly where Playbooks 4 & 5 anchor (e.g., contextual cards on the best host tool pages + a compact **Playbooks index** linking all 5 across `/` and `/harnesses/` without building a premature 3rd finder).
3. **Ambiguous Harness License Audit (`Antigravity CLI` and peers):**
   - Review `Antigravity CLI` (flagged in `EXP-03` for conflicting license labels) and any other harness in `src/data/harnesses.json` whose editorial `license` diverges from its GitHub repository license field. Verify primary LICENSE / Terms files and propose exact, honest labels with dates and HTTPS links.

---

## Deliverables

- **Required:** Comprehensive findings & draft dossiers in `docs/collab/exp-04-<slug>.md` (you may split into `exp-04-watchlist.md` and `exp-04-routes-playbooks.md` if clearer, linking both from `BOARD.md` and `LOG.md`).
- **Required for Track B code:** Clean, atomic commits on `exp/exp-04-<slug>` (branched from `v0.18.0` once live on `main`) passing `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, `npm run render:nginx`, and `scripts/x1-run all`.
- **Required:** Update `docs/collab/BOARD.md` (`EXPLORING` -> `REVIEW`) and append `PROPOSAL EXP-04` to `docs/collab/LOG.md`.
