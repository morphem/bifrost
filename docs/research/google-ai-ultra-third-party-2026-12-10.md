# Google AI Ultra in third-party coding agents (pilot) — research 2026-12-10

Verification date: 2026-12-10. Method: `curl -sL` on each URL (HTTP status recorded below), full-text read of the Google blog post and of the Google AI Studio guide (Markdown source at `…/google-ai-plan-in-other-apps.md`), text extraction of the Antigravity terms and FAQ, and a GitHub API read of `google-antigravity/antigravity-cli#2065`. This report quotes primary sources only. Secondary reports (X posts, Neowin, testingcatalog) were used to find the primary sources. They are not used as evidence.

## 1. Summary

- On **2026-12-09** (blog `datePublished` = `2026-12-09T22:30:00+00:00`), Google announced a **fixed 30-day pilot, through 2027-01-09**. Personal **Google AI Ultra** subscribers can connect their plan to **seven listed third-party coding agents**: Amp, fx (Vercel), Hermes Agent, omp, OpenClaw, OpenCode, and Pi.
- The mechanism is an **official per-app Google sign-in** ("Google AI Ultra plan" option in the app). It is **separate from Antigravity**. It has its own tokens and its **own monthly quota**. The quota has **no effect** on Antigravity, Gemini app, or AI Studio limits.
- **Google AI Pro and Google AI Plus did not change.** Google states that they are **not eligible**. Workspace, Education, Google AI Ultra for Business, and shared family members are also not eligible.
- The 2026-12-01 Antigravity terms (Section 6) are **unchanged in substance**. Reuse of an Antigravity login, OAuth token, unofficial plugin, or proxy **stays forbidden, also inside an eligible app**.
- The Antigravity FAQ third-party answer now has a **new heading and a new anchor**. The FAQ anchor in `src/data/policies.json` no longer resolves.

## 2. What Google announced (question 1)

| Item | Verified fact | Source |
|---|---|---|
| Date | 2026-12-09 (blog byline "Dec 09, 2026"; JSON-LD `datePublished` 2026-12-09T22:30:00+00:00). Authors: Seth Odoom and Evan Otero, Google DeepMind. | [B1] |
| Status | "new pilot"; "fixed 30-day pilot (through January 9, 2027)". "Eligible apps, model availability, quotas, eligible plans, and future pilot duration may change." | [B1], [G1] |
| Eligible apps | Amp (Amp Frontier), fx (Vercel), Hermes Agent (Nous Research), omp (Stencil Labs), OpenClaw (OpenClaw Foundation), OpenCode (Anomaly), Pi (Earendil). | [G1] §Eligible coding agents |
| Mechanism | In the app's model provider settings, select **Google AI Ultra plan** (some CLIs show "Sign in with Google (AI Ultra)" or "Continue with Google"). The system browser opens. The user picks the personal `@gmail.com` account and selects **Connect**. The consent screen shows the **partner app's name and logo, never Antigravity's**. | [B1], [G1] §Connect an eligible app, §How this relates to Google Antigravity |
| Scope of grant | "Inference-only permissions to run Gemini model requests". No access to Gmail, Drive, Chat, Gemini app chats, Cloud Billing, or Gemini API keys. The app gets the basic profile (name, email, photo). | [B1], [G1] §Permissions and data handling |
| Token lifetime | "Google requires reconnecting every 7 days to renew access." Errors: `invalid_grant` or `invalid_dpop_proof`. Each connection is bound to the machine where setup starts. A copied credential file does not work on another machine. For SSH, forward the callback port or paste the `http://127.0.0.1:...` callback URL. | [G1] §Troubleshooting, §Connect an eligible app |
| Quota | An **added monthly allowance**, one shared pool across all seven apps and all models. **Zero impact** on Antigravity, Gemini app, and AI Studio limits. The size is not published. "A usage meter is coming soon." Larger models use the pool faster. Pool exhausted → `429`. A separate **1-minute burst limit** can also return `429`. | [G1] §How pilot quota limits work, §Troubleshooting, §FAQ |
| Models | Gemini 4 Neon (`gemini-4-neon`), Gemini 4 Carbon (`gemini-4-carbon`), Gemini 4 Hydrogen (`gemini-4-hydrogen`), Gemini 3.5 Flash-Lite (`gemini-flash-lite-latest`, `gemini-3.5-flash-lite`). These are Gemini models through the Gemini API path. They are not Antigravity harness sessions. | [B1], [G1] |
| Not supported | Google Search grounding, server-side Deep Research, File Search, image generation, TTS → `400`, `403`, or zero-quota `429`. | [G1] |
| Price | "No additional charge from Google" beyond the Ultra plan during the pilot. Apps may charge for their own optional hosting or features. | [B1], [G1] §FAQ |
| Data terms (caveat) | Requests "follow the Gemini API Additional Terms of Service for **Unpaid Services**". "Prompts, code context, tool calls, and responses may be logged and used to improve and develop Google products and models." Do not send confidential or regulated enterprise code. Use a paid Gemini API key for that. | [G1] §Permissions and data handling, [G3] |
| After quota or after the pilot | Connect a Gemini API key and claim the monthly Google Cloud API credits of the plan: Pro $10/month, Ultra $40/month (Ultra 5x) or $100/month (Ultra 20x). | [B1], [G1], [G2] |
| Region and age | Countries where both Google AI Ultra and the Gemini API are available. Verified age 18+. | [B1], [G1] §FAQ |
| Penalty | Use in unlisted apps, unofficial plugins, or proxies "may result in **permanent loss of access to this feature**". | [G1] §Eligible coding agents, §FAQ |

