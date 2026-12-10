# Google AI Ultra plan in third-party harnesses (2026-12-01 to 2026-12-10)

Verified on: 2026-12-10. Method: `gh api`, `gh release list`, `gh pr view`, `gh search` on each repository, plus the Google guide. Every URL below returned HTTP 200 on 2026-12-10.

## 1. Summary

1. Google started a **fixed 30-day pilot** (through **2027-01-09**). A personal **Google AI Ultra** plan can sign in to a closed list of **seven eligible third-party apps**: Amp, fx (Vercel), Hermes Agent, omp (Oh My Pi), OpenClaw, OpenCode, and Pi. Source: <https://ai.dev/connect> (redirects to <https://aistudio.google.com/docs/google-ai-plan-in-other-apps>).
2. This is a new, separate route. It is **not** the Antigravity (`agy`) route. Each app uses its own Google OAuth client with the scope `generative-language.peruserquota`, PKCE, and DPoP-bound tokens. Requests go to the Gemini API endpoint `/v1beta/interactions:createPerUserQuota`. The app does not touch Antigravity credentials.
3. **Google AI Pro and Google AI Plus are not eligible.** Workspace, Education, Google AI Ultra for Business, and shared family members are not eligible. The paying family plan manager is eligible.
4. Google warns: "Using your subscription in unlisted apps, unofficial plugins, or proxies may result in permanent loss of access to this feature." Forks of the eligible apps must register their own OAuth client and are not on the list.
5. The Antigravity terms from 2026-12-01 do not change. The `agy acp` routes in Paseo, T3 Code, Orca, and the other control planes stay as they are. Google names T3 Code: "You don't need this pilot to use T3 Code".
6. Rollout was staged. Google kept the OAuth clients in "Testing" mode until about 2026-12-09. Before that date, users saw `Error 403: access_denied` ("developer-approved testers"). The switch was on Google's side; OpenClaw said that "no OpenClaw update is needed" (<https://github.com/openclaw/openclaw/issues/210913>, closed 2026-12-10).

## 2. Google pilot terms (primary source)

Source: <https://ai.dev/connect>.

