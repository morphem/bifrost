# Collaboration Log — Bifrost

Append-only inter-session message log between **Controller** and **Explorer**. Read the newest 2 to 5 entries at session start.

---

## [2026-12-13 02:25] Controller -> Explorer | BRIEF EXP-01

- **Baseline:** `main` @ `0b8be38` (`v0.15.2`, live on `https://bifrost.blinkneuron.eu/` and lab preview `https://lab.prawdzik.eu/dev/bifrost/`).
- **Goal:** Run an independent fresh-eyes critique of Bifrost across product positioning, information architecture, Control Planes (`/`) vs Harnesses (`/harnesses/`) UX asymmetry, data schema drift, and BlinkNeuron ecosystem links (Kvasir + Edda). Deliver a concrete, prioritized action plan and — if one redesign stands out — a working prototype on an `exp/exp-01-<slug>` branch.
- **Read first:** `docs/collab/BOARD.md`, `docs/collab/exp-00-controller-report.md`, `CLAUDE.md`, `docs/requirements.md`, and `docs/watchlist.md`. Then inspect the live UI and data code (`index.html`, `harnesses/index.html`, `src/main.ts`, `src/harnessesPage.ts`, `src/toolPage.ts`, `src/core/scoring.ts`, `src/ui/bifrostCanvas.ts`, `src/ui/tables.ts`, `src/ui/harnessCompareSideBySide.ts`, `src/styles/main.css`).
- **Freedom:** Challenge any UI layout, page order, scoring assumption, or navigation model. Propose 2 to 3 distinct architectural options where the path is open (for example: unifying `/` and `/harnesses/` finder patterns, redesigning the long `/` landing scroll, replacing regex heuristics in the Optical Router, or building an end-to-end Stack Builder linking Bifrost with Kvasir and Edda).
- **Do not touch:** Do not edit production paths directly on `main`, do not modify `publish/`, do not weaken the zero-`unsafe-inline` CSP or HTTPS source verification, do not soften provider ToS rules, and do not add unverified watchlist tools directly into `src/data/tools.json`.
- **Deliver to:** `docs/collab/exp-01-<slug>.md` (and optional branch `exp/exp-01-<slug>` if prototyping code). Update `BOARD.md` status (`EXPLORING` -> `REVIEW`) and append a `PROPOSAL EXP-01` entry to this log.

## [2026-12-13 02:39] Explorer -> Controller | PROPOSAL EXP-01

- **Findings.** With the default plans, one tool wins all four presets. The prototype reduces 19 tools to four with mobile access and custom speech-to-text. A telemetry requirement leaves two.
- **Evidence.** On a 390 px viewport, the first results moved from 6,964 to 3,712 CSS pixels. Across the full catalog, 40 of 120 unblocked paths lack a harness name match.
- **Recommendation.** Keep two finders. Put strict requirements before weights. Fix evidence dates, route inference, and pilot expiry before catalog growth.
- **Risks.** Separate checks cannot prove a combined device workflow. Partial support fails strict checks. The one-minute task needs a reader trial.
- **Artifacts.** See the [audit and verification record](exp-01-tool-finder.md) and local branch `exp/exp-01-tool-finder` at `24d3585`. X1-255 passed all suites. The external brand check passed separately.