**List price — not verified.** The Google One plans page [P1] returns HTTP 200, but it renders prices on the client side and by region. The static HTML shows the tiers **Ultra 5x** and **Ultra 20x** without prices. This report does not state a USD price. Bifrost must not show "$249.99" until a primary source confirms the price per tier.

## 3. Only Ultra, or also Pro? (question 2)

Only personal Google AI Ultra. Primary evidence:

- Blog: "During the pilot, shared Google Family group members, Google AI Pro and Plus plans, and Google Workspace, Education, or Google AI Ultra for Business accounts are not eligible." [B1]
- Guide FAQ "Can I use Google AI Pro or another Google One plan?": "No. This pilot is available only to personal Google AI Ultra subscribers." [G1]
- Eligibility table: Ultra individual or paying family manager = supported. Ultra shared family member, AI Pro, AI Plus, no plan, Workspace/Education/Ultra for Business = not supported. [G1]
- Google One footnote 3 (Polish render): "Funkcja dostępna tylko dla menedżerów pakietu Google AI Ultra. To program pilotażowy." [P1]

For **Google AI Pro**, nothing changed on 2026-12-09. The Pro routes are still the 2026-12-01 Antigravity routes (unmodified `agy` through ACP, `agy -p`, tool or subagent) or a Gemini API key.

## 4. Interaction with Antigravity and the 2026-12-01 terms (question 3)

### 4.1 Two separate surfaces

The guide [G1] §"How this relates to Google Antigravity" states that the Ultra plan "supports two distinct coding surfaces that do not share credentials or quota":

1. **Google Antigravity (primary home):** highest weekly limits. Includes official integrations such as ACP in supported editors and apps (T3 Code is named) and CLI headless mode.
2. **Eligible third-party coding agents (pilot):** added monthly allowance "managed through Google AI Studio". Uses "its own authorization and tokens".

T3 Code does not need the pilot. It runs the official Antigravity runtime over ACP with its built-in Antigravity sign-in and uses Antigravity limits. [G1]

### 4.2 Antigravity FAQ — updated answer

