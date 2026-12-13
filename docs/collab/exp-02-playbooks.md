# EXP-02 — From a shortlist to a tested change

Explorer proposal · 2026-12-13 · [Controller brief](exp-02-brief.md) · Bifrost v0.16.0 at `f48d6a3`

**Did the reviewer get the change that the tests covered?** Start with a guide that helps readers answer this question. Put the procedure on the Paseo page. Link to it from both finders. Keep the two existing layers. Before adding more procedures, fix how a scenario names a plan and how a preset describes its results.

## What breaks today

I counted each tool and plan combination that `src/toolPage.ts` can display in `useCaseDetail`. For each of six records in `use-cases.json`, take each `toolId` and look up each listed plan in `tool.subscriptions`. Count repeated appearances across scenarios.

| Recorded level | Yes | Partial | Caution | No |
|---|---:|---:|---:|---:|
| Appearances | 51 | 10 | 4 | 1 |

All 66 get the same plan line. Select the phone commute on the Claude Remote Control page. It lists ChatGPT Plus even though the catalog rules out that route ([Remote Control](https://code.claude.com/docs/en/remote-control), record checked 2026-12-08). Show the actual route and condition for this tool. Open the selected use case when it applies. Today `workflowCard` starts with `show(0)` even if the reader chose a scenario.

On Harnesses, I compared the union of the three paths' harness IDs in each guide with the output of `evaluateHarnesses` for its own preset on 2026-12-13, during the pilot.

| Guide | Named | Preset matches | Named but excluded |
|---|---:|---:|---|
| Corporate Windows and WSL | 3 | 4 | None |
| Cloud tenants | 5 | 6 | Goose and OpenCode lack a verified built-in OS sandbox for this filter |
| Personal multi-sub coding | 9 | 10 | Qwen Code and DeepSeek Harness lack a verified selected route for this filter |

Four of 17 guide memberships fail the linked filter. This measures the filter logic against the recorded evidence. See [Goose](https://github.com/aaif-goose/goose), [Qwen Code](https://github.com/QwenLM/qwen-code) and [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (catalog checks on 2026-12-07) and [OpenCode](https://github.blog/changelog/2026-01-16-github-copilot-now-supports-opencode/) (2026-12-11). A missing confirmation leaves the capability open. In `src/harnessesPage.ts`, `renderWorkflows` loads a broad preset and scrolls. A match can use **any** selected provider. A guide that needs two distinct logins must check **both** assigned roles. Give each path its own comparison action and explain exclusions before navigation.

Neither guide format has a verification date. Separate practitioner reports from primary evidence. Remove “Zero ToS friction”, “Already approved in most orgs” and the blanket zero-retention claim. Ask for the applicable contract and local approval. The story reaches delivery and the layer diagram shows a handoff, but neither shows who checks the result. Add one decision there instead of another tour.

## Placement

| Option | Reader journey | Cost and failure mode |
|---|---|---|
| A · Expand both existing drawers | Pick a scenario, expand steps in place, load a preset. | Small navigation change. Two formats can drift. Long instructions push phone results down. |
| B · Add a Playbooks layer | Browse by outcome, open a stable page with a diagram and commands, load either finder. | Best for direct entry and multi-tool procedures. A third destination needs its own navigation, link checks and maintained inventory. |
| **C · Contextual guides** | Open a short index by outcome below the home results or a relevant Harnesses path. Follow one link to the expanded guide on the tool page. | One copy of the procedure. Readers may infer that the host tool is mandatory. Label the example and list portable steps. |

**Choose C.** Start with a single link in Workflow Story and one in Personal multi-sub coding. At two guides, group the links into a compact index. Keep a single anchor per procedure and link from every relevant page. Consider B when a procedure has no natural host and readers cannot find it from the index. Test that decision with a phone task before changing navigation.

## Five procedures worth publishing

These are proposed exercises. The linked product and command references below were checked on 2026-12-13 unless a record has its own date. Treat each linked version as the limit of the evidence. Only the Git exercise and the static interface have rehearsal results here.

### 1. Review one change across two sessions

One operator signs in separately to [Codex CLI with ChatGPT Plus](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) and [Claude Code with Claude Pro](https://code.claude.com/docs/en/authentication). Use [Paseo providers](https://github.com/getpaseo/paseo/blob/v0.17.4/public-docs/providers.md) and [separate worktrees](https://github.com/getpaseo/paseo/blob/v0.17.4/public-docs/parallel-development.md). Allocate distinct preview ports. The roles can change places.

1. The Controller commits a goal, allowed paths and one acceptance test in `docs/collab/`. Keep the clean base fixed. Create the Explorer worktree with `git worktree add -b exp/review-demo ../review-demo HEAD`. Stop if either name is in use.
2. The Explorer commits one proposal. Require empty `git status --porcelain` output. Record `git rev-parse --verify HEAD`. Pause edits. Run the project checks in a clean checkout of that ID. Log the command, outcome, status and ID before and after the checks.
3. The Controller compares the two full IDs. Stop on a dirty checkout, different IDs or failed checks. From the original base, inspect `git diff HEAD...<submitted-id> --` with the actual ID. Record the reviewed ID, decision and remaining risk in the log. Integrate only after review.

[Git worktrees](https://git-scm.com/docs/git-worktree), [status](https://git-scm.com/docs/git-status), [revision lookup](https://git-scm.com/docs/git-rev-parse) and [diff](https://git-scm.com/docs/git-diff) define the procedure. A [pull request merge check](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request) can cover a different commit. Preserve that result separately. On a phone, use session history to locate the proposal and verify it against the committed log. Test reconnect and history retention before promising mobile continuity. [T3 Code remote access](https://github.com/pingdotgg/t3code/blob/v0.1.12/docs/user/remote-access.md) is a candidate for the same exercise.

### 2. Split work across subscriptions

Keep design and acceptance in the lead session. Give a worker a bounded task such as five tests for a pure function. Specify files, forbidden paths, fixtures and expected output. Inspect the returned diff and rerun checks. Record the provider, billing route and remaining allowance as shown by that provider. Stop at a limit. Do not infer reset times or pool quotas.

- Use the official clients above. Where permitted, run unmodified `agy acp` through a compatible host under [Google's terms](https://antigravity.google/terms) and [CLI guidance](https://antigravity.google/docs/cli/headless). This does not establish a Paseo integration. Keep [OpenCode Go](https://opencode.ai/docs/console/go/) for eligible coding tasks. Show separately billed API use as an explicit cost decision.
- For distinct authorized contexts owned by one person, select the profile manually before starting work. [Claude configuration](https://code.claude.com/docs/en/authentication) uses `CLAUDE_CONFIG_DIR`. [Codex configuration](https://developers.openai.com/codex/config-advanced) uses `CODEX_HOME`. Check the displayed identity because [credential storage](https://developers.openai.com/codex/auth) can use an OS keyring. For Antigravity, use `agy logout` and `agy login` in the official client if the account rules permit a switch ([CLI discussion](https://github.com/google-antigravity/antigravity-cli/issues/2224#issuecomment-7595463895), local help checked, no login performed).
- Separate directories do not grant permission to bypass limits. Follow [OpenAI terms](https://openai.com/policies/terms-of-use/) and [Anthropic credential rules](https://code.claude.com/docs/en/legal-and-compliance). No credential forwarding, token extraction, account sharing, automatic rotation or quota evasion.

### 3. Dictate a Polish change from a phone

Test phone → private control plane → speech service → editable draft → staging preview. For a direct-only requirement, check every hop, including [Tailscale connection type](https://tailscale.com/kb/1257/connection-types). Fall back to a trusted LAN if a relay appears. Check where device dictation sends audio before using it.

Compare device dictation, a self-hosted OpenAI-compatible Whisper endpoint and live preview separately. Verify language selection, final transcription, editing and explicit send on the same device. [HAPI Android](https://github.com/tiann/hapi/blob/v0.37.3/android/app/src/main/kotlin/app/hapi/companion/feature/settings/DictationSettingsViewModel.kt#L59-L68) lists `pl-PL`. [Orca](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/shared/speech/models/dictation-language.ts) uses `pl`. Check the [batch client](https://github.com/stablyai/orca/blob/b7aa2c7771fa5d92eeb60c50981687302c9f1408/src/main/speech/openai-transcription-client.ts) for the chosen model. The [Paseo voice guide](https://github.com/getpaseo/paseo/blob/v0.17.4/public-docs/voice.md) calls for a multilingual model for this test.

Dictate a harmless Polish instruction with a number, negation and filename. Pause the network during upload. Check that the draft survives and nothing was sent. A [reported loss of buffered speech](https://github.com/getpaseo/paseo/discussions/6739#discussioncomment-20194083) concerns v0.19.3 on 2026-12-08. Retest on the target version. If any word changes, type the correction before sending. Open the private preview on the phone and verify the revision and visible change.

### 4. Keep sessions on a thin host and move heavy checks

Leave the session on the always-on Linux host. Send one committed revision to a trusted desktop or WSL2 checkout. Return the revision, environment, commands, exit codes and preview images. If the desktop sleeps, mark the run pending. Keep untrusted forks off a privileged [self-hosted runner](https://docs.github.com/en/actions/reference/security/secure-use).

On corporate Windows, first obtain approval for the repository, client, tenant and data route. Test the [Copilot app and WSL sign-in](https://docs.github.com/en/copilot/how-tos/github-copilot-app/agent-sessions) in the intended environment. If WSL needs a separate sign-in, run [`gh auth login`](https://cli.github.com/manual/gh_auth_login) inside WSL and verify the selected account. Audit [OpenCode's Copilot route](https://github.blog/changelog/2026-01-16-github-copilot-now-supports-opencode/) independently. Partnership alone cannot establish employer approval. Keep the approved path if the second client fails review.

### 5. Turn an inbox item into a reviewed brief

Use [OpenClaw with Telegram](https://docs.openclaw.ai/channels/telegram) for capture and a [scheduled summary](https://docs.openclaw.ai/automation/cron-jobs). Apply the [gateway security guidance](https://docs.openclaw.ai/gateway/security). Keep repository write access and coding credentials out of the inbox. A human checks the sender and source, removes private details and restates the goal, permitted files and acceptance test. Only then open the coding session and follow procedure 1. Test with a note that asks for an unrelated edit. It must remain inert. Return a short decision and the reviewed revision to the operator.

## Data contract for a second guide

Use the existing types from `src/core/types.ts`. Store stable references. Derive names, policy text, route status and finder fragments at render time. This proposed contract separates catalog evidence from an operator's test.

```ts
type Evidence = {
  verifiedAt: string
  primary: [SourceRef, ...SourceRef[]]
  version: string
}
type Check = { instruction: string, expected: string, stopIf: string, evidence: Evidence }
type Role = {
  id: string, toolId: string, harnessId: string, providerId: HarnessProviderId
  planId: SubscriptionId, tier: string, policyId: SubscriptionId
  auth: 'native' | 'official' | 'cloud-api'
  noticeIds: string[], boundary: string, evidence: Evidence
}
type Step = {
  roleId: string, input: string, action: string
  snippet?: { kind: 'shell' | 'config' | 'brief', text: string }
  check: Check, fallback: string
}
type Playbook = {
  id: string, title: string, outcome: string, hostToolId: string
  useCaseIds: string[], workflowIds: string[], evidence: Evidence
  prerequisites: Check[], roles: [Role, ...Role[]], steps: [Step, ...Step[]]
  failures: { symptom: string, recovery: string, fieldNoteId?: string, evidence: Evidence }[]
  trial?: { date: string, environment: string, coveredSteps: number[], result: string }
  links: {
    tools: 'return' | UserProfile
    harnesses: { state: HarnessFilterState, compareIds: string[] }
  }
}
```

- Validate unique IDs, all foreign keys, ISO calendar days, primary HTTPS links and exact tier eligibility. Check each plane → harness → provider → plan path against explicit evidence. Membership in two lists cannot establish the connection. Require a separate role for each mandatory path. Use different examples for alternatives.
- Resolve active notices with the existing inclusive UTC logic on each visit. On expiry, mark only the dependent path unverified. Keep the warning and recovery visible. Suppress copy actions for unsupported instructions. Test the day before, on and after expiry.
- Distinguish documented steps, dated field reports and rehearsed steps. Label a complete setup as tested only with a redacted end-to-end trial for the named versions. Keep `labPilot` independent. Never give a newer date to an older source by association.
- Generate links through existing codecs. Separate “Return to your filters” from an explicit profile replacement. Allow only reviewed static snippets and validated IDs in the brief. Never run shell commands in the page.

## Prototype and checks

Review `git diff f48d6a3..fc22dea` on local branch `exp/exp-02-playbooks`. The prototype implements one example in `src/data/handoff.ts`. Its validator checks the two native plan mappings, catalog references, route sources and policy presence. It has a shared evidence list and a fixed pair. Replace that small mapping with canonical route records before scaling.

Open `/tools/paseo/#review-handoff` from Workflow Story or the personal multi-sub guide. The native disclosure stays closed on an ordinary visit. Compare two [full Git IDs](https://git-scm.com/docs/hash-function-transition) locally. Missing, malformed, mixed-length or different IDs withhold the brief. A match produces a read-only review request. The page cannot verify object existence, test success or permission to merge. The comparison action selects Codex CLI and Claude Code with sanctioned authentication. The return link goes to `/#studio`. Applying `split-build-review` would hide Paseo. Neither that list nor `parallel-worktrees` includes it. Reassess both lists with evidence.

| Run | Evidence |
|---|---|
| `20261213-163627-28b255` | `scripts/x1-run all` from clean `fc22dea`. 43 tests passed, one conditional external brand test skipped. Data, build, links, nginx rendering and 15 Chromium views passed under production CSP. Checked 21 HTML files, 415 references at both base paths and 84 preview URLs. |
| `20261213-163852-ba4bfe` | Temporary supplemental suite. Both sibling tests passed with the source brand table. A disposable Git repository reproduced the handoff. After a later commit on the author's branch, the review diff still included only the submitted change. |

The runner rebuilds a Git repository from files (`scripts/x1-run`). Record this as a snapshot run. Its synthetic HEAD cannot prove commit identity. The separate rehearsal used real worktrees. The browser checks covered both entry links, a mismatch, clipboard denial and selection, stale output removal, reset, comparison navigation and absence of the sample ID from the URL and browser storage. Inspect `screens/playbook-phone-dark.png` at 390 px and both desktop themes. All 13 guide URLs responded over HTTPS. No paid sign-in trial, physical phone test, second browser engine or timed reader study was performed.

## Integration order

1. **Correct the existing guides.** Fix the phone plan line, label conditional routes and disclose the four preset exclusions. Add tests for every scenario and preset. Keep ranking unchanged.
2. **Trial C with one guide.** Ask a reader to catch a mismatched run, recover and open the correct pair without losing tool filters. If the reader copies a brief for the wrong change, revise the design before expansion.
3. **P2 · Unify harness identity.** Map the 18 entries in `harnesses.json` and 17 comparison records by ID. Preserve catalog-only entries. Derive both views and explicit route references from one registry. Fail validation on dangling IDs and conflicting policy evidence. Attach dated failure reports with affected version, workaround and retest status. Add a harness page only when it has a distinct procedure or failure history.
4. **P3 · Compare two to four control planes by task.** Show each step across the shortlist, highlight the first unmet condition and link to its evidence. Offer one verified change, such as a different approved harness, and show which other requirements it affects. Keep unknowns visible. Test differing rows, shared fragments, keyboard use and 390 px layout with 30 catalog entries.
5. **Expand from trials.** Prioritize Polish draft recovery, then split-host checks, subscription delegation and inbox capture. Publish each only after its critical failure can be reproduced and explained.

**Keep out of scope** a third finder, a universal compliance score, live quota polling, account connections, automatic dispatch, remote execution, storage of prompts or IDs, new watchlist entries, tracking and a backend. The Controller owns the review and integration decision.
