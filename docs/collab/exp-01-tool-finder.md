# EXP-01 — Choose a tool, then prove the route

Explorer proposal · 2026-12-13 · [Controller brief](exp-00-controller-report.md) · [Board](BOARD.md)

I reviewed v0.15.2 at `0b8be38`. The workspace base `c7ec103` adds the collaboration files.
The prototype is local on `exp/exp-01-tool-finder` at `24d3585`. It changes no catalog records.

**Recommendation.** Keep two finders. Put required features before weights on the home page.
Give each result a path to the evidence for one plan, harness and tool.
Fix evidence and expiry first wherever the interface implies permission.
Defer a full stack builder and new catalog entries.

## Decision order

| Order | Change | Impact / effort | Acceptance test |
|---|---|---|---|
| P0 | Fix dates, pilot expiry, and route labels | High / medium | All current claims have dates and sources. An expired pilot cannot qualify a route. No diagram invents a harness. |
| P1 | Review the finder prototype independently | High / small | Reproduce the 19 → 4 → 2 example. Confirm exclusions, guide warnings, and unchanged scores. |
| P2 | Consolidate harness identity and refresh metadata | High / medium | Both pages show the same release metadata for a repository. A failed refresh preserves the last good record. |
| P3 | Add explicit route evidence and a shortlist | High / medium | Follow one evidenced pair to a guide and back. Compare two to four tools without losing filters. |
| Later | Expand the catalog | Medium / variable | Pass a 30-row layout test and the source, category, and owner gates for each candidate. |

P0 can proceed independently of the layout decision. The prototype addresses P1 only. The audit evaluates the checked-in evidence and does not recertify vendor claims.

## 1. What should the first minute answer?

A control plane manages work. A harness runs the agent. A guide explains a choice and its limits.
The current layer switch also covers bots and editors. Keep the three categories visible within the tool finder.

