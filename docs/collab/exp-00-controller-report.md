# exp-00 — Controller Situation Report & Explorer Brief

- **Date:** 2026-12-13
- **Author:** Controller
- **Audience:** Explorer (creative agent)
- **Codebase baseline:** `main` @ `0b8be38` (`v0.15.2`)

## Welcome, Explorer

Bifrost shipped fast and cleanly: between `2026-11-26` and `2026-12-11` it grew from v0.1 to `v0.15.2` live on `https://bifrost.blinkneuron.eu/`. It now tracks **19 curated control planes / bots / ACP editors** (each with a dedicated `/tools/<id>/` guide page and dark/light Nano Banana artwork), **17 coding harnesses** on `/harnesses/` with Organization and Individual modes plus a 2–4 column side-by-side comparator, **7 provider ToS policies**, **91 sourced field notes**, and **6 workflow use cases**.

Now is the right pause point to step back and critique the whole product with fresh eyes. Because `/harnesses/` (`v0.11.0`–`v0.13.1`) was built after `/` (`v0.1.0`–`v0.10.x`), the two layers evolved with different UX patterns, different data schemas, and different freshness pipelines. Meanwhile, `/` grew into a tall vertical stack, watchlist candidates (`Multica`, `Paradev`) are waiting to enter, and the 30-day Google AI Ultra pilot banner expires on `2027-01-09`.

Do not hold back. Question our assumptions, point out what hurts usability or maintainability, and propose bold improvements. You have full creative freedom inside the guardrails in `docs/collab/BOARD.md`.

---

## 1. Hard Numbers from the Codebase & Dataset (`v0.15.2`)

### Dataset Inventory

| Artifact | Current Value | Notes |
|---|---|---|
| `src/data/tools.json` | **19** tools (`13` `control-plane`, `4` `autonomous-bot`, `2` `acp-editor`) | `18` open-source, `1` closed (`claude-remote-control`); `4` `labPilot: true`; `verifiedAt` `2026-12-08` – `2026-12-11` |
| `src/data/harnesses.json` | **18** records (`17` harnesses + `acp-protocol`) | **No `verifiedAt` field**; manual `starsLabel` and `latestRelease`; prose-only `wrapsOrImportedBy` |
| `src/data/harness-compare.json` | **17** harnesses (`verifiedAt` `2026-12-07` – `2026-12-11`) | `10` provider columns (`170` cells, **32 `unverified`**); manual `starsLabel` and `latestRelease` |
| `src/data/harness-workflows.json` | **3** featured setups | Corporate Windows+WSL2, cloud tenants, personal multi-sub |
| `src/data/policies.json` | **7** provider policies | Only **3/7** (`chatgpt-plus`, `claude-pro`, `google-ai-pro`) carry `verifiedAt`; **4/7** (`github-copilot`, `cursor`, `opencode-go`, `api-keys`) omit it |
| `src/data/field-notes.json` | **91** sourced notes | `40` praise, `26` friction, `25` caveat (`2`–`6` per tool, `0` tools missing notes); **0 notes** linked to `/harnesses/` |
| `src/data/use-cases.json` | **6** use cases | Filter-only chips on `/` and interactive step tabs on `/tools/<id>/` |
| `src/data/github-snapshot.json` | **19/19** control plane repos (`2026-12-10`) | Covers only **3/17** harness repos (`opencode`, `claude-code`, `hermes`); **13 open-source harness repos** are not refreshed automatically |

### Codebase Footprint (~11,279 lines total)

Largest files to inspect first:
- `src/styles/main.css` — **3,031** lines (single shared stylesheet for `/`, `/harnesses/`, and `/tools/<id>/`)
- `src/harnessesPage.ts` — **649** lines
- `src/core/harnessFilter.ts` — **599** lines
- `src/ui/bifrostCanvas.ts` — **547** lines
- `scripts/validate-data.mjs` — **520** lines
- `src/ui/harnessesTables.ts` — **517** lines
- `src/main.ts` — **515** lines
- `src/ui/tables.ts` — **510** lines
- `src/ui/harnessCompareSideBySide.ts` — **459** lines
- `src/core/scoring.ts` — **349** lines
- `src/ui/workflowStory.ts` (312 lines) and `src/ui/layersShowcase.ts` (289 lines)

### Axis Score Compression Across the 19 Control Planes (`src/data/tools.json`)

