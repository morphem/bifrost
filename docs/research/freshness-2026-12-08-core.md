# Freshness check: core control planes (2026-12-08)

- **Baseline:** `src/data/github-snapshot.json`, fetched 2026-12-04 14:23 UTC.
- **Check date:** 2026-12-08, from about 12:30 to 13:00 UTC.
- **Method:** `gh api` (REST and GraphQL), `gh release list`, `gh pr view`, `gh issue view`, and GraphQL search over issues, pull requests, and discussions. All claims link to a primary GitHub source.
- **Scope:** Paseo, T3 Code, Orca, Herdr, HAPI, Happy, Happier.
- **Rule:** This report records facts. It does not change `src/`. Section 9 lists the data changes that we recommend.

## 1. Repository metrics: baseline compared to live

| Repository | Stars (12-04 → 12-08) | Latest release (12-04 → 12-08) | Last push (12-08 UTC) | License |
|---|---|---|---|---|
| [getpaseo/paseo](https://github.com/getpaseo/paseo) | 27,080 → 27,490 (+410) | v0.19.1 → [v0.20.2](https://github.com/getpaseo/paseo/releases/tag/v0.20.2) (2026-12-08) | 12:05 | No change (`NOASSERTION`, recorded as "Other") |
| [pingdotgg/t3code](https://github.com/pingdotgg/t3code) | 89,140 → 93,032 (+3,892) | v0.1.13 → [v0.1.15](https://github.com/pingdotgg/t3code/releases/tag/v0.1.15) (2026-12-08) | 12:35 | MIT |
| [stablyai/orca](https://github.com/stablyai/orca) | 155,824 → 165,392 (+9,568) | v1.4.290 → [v1.4.299](https://github.com/stablyai/orca/releases/tag/v1.4.299) (2026-12-08) | 12:35 | MIT |
| [herdrdev/herdr](https://github.com/herdrdev/herdr) | 54,200 → 54,783 (+583) | v0.9.5 (no change); new prerelease [preview-2026-12-05-47171967debc](https://github.com/herdrdev/herdr/releases/tag/preview-2026-12-05-47171967debc) | 2026-12-05 21:06 | Apache-2.0 |
| [tiann/hapi](https://github.com/tiann/hapi) | 5,531 → 5,562 (+31) | v0.37.2 → [v0.37.3](https://github.com/tiann/hapi/releases/tag/v0.37.3) (2026-12-07) | 09:32 | AGPL-3.0 |
| [slopus/happy](https://github.com/slopus/happy) | 24,972 → 25,002 (+30) | GitHub "latest" stays `cli-1.2.5`; new stable tag [cli-1.2.8](https://github.com/slopus/happy/releases/tag/cli-1.2.8) (2026-12-07) | 12:28 | MIT |
| [happier-dev/happier](https://github.com/happier-dev/happier) | 2,492 → 2,647 (+155) | `ui-mobile-stable` → [ui-web-v0.2.28](https://github.com/happier-dev/happier/releases/tag/ui-web-v0.2.28) family (2026-12-07) | 12:25 | MIT |

Note on Happy: the GitHub "latest release" API still returns `cli-1.2.5` (2026-09-22), but the repository published [cli-1.2.8](https://github.com/slopus/happy/releases/tag/cli-1.2.8) on 2026-12-07. `npm run refresh:github` will continue to record `cli-1.2.5` unless the script reads the release list instead of `/releases/latest`.

No `LICENSE` file changed in any of the seven repositories since 2026-12-04. Only Happy changed `PRIVACY.md` (see section 7).

## 2. Paseo (getpaseo/paseo)

### 2.1 Releases since v0.19.1

| Release | Date (UTC) | Content |
|---|---|---|
| [v0.19.2](https://github.com/getpaseo/paseo/releases/tag/v0.19.2) | 2026-12-05 | Fixes only. OpenCode v2 and Codex skills picked inline now load ([#12142](https://github.com/getpaseo/paseo/pull/12142), [#12143](https://github.com/getpaseo/paseo/pull/12143)). Desktop image attachments no longer disappear ([#12082](https://github.com/getpaseo/paseo/pull/12082)). |
| [v0.19.3](https://github.com/getpaseo/paseo/releases/tag/v0.19.3) | 2026-12-06 | One fix: two agents that wait for each other no longer wake each other in a loop ([#11969](https://github.com/getpaseo/paseo/pull/11969)). |
| [v0.20.0](https://github.com/getpaseo/paseo/releases/tag/v0.20.0) | 2026-12-07 | Large feature release. See 2.2. |
| [v0.20.1](https://github.com/getpaseo/paseo/releases/tag/v0.20.1) | 2026-12-07 | Docker installs list Paseo MCP tools again (`zod` version mismatch, [#12399](https://github.com/getpaseo/paseo/pull/12399)). |
| [v0.20.2](https://github.com/getpaseo/paseo/releases/tag/v0.20.2) | 2026-12-08 | Agents in supervised modes can create Pi or cross-provider agents through MCP tools again. Self-escalation stays blocked ([#12446](https://github.com/getpaseo/paseo/pull/12446)). |

### 2.2 v0.20.0 items that affect Bifrost axes

Source for all items: [v0.20.0 release notes](https://github.com/getpaseo/paseo/releases/tag/v0.20.0).

- **Breaking (Claude Code):** Claude Code sessions with MCP servers require Claude Code 2.1.326 or later. Paseo now sends MCP credentials over stdin, not on the command line ([#11911](https://github.com/getpaseo/paseo/pull/11911)). Privacy gain: credentials no longer show in process lists.
- **Security, agent permissions:** Agent MCP tools enforce caller lineage, cross-provider mode ceilings, and reserved `paseo.*` labels. Agents cannot approve their own permissions ([#11862](https://github.com/getpaseo/paseo/pull/11862)). v0.20.2 relaxed one case of this ([#12446](https://github.com/getpaseo/paseo/pull/12446)).
- **Security, browser:** Desktop browser automation tabs, uploads, host routing, and browser profiles are scoped to the active host and workspace ([#11893](https://github.com/getpaseo/paseo/pull/11893)). Link opening blocks `javascript:`, `data:`, and `file:` ([#12083](https://github.com/getpaseo/paseo/pull/12083)).
- **Security, voice:** Downloaded local speech model archives are checked against pinned SHA-256 digests and exact sizes ([#12091](https://github.com/getpaseo/paseo/pull/12091)).
- **Supply chain:** Published `@getpaseo/cli` and `@getpaseo/server` pin direct dependencies to exact lockfile versions ([#12113](https://github.com/getpaseo/paseo/pull/12113)).
- **Auth:** Set, change, or remove a daemon password from Devices or the CLI with no restart ([#11892](https://github.com/getpaseo/paseo/pull/11892), [#11895](https://github.com/getpaseo/paseo/pull/11895)). Settings → Devices shows peer IP addresses and device types ([#11902](https://github.com/getpaseo/paseo/pull/11902)).
- **Transport:** Large WebSocket frames are compressed, and protected relay traffic uses binary frames. Sync and diff bandwidth drops by up to 80 % ([#12117](https://github.com/getpaseo/paseo/pull/12117), [#12114](https://github.com/getpaseo/paseo/pull/12114), [#12134](https://github.com/getpaseo/paseo/pull/12134)).
- **Providers / usage:** Oh My Pi has its own usage source ([#12231](https://github.com/getpaseo/paseo/pull/12231)). `list_profiles` returns account usage and quota; OpenRouter usage matching extends to Pi and Oh My Pi ([#12112](https://github.com/getpaseo/paseo/pull/12112)). Constrained agents can launch Antigravity subagents inside their permission ceiling ([#12174](https://github.com/getpaseo/paseo/pull/12174)).
- **ACP robustness:** An oversized ACP stdout line fails only that session, not the daemon worker ([#11894](https://github.com/getpaseo/paseo/pull/11894)). Windows ACP cancel no longer deadlocks ([#12216](https://github.com/getpaseo/paseo/pull/12216)).
- **Plugins:** Plugins can register keyboard shortcuts ([#12122](https://github.com/getpaseo/paseo/pull/12122)), embed live agent chats with `<AgentChat>`, and render sandboxed HTML with `<HtmlFrame>` ([#9602](https://github.com/getpaseo/paseo/pull/9602), [#11943](https://github.com/getpaseo/paseo/pull/11943)). macOS desktop plugins can load native `.node` addons ([#11958](https://github.com/getpaseo/paseo/pull/11958)). There is **no** dictation provider registration in this release.
- **Voice fixes:** Local dictation and TTS work on Windows paths with non-ASCII characters ([#12241](https://github.com/getpaseo/paseo/pull/12241)). iOS dictated text that starts with `I` or `M` is no longer attached as a `.tiff` image ([#11232](https://github.com/getpaseo/paseo/pull/11232)).
- **UI:** LaTeX math renders on all clients ([#11966](https://github.com/getpaseo/paseo/pull/11966)); fast workspace switcher ([#12116](https://github.com/getpaseo/paseo/pull/12116)); startup loads 8 MiB less code ([#12151](https://github.com/getpaseo/paseo/pull/12151)).
- **Pricing and licensing:** No release note since v0.19.1 mentions pricing, a paid tier, or a license change.

### 2.3 Deep dive: Discussion #6739 and the dictation buffer-drop bug

**Discussion status.** [Discussion #6739](https://github.com/getpaseo/paseo/discussions/6739) ("Let a plugin supply the composer's dictation engine") was opened by `luoph` on 2026-10-12 in the Ideas category. It proposes `server.registerDictationProvider(...)` and a `PluginDictationSession` interface (`append(pcm16le)`, `commit()`, `close()`, with `emit.partial` and `emit.final`). On 2026-12-08 it has two top-level comments, no replies, and no marked answer:

1. `morphem`, 2026-11-25 ([comment](https://github.com/getpaseo/paseo/discussions/6739#discussioncomment-19901264)): supports the proposal for long Polish dictation from Android to a LAN Whisper server. Lists three limits: batch-only latency with no live partials; audio loss at the 15 s auto-commit, because `OpenAISTT.commit()` clears `pcm16` in `finally` after the HTTP request; and a 25 s finalization cap when `PASEO_DICTATION_AUTO_COMMIT_SECONDS=0`.
2. `projectkite`, 2026-12-07 02:35 UTC ([comment](https://github.com/getpaseo/paseo/discussions/6739#discussioncomment-20194083)): supports the proposal and gives latency data. Forwarding audio during the recording saved a median of 495 ms (30 s clip) and 571 ms (60 s clip) on the daemon-to-endpoint leg. The comment ends: "I also reproduced the buffer issue noted above on v0.19.3 using a delayed local endpoint. PCM appended during an in-flight batch request was missing from the next upload. A batch implementation should rotate the segment buffer at commit so recording can continue while the previous request completes."

No maintainer and no `paseo-bot` reply is present in #6739.

**New related discussion.** `projectkite` also opened [Discussion #12308](https://github.com/getpaseo/paseo/discussions/12308) ("Stream audio from the daemon in built-in dictation", 2026-12-07 02:52 UTC, Ideas). It asks the stock OpenAI adapter to stream audio during recording and links the adapter code at commit [`8ee6499`, `stt.ts` lines 112–150](https://github.com/getpaseo/paseo/blob/8ee6499bbcf737962830fc8e4600608c8d6fa070/packages/server/src/server/speech/providers/openai/stt.ts#L112-L150). It states that this can ship separately from #6739 and from the live transcript UI ([Discussion #9630](https://github.com/getpaseo/paseo/discussions/9630)). It has no comments.

**Code status on `main`.** At `main` commit [`4410b05`](https://github.com/getpaseo/paseo/commit/4410b0515526c62c7c1810921db4cea148b7ff5c) (2026-12-08 11:30 UTC), [`packages/server/src/server/speech/providers/openai/stt.ts`](https://github.com/getpaseo/paseo/blob/main/packages/server/src/server/speech/providers/openai/stt.ts) still resets `segmentId` and `pcm16 = Buffer.alloc(0)` in the `finally` block that runs after the transcription request (lines 162–165). The last commit that changed this file is [`f12c9e9`](https://github.com/getpaseo/paseo/commit/f12c9e9cfa) from 2026-06-25. **The bug is not fixed on `main`, and it is present in v0.20.2.**

**Open fixes that already exist (none merged):**

| Item | State | Note |
|---|---|---|
| [PR #9028](https://github.com/getpaseo/paseo/pull/9028) "Speech-to-text drops a few seconds of voice every 15 seconds" (`paulfab`, 2026-11-07) | Open, labels `bug`, `triaged`, no review | Exact fix for the morphem/projectkite bug: detach the buffer and rotate `segmentId` synchronously in `commit()` before the request. |
| [PR #6310](https://github.com/getpaseo/paseo/pull/6310) "preserve dictation audio and remove transcription prompt echo" (`joeyhotz`, 2026-10-07) | Open, `bug`, `triaged` | `paseo-bot` [reproduced the audio-retention failure on main](https://github.com/getpaseo/paseo/pull/6310) on 2026-10-20 and said work is tracked in issues #3015 and #5803. |
| [PR #7291](https://github.com/getpaseo/paseo/pull/7291) "stop sending a default transcription prompt" (`d0zingcat`) | Open, changes requested | Related (prompt echo / wrong language), not the buffer drop. `paseo-bot` commented on 2026-12-05. |
| [PR #8895](https://github.com/getpaseo/paseo/pull/8895) "Keep unrequested transcription instructions out of dictation" (`paseo-bot`) | Open | Prompt fix, not the buffer drop. |
| [Issue #3015](https://github.com/getpaseo/paseo/issues/3015) "Dictation can drop or duplicate transcript text" | Open, 11 comments, last 2026-11-30 | The tracking issue for the buffer drop. |
| [Issue #5803](https://github.com/getpaseo/paseo/issues/5803) "default English prompt is echoed … fixed 15 s chunks split words" | Open | Workaround in thread: `PASEO_DICTATION_TRANSCRIPTION_PROMPT=""`. |

**Keyword search result (GraphQL search, repository `getpaseo/paseo`, 2026-12-08):**

- `PluginDictation`, `autoCommit`, `AUTO_COMMIT`, `morphem`: zero issues and pull requests.
- `registerDictationProvider`: only Discussion #6739.
- `6739`: only Discussion #6739 itself and [Discussion #10523](https://github.com/getpaseo/paseo/discussions/10523) (transcript formatting). No pull request references #6739.
- `OpenAISTT`: the open pull requests and issues in the table above, plus [#11836](https://github.com/getpaseo/paseo/pull/11836) (custom model and voice IDs), [#11681](https://github.com/getpaseo/paseo/pull/11681) (CJK language pipeline), and [issue #11130](https://github.com/getpaseo/paseo/issues/11130) (deprecated OpenAI STT models).

**Conclusion.** On 2026-12-08 there is no merged fix, no maintainer response, and no pull request for the plugin dictation API. The buffer drop has one targeted open pull request (#9028) and one broader open pull request (#6310), both unreviewed by a human maintainer. The workaround in the lab stays `PASEO_DICTATION_AUTO_COMMIT_SECONDS=0`, with the 25 s finalization cap.

## 3. T3 Code (pingdotgg/t3code)

Stable releases: [v0.1.14](https://github.com/pingdotgg/t3code/releases/tag/v0.1.14) (2026-12-05) and [v0.1.15](https://github.com/pingdotgg/t3code/releases/tag/v0.1.15) (2026-12-08). Prereleases: 18 nightly builds from `v0.1.14-nightly.20261204.5690` to [`v0.1.16-nightly.20261208.5905`](https://github.com/pingdotgg/t3code/releases/tag/v0.1.16-nightly.20261208.5905), and Android beta [`android-beta-846`](https://github.com/pingdotgg/t3code/releases/tag/android-beta-846) (build 2.5.0, 2026-12-05).

Changes that affect Bifrost axes:

- **Voice: read-aloud (TTS) in v0.1.15.** [PR #35910](https://github.com/pingdotgg/t3code/pull/35910) (merged 2026-12-06) adds optional read-aloud on web, desktop, and mobile. It is off by default. Providers: system voices, a local model on the environment, or Grok TTS, OpenRouter, and ElevenLabs with the keys saved for dictation. OpenAI TTS is not offered because the public OpenAI speech models stop on 2027-01-06. This changes the current statement "TTS conversation is unverified" for T3 Code.
- **Voice fixes:** failed cloud transcriptions offer Retry ([#48767](https://github.com/pingdotgg/t3code/pull/48767)); voice settings show Not set until a transcription destination is chosen ([#48632](https://github.com/pingdotgg/t3code/pull/48632)); manual speech model unload ([#41501](https://github.com/pingdotgg/t3code/pull/41501), nightly).
- **Antigravity:** T3 Code now prefers a compatible `agy` on `PATH` and runs `agy update` for it; it falls back to the managed download ([#47244](https://github.com/pingdotgg/t3code/pull/47244), v0.1.15). This fits the unmodified-`agy` boundary in Bifrost's ToS model.
- **Providers:** leftovers of the retired Grok CLI provider were removed ([#49128](https://github.com/pingdotgg/t3code/pull/49128)); the README lists Grok Build once ([#49126](https://github.com/pingdotgg/t3code/pull/49126)). Cursor SDK moved to 1.5.2 and 1.5.4 ([#44768](https://github.com/pingdotgg/t3code/pull/44768), [#48531](https://github.com/pingdotgg/t3code/pull/48531)). ACP v1 bindings moved to schema v1.35.0 ([#46397](https://github.com/pingdotgg/t3code/pull/46397)). Add a provider from the model picker ([#51065](https://github.com/pingdotgg/t3code/pull/51065), nightly).
- **T3 Connect (privacy, remote):** every signed-in client now adds and connects to every machine on the T3 Connect account by default ([#49797](https://github.com/pingdotgg/t3code/pull/49797), v0.1.15). Headless hosts can be approved from a signed-in device ([#49448](https://github.com/pingdotgg/t3code/pull/49448)).
- **Telemetry:** configured OTLP endpoint and download URLs are redacted from telemetry, and saved OTLP endpoints no longer receive `T3CODE_OTLP_HEADERS` ([#49288](https://github.com/pingdotgg/t3code/pull/49288)). The telemetry default did not change in the reviewed notes.
- **Automation:** fixed-time scheduled tasks that are interrupted before dispatch no longer skip the slot ([#49417](https://github.com/pingdotgg/t3code/pull/49417)); GitLab CI jobs can be read and retried ([#45027](https://github.com/pingdotgg/t3code/pull/45027)); Forgejo auto-merge ([#38773](https://github.com/pingdotgg/t3code/pull/38773)); Jira Cloud issue tracker ([#38003](https://github.com/pingdotgg/t3code/pull/38003)).
- **MCP:** MCP servers and skills per thread ([#45175](https://github.com/pingdotgg/t3code/pull/45175)); MCP servers reference environment variables instead of keys in `settings.json` ([#45306](https://github.com/pingdotgg/t3code/pull/45306)).
- **Mobile:** an experimental React Nitro port of the mobile app (`apps/mobile-nitro`, [#49141](https://github.com/pingdotgg/t3code/pull/49141)); camera capture from the attachment menu ([#50467](https://github.com/pingdotgg/t3code/pull/50467)); streaming haptics opt-in ([#49810](https://github.com/pingdotgg/t3code/pull/49810)).
- **Localization:** Polish UI ([#41463](https://github.com/pingdotgg/t3code/pull/41463), v0.1.14).
- **Pricing and licensing:** no change found.

## 4. Orca (stablyai/orca)

Nine stable releases: [v1.4.291](https://github.com/stablyai/orca/releases/tag/v1.4.291) to [v1.4.299](https://github.com/stablyai/orca/releases/tag/v1.4.299) (2026-12-05 to 2026-12-08). No prereleases.

- **Automatic account switching (ToS caveat).** Experimental in [v1.4.291](https://github.com/stablyai/orca/releases/tag/v1.4.291), Beta in [v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292). When an agent reaches a usage limit, Orca switches to the next saved Claude or Codex account. [v1.4.297](https://github.com/stablyai/orca/releases/tag/v1.4.297) continues chats on another account or after a reset; [v1.4.299](https://github.com/stablyai/orca/releases/tag/v1.4.299) shows a usage gauge per saved account. [v1.4.295](https://github.com/stablyai/orca/releases/tag/v1.4.295) adds a "Use reset" action for Claude usage limits. Bifrost treats rotation of several subscription accounts to avoid limits as a provider-terms risk (same class as Happier account pools).
- **Providers.** Gemini CLI returns for Gemini Code Assist Standard and Enterprise, Vertex AI, and paid API key users; MiniMax Code (MiniMax M4) and Qoder CLI CN are new ([v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292)). Antigravity chats run on the latest Antigravity ACP, each chat isolated on its own server ([v1.4.295](https://github.com/stablyai/orca/releases/tag/v1.4.295)). A terminal sign-in to another Google account is saved and used ([v1.4.295](https://github.com/stablyai/orca/releases/tag/v1.4.295)). ACP session renames update Orca tab titles ([v1.4.296](https://github.com/stablyai/orca/releases/tag/v1.4.296)).
- **Browser (privacy).** The built-in browser imports Chrome and Chromium extensions, browsing history from Chrome, Brave, Edge, Arc, Vivaldi, Firefox, and Safari, and cookies, including Google sign-ins ([v1.4.297](https://github.com/stablyai/orca/releases/tag/v1.4.297)).
- **Platforms.** WSL hosts are on by default on Windows ([v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292)). The Rust terminal host is on by default ([v1.4.296](https://github.com/stablyai/orca/releases/tag/v1.4.296)). Headless chats survive `orcad` and `orca serve` restarts on macOS and Linux ([v1.4.291](https://github.com/stablyai/orca/releases/tag/v1.4.291)).
- **Mobile.** Relay redials when the phone is back online ([v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292)); Android phone terminal typing fixed ([v1.4.293](https://github.com/stablyai/orca/releases/tag/v1.4.293)); background uploads to paired hosts ([v1.4.297](https://github.com/stablyai/orca/releases/tag/v1.4.297)).
- **Bots and automation.** Bots linked to projects with bot-scoped MCP servers ([v1.4.296](https://github.com/stablyai/orca/releases/tag/v1.4.296)); bots post charts and tables to Slack ([v1.4.295](https://github.com/stablyai/orca/releases/tag/v1.4.295)); idle task chats close themselves ([v1.4.299](https://github.com/stablyai/orca/releases/tag/v1.4.299)).
- **Chat.** Fork and rewind with any agent, including workspace files ([v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292)); Skills over MCP in Claude chats, Claude Code 2.1.248 or later ([v1.4.296](https://github.com/stablyai/orca/releases/tag/v1.4.296)).
- **Pricing and licensing:** no change found in release notes.

## 5. Herdr (herdrdev/herdr)

- No stable release since [v0.9.5](https://github.com/herdrdev/herdr/releases/tag/v0.9.5) (2026-10-14).
- One prerelease: [preview-2026-12-05-47171967debc](https://github.com/herdrdev/herdr/releases/tag/preview-2026-12-05-47171967debc) (2026-12-05), [compare v0.9.0…47171967](https://github.com/herdrdev/herdr/compare/v0.9.0...47171967debcccb0d1997e645df6247261b3cbaa).
- Five commits since 2026-12-04, all on 2026-12-05: GitHub Copilot CLI state detection ([`e1f538c`](https://github.com/herdrdev/herdr/commit/e1f538ce65), [`4717196`](https://github.com/herdrdev/herdr/commit/47171967de)), OSC 7501 program status ([`3e31b84`](https://github.com/herdrdev/herdr/commit/3e31b84e2a), #6349), reporting agents own their pane identity ([`275f864`](https://github.com/herdrdev/herdr/commit/275f864a0d)), preview docs ([`fc0f99a`](https://github.com/herdrdev/herdr/commit/fc0f99a5c5)).
- Cross-tool link: Happier now supports Herdr Core (`hc`) as a Claude terminal host (see section 8).
- No change to voice, telemetry, pricing, or license.

## 6. HAPI (tiann/hapi)

- [v0.37.3](https://github.com/tiann/hapi/releases/tag/v0.37.3) (2026-12-07), [compare v0.37.2…v0.37.3](https://github.com/tiann/hapi/compare/v0.37.2...v0.37.3).
- **Peer sessions:** session receipts table and protocol ([#2747](https://github.com/tiann/hapi/pull/2747)) and peer replies through the hub ([#2748](https://github.com/tiann/hapi/pull/2748)), parts 1 and 2 of issue #2746.
- **Android:** interactive remote terminal ([#2187](https://github.com/tiann/hapi/pull/2187)), chat-embedded agent PTY panel ([#2188](https://github.com/tiann/hapi/pull/2188)), live status panel for goals, todos, subagents, and terminals ([#2194](https://github.com/tiann/hapi/pull/2194)), subagent roster ([#2195](https://github.com/tiann/hapi/pull/2195)), machine settings and **dictation overrides** ([#2140](https://github.com/tiann/hapi/pull/2140)), session export to JSON or Markdown ([#2142](https://github.com/tiann/hapi/pull/2142)), multi-URL failover and weak-network hardening ([#2802](https://github.com/tiann/hapi/pull/2802)).
- **Cursor:** plan, question, and task events render on all clients ([#2630](https://github.com/tiann/hapi/pull/2630)); stream-drop retry on `main` after the release ([#2821](https://github.com/tiann/hapi/pull/2821)).
- **Antigravity:** quota commands get 10 s instead of 5 s on `main` ([#2827](https://github.com/tiann/hapi/pull/2827)).
- No change to pricing (the paid native apps), telemetry, or license found.

## 7. Happy (slopus/happy)

- **Release:** [cli-1.2.8](https://github.com/slopus/happy/releases/tag/cli-1.2.8) (2026-12-07). `happy auth login` now starts the background daemon. The Claude model chip reports the current model, and `--model` reaches local Claude ([#2127](https://github.com/slopus/happy/pull/2127)). There are no GitHub release entries for `cli-1.2.6` or `cli-1.2.7` stable.
- **New paid hosted tier (pricing change).** 226 commits since 2026-12-04. The mobile apps add a **Happy Cloud** sign-up path with a waitlist that reserves a server handle ([`ba5353c`](https://github.com/slopus/happy/commit/ba5353c4f82a9054a1959cb2bf0cefad956fff17), 2026-12-05), and Happy Cloud computers with unlimited concurrency ([`6452dca`](https://github.com/slopus/happy/commit/6452dca4bb38ad2feaed65984a3c8ecbf4e05819)). On 2026-12-08, iOS and Android add **Settings › Billing** for a Happy Agent server: credit bought through Stripe Checkout, an optional card on file, a monthly spending cap, and a ledger. Billing is read-only on mobile ([`7b596d5`](https://github.com/slopus/happy/commit/7b596d5c63b55e09e2659bdf231347f9b1bf96ad), [`f959d61`](https://github.com/slopus/happy/commit/f959d61959)). Public pricing is not in the repository.
- **Analytics change (privacy).** Analytics catalog v7 ([`636bd5e`](https://github.com/slopus/happy/commit/636bd5e96a6f0dd789953e26093c9340a0030832), 2026-12-04) and the iOS implementation ([`23f654e`](https://github.com/slopus/happy/commit/23f654ed714bcd176dec335dc54e9ecdc3dbc241)) attach a hashed account identity (`happy_identity`, `account_kind`, `connection_hash`, `member_role`) to every event, and add onboarding and `screen_viewed` events. `distinct_id` stays the install ID. Analytics state is kept "only while consent is settled". `PRIVACY.md` was updated in the same commit to disclose the server hash and the Cloud role.
- **Other:** channel and DM bubbles on iOS and Android, a push alert reset when the person writes, a side panel for Happy CLI accounts.
- **License:** no change.

## 8. Happier (happier-dev/happier)

- **Stable:** the v0.2.27/v0.2.28 family on 2026-12-07: [ui-web-v0.2.28](https://github.com/happier-dev/happier/releases/tag/ui-web-v0.2.28), [ui-mobile-v0.2.28](https://github.com/happier-dev/happier/releases/tag/ui-mobile-v0.2.28), [ui-desktop-v0.2.28](https://github.com/happier-dev/happier/releases/tag/ui-desktop-v0.2.28), [server-v0.2.28](https://github.com/happier-dev/happier/releases/tag/server-v0.2.28), [cli-v0.2.27](https://github.com/happier-dev/happier/releases/tag/cli-v0.2.27), [stack-v0.2.27](https://github.com/happier-dev/happier/releases/tag/stack-v0.2.27). Prereleases: eight `-dev` tags on 2026-12-06.
- **Voice:** in local voice direct-session mode, the user can choose to insert the transcript into the composer for editing instead of sending it at once. Sending at once stays the default. Hang-up now stops local voice startup and pending input.
- **Providers:** Kimi Code 2.9.0 or later gets Plan mode, plan review, and structured questions. ACP model changes show in the transcript. Antigravity readiness accepts `agy.exe` on Windows. Devin YOLO mode reports when no bypass mode exists.
- **Terminal hosts:** `agent-manager` (private tmux server) and **Herdr Core (`hc`)** for Claude unified terminals on macOS and Linux.
- **MCP:** optional direct HTTP/SSE MCP delivery to Claude Code with `HAPPIER_CLAUDE_MCP_DIRECT_HTTP=1`, off by default.
- **Automation:** `session send --wait` uses the turn evidence of the sent message.
- No change to analytics defaults, account pools, pricing, or license found in these notes.

## 9. Recommended data changes (not applied)

### 9.1 `src/data/github-snapshot.json`

Run `npm run refresh:github`. Expected values: Paseo v0.20.2 (2026-12-08), T3 Code v0.1.15, Orca v1.4.299, HAPI v0.37.3, Happier `ui-web-v0.2.28`. Happy will stay `cli-1.2.5` because of the `/releases/latest` behaviour (section 1). Decide if the refresher must handle this case.

### 9.2 `src/data/tools.json`

| Tool | Field | Recommendation |
|---|---|---|
| `paseo` | `verifiedAt`, `privacy.optOutQuality` / `authFileReads` | Set `verifiedAt` to 2026-12-08. Add: since v0.20.0, Claude MCP credentials go over stdin (Claude Code 2.1.326 or later required), and daemon passwords rotate live. Source: [v0.20.0](https://github.com/getpaseo/paseo/releases/tag/v0.20.0). |
| `paseo` | `capabilities.domainsSummary` | Add: since v0.20.0, browser automation tabs and profiles are scoped to the active host and workspace ([#11893](https://github.com/getpaseo/paseo/pull/11893)). |
| `paseo` | `capabilities.voiceSummary` / `keyGap` | Add the verified fact: OpenAI-compatible batch dictation drops audio that arrives during an in-flight 15 s segment upload; reproduced on v0.19.3 ([#6739 comment](https://github.com/getpaseo/paseo/discussions/6739#discussioncomment-20194083)); fix [#9028](https://github.com/getpaseo/paseo/pull/9028) open and unmerged; still in `main` at v0.20.2. Use amber (caveat) tone. |
| `paseo` | `labNote` | The lab runs 0.17.4. State this as before, or update after the lab upgrades. |
| `t3-code` | `capabilities.voiceSummary` | Replace "TTS conversation is unverified" with: optional read-aloud since v0.1.15, off by default; system voices, a local model, or Grok TTS, OpenRouter, ElevenLabs ([#35910](https://github.com/pingdotgg/t3code/pull/35910)). Custom STT URL stays unverified. |
| `t3-code` | `subscriptions.google-ai-pro` | Add: since v0.1.15, T3 Code prefers a compatible `agy` on `PATH` ([#47244](https://github.com/pingdotgg/t3code/pull/47244)). |
| `t3-code` | `privacy` | Add: since v0.1.15, T3 Connect clients auto-connect to every machine on the account ([#49797](https://github.com/pingdotgg/t3code/pull/49797)); OTLP URLs are redacted from telemetry ([#49288](https://github.com/pingdotgg/t3code/pull/49288)). |
| `orca` | `subscriptions.claude-pro`, `chatgpt-plus` (`tosNote`), `keyGap` | Add an amber ToS note: automatic account switching (Beta since v1.4.292) rotates saved Claude and Codex accounts at usage limits ([v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292), [v1.4.297](https://github.com/stablyai/orca/releases/tag/v1.4.297)). |
| `orca` | `harnesses` / `subscriptions` | Add Gemini CLI (Code Assist Standard/Enterprise, Vertex AI, API key), MiniMax Code, Qoder CLI CN ([v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292)); Antigravity chats on isolated ACP servers ([v1.4.295](https://github.com/stablyai/orca/releases/tag/v1.4.295)). |
| `orca` | `privacy` | Add: the built-in browser can import extensions, history, and cookies from local browsers ([v1.4.297](https://github.com/stablyai/orca/releases/tag/v1.4.297)). |
| `herdr` | `verifiedAt` only | No content change. |
| `hapi` | `capabilities.voiceSummary`, `domainsSummary` | Add: Android dictation overrides and interactive remote terminal in v0.37.3; peer replies through the hub ([v0.37.3](https://github.com/tiann/hapi/releases/tag/v0.37.3)). |
| `happy` | `privacy`, `keyGap`, `surfaces.hosting` | Add: a paid hosted Happy Cloud (waitlist, Stripe credit billing, monthly cap) is in development since 2026-12-05 ([`7b596d5`](https://github.com/slopus/happy/commit/7b596d5c63b55e09e2659bdf231347f9b1bf96ad)); analytics v7 attaches hashed account identity to every event ([`23f654e`](https://github.com/slopus/happy/commit/23f654ed714bcd176dec335dc54e9ecdc3dbc241)). |
| `happier` | `capabilities.voiceSummary`, `harnesses` | Add: local voice can insert the transcript into the composer for editing (v0.2.28); Kimi Code plan mode; Herdr Core terminal host ([ui-web-v0.2.28](https://github.com/happier-dev/happier/releases/tag/ui-web-v0.2.28)). |

### 9.3 `src/data/field-notes.json` (candidate notes)

1. **Paseo, dictation buffer drop, reproduced (amber).** `projectkite` reproduced on v0.19.3 that PCM appended during an in-flight batch request is missing from the next upload. Sources: [#6739 comment](https://github.com/getpaseo/paseo/discussions/6739#discussioncomment-20194083), [PR #9028](https://github.com/getpaseo/paseo/pull/9028), [`stt.ts` on main](https://github.com/getpaseo/paseo/blob/main/packages/server/src/server/speech/providers/openai/stt.ts).
2. **Paseo, streaming dictation latency data (sky).** Forwarding audio during recording saved a median of about 0.5 s (30 s clip) and 0.57 s (60 s clip) on the daemon-to-endpoint leg. Sources: [#6739 comment](https://github.com/getpaseo/paseo/discussions/6739#discussioncomment-20194083), [Discussion #12308](https://github.com/getpaseo/paseo/discussions/12308).
3. **Orca, automatic account switching (amber, ToS).** Source: [v1.4.292](https://github.com/stablyai/orca/releases/tag/v1.4.292).
4. **Happy, Happy Cloud with Stripe billing (amber, pricing).** Source: [`7b596d5`](https://github.com/slopus/happy/commit/7b596d5c63b55e09e2659bdf231347f9b1bf96ad).
5. **T3 Code, read-aloud providers (cyan).** Source: [PR #35910](https://github.com/pingdotgg/t3code/pull/35910).

## 10. Limits of this check

- Release notes and commit messages are the main evidence. No binary was run and no network trace was taken.
- The REST search quota ran out during the check; the keyword searches used GraphQL search instead. GraphQL search covers issues, pull requests, and discussions, but not commit messages. Commits that touch `stt.ts` were checked with the commits API by path.
- Happy Cloud pricing values (credit price, plan names) are not in the public repository.
