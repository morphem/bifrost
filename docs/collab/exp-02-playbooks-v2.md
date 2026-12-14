# EXP-02 revision 2 — Phone guides and control plane comparison

Explorer proposal · 2026-12-14 · [Controller review](LOG.md) · [First exploration](exp-02-playbooks.md)

**Recommendation.** Keep the two finders. Put three small procedures on the Paseo guide. Let readers take a shortlist into the home finder without changing their saved requirements. Add one shared comparison component to both finders. The most useful question on a phone is “Which step would fail for me?”

The local prototype starts at `1d39a44` (v0.16.1). It keeps the Controller's new plan routes, preset exclusions and dates. It contains no commit input, terminal output form or dependency on the first prototype. The original five procedures remain the editorial backlog. The split-host and inbox exercises can wait for trials.

## What to try

Start from the links below Workflow Story or the **Personal multi-sub coding** guide on Harnesses. Each link opens one native disclosure. Direct visits to the Paseo page leave the cards closed. The examples assume one operator. Each card identifies the clients, plan boundary, three steps, failure condition and sources.

| Anchor on `/tools/paseo/` | Practical task | Control planes to inspect |
|---|---|---|
| `#split-review` | Create an isolated Explorer worktree. Copy a bounded test task. Keep the Controller on the clean base and retest after changes. Check for port collisions. | Paseo and T3 Code |
| `#split-providers` | Select Codex CLI and Claude Code profiles manually. Delegate tests to one writer and check its result. Stop at a limit or identity mismatch. | Paseo, T3 Code and Orca |
| `#polish-dictation` | Send a harmless sample to a local test endpoint. Check the final Polish draft before sending it. Test interruption separately. | Paseo, Orca, HAPI and T3 Code |

The comparison targets are alternatives to inspect. They do not inherit Paseo's instructions or a claim that the full stack works. The speech card uses a loopback test fixture. It needs a compatible server on the same host and a sample file. No audio leaves the browser through Bifrost. The page copies static examples on request. If the browser denies clipboard access, it selects the exact text. It never executes a command.

Each card links to both comparisons. The harness link selects Codex CLI and Claude Code with the sanctioned filter. A broad finder match can satisfy one provider. The playbook validator checks **each** native role against the host, provider, subscription, policy, source and workflow. The two native tuples are explicit. Replace them with P2 route records before adding more clients. Keep the guide examples separate from `labPilot`.

## Comparison design

| Option | Advantage | Cost |
|---|---|---|
| Wide table at all widths | Least CSS. A familiar desktop layout. | On a phone the frozen feature column leaves little room for values. Four tools require repeated horizontal scrolling. |
| Two visible tools with a switcher | Shortest phone screen. | Two tools disappear. A differences filter can hide a distinction in the invisible pair. |
| **One table with a responsive row layout** | All selected tools stay in the same order. A feature jump avoids scrolling through the full list. | Explanations still take vertical space. Screen reader behavior needs a device trial. |

Choose the third option. Open **Compare 2 to 4 control planes** below the ranked results. Start with the first two matching control planes. If fewer than two match, fill the remaining positions from the catalog and show the reasons for exclusion. The comparison never changes rankings. Excluded tools stay selectable. A reader can see why a familiar choice fails.

On desktop, the feature column and header stay visible within a bounded table. At 760 px and below, each feature becomes a sticky heading with a labeled value per tool. At 390 px, four names and four values stay in the page flow without sideways scrolling. The first prototype view placed speech below long policy notes. **Jump to a feature** now moves focus to the selected row and lists only visible rows.

### What differs

