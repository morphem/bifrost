# EXP-03 — One harness registry and links between the three finders

Explorer proposal · 2026-12-14 · [Brief](exp-03-brief.md) · [Decision log](LOG.md)

**Recommendation.** Integrate the registry and its 32 snapshot keys together. Then connect the two Bifrost views. Keep sibling links contextual and fixed. Ship the optional tool filter before expanding the catalog. At 390 px the 30-tool subscription table measured 15,205 CSS pixels. With mobile and custom speech-to-text required, the filtered table measured 3,088 pixels.

Review the local branch `exp/exp-03-ecosystem` at `9d5a7c4` against `3de14e7` (v0.17.0). The prototype covers all three tracks. It does not change rankings, add watchlist products, deploy the site or modify sibling projects.

## 1. Identity, evidence and freshness

The two original catalogs agreed on the 17 shared IDs, names and repositories. Their star labels matched each other. That agreement hid stale data. For example, both listed Claude Code v2.1.337, while the existing [repository snapshot](https://api.github.com/repos/anthropics/claude-code) from 2026-12-10 already contained v2.1.341. Deep Agents had two renderings of its component versions. Antigravity CLI had two editorial license labels. Preserve the comparison record's qualified label and its original date, pending a separate license review. An absent license file alone does not establish a grant of rights.

| Design | Benefit | Cost |
|---|---|---|
| Keep both inputs and compare them during validation | Smallest initial change | Two edits per correction. Free text and time-sensitive fields can still drift. |
| **One tagged registry, two projections** | A common identity, evidence date and license. Protocol rows cannot enter product rankings. | A larger one-time JSON diff. The home bundle includes detailed evidence. |
| One registry with generated compact and full files | Smaller home data payload | Another generator, stale-output checks and separate preview paths. Revisit after measuring bundle cost. |

### Migration contract implemented on the branch

1. Join by exact ID. Keep the 17 comparison records in comparison order. Copy the compact ACP, subscription and terms fields into each record. Move its existing primary link to the front of the source list. Preserve all comparison source URLs and verification dates. A field comparison against the baseline confirmed that the other comparison data stayed intact.
2. Keep only `src/data/harnesses.json`. Every row has `kind`, `id`, `name`, nullable `repo`, `license`, `verifiedAt`, nonempty HTTPS `sources`, `acpSupport`, `acpNote`, `subscriptions`, `plansLabel`, `tosTone` and `tosNote`. A `harness` also requires the full provider, platform, governance, privacy, benchmark and feature records. Only `acp-protocol` uses `kind: protocol`. Its [definition](https://agentclientprotocol.com/get-started/introduction) and [repository license](https://github.com/agentclientprotocol/agent-client-protocol) were checked on 2026-12-14. Remove the old registry count and version claim.
3. Derive `HARNESSES` and `HARNESS_COMPARE` from these 18 and 17 rows respectively. Validate unique IDs, calendar days, HTTPS evidence, provider source membership and all tool, workflow, playbook and pilot references. The compact table uses its own date range. No manually updated stars, release labels or reverse-link lists remain.
4. Derive **Listed by** from `tools[].harnesses`. There are 126 associations, including 13 protocol references. Twenty-seven associations originate from bots or editors. Include those in tool guides. Count only the control-plane category in control-plane rows and difference keys. For example, Claude Code has 18 tool associations and 13 control planes. Remove the old six-link cutoff.
5. Keep seven clients without a named tool association in the catalog. They are Cline, Goose, Qwen Code, Kilo CLI, Deep Agents, Mistral Vibe and Kiro CLI. The old prose mixed ACP capability, SDK use, import, native launch and catalog availability. Its claims about individual integrations need a source review before promotion. An empty reverse list means no named edge in the current data.

### What 32 means

The 19 tool repositories and 16 non-null harness repositories overlap at `anthropics/claude-code`, `anomalyco/opencode` and `NousResearch/hermes-agent`. The union has **32** product keys. Skip the null repository for `cursor-agent`. Counting the protocol repository would yield 33. Keep it as a reference without product statistics.

The validator and refresher share `repositorySet`. Reject malformed keys, inconsistent casing, missing entries, orphans, mismatched key and payload, incorrect API source URLs and incomplete tag/date pairs. Add a new product and its snapshot in the same change. Remove a snapshot only after the last product reference is gone. An unreviewed rename fails closed.

- `npm run refresh:github -- --missing` retrieved the 13 missing entries on 2026-12-14. The other 19 retain their existing dates. The weekly workflow still runs the full refresh. It can make 64 requests for 32 products. Use its existing authenticated context and respect [GitHub rate limits](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api).
- Require valid [repository metadata](https://docs.github.com/en/rest/repos/repos#get-a-repository) and [release data](https://docs.github.com/en/rest/releases/releases#list-releases) before replacing a row. Select the most recent publication time among stable releases on the first page of up to 100. Reject malformed stable releases. If the page is full and has no stable release, keep the old entry. A shorter valid list without stable releases yields a null tag and date. The first page cannot prove the newest publication across all historical pages.
- A timeout, malformed response or failed release request keeps the old row. HTTP 403 or 429 stops further requests. Apply completed updates to a fresh read and rename the temporary file atomically. Failed first-time imports still fail strict validation. Never use `fetchedAt` or `latestReleaseDate` as `verifiedAt`. Never overwrite the editorial license from the API.
- Label tags as **repository releases**. The [Qwen repository](https://api.github.com/repos/QwenLM/qwen-code/releases) returned a desktop tag in the 2026-12-14 snapshot. It cannot establish the CLI version. Keep separately sourced component versions only when a procedure needs them.

### Remaining route work

Do not replace a name guess with a second guess based on list membership. In a follow-up, extend each subscription route with an optional `via` object. Use a tagged union of `{ kind: 'harness', harnessId, providerId, auth, sourceUrl, verifiedAt }` and `{ kind: 'direct' | 'api' | 'pilot', sourceUrl, verifiedAt, noticeId? }`. Validate the harness against the tool, the provider against the harness, the plan against policy, and any pilot against the UTC notice. Require a primary source for the specific connection. Treat missing evidence as unverified. A blocked route cannot supply a harness.

Migrate the two documented Paseo roles first. Let the playbook validator consume those edges before removing its fixed mapping. Keep the Optical Router fallback until regression fixtures cover blocked, API, direct, delegated, expiring and unknown paths. This round leaves the existing router heuristics and the playbook pair in place.

## 2. Bifrost navigation and the sibling sites

A fixed pair is fast but hides choices on the largest guides. A full embedded comparator on every guide duplicates controls and state. **Use a named destination for one harness and a bounded picker for several.** The guide shows an independent upstream link for every entry. Count comparable products only.

| Guide count | Comparable clients | Behavior |
|---|---|---|
| 2 | One | Open `/harnesses/#entry-<id>`. Focus the matching card or reveal its exact exclusion. Never add a second product. |
| 6 | Two to four | Offer one link with all IDs in guide order. Individual links remain available. |
| 11 | Five or more | Start empty. Enable comparison at two. Disable additional unchecked boxes at four. Deselect to change the set. ACP stays outside the picker. |

A bare `#cmp=` shortlist overlays the saved harness profile. Preserve mode, providers, requirements, sanctioned authentication, matrix tab and saved difference preference unless explicitly overridden. A full shared profile continues to use the normal codec. Opening a guide link does not write storage. A deliberate edit uses the existing save behavior. Matched and excluded cards link back to all related guides. The reverse control-plane map uses the same category restriction as the comparator.

### Verified destinations

I read the sibling repositories without edits and exercised all eight destinations in a fresh 390 px Chromium session on 2026-12-14. The local revisions were `ef3369f` for Kvasir and `52150e1` for Edda.

- Kvasir uses table IDs from `web/index.html`. Its `web/app.js` does not define a profile import for these fragments. The [agent table](https://kvasir.blinkneuron.eu/#agents) and [model table](https://kvasir.blinkneuron.eu/#models) rendered 18 and 54 rows during the check. Link from the harness benchmark explanation. Do not equate an index result with a guaranteed provider route.
- Edda's `src/core/urlState.ts` supports explicit catalog and changes views with a vendor filter. The running site selected the expected lab in both views for [OpenAI](https://edda.blinkneuron.eu/#view=catalog&lab=openai), [Anthropic](https://edda.blinkneuron.eu/#view=catalog&lab=anthropic) and [Google](https://edda.blinkneuron.eu/#view=catalog&lab=google). Link the three corresponding policy cards to model cards and [changes by lab](https://edda.blinkneuron.eu/#view=changes&lab=google). A lab filter cannot identify the model used by a plan or predict a shutdown.
- Keep the existing sibling navigation. Do not add a link to each matrix cell. Skip Copilot, Cursor, gateways, generic API keys and multi-provider plans without one exact vendor. Do not derive a target from the active profile. Fixed links use `noopener noreferrer` and no query. A browser interception test also checked the outgoing request and the popup opener. No profile transfer, tracking or new sibling endpoint is required.

## 3. Scale findings

`scripts/check-scale.mjs` measures the built site and a second Vite build in a temporary directory. The test injects eleven long-named control planes in memory from existing fixtures. Neither the source JSON nor the production output receives synthetic records. All dimensions below are table heights in CSS pixels. The viewport height was 900 px.

| Tools | Width | Subscriptions | Capabilities | Privacy | Vitality | Subscriptions with mobile and custom speech filters |
|---:|---:|---:|---:|---:|---:|---:|
| 19 | 1600 | 1,032 | 1,067 | 1,262 | 822 | 271 for 4 matches |
| 30 | 1600 | 1,659 | 1,923 | 1,951 | 1,450 | 442 for 7 matches |
| 19 | 390 | 9,665 | 7,358 | 4,901 | 5,064 | 1,787 for 4 matches |
| 30 | 390 | 15,205 | 11,601 | 7,737 | 7,950 | 3,088 for 7 matches |

The harness matrices still contain 17 rows. Their phone heights stayed at 10,541, 6,364, 6,956 and 9,090 px for authentication, agent features, surfaces and benchmarks. The compact catalog retained 18 entries. The router kept eight accessible destinations and a nonzero canvas. The test exercised the last subscription cell, expanded rankings, reverse links, four-column comparisons, the empty filter state and recovery.

One real regression was inside the Harnesses table. The page itself fit, but the four-column comparison needed 682 px of internal horizontal scrolling at 390 px. The shared stacked layout and feature jump reduced this to zero. A tablet test still checks horizontal scroll recovery after a column swap. The mobile layout trades width for additional vertical reading.

**Ship Only matching tools before catalog expansion.** It defaults off, stays local to the page and follows current matches in catalog order. It affects the four tool tables. The harness registry stays complete. Keep the existing rankings, presets and shared profile unchanged. The control preserves pins and sort order while row identities stay the same. A change to the actual row set rebuilds those tables.

The exercise measures layout and interaction in Chromium. It does not test physical devices, other engines, end-to-end rendering speed, pixel-level router overlap or 30 separate harnesses. It does not validate any watchlist candidate.

## Controller review order

1. **P2** · `fad6b7d` consolidates the catalogs and snapshot keys. Review the migration by ID. The bulk diff comes from moving JSON.
2. **Navigation** · `1798ebd` adds internal links, exact sibling destinations and profile checks.
3. **Scale** · `f0ad1b6` adds the fixture. `3dc21b4` addresses phone overflow. `2416c31` adds the optional tool filter. `9d5a7c4` tightens the privacy and snapshot checks.
4. **Next** · Review route evidence and license judgments separately. Keep [watchlist](../watchlist.md) products pending source review, category fit and owner approval.

Run `scripts/x1-run all` on the branch. Clean run `20261214-131917-8fa350` passed the test, data, build, scale and screen suites. The isolated suite passed 54 tests and skipped one external brand-table check. The brand test passed separately with the source table in `20261214-131140-f9fa7b`, which also verified live sibling destinations. Run `20261214-131523-a88531` recorded the initial 682 px overflow. The final link check covered 21 HTML files, 417 references at both prefixes and 84 preview URLs. The screen run used the generated production CSP and 15 base views. Inspect `scale.log`, `screens/harness-picker-phone-light.png` and `screens/harness-compare-phone-light.png` in the final run.