| Item | Value |
|---|---|
| Duration | Fixed 30-day pilot, through 2027-01-09. Eligible apps, models, quotas, and plans "may change". |
| Eligible apps | Amp, fx, Hermes Agent, omp, OpenClaw, OpenCode, Pi. |
| Eligible plans | Personal Google AI Ultra (individual or paying family plan manager) on a `@gmail.com` account. |
| Not eligible | Google AI Pro, Google AI Plus, no plan, shared family member, Workspace, Education, Google AI Ultra for Business. |
| Quota | An added monthly allowance, shared by all eligible apps and all models. It does not reduce Gemini app, AI Studio, or Antigravity limits. |
| Models | `gemini-4-neon`, `gemini-4-carbon`, `gemini-4-hydrogen`, `gemini-3.5-flash-lite` / `gemini-flash-lite-latest`. |
| Not supported on the plan | Google Search grounding, server-side Deep Research, File Search, image generation, TTS. These return `400`, `403`, or zero-quota `429`. |
| Data terms | Gemini API **Unpaid Services** terms (<https://ai.google.dev/gemini-api/terms#unpaid-services>). Prompts, code, tool calls, and responses may be logged and used to improve models. Do not send confidential or regulated enterprise code. |
| Scope of access | Inference-only. No Gmail, Drive, Gemini chats, Cloud Billing, or API keys. |
| Machine binding | The connection is bound to the machine where setup starts. Copying a credential file to another machine does not work. Remote setup uses SSH port forwarding or a pasted callback URL. |
| After quota or after the pilot | Use a Gemini API key or the monthly API credits of the Ultra plan. |
| Primary coding home | Google says Antigravity stays the primary home for heavy coding with the highest weekly limits. |

## 3. Per-repository findings

### 3.1 OpenCode (`anomalyco/opencode`) — eligible, shipped in v2.5.1

| Item | Value |
|---|---|
| First code | PR [#67447](https://github.com/anomalyco/opencode/pull/67447) "Sign in with Google to use your Google AI Ultra plan", merged 2026-12-01, SHA `3df2df71600c`, behind the `google_ai_plan` flag (dev builds only). |
| Flag history | On: [#69179](https://github.com/anomalyco/opencode/pull/69179) (2026-12-08, `428b0e86635b`). Reverted: [#69304](https://github.com/anomalyco/opencode/pull/69304) (2026-12-09 03:45 UTC, `6fc82b578339`). On again, flag deleted: [#69307](https://github.com/anomalyco/opencode/pull/69307) (2026-12-09 14:01 UTC, [`724b2daecfe0`](https://github.com/anomalyco/opencode/commit/724b2daecfe0)). |
| Release | [v2.5.1](https://github.com/anomalyco/opencode/releases/tag/v2.5.1) (2026-12-09 20:39 UTC) contains `724b2daecfe0` (`gh api compare` status `ahead`). v2.5.0 does not. The v2.5.1 release notes do not mention the plan. |
| Integration ID | `google-ai-plan`. The existing `google` integration is relabelled **Gemini API key**. |
| OAuth flow | Browser → `accounts.google.com`, PKCE S256, `openid email profile` + `peruserquota` scope, loopback `127.0.0.1/oauth2callback` or a pasted redirect URL, DPoP proof (ES256 device key). Revoke on removal. Google "Desktop app" client, secret in source (RFC 8252). |
| Models | Gemini 4 Hydrogen (default), Neon, Carbon, Gemini 3.5 Flash-Lite, Flash-Lite Latest. |
| Allowance handling | [#69031](https://github.com/anomalyco/opencode/pull/69031) (`55c47dbd0191`); error links to Google guide [#69422](https://github.com/anomalyco/opencode/pull/69422). |
| Docs | [#69284](https://github.com/anomalyco/opencode/pull/69284) (2026-12-09) adds a section to <https://opencode.ai/docs/providers>: "Signing in with your Google AI Ultra plan is a pilot … Unpaid Services Terms". |
| Open work | [#69539](https://github.com/anomalyco/opencode/pull/69539) (Unpaid Services notice at sign-in), [#68406](https://github.com/anomalyco/opencode/pull/68406) (external ACP agents as turn backends, starting with Antigravity). |
| Caveats | Ultra only. Unpaid Services data terms. Forks need their own Google OAuth client (open docs PR #67455). |

### 3.2 Pi (`earendil-works/pi`, was `badlogic/pi-mono`) — eligible, shipped in v1.9.0

| Item | Value |
|---|---|
| PR | [#12614](https://github.com/earendil-works/pi/pull/12614) "Google AI Ultra plan", merged 2026-12-09 19:47 UTC, SHA `e456b5e5da54`. |
| Release | [v1.9.0](https://github.com/earendil-works/pi/releases/tag/v1.9.0) (2026-12-09 21:11 UTC). |
| Provider ID / command | `google-ai-ultra`; `/login google-ai-ultra`. |
| Docs | [subscriptions.md](https://github.com/earendil-works/pi/blob/v1.9.0/packages/coding-agent/docs/subscriptions.md) section "Google AI Ultra plan". |
| Plan rules | Shared monthly allowance for four models. Sign-in ends after 7 days. Unpaid Services terms. |
| Known issue | [#12965](https://github.com/earendil-works/pi/issues/12965): frequent prompt cache misses on `google-ai-ultra` (closed). |
| Caveat that stays | The Pi harness entry in Bifrost still notes a GitHub Copilot OAuth module that uses the VS Code Copilot Chat client ID. The Google route is a separate, sanctioned client. |

### 3.3 Oh My Pi (`can1357/oh-my-pi`, listed by Google as "omp", Stencil Labs) — eligible, shipped in v19.4.10

| Item | Value |
|---|---|
| Commit | [`28d999a1b096`](https://github.com/can1357/oh-my-pi/commit/28d999a1b096) "feat(ai): added Google AI Ultra plan sign-in with DPoP-bound OAuth credentials" (2026-12-08). PR [#21383](https://github.com/can1357/oh-my-pi/pull/21383) was closed, not merged; the maintainer landed the change directly. |
| Release | [v19.4.10](https://github.com/can1357/oh-my-pi/releases/tag/v19.4.10) (2026-12-09 20:41 UTC). |
| Provider ID | `google-ai-ultra`. `/login` lists Google first. Seven-day grants. Disconnect revokes the grant at Google. |
| Conflict with Google | The v19.4.10 notes say "`web_search` supports Google Search grounding with a Google AI Ultra login". Google says grounding is **not** supported on the plan. Treat this claim as unverified. |
| Other caveat | The `antigravity-cli` provider (drives `agy` inside omp's own agent loop) is still in the product and still gets features (v19.4.10 image generation through an `agy` login; v19.4.11 `omp --from-agy` session import). The Google page lists omp for the Ultra plan route only. It does not approve the `antigravity-cli` provider. |
| Pro question | A user on PR #21383 (2026-12-07) asked if Google AI Pro works, because Google's refusal text says "Google AI Pro or Google AI Ultra". No answer. The Google page says Pro is not eligible. |
| Open work | [#22388](https://github.com/can1357/oh-my-pi/pull/22388) and related catalog PRs for Ultra image budgets. |

### 3.4 Hermes Agent (`NousResearch/hermes-agent`) — eligible, shipped in v1.0.0 (already in Bifrost)

| Item | Value |
|---|---|
| Release | [v1.0.0](https://github.com/NousResearch/hermes-agent/releases/tag/v1.0.0) (2026-12-08). |
| PR | [#166039](https://github.com/NousResearch/hermes-agent/pull/166039) moves the `google` model-provider plugin into the official catalog (SHA `62e3b827e1f9`); #166192 re-pins it to plugin 1.0.1. |
| Guide | [google-gemini.md at v1.0.0](https://github.com/NousResearch/hermes-agent/blob/v1.0.0/website/docs/guides/google-gemini.md): "Non-Ultra subscriptions (such as Google AI Pro) are not eligible for plan sign-in." 7-day renewal. Unpaid Services terms, no Zero Data Retention. |
| Later fixes | [#166891](https://github.com/NousResearch/hermes-agent/pull/166891) (2026-12-09) removes an AI Studio billing link from 403 messages. |

### 3.5 OpenClaw (`openclaw/openclaw`) — eligible, sign-in since v2026.12.1

| Item | Value |
|---|---|
| First code | [#208947](https://github.com/openclaw/openclaw/pull/208947) "sign in with Google AI Ultra plan", commit `420078fac411` (2026-11-30). |
| Releases | Present in v2026.12.1 (2026-12-02), as [#210913](https://github.com/openclaw/openclaw/issues/210913) shows. [v2026.12.6-beta.1](https://github.com/openclaw/openclaw/releases/tag/v2026.12.6-beta.1) note: "Connect a Google AI Ultra plan. Sign in from Models, including when your Gateway is on another computer". |
| Command | `openclaw models auth login --provider google` (add `--agent <id>` when more than one agent is configured). |
| Rollout | Docs were pulled on 2026-12-02 ([#210889](https://github.com/openclaw/openclaw/pull/210889)) while Google blocked the client. Google enabled the client around 2026-12-09. The docs are back: [docs/providers/google.md](https://github.com/openclaw/openclaw/blob/main/docs/providers/google.md) and <https://docs.openclaw.ai/providers/google-ai-ultra-plan>. |
| Later fixes | [#217494](https://github.com/openclaw/openclaw/pull/217494) (2026-12-10) separates plan refusals from a spent allowance; #217509 and #217304 send memory, audio/video, and media generation to a Gemini API key, because the plan does not support them. |
| Caveat | The existing Bifrost caveats on group-chat sharing still apply: the plan is personal; do not give the Ultra model to group-chat members. |

### 3.6 Antigravity CLI (`google-antigravity/antigravity-cli`) — no change to the route

Releases 1.5.23 to [1.5.28](https://github.com/google-antigravity/antigravity-cli/releases/tag/1.5.28) (2026-12-03 to 2026-12-10) add `agy login` / `agy logout`, ACP session forking, multimodal ACP prompts, and HTTP MCP. None of them refer to the third-party pilot. The 2026-12-01 terms and [#2065](https://github.com/google-antigravity/antigravity-cli/issues/2065) stay the reference for `agy` in control planes. [#2203](https://github.com/google-antigravity/antigravity-cli/issues/2203) (open) reports a smaller Ultra weekly Gemini allowance after the 2026-12-01 reset.

### 3.7 No Google AI Ultra plan integration found

| Repository | Latest December release | Result |
|---|---|---|
| `cline/cline` | none since 2026-12-01 | No Ultra plan PR, issue, or release note. |
| `aaif-goose/goose` (was `block/goose`) | [v1.62.0](https://github.com/aaif-goose/goose/releases/tag/v1.62.0) | No Ultra plan work. Gemini API key / Vertex only. |
| `Kilo-Org/kilocode` | [v7.8.44](https://github.com/Kilo-Org/kilocode/releases/tag/v7.8.44) | No Ultra plan work. |
| `QwenLM/qwen-code` | [v0.29.8](https://github.com/QwenLM/qwen-code/releases/tag/v0.29.8) | No Ultra plan work. |
| `google-gemini/gemini-cli` | [v0.73.0](https://github.com/google-gemini/gemini-cli/releases/tag/v0.73.0) | No Ultra plan work. Consumer access stays on `agy` since 2026-06-18. |

None of these apps is on Google's eligible list, so their status stays `no`.

### 3.8 Control planes

| Control plane | December change | Effect on Bifrost |
|---|---|---|
| Paseo (`getpaseo/paseo`) | v0.19.0 to [v0.20.3](https://github.com/getpaseo/paseo/releases/tag/v0.20.3): Antigravity usage, subagent, and MCP card fixes. No Ultra plan work. | No change. The `agy acp` route stays. Paseo also runs OpenCode, Pi, and OMP as agents; a user can sign those in to the Ultra plan inside the agent itself. |
| T3 Code (`pingdotgg/t3code`) | v0.1.16 nightlies: Antigravity fixes only. Google names T3 Code on its page as a sanctioned Antigravity ACP user. | No change. Optional: cite <https://ai.dev/connect> as a second source for the T3 Code `agy acp` route. |
| Orca (`stablyai/orca`) | [v1.4.304](https://github.com/stablyai/orca/releases/tag/v1.4.304): automatic account switching for Antigravity terminals on usage limits. Open feature request [#62925](https://github.com/stablyai/orca/issues/62925): show OpenCode `google-ai-plan` usage. | No new Ultra route. The account-switching caveat now covers Antigravity terminals too; check that the Orca `tosNote` says so. |

## 4. Bifrost edit map

Edits only. This report does not change `src/`.

### 4.1 `src/data/harness-compare.json` (`providers["google-ai-plan"]`)

| Harness ID | Now | Proposed |
|---|---|---|
| `opencode` | `no` — "No sanctioned Google AI Pro consumer OAuth route." | `native`, tone `cyan`. Summary: "Since v2.5.1, `/connect` → Google AI Ultra plan signs in with Google's own OAuth client (PKCE, DPoP). Ultra only; Google AI Pro is not eligible." `enterpriseNote`: "Google pilot through 2027-01-09. Unpaid Services data terms; do not send confidential code. Personal `@gmail.com` accounts only." `sourceUrl`: `https://ai.dev/connect`. |
| `pi` | `no` — "No Google AI Pro OAuth module found." | `native`, tone `cyan`. "Since v1.9.0, `/login google-ai-ultra` signs in to the Google AI Ultra plan (7-day grant). Google AI Pro is not eligible." Same `enterpriseNote`. Source: Pi subscriptions.md at v1.9.0. |
| `oh-my-pi` | `unofficial`, violet (antigravity-cli proxy) | Split the two routes. Proposed `native`, tone `amber`: "Since v19.4.10, the `google-ai-ultra` provider signs in to the Google AI Ultra plan (Google lists omp). Google AI Pro is not eligible." `enterpriseNote`: "The separate `antigravity-cli` provider still runs `agy` inside omp's loop, close to the raw model proxy ban; Google approves only the Ultra plan route." |
| `hermes` | `no` — "No Google AI Pro consumer login." (stale against `tools.json`) | `native`, tone `cyan`. "Since v1.0.0, the official Google plugin signs in to the Google AI Ultra plan (7-day grant). Google AI Pro is not eligible." Source: Hermes guide at v1.0.0. |
| `antigravity-cli` | `native` | No status change. Optional `enterpriseNote` addition: "Google calls Antigravity the primary home for Ultra coding, with higher limits than the third-party pilot." |
| `copilot-cli`, `claude-code`, `codex-cli`, `cline`, `goose`, `qwen-code`, `kilo-cli`, `cursor-agent`, `deepseek-harness`, `deep-agents`, `mistral-vibe`, `kiro-cli` | `no`, "No Google AI Pro login" | Keep `no`. Change the copy from "Google AI Pro" to "Google AI plan" (for example "No Google AI Pro or Ultra plan sign-in"), because the row now covers Ultra-only routes. |

Also update text fields in the same entries that the status change makes stale: `opencode`, `pi`, `oh-my-pi`, and `hermes` `bestFor` / `keyGap` / verdict summary lines and `sources` arrays (add `https://ai.dev/connect` and the release URL). Update the `verifiedAt` field on each changed entry to 2026-12-10.

### 4.2 `src/data/harnesses.json`

| ID | Field | Proposed change |
|---|---|---|
| `opencode` | `subscriptions` | Add "Google AI Ultra plan (sign-in since v2.5.1)". |
| `opencode` | `tosNote` | Add: "The Google AI Ultra plan route is on Google's eligible list (pilot through 2027-01-09, Unpaid Services terms)." |
| `pi` | `subscriptions` | Add "Google AI Ultra plan (`google-ai-ultra`, since v1.9.0)". Keep the Copilot impersonation note in `tosNote`. |
| `oh-my-pi` | `subscriptions`, `tosNote` | Add `google-ai-ultra`. In `tosNote`, say that the Ultra plan route is eligible and that the `antigravity-cli` provider is a separate route Google does not list. |
| `hermes` | `subscriptions` | Add "Google AI Ultra plan (official Google plugin, v1.0.0)". |
| `antigravity-cli` | none | No change needed. |

### 4.3 `src/data/tools.json` (`subscriptions["google-ai-pro"]`)

| Tool ID | Proposed change |
|---|---|
| `opencode` | Now `no` ("No built-in Antigravity provider"). Proposed `partial`, tone `cyan`: "Since v2.5.1, the built-in Google AI Ultra plan sign-in runs Gemini 4 on the Ultra plan's pilot allowance (Google lists OpenCode). Google AI Pro is not eligible. A built-in `agy acp` provider is still an open pull request (#68406)." Keep the plugin `tosNote`. Use `partial`, because the bucket covers Pro and Ultra and Pro has no route. |
| `hermes-agent` | Already correct. Add `https://ai.dev/connect` as a source. Optional: reword "the official Google plugin" to "the Google plugin on Google's eligible-app list". |
| `openclaw` | Now describes `agy acp` only. Add: "Since v2026.12.1 (live from about 2026-12-09), the Google provider signs in to the Google AI Ultra plan; Google lists OpenClaw. Google AI Pro is not eligible." Keep the group-chat sharing `tosNote` and extend it to the Ultra plan. |
| `t3-code` | Optional: add `https://ai.dev/connect` as a source; Google names T3 Code as an Antigravity ACP route that needs no pilot. |
| `orca` | Check `tosNote`: since v1.4.304, automatic account switching also covers Antigravity terminals and workers. |
| `paseo`, `herdr`, `hapi`, `happy`, `collie-pwa`, `conduit`, `nanoclaw`, `openhands-canvas`, `zed`, `claude-remote-control`, `agent-orchestrator`, `codeg`, `agent-of-empires`, `happier` | No change. |

### 4.4 `src/data/policies.json` (`id: google-ai-pro`)

Add a sentence to `thirdPartyPosture`: "Separately, from 2026-12-09 to 2027-01-09 Google runs a pilot: a personal Google AI Ultra plan may sign in to seven listed apps (Amp, fx, Hermes Agent, omp, OpenClaw, OpenCode, Pi) with each app's own OAuth client, on an added monthly allowance under Unpaid Services terms. Google AI Pro and Plus are not eligible." Add to `hardLine`: "Unlisted apps, unofficial plugins, or proxies may lose access to the pilot permanently." Add source `https://ai.dev/connect`.

### 4.5 `src/data/field-notes.json`

Proposed new notes (one claim each, dated 2026-12-10):

1. `google-ultra-pilot-eligible-apps` — Google pilot, seven eligible apps, through 2027-01-09. Source: <https://ai.dev/connect>.
2. `opencode-google-ai-ultra-v251` — sign-in on by default since v2.5.1 after a flag on/off/on sequence (#69179, #69304, #69307).
3. `pi-google-ai-ultra-v190` — `/login google-ai-ultra`, 7-day grant. Source: PR #12614.
4. `omp-google-ai-ultra-v19410` — DPoP sign-in; grounding claim conflicts with Google's list of unsupported features.
5. `openclaw-google-ai-ultra-live` — Google lifted the tester-only block on about 2026-12-09 without an OpenClaw update. Source: #210913.

### 4.6 `src/data/harness-workflows.json`

The `ind-multi-sub` workflow caveat says "avoid Oh My Pi's antigravity-cli proxy". Keep it, and add: "For Gemini on a Google AI Ultra plan, use the sanctioned plan sign-in in OpenCode, Pi, omp, Hermes, or OpenClaw (pilot through 2027-01-09), or `agy`." No other workflow needs a change.

### 4.7 Labels in code

| File | Line | Now | Proposed |
|---|---|---|---|
| `src/core/harnessFilter.ts` | 45 | `shortLabel: 'Google AI Pro'` | `shortLabel: 'Google AI plan'` (or `'Google AI Pro / Ultra'`). Keep `id: 'google-ai-plan'` so URL state does not break. |
| `src/core/harnessFilter.ts` | 46 | `hint: 'AI Pro · Ultra (Antigravity login)'` | `hint: 'AI Pro · Ultra (Antigravity; Ultra plan sign-in in listed apps)'`. |
| `src/core/harnessFilter.ts` | 224 | "… Google AI Pro, and GitHub Copilot plans." | "… Google AI, and GitHub Copilot plans." |
| `src/ui/harnessCompareSideBySide.ts` | 114 | `providerRow('Google AI Pro', 'google-ai-plan', mode)` | `providerRow('Google AI Pro / Ultra', 'google-ai-plan', mode)`. |
| `src/core/scoring.ts` | 97–101 | `label: 'Google / Antigravity'`, `shortLabel: 'Antigravity'` | Optional: keep the ID `google-ai-pro` (URL state). Consider `label: 'Google AI plan'`, `shortLabel: 'Google AI'`, because the bucket now has a non-Antigravity route. |
| `src/ui/bifrostCanvas.ts` | 29, 39, 49 | Route regex and labels match `antigravity|agy` only | Optional: also match `Google AI Ultra plan`, so the canvas draws the new routes. |

Pills must stay unabbreviated (project rule): write `Google AI Pro / Ultra`, not `GAI Pro/Ult`.

## 5. Open questions for the owner

1. Status value for an Ultra-only route in a bucket labelled "Pro / Ultra": `native` (cyan) or `partial`. This report proposes `native` in the harness comparator (the row tests plan sign-in) and `partial` in `tools.json` (the bucket includes Pro).
2. Whether to show the pilot end date (2027-01-09) in UI copy, and whether to schedule a re-check before that date.
3. Whether Amp and fx, which are on Google's list but not tracked by Bifrost, should go on the watchlist.