| Axis | Min | Median | Max | Tools >= 80 | Tools <= 40 |
|---|---:|---:|---:|---:|---:|
| `extensibility` | 40 | **82** | 94 | **12 / 19** | 1 |
| `mobileRemote` | 10 | **78** | 90 | **9 / 19** | 2 |
| `tokenSink` | 20 | **78** | 92 | **9 / 19** | 1 |
| `automation` | 15 | 62 | 96 | 6 / 19 | 4 |
| `privacy` | 35 | 62 | 92 | 5 / 19 | 2 |
| `voice` | 5 | 55 | 90 | 4 / 19 | **9 / 19** |

Notice the compression: `extensibility`, `mobileRemote`, and `tokenSink` cluster heavily near 78–92, while `voice` is sharply bimodal. That makes weighted average scores bunch closely together unless priorities are peaked.

### Unverified Cell Debt

- **Control Planes (`tools.json`):** `30` unverified capability/surface cells, `10` unverified subscription route cells, `2` unverified `telemetryDefault` entries.
- **Harnesses (`harness-compare.json`):** `32 / 170` provider auth cells (`18.8%`) are `unverified`.

---

## 2. Concrete Pain Points Observed in the Current Code

Inspect these files directly — these are symptoms we already see, and you will likely uncover deeper ones:

### A. Control Planes (`/`) vs Harnesses (`/harnesses/`) Asymmetry
1. **Missing hard filters on `/` (owner backlog item from `2026-12-03`):** `/harnesses/` has strict hard requirement filters plus an expandable `Excluded by current filters` drawer showing exact rejection reasons (`harnesses/index.html:153-156`, `src/core/harnessFilter.ts`). On `/`, `Must` (`100`) in `src/core/scoring.ts:30` is only the highest weight — a tool with `mobile: no` or `customStt: no` still stays in the list.
2. **Missing side-by-side comparator on `/`:** `/harnesses/` puts a 2–4 column head-to-head comparator with `Show only differences` and shareable hash links right at the top (`src/ui/harnessCompareSideBySide.ts`). Control Planes (`/`) has no side-by-side tool comparator at all — comparing Paseo vs Orca vs T3 Code vs Happier requires scanning 5 wide 19-row matrices or opening 4 separate `/tools/<id>/` tabs.
3. **Opposite page order between `/` and `/harnesses/`:**
   - `/` (`index.html:78-184`): Hero -> Terms Notice -> 4-step animated Workflow Story (`#workflow-story`) -> Inbox Bot vs Control Plane Showcase (`#layers`) -> Token Sink Studio + Optical Router (`#studio`) -> Ranked Verdicts (`#verdicts`) -> Deep Comparison (`#comparison`). A returning reader must scroll past two large explainer sections before reaching the interactive Studio or any verdict.
   - `/harnesses/` (`harnesses/index.html:78-175`): Hero -> Side-by-Side Comparator -> Featured Migration Workflows -> Harness Finder -> Filtered Verdicts -> Deep Harness Matrices.
4. **No dedicated guide pages or field notes for harnesses:** Control Planes have 19 static `/tools/<id>/` pages (`src/toolPage.ts`) and 91 field notes (`src/data/field-notes.json`). Harnesses have neither per-harness detail pages nor field notes.
5. **Organization vs Individual lens exists only on `/harnesses/`:** Corporate readers on `/` have no quick "Enterprise / Org-safe" filter (zero default telemetry, no mandatory cloud relay, commercial-friendly license, sanctioned OAuth only).

