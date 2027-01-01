# Bifrost

Bifrost is a static interactive website for `bifrost.blinkneuron.eu`. It compares AI agent control planes, autonomous bots, and ACP-capable editors/harnesses against the reader's owned AI subscriptions and workflow priorities. It is the sibling of Kvasir (`kvasir.blinkneuron.eu`): Kvasir picks the model; Bifrost picks the control plane.

Stack: Vite 6, TypeScript 5, vanilla DOM/SVG/Canvas (zero frontend framework, zero backend, zero tracking), served in production by a read-only non-root (`99:100`) `nginx:1.30.8-alpine` container behind SWAG on Unraid. Preferences persist in browser `localStorage` (`bn.theme`, `bifrost.profile`) and shareable URL fragments (`#...`) so preferences never enter HTTP requests. Lab static preview serves `publish/` at `https://lab.prawdzik.eu/dev/bifrost/`.

## Language and brand

- Write code, comments, documentation, and commit messages in English under ASD-STE100 discipline (`../xreal/CONSTITUTION.md` §1).
- UI copy is English first (owner-approved on 2026-11-26, matching Kvasir). Polish toggle is deferred.
- Never use cryptic abbreviations in UI pills, buttons, or table headers (write `Conditional`, `Unverified`, `Supported`, `Unavailable`, `Desktop`, `Terminal`, `Mobile`, `Hosting` — never `Cond`, `Unv`, `Desk`, `Term`, `Mob`, `Host`).
- Talk to the owner in Polish.
- Follow `../xreal/brand-blinkneuron.md`: wordmark set as HTML text (`blinkneuron`), no symbol/logo, dark and light themes sharing `bn.theme`, semantic colors only (cyan = fit, violet = gap/conflict, sky = delegation, amber = caveat/ToS).

## The one invariant that must never break

**Every tool claim carries a verification date and primary HTTPS sources, and the production bundle passes strict zero-`unsafe-inline` CSP.** Guarded by `npm test`, `npm run validate:data`, `npm run check:links`, and `npm run render:nginx` (which hashes the single `#theme-init` pre-paint script into `nginx.generated.conf`). Never add inline `style="..."`, `element.style.*`, `innerHTML`, or root-relative `/assets/` paths that break `/dev/bifrost/`.

## Domain notes

