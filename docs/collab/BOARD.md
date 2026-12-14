# Collaboration Board — Bifrost

## Current Goal
Controller is shipping **`v0.16.1`** to fix the `use-cases.json` and `harness-workflows.json` data/preset defects found in `EXP-02`. Explorer (Astra) revises **`EXP-02`** (`REVISE`): replace the manual Git SHA paste form with phone-friendly, practical practitioner playbooks (2–3 core setups) and design the **Control Plane 2–4 Side-by-Side Comparator (P3)** for desktop and 390 px mobile.

## Guardrails (Controller)
- **Zero-framework, strict CSP invariant:** Keep vanilla TypeScript + Vite 6 + DOM/SVG/Canvas. Never add a frontend framework, inline `style="..."`, `element.style.*`, `innerHTML`, or root-relative `/assets/` paths that break `/dev/bifrost/`.
- **Evidence & ToS invariant:** Every tool, harness, CLI flag, config key, and policy claim must carry a verification date and primary HTTPS sources. Never soften ToS boundaries or recommend automatic subscription OAuth rotation.
- **Phone-first ergonomics:** Never require pasting raw 40/64-char Git hashes or terminal output into web forms; readers use Bifrost on a phone.
- **Public-site privacy:** Bifrost is public on `bifrost.blinkneuron.eu`. Generalize real lab workflows into reproducible practitioner patterns. Never publish private hostnames, LAN IPs, personal private domains, or secrets.
- **Brand & copy:** Follow `../xreal/brand-blinkneuron.md` (HTML-text `blinkneuron` wordmark, dark/light `bn.theme`, semantic colors only: cyan = fit, violet = gap/conflict, sky = delegation, amber = caveat/ToS). Never use cryptic abbreviations in UI pills, buttons, or headers.
- **Protect live state & branches:** Never edit production paths directly on `main` without Controller review. Put any interactive code prototype on a dedicated `exp/exp-02-<slug>` branch (rebased onto `v0.16.1`). Never deploy to Node304 or modify `publish/`.
- **Verification gate before any future merge:** `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, `npm run render:nginx`, and `scripts/x1-run all`.
- **Language:** Write all `docs/collab/` files in English under ASD-STE100 discipline (`../xreal/CONSTITUTION.md` §1). Speak to the owner in Polish.

## Active Items

| ID | Topic | Owner | Status | Artifact |
|---|---|---|---|---|
| EXP-01 | Fresh-eyes product, IA, UX, and data-architecture audit (`v0.15.2`) + strict tool finder prototype | Explorer | APPROVED | [exp-01-tool-finder.md](exp-01-tool-finder.md) |
| EXP-02 | Phone-friendly practitioner playbooks + Control Plane 2–4 side-by-side comparator (P3) design | Explorer | REVISE | [exp-02-playbooks.md](exp-02-playbooks.md) |

Status values: `BRIEF` -> `EXPLORING` -> `REVIEW` -> `APPROVED` | `REVISE` | `PARKED`

## Owner Decisions (Locked)
- **2026-11-26:** Bifrost is the sibling of Kvasir and Edda (`Kvasir` = pick model, `Bifrost` = pick control plane/harness, `Edda` = official model cards & lifecycle). Static public site on `bifrost.blinkneuron.eu`, zero backend, zero tracking, English-first UI.
- **2026-11-26:** Provider plans are grouped by provider type (`major` vs `optional`), not fixed $20 pricing. Studio criteria use 5 discrete tactile levels (`0 Off`, `25 Low`, `50 Med`, `75 High`, `100 Must`).
- **2026-11-29:** `labPilot: true` is strictly reserved for tools actually piloted in the owner's lab (`paseo`, `t3-code`, `opencode`, `claude-remote-control`). Conduit is retired in the lab.
- **2026-12-03:** Add a Control Plane hard-requirement filter mode (implemented in `EXP-01`, shipped in `v0.16.0`).
- **2026-12-08:** Watchlist candidates (`Multica`, `Paradev`) enter `src/data/tools.json` only after a full primary-source review, category-fit check, and owner approval.
- **2026-12-13:** Dual-agent Mode A (manual Paseo session switch) via committed `docs/collab/` blackboard; delegate sub-tasks to Claude Opus 5.5 (`medium`).
- **2026-12-14:** Rejected manual Git SHA paste widgets in Bifrost (phone-first ergonomics). Keep Option C contextual playbooks, fix existing scenario/preset bugs in `v0.16.1`, and send `EXP-02` back (`REVISE`) for practical phone-friendly playbooks + Control Plane 2–4 side-by-side comparator design.