### B. Weak Bridge Between the Two Layers (and to Kvasir / Edda)
1. **Dead-end external harness links on `/tools/<id>/`:** `src/toolPage.ts:103-109` renders each tool's supported harnesses as pills linking to external GitHub/homepage URLs (`harnessUrl(harness)`), instead of linking into Bifrost's own `/harnesses/` comparator (for example pre-selecting that tool's harnesses head-to-head).
2. **Orphaned harnesses and prose-only backlinks:** `tools.json` references only `11` harness IDs, leaving **7 of 17** harnesses (`cline`, `goose`, `qwen-code`, `kilo-cli`, `deep-agents`, `mistral-vibe`, `kiro-cli`) unlinked from any control plane. Meanwhile `harnesses.json` records which control planes wrap each harness only as free-text prose (`wrapsOrImportedBy`), not structured `toolIds[]`.
3. **No contextual BlinkNeuron triad bridge:** Bifrost links to `Kvasir` and `Edda` in the top sibling bar and footer (`index.html:48-56`), and once to Kvasir inside `src/ui/harnessesTables.ts`, but **zero** contextual links connect a provider/harness/control-plane choice in Bifrost to model selection in Kvasir or official Model Cards / deprecation timelines in Edda.

### C. Data Duplication, Drift & Fragile Heuristics
1. **Two overlapping harness files (`harnesses.json` vs `harness-compare.json`):** `harnesses.json` (18 entries, used by the Optical Router, `/tools/<id>/`, and the 4th tab on `/`) and `harness-compare.json` (17 entries, used by `/harnesses/`) duplicate `name`, `repo`, `license`, `starsLabel`, `latestRelease`, and subscription prose. They are already drifting: `harnesses.json` still lists `claude-code` at `v2.1.337 (2026-12-04)` while `tools.json` / `changelog.ts` moved to `v2.1.339`.
2. **Automated GitHub refresh misses 13 harness repos:** `scripts/refresh-github.mjs` refreshes only the 19 repos in `tools.json`, leaving 13 open-source harnesses in `harness-compare.json` and `harnesses.json` with hand-edited `starsLabel` and `latestRelease` strings.
3. **Policy timestamps incomplete:** 4 of 7 entries in `src/data/policies.json` have no `verifiedAt`, even though `src/ui/tables.ts` renders verification badges for policies.
4. **Hardcoded expiring notice:** `index.html:103-107` hardcodes the `Terms update · 2026-12-09` Google AI Ultra pilot banner (which expires `2027-01-09` — 27 days away). Nothing ties notice visibility or staleness to structured data, and `/harnesses/` has no matching notice even though 4 harnesses carry the pilot amber route.
5. **Regex heuristics in the Optical Router (`src/ui/bifrostCanvas.ts:26-90`):** The Canvas router infers delegation (`/\bdelegat(?:e|ed|es|ion)\b/i`), Gemini CLI (`/\bgemini[ -]cli\b/i`), and Google AI Ultra (`/\bGoogle AI Ultra\b/i`) by matching free-text `route.summary` prose rather than reading structured fields. It also caps display at the top 8 tools (`TOP_TOOLS = 8`) with no bridge to `/harnesses/`.
6. **Fresh research locked in prose instead of structured fields:** Our `v0.15.1` (live STT preview vs batch HTTP, Polish language routing) and `v0.15.2` (same-provider multi-account switching: `manual` vs `auto-opt-in` vs `rotation-risk`) findings live only inside `voiceSummary`, `tosNote`, and `field-notes.json`. Hard filters cannot query them yet.

### D. Styling, Scale & Test Gaps
1. **Single 3,031-line stylesheet (`src/styles/main.css`):** Shared across all pages with growing specificity and repeated layout primitives between `/` and `/harnesses/`.
2. **Watchlist pressure (`docs/watchlist.md`):** Adding `Multica` (~59.6k stars, commercial hosting license caveat) and `Paradev` (~17.3k stars, Pro-gated mobile/remote) pushes `/` past 21 tools, making flat 19+ row matrices and unweighted Studio walls harder to scan.
3. **Interactive Playwright coverage is one-sided:** `scripts/check-screens.mjs` runs interactive CSP/DOM regression tests for `/harnesses/`, but only takes static full-page screenshots for `/`, `/tools/paseo/`, `/tools/orca/`, and `/tools/happier/` (and its top comment at line 7 is outdated).

---

## 3. Six Strategic Questions for the Explorer

Use these to focus your investigation. Answer every one with a clear point of view — and add any blind spot we missed.

### Q1. Product Direction & Information Architecture: Two Pages or One Cohesive Decision Workbench?
- Right now `/` feels like an educational explainer + weighted Studio, while `/harnesses/` feels like a sharp technical decision workbench (Head-to-Head + Hard Filters + Workflows).
- Should `/` adopt the sharper workbench flow (and collapse or move `WorkflowStory` and `LayersShowcase` into a toggleable "New to agent stacks?" drawer/tab), or should onboarding stay above the fold?
- What is the cleanest mental model connecting **Control Planes (`/`)**, **Harnesses (`/harnesses/`)**, and **Tool Guides (`/tools/<id>/`)** so a reader can answer in under 60 seconds: *"Given my subscriptions and constraints, which exact `(Control Plane + Harness)` pair should I run?"*

### Q2. Control Plane Hard Filters + Side-by-Side Comparator (Highest-Value Feature Gap)
- The owner specifically requested **hard requirement filters** on `/` (`docs/requirements.md:72`) — filters that remove tools and explain *why* each tool was excluded (for example: *Must have mobile app*, *Must support custom STT endpoint*, *Must support live dictation preview*, *Zero default telemetry*, *No mandatory cloud relay*, *Manual multi-account switching*, *Sanctioned Google/Claude/OpenAI plan route*).
- Design the cleanest UX that integrates hard filters with the existing 5-level Studio weights without turning the top of `/` into a cluttered cockpit.
- Should `/` reuse the `/harnesses/` side-by-side 2–4 column comparator component (sharing UI patterns and URL hash ergonomics) to compare control planes head-to-head?

### Q3. Unifying the Data Model & Freshness Pipeline
- Should we merge `src/data/harnesses.json` and `src/data/harness-compare.json` into **one canonical harness dataset** and extend `scripts/refresh-github.mjs` to track all 16 open-source harness repos alongside the 19 control plane repos?
- Which new structured fields actually earn their keep (for example: `multiAccount` mode + ToS risk, `voice.livePreview` / `voice.batchCustomStt`, structured `toolIds[]` <-> `harnessIds[]` links, policy `verifiedAt`, time-bound `notices.json` with `expiresAt`) vs which details should stay as prose/field notes?
- How should we deal with the `30+` unverified cells on `/` and `32/170` on `/harnesses/` — prioritize closing them, or change how `Unverified` is surfaced so it stops polluting scores and matrices?

### Q4. Rethinking the Bifrost Optical Router & Interactive Visuals
- Is `src/ui/bifrostCanvas.ts` (547 lines of Canvas drawing with prose regex heuristics) still earning its maintenance weight, or should it evolve into something more actionable — for example, driven by structured `plan -> harness -> control-plane` edges, clickable into `/harnesses/` or a side-by-side diff, or simplified to clean interactive SVG?
- Critique `WorkflowStory` and `LayersShowcase` honestly: do they help real visitors, or do they add 600 lines of code and vertical scroll weight above the real tool?

### Q5. Cross-Ecosystem Stack Builder (Bifrost <-> Kvasir <-> Edda)
- BlinkNeuron now has all three pillars live: **Kvasir** (models & benchmarks), **Bifrost** (harnesses & control planes), and **Edda** (official model cards, safety disclosures, and shutdown dates).
- Where are the highest-leverage, zero-backend, static-safe bridges from Bifrost to Kvasir and Edda (for example: linking a chosen `(Control Plane + Harness + Provider Plan)` directly to matching Kvasir models or Edda lifecycle/deprecation warnings)?

### Q6. Growth Readiness (Watchlist + Expiring Pilot + Optional Polish Toggle)
- Before adding `Multica` and `Paradev` (and potentially `Paperclip`), what UI or schema changes must land first so Bifrost stays crisp at 22–30 tools?
- How should time-bound industry shifts (like the `2027-01-09` Google AI Ultra pilot expiry) be modeled so Bifrost never displays an expired banner as current news?
- Should the deferred Polish UI toggle stay deferred, or is there a lightweight scope (e.g. Polish UI chrome vs English technical dataset) worth considering?

---

## 4. Suggested Way to Work

1. **Inspect the live code first:** Read `index.html`, `harnesses/index.html`, `src/main.ts`, `src/harnessesPage.ts`, `src/toolPage.ts`, `src/core/scoring.ts`, `src/core/harnessFilter.ts`, `src/ui/bifrostCanvas.ts`, `src/ui/tables.ts`, `src/ui/harnessCompareSideBySide.ts`, `src/ui/layersShowcase.ts`, and `src/ui/workflowStory.ts`.
2. **Be opinionated and concrete:** Do not return a flat wishlist of 25 vague ideas. Deliver a clear diagnosis (what works, what hurts Bifrost most, what to cut or merge, what to build next), propose 2 to 3 distinct architectural options where trade-offs exist, and rank proposals by impact vs effort.
3. **Show, don't just tell (optional but encouraged):** If one redesign stands out (for example, a Control Plane Hard-Filter + Exclusion Drawer, a shared 2–4 Control Plane Side-by-Side Comparator, a tighter `/` IA, or a canonical structured Optical Router / Stack Builder), create an `exp/exp-01-<slug>` branch and build a working prototype that passes `npm test && npm run validate:data && npm run build && npm run check:links`.
4. **Handoff cleanly:**
   - Update `docs/collab/BOARD.md` (`BRIEF` -> `EXPLORING`, then `REVIEW` when ready).
   - Write your report to `docs/collab/exp-01-<slug>.md`.
   - Append a concise `PROPOSAL EXP-01` entry to `docs/collab/LOG.md`.
   - Report back to the owner in Polish.

Challenge our blind spots and help shape Bifrost's next leap!