I measured the [home page](https://bifrost.blinkneuron.eu/), [harnesses](https://bifrost.blinkneuron.eu/harnesses/), and [Paseo guide](https://bifrost.blinkneuron.eu/tools/paseo/) on X1-255.
Playwright used Chromium, fresh profiles, default choices and reduced motion.
The live home and harness script names matched the baseline build.
The table gives vertical offsets from the top in CSS pixels after network idle.
The prototype measurements use the built preview with the production CSP.

| First element | Live 390 × 900 | Prototype 390 × 900 | Live 1600 × 1000 | Prototype 1600 × 1000 |
|---|---:|---:|---:|---:|
| Home Studio | 3,571 | 698 | 1,913 | 468 |
| Home results grid | 6,964 | 3,712 | 3,790 | 1,924 |
| Harness Finder | 7,987 | unchanged | 4,739 | unchanged |
| Harness results grid | 10,200 | unchanged | 5,799 | unchanged |
| Guide plan grid | 3,687 | unchanged for a match | 1,840 | unchanged for a match |

The live hero already links to Studio. The harness masthead already links to Finder.
These offsets measure page order. They do not measure time, abandonment or user preference.
The harness comparator spans offsets 388 to 5,715 on the phone, including section spacing.
It serves readers who know the candidates. It delays discovery for everyone else.

| Option | Benefit | Cost or failure mode |
|---|---|---|
| A. Keep both layouts and add section shortcuts | Smallest patch. Existing bookmarks survive. | Readers must already understand the terms. Weight and eligibility remain easy to confuse. |
| **B. Keep two pages with the same decision order** | Each finder can apply its own rules. Links, guides, and independent profiles survive. | Needs explicit handoffs and a shared comparison pattern. |
| C. Start from one stack builder | One choice could cover tool, harness, plan and model. | A join on names or catalog membership creates unsupported combinations. The current data cannot prove every pair. |

Choose B. Lead with **Find**, **Compare**, and **Learn** links on both pages.
Put requirements and a result count first. Keep a direct link to comparison for returning readers.
Place examples after results. Let the guide open directly at the selected route.
Keep the static guide URL and the full evidence tables.

**Proposed one-minute exercise.** Start with a phone, a custom speech endpoint, telemetry off by default, and one ChatGPT plan.
Select the three requirements. Inspect the two survivors. Open the plan evidence for one tool and identify its harness and one limitation.
An example candidate is Paseo with Codex CLI. The catalog links [Paseo provider evidence](https://github.com/getpaseo/paseo/pull/11149)
and [Codex authentication](https://developers.openai.com/codex/auth), both recorded on 2026-12-11.
Require explicit evidence for the combined route before giving it a confirmed badge.
Time this exercise with readers before claiming a 60-second result. The prototype stops at the guide.

## 2. Remove ineligible tools before ranking

I ran `rankTools` with the four built-in presets and the default three plans.
Paseo ranked first four times, with scores 96, 97, 92 and 97 in declaration order.
The automation preset tied at 92 after rounding. Phone and privacy produced the same first three tools.
The [existing test](../../tests/core.test.ts) checks diversity across the first three places.
It permits a constant winner. This does not establish that the winner is wrong.

[Scoring](../../src/core/scoring.ts) uses each priority as both target and weight. Above target, only the 28% capability term still distinguishes tools.
The final blend uses 68% priority fit and 32% plan fit before penalties.
An unverified route receives 25%, a violet route receives 15% even for `no`, and an ordinary `no` receives zero.
With one selected plan, an unknown route contributes eight points. Color therefore changes the result.

Keep the five locked levels and current scores for this experiment. Explain that **Must** sets the highest weight.
Separately test a score with zero credit for absent or unknown routes and an explicit coverage count.
Show unavailable and unknown separately. Never let a high score override a policy restriction.
Compare rank changes across the four presets, one-plan profiles and no plans before adopting any new formula.

### Prototype contract

The first row contains four independent checkboxes. All selected checks must pass.
The counts below come from [tools.json](../../src/data/tools.json), with all categories, all workflows, and both license types.
The tool records carry their own HTTPS sources and dates from 2026-12-08 through 2026-12-11.

| Selection | Exact condition | Matches alone |
|---|---|---:|
| Mobile access | `surfaces.mobile === 'yes'` | 11 |
| Voice input | `voiceDictation === 'yes'` or `customStt === 'yes'` | 11 |
| Custom speech-to-text | `customStt === 'yes'` | 7 |
| Telemetry off by default | `privacy.telemetryDefault === 'none'` | 5 |

Mobile plus custom speech leaves Paseo, HAPI, Orca and Happier. Add the telemetry check to retain Paseo and HAPI.
See the recorded [Paseo voice source](https://github.com/getpaseo/paseo/blob/v0.17.4/public-docs/voice.md) and [HAPI voice source](https://github.com/tiann/hapi/blob/bea661caae6d85f302b5b90e88cb81a5f8c915fe/docs/guide/voice-assistant.md#voice-input-and-assistant).
Both records have a verification date of 2026-12-11. The counts describe catalog fields.
Two positive fields do not prove that the same device supports both features together.

The drawer distinguishes Conditional, Caution, Unavailable and Unverified. It includes agent style, license and workflow exclusions.
Each entry links to a dated guide. The guide keeps the score and explains any exclusion.
The router, plan counts and ranked cards use the matches. Workflow chip counts show alternatives before the selected workflow applies.
The deep tables explicitly retain the whole catalog. Clear removes only required features. Reset restores the default profile.

Reproduce on the branch with `#req=mobile,custom-stt,no-telemetry`.
Select the editor category for zero results. Clear requirements to recover both editors.
The fragment codec also serves local profiles and named presets. Old fragments omit `req`.
The results button moves focus without replacing the fragment. Guide warnings require the saved browser profile.
A guide URL alone does not carry the sender's choices.

**Comparison.** Add a shortlist only after the reader selects a candidate.
Reuse the sticky table, keyboard focus recovery, horizontal scroll retention and differences toggle from [the comparator](../../src/ui/harnessCompareSideBySide.ts).
Keep tool rows separate. Start with failed requirements, plan caveats, telemetry, transport, voice limits and source dates.
Compare normalized sets of IDs and evidence statuses. The current Control planes row compares counts alone.
For example, `copilot-cli` and `cursor-agent` each link to eight tools with different membership. Differences mode hides that distinction.
Preserve selected IDs in `cmp` and include the differences flag in shared links. Today `onlyDifferences` lives only in memory.
Mark a shortlisted tool that later fails a filter. Keep its explanation available.

## 3. Give each fact one owner

The baseline has 17 shared harness IDs plus `acp-protocol`. All 17 names and repositories agree across the two files.
The Antigravity license strings differ. The Deep Agents release strings differ in detail.
Both files agree on Claude Code v2.1.337, while the tool sources mention v2.1.339.
The [snapshot](../../src/data/github-snapshot.json) fetched on 2026-12-10 records [v2.1.341](https://github.com/anthropics/claude-code/releases/tag/v2.1.341).
A version used for verification and the latest published release need separate labels.

1. Make [harness-compare.json](../../src/data/harness-compare.json) canonical for the 17 records. Carry over unique ACP and integration notes. Keep the protocol separate.
2. Project the small table from those records. Compare rendered values and source links before removing [harnesses.json](../../src/data/harnesses.json).
3. Derive reverse links from `tools[].harnesses`. The harness page already does this. Ten harness IDs have links. Seven have none. The eleventh referenced ID is the protocol.
4. Distinguish run, delegate and import when the source supports that distinction. Keep unlinked entries discoverable. Treat missing links as unknown.
5. Update [refresh](../../scripts/refresh-github.mjs) and [validation](../../scripts/validate-data.mjs) together. The validator rejects snapshot keys outside the tool repository set today.

**Correction to the brief.** Sixteen harnesses have repository URLs. Twelve carry `openSource: true`.
Three repositories overlap the 19 tool repositories. The union contains 32 repositories, including 13 additions, ten of which carry the open-source flag.
Skip the null repository. Preserve prior values on failure and require an initial snapshot for each addition.
Keep fetched metadata separate from editorial license judgments and verification dates.

**Evidence gaps.** The home harness callout uses the tool date range. All 18 legacy rows lack a date.
Four policies lack `verifiedAt` in [policies.json](../../src/data/policies.json) — Copilot, Cursor, OpenCode Go and API keys.
Recheck their primary sources before requiring dates in both the type and validator. Never borrow a fetch date.
Of 133 tool routes, 75 lack a route-specific `sourceUrl`. Of 170 harness provider cells, 91 lack one.
Record-level sources still exist. Require direct citations for positive pair claims and policy exceptions first.

There are 30 unknown capability or surface cells, ten unknown tool routes, two unknown telemetry defaults and 32 unknown harness provider cells.
Investigate cells that alone block an otherwise matching shortlist first.
For an organization review, Azure Foundry, Vertex and Bedrock account for 18 of the 32 unknowns.
Keep unknowns visible in the evidence table and out of strict matches. Preserve historical field notes with their original dates.
Do not transfer a tool note to a harness because their names coincide.

## 4. Keep the visual signature and remove the guesses

I evaluated [routesFor](../../src/ui/bifrostCanvas.ts) across all 19 tools and seven plans.
I counted a missing name immediately after the `PLAN_HARNESS` lookup, before either Google special case.

| Scope | Pairs | Blocked | No matching harness name | Generic fallback |
|---|---:|---:|---:|---:|
| Default three plans and top eight | 24 | 0 | 0 | 0 |
| Full catalog | 133 | 13 | 40 | 38 |

Two unmatched pairs use the Ultra label. The remaining 38 include generic API connectors.
These figures measure inference, not the number of incorrect routes.
For a concrete counterexample, inspect the OpenCode tool with ChatGPT selected.
The router supplies “Codex CLI” although `codex-cli` is absent from that tool's harness IDs.
The route cites [OpenCode providers](https://opencode.ai/docs/cli/providers), verified in the catalog on 2026-12-11.
Also, eight `partial` routes have a dim tone. The router calls them unverified while the plan counters include them as usable.

**First fix.** Draw a direct connection labeled “Harness unverified” when evidence does not name a harness.
A direct provider integration can explicitly have no intermediate harness.
Show blocked routes as blocked. Make the same status available in text and in the matrix.
Preserve existing motion controls, reduced motion support, top-eight limit and keyboard links.

**Next fix.** Give each supported path an explicit plan and tier, tool ID, optional harness ID, integration method, policy reference, status, date and source.
Allow multiple paths per plan. Use one resolver for ranking, counts, guides, tables and Canvas.
A policy conflict always blocks the affected path. A missing proof cannot qualify a strict match.
Test that changing prose or theme cannot alter route identity or eligibility.
Keep Canvas until this works. SVG alone would preserve the inference defect.

[Workflow Story](../../src/ui/workflowStory.ts) already pauses offscreen. Its subway scene promises automatic handoff near a quota limit.
Label it as an illustration and remove the automatic promise without evidence.
[Layers](../../src/ui/layersShowcase.ts) has useful category buttons. Keep that control and add an editor example before expanding the animation.
The prototype moves both sections below results. Consider one optional introduction if readers still miss the distinction between tools and harnesses.
Retain existing anchor IDs.

## 5. Connect choices without exporting the profile

The strongest bridge is internal. Harness matrices already link to tool guides.
[Guide pills](../../src/toolPage.ts) currently leave Bifrost. Keep upstream links beside a local comparison action.
Two guides have one comparable harness and eleven have more than four.
Never silently fill a comparison with defaults or truncate the list. Offer a picker for two to four distinct IDs.
For one harness, show its evidence and let the reader choose a second.

Use `encodeHarnessFragment` with explicit mode, providers, requirements and sanctioned status.
A bare `cmp` starts with organization defaults. Individual defaults select four providers and disable the sanctioned-only check.
[Harness filtering](../../src/core/harnessFilter.ts) accepts **any** selected provider. Tool scoring averages **all** selected plans.
Do not interpret a harness match as proof of every selected plan.
Map only equivalent provider IDs. For example, `chatgpt-plus` maps to the `chatgpt-plan` family.
Keep tier checks separate. Cursor and generic API keys lack a one-to-one provider column.
Offer a review step before replacing the reader's saved harness profile.

| Reader action | Destination | Boundary |
|---|---|---|
| Choose a model after checking a route | [Kvasir models](https://kvasir.blinkneuron.eu/#models) or [coding agents](https://kvasir.blinkneuron.eu/#agents) | Kvasir owns benchmarks. Its current model key uses a query parameter. Keep preferences out of requests. |
| Check a provider's disclosures | [Edda filtered to OpenAI](https://edda.blinkneuron.eu/#lab=openai) for an explicit OpenAI selection | Edda owns model cards. A provider alone cannot identify a model or its retirement date. |
| Check a specific lifecycle | Use an Edda model link only after an exact ID match | Fall back to the catalog for an absent or stale ID. Never derive shutdown dates from names. |

I checked the local consumers in `../kvasir/web/app.js` and `../edda/src/core/urlState.ts`.
The prototype adds no external navigation. Verify deployed destinations before release.
Use normal HTTPS links with no referrer. Send no profile, preset name, account, or cross-site storage token.
Keep local navigation relative so the lab prefix works. No backend or tracking is necessary.

## 6. Handle time and growth explicitly

The home notice is static. I selected Privacy & Telemetry and then followed “See Subscriptions & ToS” on both live viewports.
The Privacy tab remained active. The link jumps to `#comparison` without selecting the named panel.
Select the subscriptions tab and reveal the policy while preserving the profile.

The catalog records the pilot through 2027-01-09 under [Google's announcement](https://blog.google/innovation-and-ai/technology/developers-tools/google-ai-ultra-eligible-coding-agents/)
and [eligibility page](https://ai.dev/connect), with a policy verification date of 2026-12-11.
This audit uses that recorded boundary. It makes no new determination about provider terms.

- Store the notice once with a policy ID, affected path IDs, tier, start, inclusive end, verification date and primary sources.
- Resolve dates at runtime on both pages. Render current notices only after the date check. Recheck on tab return and at the next boundary.
- If the source gives dates only, propose UTC calendar days as an explicit display convention. Confirm the provider cutoff separately.
- Test before start, on the last day, on 2027-01-10 and after a suspended tab resumes. Test a malformed date.
- After expiry, hide the current banner and mark pilot-dependent paths as pending verification. Remove them from eligible counts, recommendations and sanctioned matches until reviewed.
- Preserve independent routes, including unmodified Antigravity paths. Keep Pro and Ultra separate. Preserve dated history in notes and release records.
- Add a CI reminder before expiry. Runtime checks also protect an old static build with a correct client clock.

**New fields must change a decision.** Add a device and input path to live preview and batch endpoint evidence.
Store mandatory relay status separately from hosting. Scope account switching to provider and method.
Keep manual switching, opt-in automation, and rotation risk distinct. Keep incident reports and language quirks in prose until a filter requires them.
Avoid an “organization-safe” badge based on these fields alone.

Before the [watchlist](../watchlist.md) grows, test 30 synthetic rows outside production data.
Check a 390 px viewport, keyboard navigation, empty matches, sticky headers, and recovery after clearing filters.
Add a matching-only table switch and keep the full catalog accessible.
Require explicit license restrictions and paid feature gates during candidate review.
Leave Multica and Paradev pending owner review. Keep Paperclip deferred and Vibe Kanban rejected.
Keep the English interface. Partial translation would split the terms used for filters, exclusions and evidence.

## Controller handoff

Inspect `git diff c7ec103..24d3585`. The branch contains the prototype and its tests only.
Run `scripts/x1-run all` on that branch to reproduce the checks.
The following run IDs refer to local results under `/tmp/x1-run/bifrost/<id>/out/`.

| Run | Result |
|---|---|
| `20261213-022813-45435b` | Baseline suites passed. |
| `20261213-023002-f94258` | Read-only measurements of three live pages at two sizes. |
| `20261213-023457-6f7d5d` | Final prototype passed tests, data validation, build, links, nginx rendering and 15 views under production CSP. |
| `20261213-023545-113246` | Both sibling tests passed with the source table from xreal. The isolated full run passed 29 tests and skipped this external table check. |

The link check covered 21 HTML files, 396 references at both base paths, and 84 preview URLs.
Interactive checks cover keyboard selection, fragment restoration, storage, exclusions, guide warnings, zero matches, recovery, workflow intersection and the existing harness comparator.
The phone screenshot is `screens/finder-phone-light.png` in the final run.
The preview tests used Chromium. I did not test a physical phone, other browser engines, or task completion time.

**Review requested.** Decide whether the strict evidence rule and placement merit integration.
The main trade-off is exclusion of partial support even when it works on a specific device.
If readers need those cases, add a separate conditional view with the exact limitation.
Keep the verified list strict. The Controller owns the verdict and any integration.
