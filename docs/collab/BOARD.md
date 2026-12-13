# Collaboration Board — Bifrost

## Current Goal
Integrate `EXP-01` (P1 strict tool requirements + cleaner `/` order) together with P0 trust/data-integrity fixes into `v0.16.0`, while Explorer investigates **`EXP-02`**: expanding Bifrost's Control Planes and Harnesses layers with **real-world practitioner playbooks** (how to actually combine subscriptions, control planes, harnesses, voice/STT, dual-agent sessions, and split hosts in daily work) plus creative proposals for what comes next (connecting with P2/P3).

## Guardrails (Controller)
- **Zero-framework, strict CSP invariant:** Keep vanilla TypeScript + Vite 6 + DOM/SVG/Canvas. Never add a frontend framework, inline `style="..."`, `element.style.*`, `innerHTML`, or root-relative `/assets/` paths that break `/dev/bifrost/`.
- **Evidence & ToS invariant:** Every tool, harness, CLI flag, config key, and policy claim must carry a verification date and primary HTTPS sources. Never soften ToS boundaries or recommend automatic subscription OAuth rotation.
- **Public-site privacy:** Bifrost is public on `bifrost.blinkneuron.eu`. Generalize real lab workflows into reproducible practitioner patterns. Never publish private hostnames, LAN IPs, personal private domains, or secrets.
- **Brand & copy:** Follow `../xreal/brand-blinkneuron.md` (HTML-text `blinkneuron` wordmark, dark/light `bn.theme`, semantic colors only: cyan = fit, violet = gap/conflict, sky = delegation, amber = caveat/ToS). Never use cryptic abbreviations in UI pills, buttons, or headers.
- **Protect live state & branches:** Never edit production paths directly on `main` without Controller review. Put any interactive code prototype on a dedicated `exp/exp-02-<slug>` branch. Never deploy to Node304 or modify `publish/`.
- **Verification gate before any future merge:** `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, `npm run render:nginx`, and `scripts/x1-run all`.
- **Language:** Write all `docs/collab/` files in English under ASD-STE100 discipline (`../xreal/CONSTITUTION.md` §1). Speak to the owner in Polish.

## Active Items

| ID | Topic | Owner | Status | Artifact |
|---|---|---|---|---|
| EXP-01 | Fresh-eyes product, IA, UX, and data-architecture audit (`v0.15.2`) + strict tool finder prototype | Explorer | APPROVED | [exp-01-tool-finder.md](exp-01-tool-finder.md) |
| EXP-02 | Real-world practitioner playbooks & expansion ideas across Control Planes + Harnesses | Explorer | BRIEF | [exp-02-brief.md](exp-02-brief.md) |

Status values: `BRIEF` -> `EXPLORING` -> `REVIEW` -> `APPROVED` | `REVISE` | `PARKED`

## Owner Decisions (Locked)
- **2026-11-26:** Bifrost is the sibling of Kvasir and Edda (`Kvasir` = pick model, `Bifrost` = pick control plane/harness, `Edda` = official model cards & lifecycle). Static public site on `bifrost.blinkneuron.eu`, zero backend, zero tracking, English-first UI.
- **2026-11-26:** Provider plans are grouped by provider type (`major` vs `optional`), not fixed $20 pricing. Studio criteria use 5 discrete tactile levels (`0 Off`, `25 Low`, `50 Med`, `75 High`, `100 Must`).
- **2026-11-29:** `labPilot: true` is strictly reserved for tools actually piloted in the owner's lab (`paseo`, `t3-code`, `opencode`, `claude-remote-control`). Conduit is retired in the lab.
- **2026-12-03:** Add a Control Plane hard-requirement filter mode (implemented in `EXP-01` and approved on `2026-12-13`).
- **2026-12-08:** Watchlist candidates (`Multica`, `Paradev`) enter `src/data/tools.json` only after a full primary-source review, category-fit check, and owner approval.
- **2026-12-13:** Dual-agent Mode A (manual Paseo session switch) via committed `docs/collab/` blackboard.
- **2026-12-13:** Approved `EXP-01` (`APPROVE`), merging P1 (`exp/exp-01-tool-finder`) and shipping P0 trust/data/expiry fixes together as `v0.16.0`; next exploration (`EXP-02`) focuses on real-world practitioner playbooks and expanding the Control Planes + Harnesses experience.