The FAQ heading changed from "…(such as Claude Code, OpenClaw, or OpenCode)…" to **"Can I use third-party software (such as Hermes, OpenClaw, OpenCode, or Claude Code) with my Antigravity account?"**. The answer now starts with: "A Google AI Ultra plan can be used independently of your Antigravity login for Gemini inference in participating third-party apps (such as Hermes, OpenClaw, OpenCode, and others) when signing in with Google." It links to [G1]. The rest of the answer (forbidden actions, permitted unmodified harness use, penalty) repeats the 2026-12-01 text. [A2]

- New anchor (present in HTML): `#can-i-use-third-party-software-such-as-hermes-openclaw-opencode-or-claude-code-with-my-antigravity-account`.
- Old anchor in `policies.json` (`#…such-as-claude-code-openclaw-or-opencode…`): **0 matches** in the current HTML. The page still returns 200, but the link no longer goes to the answer.
- The headless-mode FAQ anchor is unchanged and still present.

### 4.3 Antigravity Additional Terms, Section 6

The current terms text [A1] has the same Section 6 wording that `policies.json` describes (forbidden: (a) Antigravity entitlements or OAuth tokens in third-party software outside the official runtime, (b) modify or bypass the runtime, or use the harness as a raw model proxy, (c) share, pool, or resell entitlements; permitted: the unmodified harness through ACP, as a tool or subagent, headless, and supported customization). The terms do not mention the Ultra pilot. The pilot is governed by the AI Studio guide and the Gemini API terms [G3]. The extracted terms text has no "last updated" date, so this report cannot prove that the page did not change on 2026-12-09. The Section 6 wording is identical in substance.

### 4.4 Answers

**Are third-party harnesses now officially allowed to use Google AI Ultra directly?** Yes, with limits. Only the **seven listed apps**, only through the app's **built-in "Google AI Ultra plan" sign-in**, only for **personal Ultra** accounts, only **until 2027-01-09** (unless Google extends it), only **Gemini model inference** from a separate monthly pool, under **Unpaid Services data terms**. This route is Gemini API inference. It does not give third-party apps the Antigravity harness or the Antigravity quota.

**What stays forbidden** (primary text in brackets):

1. Reuse of an Antigravity login, OAuth token, unofficial plugin, or proxy outside the official Antigravity runtime, **also inside an eligible app**. Penalty: Antigravity suspension. [B1], [G1], [A1], [A2]
2. Connection of the Ultra plan to any **unlisted** app, unofficial plugin, or proxy. Penalty: possible permanent loss of the pilot feature. [G1]
3. Any use of the pilot by **Google AI Pro / Plus**, Workspace, Education, Ultra for Business, or shared family members. [B1], [G1]
4. Modification or bypass of the Antigravity runtime, or use of the harness as a raw model proxy. [A1]
5. Sharing, pooling, or reselling entitlements across users. [A1]
6. Copying pilot credential files between machines (technically blocked; the connection is machine-bound). [G1]
7. Confidential, regulated, work, or commercial code on the personal pilot. Google directs this to a paid Gemini API key. [G1]

**Not changed:** the 2026-12-01 permission for unmodified `agy` through ACP, `agy -p`, and `agy` as a tool or subagent, on Pro and on Ultra, from Antigravity quota. The 2026-12-02 maintainer reply in `antigravity-cli#2065` (parallel unmodified `agy acp` workers for one user on one quota) is still the newest maintainer statement in that issue (last comments: 2026-12-02). **No source in this review says that unattended `agy` dispatch on Pro is forbidden.** The prompt asked about that item; the primary sources do not support it as a rule.

## 5. Required changes to `src/data/policies.json` (proposal; not applied)

Keep the id `google-ai-pro`. It is wired into `src/core/scoring.ts`, `src/core/urlState.ts`, `src/ui/bifrostCanvas.ts`, and `src/data/tools.json`. A new id would change scoring and URL state.

1. **Fix the broken FAQ anchor** (defect; the current link does not go to the answer):
   - Label: `Antigravity FAQ: third-party software`
   - URL: `https://antigravity.google/docs/faq#can-i-use-third-party-software-such-as-hermes-openclaw-opencode-or-claude-code-with-my-antigravity-account`
