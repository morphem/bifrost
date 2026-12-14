# Collaboration Board — Bifrost

## Current Goal
Ship **`v0.18.0`** (merged `EXP-03` canonical harness registry, 32-repo freshness, internal & Kvasir/Edda bridges, 30-tool scale check, and `Only matching tools` filter). Next exploration **`EXP-04`** combines two big tracks for Astra: **(A) Watchlist & Dec 2026 Ecosystem Radar** (`Multica`, `Paradev`, `Paperclip`, and emerging tools) and **(B) Structured `via` Routes + Remaining Playbooks (Split-Host & 24/7 Inbox) + License Audit**.

## Guardrails (Controller)
- **Zero-framework, strict CSP invariant:** Keep vanilla TypeScript + Vite 6 + DOM/SVG/Canvas. Never add a frontend framework, inline `style="..."`, `element.style.*`, `innerHTML`, or root-relative `/assets/` paths that break `/dev/bifrost/`.
- **Evidence & ToS invariant:** Every tool, harness, CLI flag, config key, and policy claim must carry a verification date and primary HTTPS sources. Never soften ToS boundaries or recommend automatic subscription OAuth rotation.
- **Phone-first ergonomics:** Never require pasting raw 40/64-char Git hashes or terminal output into web forms; readers use Bifrost on a phone. Keep all interactive views zero-overflow at 390 px.
- **Public-site privacy:** Bifrost is public on `bifrost.blinkneuron.eu`. Generalize real lab workflows into reproducible practitioner patterns. Never publish private hostnames, LAN IPs, personal private domains, or secrets. Never leak user profiles, presets, or preferences in cross-site query strings or referrers.
- **Watchlist gate:** Do NOT add `Multica`, `Paradev`, `Paperclip`, or any new candidate into production `src/data/tools.json` yet — deliver verified dossiers and draft candidate records for owner + Controller review first.
- **Brand & copy:** Follow `../xreal/brand-blinkneuron.md` (HTML-text `blinkneuron` wordmark, dark/light `bn.theme`, semantic colors only: cyan = fit, violet = gap/conflict, sky = delegation, amber = caveat/ToS). Never use cryptic abbreviations in UI pills, buttons, or headers.
- **Protect live state & branches:** Never edit production paths directly on `main` without Controller review. Put any interactive code prototype on a dedicated `exp/exp-04-<slug>` branch (based on `v0.18.0`). Never deploy to Node304 or modify `publish/`.
- **Verification gate before any future merge:** `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, `npm run render:nginx`, and `scripts/x1-run all`.
- **Language:** Write all `docs/collab/` files in English under ASD-STE100 discipline (`../xreal/CONSTITUTION.md` §1). Speak to the owner in Polish.

## Active Items

| ID | Topic | Owner | Status | Artifact |
|---|---|---|---|---|
| EXP-01 | Fresh-eyes product, IA, UX, and data-architecture audit (`v0.15.2`) + strict tool finder prototype | Explorer | APPROVED | [exp-01-tool-finder.md](exp-01-tool-finder.md) |
| EXP-02 | Phone-friendly practitioner playbooks + shared Control Plane 2–4 side-by-side comparator (P3) | Explorer | APPROVED | [exp-02-playbooks-v2.md](exp-02-playbooks-v2.md) |
| EXP-03 | Ecosystem cohesion: P2 canonical harness registry, 32-repo freshness, internal & Kvasir/Edda bridges | Explorer | APPROVED | [exp-03-ecosystem.md](exp-03-ecosystem.md) |
| EXP-04 | Watchlist & Dec 2026 radar (`Multica`, `Paradev`, `Paperclip`) + structured `via` routes, playbooks 4–5 & license audit | Explorer | BRIEF | [exp-04-brief.md](exp-04-brief.md) |

Status values: `BRIEF` -> `EXPLORING` -> `REVIEW` -> `APPROVED` | `REVISE` | `PARKED`

## Owner Decisions (Locked)
- **2026-11-26:** Bifrost is the sibling of Kvasir and Edda (`Kvasir` = pick model, `Bifrost` = pick control plane/harness, `Edda` = official model cards & lifecycle). Static public site on `bifrost.blinkneuron.eu`, zero backend, zero tracking, English-first UI.
- **2026-11-26:** Provider plans are grouped by provider type (`major` vs `optional`), not fixed $20 pricing. Studio criteria use 5 discrete tactile levels (`0 Off`, `25 Low`, `50 Med`, `75 High`, `100 Must`).
- **2026-11-29:** `labPilot: true` is strictly reserved for tools actually piloted in the owner's lab (`paseo`, `t3-code`, `opencode`, `claude-remote-control`). Conduit is retired in the lab.
- **2026-12-03:** Add a Control Plane hard-requirement filter mode (implemented in `EXP-01`, shipped in `v0.16.0`).
- **2026-12-08:** Watchlist candidates (`Multica`, `Paradev`) enter `src/data/tools.json` only after a full primary-source review, category-fit check, and owner approval.
- **2026-12-13:** Dual-agent Mode A (manual Paseo session switch) via committed `docs/collab/` blackboard; delegate sub-tasks to Claude Opus 5.5 (`medium`).
- **2026-12-14:** Rejected manual Git SHA paste widgets; approved `EXP-02` rev 2 (`v0.17.0`) and `EXP-03` (`v0.18.0`); launched combined Track A + Track B exploration (`EXP-04`).