- Show failed filters first. Reuse the finder's exclusion text. Then show one row per selected plan. Compare status, tone, explanation and terms together. Two supported routes can have different conditions.
- Keep terms visible when sign-in detail is collapsed. Orca's Claude route has a positive technical status and an explicit credential warning in v0.16.1 ([account handling](https://github.com/stablyai/orca/pull/1050), catalog check 2026-12-11, [Anthropic credential rules](https://code.claude.com/docs/en/legal-and-compliance) checked 2026-12-14). The prototype marks supported paths with notes as **Supported · Check terms**. The Controller should review the underlying classification across all views. The prototype leaves the original score and route level in place.
- Separate mobile access, dictation, custom transcription and live text. Compare hosting, telemetry and relay exposure independently. Include worktrees, manual profile selection, session transport and the main limitation. Keep source links and dates in the header when differences are on.
- Derive short preview notes for four tools and profile notes for three from the existing dated tool evidence. The other cells show **Unverified**. Do not infer support from a keyword. A batch endpoint can coexist with live text from a local model. The same row can expand to the full voice note.

## Shared code and handoff links

`src/ui/comparison.ts` owns the table, add, swap, remove, copy fallback, difference filter, row jump and focus restoration. The existing Harnesses renderer keeps presets, provider logic and badges. The control plane adapter builds rows from the active profile and pilot-adjusted records. `src/core/comparison.ts` shares ordered selection and fragment handling. The Harnesses default selection and the home page's closed state remain distinct. The Vite comparison chunk is 1.99 kB compressed in the final build. This measures the shared chunk only.

- From a playbook, `/#cmp=paseo,orca,hapi,t3-code` reads the local tool profile. It does not import the author's preferences. **Copy compare link** includes the current profile, selected order and `diff=1` when active. Only the profile goes into local storage. Closing the panel clears both comparison parameters.
- Start at `/#req=custom-stt&subs=chatgpt-plus,claude-pro&cmp=paseo,orca,hapi,t3-code`. T3 Code remains visible with the failed requirement. Jump to **Live preview**, toggle differences and reload. The same four tools and requirement must remain selected.
- The harness link uses the existing codec for individual mode, both provider IDs, sanctioned authentication and the ordered pair. It reveals the comparator on arrival. The return link opens `/#studio` without forcing a scenario.
- Keep the two to four distinct known control planes in input order. Discard unknown IDs and duplicates before the cap. A link with fewer than two valid IDs leaves the panel closed.

## Verification and integration

Review `git diff 1d39a44..e6cb42d` on `exp/exp-02-playbooks-v2`. Start with the shared extraction in `b869977`, followed by the control plane adapter, the three guides and the phone navigation refinement. The Vite reference remains on line one of `src/harnessesPage.ts`. No version change, deployment or scoring change is included.

| Run | Result |
|---|---|
| `20261214-012713-c2645e` | Clean `e6cb42d`, `scripts/x1-run all`. 44 tests passed. The isolated suite skipped the external brand table. Data validation, TypeScript, Vite, link checks, nginx rendering and browser checks passed. |
| `20261214-012622-6e9a14` | Supplemental run with the external brand table and a temporary exercise script. Both brand tests passed. The worktree command created the expected branch. Both launch commands passed shell syntax checks. A loopback mock on a temporary port received the sample payload, model and Polish language code. |

The link check covered 21 HTML files, 417 references under both deployment prefixes and 84 preview URLs. The 15 playbook references returned HTTP 200 after HTTPS redirects. Source dates for older product records and field reports remain separate.

Chromium ran 15 base views with production CSP and six additional captures of the open comparison and dictation card. Inspect `screens/planes-phone-dark.png`, `screens/planes-desktop-light.png` and `screens/dictation-phone-dark.png` under the final run. Tests check four-column overflow, sticky headers, policy visibility, add, swap, remove, minimum selection, focus recovery, difference filtering, clipboard fallback, reload, profile preservation and both guide entry paths.

**Remaining trials.** Use a physical phone and a screen reader to verify row labels and focus after a jump. Test a real Polish recording against the intended server and repeat with a network interruption. Verify the displayed accounts in the paid clients. The mock checked request shape only. Keep automatic rotation, credentials, command execution and private endpoint discovery outside Bifrost.

**Controller review requested.** Decide whether the shared renderer and three guides are ready for a reader trial. Review Orca's Claude policy classification independently before treating an available route as approval.