- **v0.16.0:** The home finder applies strict requirements before scoring and shows why each excluded tool failed. Shared profiles retain the selected requirements.
- **v0.16.1:** A tool guide shows the route of that tool for each plan of a use case (`useCasePlanRoutes`). Harness guide path cards show the named harnesses that their preset excludes. Keep presets strict: never change a capability flag to make a guide match its preset. Every use case and harness guide carries `verifiedAt`.
- **v0.17.0:** The Paseo guide has three phone playbooks (`#split-review`, `#split-providers`, `#polish-dictation`), and `/` compares two to four control planes side by side (`src/ui/comparison.ts`, `#cmp=...`). A comparison cell shows `Supported · Check terms` and the terms note only when the route tone is `amber` or `violet`. A `cyan` route keeps its note inside the `Sign-in route` details. `orca / claude-pro` is `amber` (stored and swapped Claude.ai OAuth credentials).
- **v0.18.0:** `src/data/harnesses.json` is the only harness registry (17 harnesses and the ACP protocol reference); `Listed by` comes from `tools[].harnesses`. GitHub refresh and validation cover 32 repositories. Tool guides open the bounded harness picker (`src/ui/harnessBridge.ts`) and link to Kvasir and Edda. `scripts/check-scale.mjs` tests 30 tools.
- **v0.18.1:** The home and Harnesses pages use the BlinkNeuron EXP-04 title, a separate art band, and a myth tooltip that opens on focus. The shared changelog scrolls the release notes between fixed controls.
- **v0.19.0:** Every tool in `src/data/tools.json` records `modelCatalog` (`pass-through`, `dynamic-host`, `remote-manifest`, `dynamic-bundled-sdk`, or `hardcoded`), its semantic tone (`cyan`, `amber`, or `violet`), its release-day workaround, an independent `verifiedAt` date, and a primary HTTPS `sourceUrl` also listed in `sources[]`. Shown as the sortable `New models` column in `Capabilities & Surfaces`, `New model updates` under `Sessions and models` in the side-by-side comparator, and on every tool guide.
- **v0.20.0:** Added `Multica` and `Paradev` to `src/data/tools.json` (21 tools, 100 field notes) and `Amp` and `fx` to `src/data/harnesses.json` (19 comparable harnesses + ACP protocol), refreshed all existing tools, harnesses, policies, and harness license labels to 2027-01-01 primary sources, and added multi-page prerelease pagination in `scripts/refresh-github.mjs` across 35 product repositories.
- **Pilot dates:** `src/data/notices.json` lists pilot-only routes and their verification sources. Both finders use inclusive UTC calendar dates. After the last day, pilot-only routes become unverified. Independent unmodified Antigravity routes keep their recorded status.
- **Categories:** `control-plane` (15 tools), `autonomous-bot` (4 tools), `acp-editor` (2 tools) = 21 curated tools in `src/data/tools.json`, plus 20 entries in `src/data/harnesses.json` (19 comparable harnesses and the ACP protocol reference), 7 provider ToS policies in `src/data/policies.json`, 100 sourced field notes in `src/data/field-notes.json`, and 7 use cases in `src/data/use-cases.json`.
- **Lab pilot honesty:** `labPilot: true` is reserved strictly for tools piloted or run in the owner's lab (Paseo, T3 Code, OpenCode, Claude Code Remote Control), backed by `../lab/docs/handoff-paseo-2026-11-25.md` and `../lab/docs/handoff-t3-pilot.md`. Conduit was retired in the lab on 2026-11-29 (`../xreal/infra/conduit-retirement.md`).
- **Provider ToS boundaries:** ChatGPT Plus ("Sign in with ChatGPT") is open for eligible tools; Claude Pro/Max permits the unmodified `claude` binary; Google AI Pro (`agy`): since the 2026-12-01 terms change, the unmodified `agy` is permitted through ACP, in headless mode (`agy -p`), and as a tool or subagent from another harness; Antigravity OAuth tokens inside third-party software, a modified runtime, a raw model proxy, and shared accounts are forbidden (`https://antigravity.google/terms`, `https://antigravity.google/docs/faq`). On 2026-12-02 Google confirmed in `google-antigravity/antigravity-cli#2065` that the new terms supersede earlier guidance: one user may run parallel unmodified `agy acp` workers from a coordinating agent, on one personal quota.
- **Deploy exception to §5 single-domain rule:** Lives on `blinkneuron.eu` (`deploy/bifrost.blinkneuron.eu.conf` in SWAG `site-confs/` + `EXTRA_DOMAINS`), public without Authelia, stateless container (no `/data` mount), host port `8692` → container `8080`.
- **GitHub freshness:** `npm run refresh:github` updates `src/data/github-snapshot.json` via GitHub REST API for the 35 distinct tool and harness repositories and preserves checked-in entries on timeout or error. Skip protocol records and null repositories. Keep `verifiedAt` separate from `fetchedAt` and release publication dates. Use `npm run refresh:github -- --missing` to fetch only new entries.

## Behavioural guidelines (Andrej Karpathy skills)

1. **Think before coding** — state assumptions and surface trade-offs before changing code.
2. **Simplicity first** — minimum code that solves the problem; no frameworks or speculative abstractions.
3. **Surgical changes** — touch only what the task needs; match existing style.
4. **Goal-driven execution** — run `npm test`, `npm run validate:data`, `npm run build`, `npm run check:links`, and `npm run render:nginx` before calling work done.

## Heavy checks run on X1-255

Follow `../xreal/CONSTITUTION.md` ("Heavy work runs on X1-255"). Run tests, builds, and browser screen checks with `scripts/x1-run` (copied from `../xreal/tools/x1-run`; it lives in `scripts/` because the root `tools/` holds generated pages). `scripts/check-screens.mjs` applies the production CSP from `nginx.generated.conf` and saves screenshots of `/`, `/harnesses/`, `/tools/paseo/`, `/tools/orca/`, and `/tools/happier/` in dark, light, and 390 px views. GitHub CI (`ci.yml` validate and the `docker-publish.yml` image build) runs on the self-hosted runner `[self-hosted, x1-255]` (`ci-runner@bifrost.service`). A pull request from a fork runs on `ubuntu-latest`, and external contributors need approval. When X1-255 is off, set the repository variable `BIFROST_CI_RUNNER=github` or start the workflow with `runner=github`.

## Repo commands