2. **`thirdPartyPosture`: add one paragraph after the Antigravity text**, for example: "Since 2026-12-09, a separate fixed pilot (through 2027-01-09) lets personal Google AI Ultra subscribers connect their plan to seven listed coding agents (Amp, fx, Hermes Agent, omp, OpenClaw, OpenCode, Pi) through each app's built-in Google AI Ultra plan sign-in. It gives inference-only access to Gemini 4 Neon, Carbon, Hydrogen, and Gemini 3.5 Flash-Lite from one added monthly allowance that does not touch Antigravity limits. Reconnection is required every 7 days. Google AI Pro and Plus are not eligible."
3. **`hardLine`: add** "Do not connect the Ultra plan to unlisted apps, plugins, or proxies (possible permanent loss of the pilot). Do not reuse an Antigravity login or token, also inside an eligible app. Pilot requests follow the Gemini API Unpaid Services terms: Google may log prompts, code, and responses and use them to improve its models. Use a paid Gemini API key for work or confidential code."
4. **`sources`: add** `Google blog: Ultra plan in eligible coding agents (2026-12-09)` → [B1], and `Google AI Studio: use your Google AI Ultra plan in eligible coding agents` → [G1]. Optional: `Gemini API terms: Unpaid Services` → [G3].
5. **`priceLabel`**: keep `AI Pro · Ultra plans`. Optional: `AI Pro · Ultra (5x / 20x) plans`. Do not add a price.
6. **`tone`**: keep `amber` (ToS caveat plus data-use caveat).
7. **Freshness**: the pilot ends 2027-01-09. Add a re-check task on or before that date.

Related items outside `policies.json` (for owner decision, not in scope): routes for OpenCode, OpenClaw, Hermes Agent, and Pi in `tools.json`, `harnesses.json`, and `harness-compare.json` can get a new "Google AI Ultra plan (pilot)" route. Amp, fx, and omp are not in the Bifrost dataset today (not checked in detail).

## 6. Sources and HTTP status (checked 2026-12-10 with `curl -sL`)

| Id | URL | HTTP |
|---|---|---|
| B1 | https://blog.google/innovation-and-ai/technology/developers-tools/google-ai-ultra-eligible-coding-agents/ | 200 |
| G1 | https://aistudio.google.com/docs/google-ai-plan-in-other-apps (Markdown source: `…/google-ai-plan-in-other-apps.md`, 200; `https://ai.google.dev/gemini-api/docs/google-ai-plan-in-other-apps` redirects here) | 200 |
| G2 | https://aistudio.google.com/docs/google-ai-plans | 200 (`.md` source) |
| G3 | https://aistudio.google.com/docs/terms (section `#unpaid-services`) | 200 |
| G4 | https://aistudio.google.com/docs/available-regions | 200 |
| G5 | https://aistudio.google.com/learn/claim-google-ai-plan-credits-in-ai-studio | 200 |
| A1 | https://antigravity.google/terms | 200 (→ `/terms/`) |
| A2 | https://antigravity.google/docs/faq#can-i-use-third-party-software-such-as-hermes-openclaw-opencode-or-claude-code-with-my-antigravity-account | 200 (anchor present) |
| A3 | https://antigravity.google/docs/faq#can-i-use-antigravity-cli-headless-mode-from-another-harness-or-share-accounts | 200 (anchor present) |
| A4 | https://antigravity.google/docs/cli/acp/ | 200 |
| A5 | https://github.com/google-antigravity/antigravity-cli/issues/2065 | 200 (newest comment 2026-12-02) |
| P1 | https://one.google.com/about/google-ai-plans/ | 200 (prices rendered on the client side; not read) |
| Apps | https://ampcode.com/ · https://fx.sh/ · https://hermesagent.com · https://stencil.so/ · https://openclaw.ai/ · https://opencode.ai/ · https://pi.dev/ | 200 each |

Not verified: list price per Ultra tier, the size of the monthly pilot allowance (not published), and the partner-side documentation of each app.
