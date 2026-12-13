# Collaboration Board — Bifrost

## Current Goal
Pause after rapid releases (`v0.11.0`–`v0.15.2`, Harnesses layer, side-by-side harness comparator, Google AI Ultra pilot, voice/STT and multi-account audits). Run an independent Explorer fresh-eyes review of product direction, information architecture, cross-layer unity (`/` Control Planes vs `/harnesses/` vs `/tools/<id>/`), data schema drift, and the highest-leverage next redesign before adding watchlist tools (`Multica`, `Paradev`).

## Guardrails (Controller)
- **Zero-framework, strict CSP invariant:** Keep vanilla TypeScript + Vite 6 + DOM/SVG/Canvas. Never add a frontend framework, inline `style="..."`, `element.style.*`, `innerHTML`, or root-relative `/assets/` paths that break `/dev/bifrost/`.
- **Evidence invariant:** Every tool, harness, and policy claim must carry a verification date and primary HTTPS sources. Do not fabricate or soften ToS boundaries.
- **Brand & copy:** Follow `../xreal/brand-blinkneuron.md` (HTML-text `blinkneuron` wordmark, dark/light `bn.theme`, semantic colors only: cyan = fit, violet = gap/conflict, sky = delegation, amber = caveat/ToS). Never use cryptic abbreviations in UI pills, buttons, or headers.
- **Protect live state & branches:** Never edit production paths directly on `main` without Controller review. Put any interactive code prototype on a dedicated `exp/exp-01-<slug>` branch. Never deploy to Node304 or modify `publish/`.
- **Verification gate before any future merge:** `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, `npm run render:nginx`, and `scripts/x1-run all`.
- **Language:** Write all `docs/collab/` files in English under ASD-STE100 discipline (`../xreal/CONSTITUTION.md` §1). Speak to the owner in Polish.

## Active Items

| ID | Topic | Owner | Status | Artifact |
|---|---|---|---|---|
| EXP-01 | Fresh-eyes product, IA, UX, and data-architecture audit of Bifrost (`v0.15.2`) + next-frontier proposals & optional prototype | Explorer | BRIEF | [exp-00-controller-report.md](exp-00-controller-report.md) |

Status values: `BRIEF` -> `EXPLORING` -> `REVIEW` -> `APPROVED` | `REVISE` | `PARKED`

## Owner Decisions (Locked)
- **2026-11-26:** Bifrost is the sibling of Kvasir and Edda (`Kvasir` = pick model, `Bifrost` = pick control plane/harness, `Edda` = official model cards & lifecycle). Static public site on `bifrost.blinkneuron.eu`, zero backend, zero tracking, English-first UI.
- **2026-11-26:** Provider plans are grouped by provider type (`major` vs `optional`), not fixed $20 pricing. Studio criteria use 5 discrete tactile levels (`0 Off`, `25 Low`, `50 Med`, `75 High`, `100 Must`).
- **2026-11-29:** `labPilot: true` is strictly reserved for tools actually piloted in the owner's lab (`paseo`, `t3-code`, `opencode`, `claude-remote-control`). Conduit is retired in the lab.
- **2026-12-03:** Backlog priority — add a Control Plane **hard-requirement filter** mode (removing non-matching tools with explicit exclusion reasons, not only weighting them).
- **2026-12-08:** Watchlist candidates (`Multica`, `Paradev`) enter `src/data/tools.json` only after a full primary-source review, category-fit check, and owner approval.
- **2026-12-13:** Dual-agent Mode A (manual Paseo session switch) via committed `docs/collab/` blackboard.