```bash
npm install                # install Vite + TypeScript
npm run dev                # Vite dev server on LAN (--host)
npm test                   # node:test suite (scoring, URL fragment state, data invariants)
npm run validate:data      # strict schema + HTTPS source validation on src/data/
npm run build              # tsc --noEmit + vite build -> dist/
npm run check:links        # verify relative assets at / and /dev/bifrost/ + no inline handlers/styles
npm run render:nginx       # compute SHA-256 CSP hash of #theme-init -> nginx.generated.conf
npm run build:preview      # build dist/ and mirror cleanly into publish/ for lab /dev/bifrost/
npm run refresh:github     # refresh src/data/github-snapshot.json from GitHub REST API
scripts/x1-run all         # run test, data, build, scale and screen suites on X1-255 (working tree as is)
./deploy/install-unraid.sh --template  # copy Unraid template + SWAG site-conf and update container
```

## Architecture in one breath

| Path | Responsibility |
|---|---|
| `src/core/` | Pure TypeScript types (`types.ts`), weighted fit + ToS scoring (`scoring.ts`), fragment state codec (`urlState.ts`), and harness profile filtering (`harnessFilter.ts`). |
| `src/data/` | Curated verified dataset (`tools.json`, `github-snapshot.json`, `harnesses.json`, `policies.json`, `field-notes.json`, `use-cases.json`, typed exports in `index.ts`) and the release notes (`changelog.ts`). |
| `src/assets/` | Forty-four Nano Banana WebP hardware-macro visuals (`bifrost-bridge-hero.webp`, `bifrost-bridge-hero-light.webp`, 21 dark `tool-*.webp` renders, and 21 light `tool-*-light.webp` renders), content-hashed by Vite and mirrored in Brokkr (`project=bifrost`). |
| `public/og/` | Stable, unhashed 1200×630 JPEG link-preview images (`bifrost.jpg` from the dark hero, `tools/<id>.jpg` from the dark tool art), made with `ffmpeg` (`scale=1200:-2,crop=1200:630`). `index.html` and `scripts/generate-tool-pages.mjs` refer to them with absolute `https://bifrost.blinkneuron.eu/og/...` URLs in canonical, Open Graph, and Twitter card tags. A tool without `public/og/tools/<id>.jpg` uses `bifrost.jpg`. |
| `src/ui/` | Safe DOM builder (`dom.ts`, no `innerHTML`), animated Canvas optical Token Sink router (`bifrostCanvas.ts`), SVG fit-axis tracks (`fitAxis.ts`), shared fit score ring (`scoreRing.ts`), 5 comparison tab panels (`tables.ts`), field-note cards and counts (`fieldNotes.ts`), saved presets in `localStorage` (`customPresets.ts`), workflow story animation (`workflowStory.ts`), inbox bot vs control plane layers showcase with focus modes and handoff bridge (`layersShowcase.ts`), theme + changelog `<dialog>` (`theme.ts`), theme-aware artwork map (`art.ts`: `toolArtImage()` sets the dark or light `src` for the current theme, `refreshToolArt()` swaps it on each theme change, so the browser fetches one variant only). |
| `src/main.ts` · `src/styles/main.css` | Home controller (presets and saved presets, 5-level criteria, use-case filter, View Transitions, tabs with `hidden="until-found"` + `beforematch`, mythology popover) and BlinkNeuron stylesheet. |
| `src/toolPage.ts` | Tool guide page `/tools/<id>/` (pages generated by `scripts/generate-tool-pages.mjs`): hero, at a glance, "From the field" notes, use-case workflow chips, routes, audit. |
| `scripts/` · `tests/` | Offline data validator, dist link/CSP checker (also checks that preview URLs use the production origin and resolve to files in `dist/`), nginx CSP hash renderer, GitHub metadata refresher, `node:test` unit suite. |
| `Dockerfile` · `deploy/` · `unraid/` · `.github/workflows/` | Hardened `99:100` nginx container, SWAG `site-confs` vhost, Unraid template (port `8692`), CI + GHCR publish workflows, weekly `refresh-github.yml` (Monday 06:00 UTC) that opens a pull request when `github-snapshot.json` data changes. |
| `docs/requirements.md` · `docs/research/` | Approved requirements and full primary-source research reports (2026-11-26). |

## Optional product counts

Visitors can use every feature without making a choice. The local usage module reads a
site-specific preference. Only explicit opt-in permits fixed event names. Never add form
values, addresses, identifiers or raw URLs. Keep the release constant in usage.js and the
SWAG allowlist in deploy/ in sync when a measurement cohort changes. Deploy the allowlist
before the client. Keep prior categories while older clients are active. Run the live browser
checks documented in the BlinkNeuron landing repository after deployment.
