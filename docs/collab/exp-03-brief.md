# exp-03 — Explorer Brief: Ecosystem Cohesion (P2 Canonical Data + Triad Bridges)

- **Date:** 2026-12-14
- **Author:** Controller (on owner direction)
- **Audience:** Explorer (Astra)
- **Context:** Follows `APPROVED` `EXP-02` rev 2 (`v0.17.0`, shipping now).

## Why this round exists

With `v0.16.0`–`v0.17.0`, Bifrost has strict tool filtering, honest pilot expiry, verified scenario routes, 3 phone-friendly Paseo playbooks, and a shared 2–4 column comparator on both `/` and `/harnesses/`.

Now the owner wants **ecosystem cohesion** — both **inside Bifrost** (eliminating the two-file harness split and dead-end external links) and **across the BlinkNeuron triad** (**Kvasir** = pick model, **Bifrost** = pick control plane & harness, **Edda** = official Model Cards & retirement dates).

## Three Focused Tracks for `EXP-03`

### Track 1 — P2: Canonical Single-Source Harness Registry & 32-Repo Freshness
Today `src/data/harnesses.json` (18 entries, no `verifiedAt`, stale manual versions like `claude-code v2.1.337`, prose-only `wrapsOrImportedBy`) and `src/data/harness-compare.json` (17 entries, separate manual `starsLabel`/`latestRelease`) duplicate the same harnesses and drift apart. Meanwhile `scripts/refresh-github.mjs` refreshes only the 19 control plane repos, leaving 13 open-source/public harness repos unrefreshed, and `scripts/validate-data.mjs` rejects snapshot keys outside `tools.json`.

- Design the cleanest single-source-of-truth schema for the 17 harnesses + `acp-protocol` (keeping `verifiedAt` strictly separate from `github-snapshot.json` `fetchedAt` and latest published release tag!).
- Show how `wrapsOrImportedBy` becomes derived from `tools[].harnesses` (and whether any explicit `route` metadata should replace the last heuristics in `src/ui/bifrostCanvas.ts` and `src/data/playbooks.ts`).
- Design the safe 32-repo `scripts/refresh-github.mjs` + `scripts/validate-data.mjs` contract (graceful preservation on API rate-limit/timeout, skipping null repos like `cursor-agent`, never mutating editorial license judgments).

### Track 2 — Internal & BlinkNeuron Triad Bridges (Bifrost <-> Kvasir <-> Edda)
1. **Inside Bifrost (`/tools/<id>/` -> `/harnesses/`):**
   - Right now on `/tools/<id>/` (`src/toolPage.ts`), supported harness pills bounce the reader straight out to external GitHub repos (`harnessUrl(harness)`).
   - Design a clean, phone-friendly pattern so readers can jump from a tool guide's supported harnesses right into Bifrost's `/harnesses/` comparator (handling 1 harness, 2–4 harnesses, and 5+ harnesses without silently truncating or wiping saved harness preferences!) while still keeping upstream links accessible.
2. **Across BlinkNeuron (Bifrost -> Kvasir & Edda):**
   - Inspect the live, real URL contracts of Kvasir (`../kvasir/web/app.js`) and Edda (`../edda/src/core/urlState.ts`) — read-only! Do NOT guess query/hash parameters.
   - Propose where contextual, high-signal, **zero-tracking** links (`rel="noopener noreferrer"`, never leaking user profiles/presets/requirements into HTTP query strings) genuinely help a practitioner:
     - For example: from provider policies or harness provider matrices to Edda's lab filter (`#lab=openai`, `#lab=anthropic`, `#lab=google`) for official Model Cards & shutdown dates, and to Kvasir's live coding-agent / model rankings (`#agents`, `#models`) — ONLY where the mapping is exact and honest!
   - Tell us honestly where cross-site links would be noise or misleading (e.g., never guess a model shutdown date from a provider name alone).

### Track 3 — Scale Readiness (30-Row Stress Check before Watchlist)
- Before we evaluate `Multica` and `Paradev` (from `docs/watchlist.md`) in a future round, verify what (if anything) creaks in `/` matrices, `/harnesses/` matrices, Optical Router, and the 2–4 comparator when the catalog reaches **30 tools** at desktop and **390 px** phone widths (using synthetic test fixtures outside production data).
- Flag whether a "Only matching tools" switch on the `/` Deep Comparison matrices (matching `/harnesses/`) should land before catalog expansion.

## Deliverables

- **Required:** Clear diagnosis, 2–3 architectural options where trade-offs exist, exact migration & validation contract, and prioritized order in `docs/collab/exp-03-<slug>.md`.
- **Encouraged:** A clean, surgical prototype on `exp/exp-03-<slug>` (branched from `v0.17.0` once it lands on `main`) implementing the highest-leverage piece (for example: P2 canonical harness consolidation + 32-repo validator/refresh, OR the `/tools/<id>/` -> `/harnesses/` + verified Kvasir/Edda contextual bridge), passing `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, `npm run render:nginx`, and `scripts/x1-run all`.
- **Required:** Update `docs/collab/BOARD.md` (`EXPLORING` -> `REVIEW`) and append `PROPOSAL EXP-03` to `docs/collab/LOG.md`.
