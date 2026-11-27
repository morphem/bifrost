# Bifrost community field report

**Verification date** 2026-11-27 (UTC)

The audit covers the 15 entries in [the tool catalog](../../src/data/tools.json). GitHub metrics come from `gh api` queries for repository metadata, `releases/latest`, and recent published releases. The release review also checked recent commits on the default branch. The community review sampled GitHub discussions, highly commented issues, targeted issue searches, Hacker News, Reddit, and project showcases.

X/Twitter coverage relies on public search indexing and links published in project showcases. The audit used no direct X API access. X returned HTTP 403 for the sampled OpenClaw posts. The report cites the official showcase for the attributed account. Practitioner posts describe individual experiences. Project demos and documented workflows carry explicit labels. Historical issue reports refer to the versions and conditions their authors describe.

## Freshness Delta Table (2026-11-26 → 2026-11-27)

The baseline is the [checked-in GitHub snapshot](../../src/data/github-snapshot.json), with 14 entries recorded at 12:20 UTC on 26 November. Herdr's baseline is 13:31 UTC on 27 November. GitHub returned the new values at about 14:03 UTC on 27 November. Push times use the repository-level `pushed_at` field. Some baseline push times have day precision only. Each repository link opens its GitHub API record. Each tag links to its published release.

| Tool and repository API | Latest release tag, baseline → GitHub latest | Last push UTC, baseline → observed | Stars, baseline → observed (delta) | Changes in the window |
| --- | --- | --- | ---: | --- |
| [Paseo](https://api.github.com/repos/getpaseo/paseo) | `v0.17.4` → [`v0.18.0`](https://github.com/getpaseo/paseo/releases/tag/v0.18.0), 27 Nov | 26 Nov 11:55:34 → 27 Nov 13:53:39 | 25,612 → 25,907 (+295) | [`v0.17.5`](https://github.com/getpaseo/paseo/releases/tag/v0.17.5) added Tailscale controls to host settings. [`v0.17.6`](https://github.com/getpaseo/paseo/releases/tag/v0.17.6) removed the background Antigravity usage check. `v0.18.0` added a remote workspace browser proxy and per-device notification settings. Its Antigravity ACP integration requires CLI 1.5.1 or later. |
| [T3 Code](https://api.github.com/repos/pingdotgg/t3code) | `v0.1.12` → [`v0.1.13`](https://github.com/pingdotgg/t3code/releases/tag/v0.1.13), 26 Nov | 26 Nov 12:18:02 → 27 Nov 14:00:54 | 80,278 → 81,759 (+1,481) | Stable release after the baseline. It added named concurrency pools and links from workflow runs to issues or pull requests. It removed [Antigravity quota reads through internal Google APIs](https://github.com/pingdotgg/t3code/pull/43026) and obsolete [PostHog references](https://github.com/pingdotgg/t3code/pull/43099). GitHub also listed [nightly builds](https://github.com/pingdotgg/t3code/releases). |
| [Orca](https://api.github.com/repos/stablyai/orca) | `v1.4.278` → [`v1.4.280`](https://github.com/stablyai/orca/releases/tag/v1.4.280), 27 Nov | 26 Nov 12:18:15 → 27 Nov 14:02:34 | 139,494 → 141,881 (+2,387) | [`v1.4.279`](https://github.com/stablyai/orca/releases/tag/v1.4.279) changed diff review and browser annotation. `v1.4.280` removed `agy` from the standalone quota meter, bot avatar generation, and source control text generation. It retained CLI and interactive chat use. |
| [Herdr](https://api.github.com/repos/herdrdev/herdr) | `v0.9.5` → [`v0.9.5`](https://github.com/herdrdev/herdr/releases/tag/v0.9.5), 14 Oct | 19 Nov 22:15:19 → 19 Nov 22:15:19 | 53,181 → 53,190 (+9) | Same-day comparison. No new published release in the preceding window. |
| [HAPI](https://api.github.com/repos/tiann/hapi) | `v0.36.7` → [`v0.36.7`](https://github.com/tiann/hapi/releases/tag/v0.36.7), 24 Nov | 25 Nov 04:06:26 → 25 Nov 04:06:26 | 5,462 → 5,464 (+2) | Release and push timestamp unchanged. |
| [Happy](https://api.github.com/repos/slopus/happy) | `cli-1.2.5` → [`cli-1.2.5`](https://github.com/slopus/happy/releases/tag/cli-1.2.5), 22 Sep | 26 Nov 11:06:06 → 27 Nov 13:47:23 | 24,846 → 24,861 (+15) | Main-branch changes added voice calls for Happy CLI sessions on [iOS](https://github.com/slopus/happy/commit/d22e50e24a41f991592260f4d79b909c1664e6ca) and [Android](https://github.com/slopus/happy/commit/a88f662f34e400c00e6ef76a5673370bf07c6cc2). App-store availability was outside this check. |
| [ColliePWA](https://api.github.com/repos/AltanS/collie) | `v1.30.1` → [`v1.30.1`](https://github.com/AltanS/collie/releases/tag/v1.30.1), 25 Nov | 25 Nov 11:01:49 → 25 Nov 11:01:49 | 1,713 → 1,718 (+5) | Release and push timestamp unchanged. |
| [Conduit](https://api.github.com/repos/dibstern/conduit) | `v0.1.3` → [`v0.1.3`](https://github.com/dibstern/conduit/releases/tag/v0.1.3), 1 Apr | 26 Nov 01:33:30 → 26 Nov 01:33:30 | 15 → 15 (0) | Release and push timestamp unchanged. GitHub release metadata covers the tag shown here. |
| [Hermes Agent](https://api.github.com/repos/NousResearch/hermes-agent) | `v0.23.4` → [`v0.23.4`](https://github.com/NousResearch/hermes-agent/releases/tag/v0.23.4), 24 Nov | 26 Nov → 27 Nov 13:58:26 | 266,250 → 266,554 (+304) | Main-branch work changed how Hermes reports [plan-window rate limits](https://github.com/NousResearch/hermes-agent/commit/2c8c70f370c87d4d5f8f128bf8127537143a7017). |
| [OpenClaw](https://api.github.com/repos/openclaw/openclaw) | `v2026.11.10` → [`v2026.11.10`](https://github.com/openclaw/openclaw/releases/tag/v2026.11.10), 25 Nov | 26 Nov → 27 Nov 14:02:59 | 395,268 → 395,329 (+61) | Main-branch work fixed [plugin reload after a worker exits](https://github.com/openclaw/openclaw/commit/de1a2fd4a696de25ca9cb5bd1b8ee9bbb2e29fd0). The gateway-only [extended-stable release `v2026.10.34`](https://github.com/openclaw/openclaw/releases/tag/v2026.10.34) shipped before the baseline, at 01:37 UTC on 26 Nov. |
| [NanoClaw](https://api.github.com/repos/nanocoai/nanoclaw) | `v2026.11.0` → [`v2026.11.0`](https://github.com/nanocoai/nanoclaw/releases/tag/v2026.11.0), 20 Nov | 26 Nov → 27 Nov 09:31:27 | 31,167 → 31,172 (+5) | Main-branch work improved the [update diagnostic for a detached Git HEAD](https://github.com/nanocoai/nanoclaw/commit/addb00f14df626ab6299034c1f43b8717c5b8fd0). |
| [OpenHands Agent Canvas](https://api.github.com/repos/OpenHands/OpenHands) | `v1.46.0` → [`v1.46.0`](https://github.com/OpenHands/OpenHands/releases/tag/v1.46.0), 25 Nov | 26 Nov → 27 Nov 13:49:15 | 94,389 → 94,450 (+61) | Main-branch work added [security checks for loopback servers](https://github.com/OpenHands/OpenHands/pull/20061). Metrics cover the catalog's OpenHands repository. |
| [Zed](https://api.github.com/repos/zed-industries/zed) | `v1.30.2` → [`v1.30.2`](https://github.com/zed-industries/zed/releases/tag/v1.30.2), 25 Nov | Unrecorded → 27 Nov 13:57:00 | 95,769 → 95,832 (+63) | Main-branch work fixed [worktree switching in development containers](https://github.com/zed-industries/zed/pull/63613). |
| [OpenCode](https://api.github.com/repos/anomalyco/opencode) | `v2.4.2` → [`v1.19.6`](https://github.com/anomalyco/opencode/releases/tag/v1.19.6), 17 Nov | Unrecorded → 27 Nov 14:01:54 | 229,319 → 229,561 (+242) | GitHub's [latest endpoint](https://api.github.com/repos/anomalyco/opencode/releases/latest) returns the 1.x tag. [`v2.4.2`](https://github.com/anomalyco/opencode/releases/tag/v2.4.2), published 26 Nov at 00:59 UTC, remains the newest 2.x release by publication time. The endpoint difference does not establish a rollback. The dev branch added [session search in the terminal](https://github.com/anomalyco/opencode/pull/64870). |
| [Claude Code Remote Control](https://api.github.com/repos/anthropics/claude-code) | `v2.1.332` → [`v2.1.332`](https://github.com/anthropics/claude-code/releases/tag/v2.1.332), 25 Nov | 26 Nov 09:56:59 → 27 Nov 10:13:55 | 157,158 → 157,282 (+124) | The repository received pushes. The sampled changes showed no new Remote Control release. |

Three repositories published new stable releases after the baseline. Paseo published three, Orca published two, and T3 Code published one. The Antigravity changes above describe tool behavior. Google's published guidance permits human-directed use of the official ACP runtime and excludes unattended third-party dispatch on consumer sign-in. [Google Antigravity clarification, 12 November](https://github.com/google-antigravity/antigravity-cli/issues/1493#issuecomment-6814901159).

## Per-Tool Community Use Cases & Field Notes

### Paseo

**Real-world user use cases**

- A home-lab user opens the same sessions from a MacBook and iPhone. They select different models and harnesses for different tasks. [Hacker News home-lab report](https://news.ycombinator.com/item?id=49234056).
- A freelance infrastructure worker keeps a long-lived agent and directory for each client. They resume the same conversation after days away. [Paseo discussion #2685](https://github.com/getpaseo/paseo/discussions/2685).

**What users praise.** One user chose Paseo because its mobile client ran well on an old Nexus 7. Another praised session sync across Claude Code and Codex. [Hacker News launch thread](https://news.ycombinator.com/item?id=48377250), [Hacker News session-sync report](https://news.ycombinator.com/item?id=49234056).

**Real-world friction & gotchas.** The freelancer reported that each resident agent held a provider process, which limited the number of clients their workstation could keep active. Another user reported daemon and provider timeouts with many Git workspaces on Windows. [Paseo discussions #2685](https://github.com/getpaseo/paseo/discussions/2685) and [#2671](https://github.com/getpaseo/paseo/discussions/2671).

**Primary HTTPS sources.** [Orchestration guide](https://paseo.sh/docs/orchestration), [v0.18.0 release notes](https://github.com/getpaseo/paseo/releases/tag/v0.18.0).

### T3 Code

**Real-world user use cases**

- A developer runs long Claude Code jobs on a dedicated server and reaches T3 Code over Tailscale. The native iOS app later replaced their phone browser. [Mattias Geniar's server setup](https://ma.ttias.be/remote-coding-environment-vps/).
- A user runs Claude Code and Codex in T3 Code with their subscriptions. They also use OpenCode in the same interface for local models. [Reddit Pi workflow discussion](https://www.reddit.com/r/PiCodingAgent/comments/1xce0a2/anyone_tried_t3code_with_pi/).

**What users praise.** A user who installed T3 Code after using Pi to migrate home-lab data praised the application interface they found in T3 Code. [Reddit Pi workflow discussion](https://www.reddit.com/r/PiCodingAgent/comments/1xce0a2/anyone_tried_t3code_with_pi/).

**Real-world friction & gotchas.** Geniar reported that a shared test database caused failures across parallel worktrees. His setup used a separate test database for each worktree. The v0.1.13 release also records a fix for losing shared-checkout edits when a user cancelled worktree setup. [Server setup and September update](https://ma.ttias.be/remote-coding-environment-vps/), [v0.1.13 release notes](https://github.com/pingdotgg/t3code/releases/tag/v0.1.13).

**Primary HTTPS sources.** [T3 Code remote-access guide](https://github.com/pingdotgg/t3code/blob/v0.1.12/docs/user/remote-access.md), [Antigravity quota change](https://github.com/pingdotgg/t3code/pull/43026).

### Orca

**Real-world user use cases**

- A Claude Code user monitors sessions on two computers from one Orca view. Orca Remote replaced manual switching between the computers. [Two-machine practitioner report](https://www.reddit.com/r/ClaudeCode/comments/1vwjgyv/orca_ade_is_incredible/).
- A Scala maintainer uses Orca and Claude with reviewer gates on open-source changes. The maintainer accepts extra review time to enforce code standards. [Scala practitioner report](https://www.reddit.com/r/scala/comments/1xmpwlc/reviewergates_for_a_scala_codebase_trading_speed/).

**What users praise.** The two-machine user found the per-session status indicators useful even when they used Orca only to organize Claude Code sessions. [Two-machine practitioner report](https://www.reddit.com/r/ClaudeCode/comments/1vwjgyv/orca_ade_is_incredible/).

**Real-world friction & gotchas.** A multi-repository user reported that the dense worktree sidebar made active and updated sessions difficult to find. The v1.4.280 notes still list a sidebar overhaul as planned. [Orca discussion #25461](https://github.com/stablyai/orca/discussions/25461), [v1.4.280 release notes](https://github.com/stablyai/orca/releases/tag/v1.4.280).

**Primary HTTPS sources.** [Orca worktree model](https://github.com/stablyai/orca/blob/main/docs/site/content/docs/model/worktrees.mdx), [v1.4.280 release notes](https://github.com/stablyai/orca/releases/tag/v1.4.280).

### Herdr

**Real-world user use cases**

- A developer uses Herdr from the terminal to manage two or three product projects at the same time. [Reddit terminal workflow discussion](https://www.reddit.com/r/PiCodingAgent/comments/1xce0a2/anyone_tried_t3code_with_pi/).
- In the documented multi-machine workflow, a developer connects over SSH and checks remote agent status from one interface. The mobile client connects to a Herdr host over SSH. [Herdr machine guide](https://herdr.dev/tui/docs/connecting-machines/), [Herdr Mobile](https://herdr.dev/mobile/).

**What users praise.** A developer moved from tmux to Herdr and reported that the visual glitches they saw with Neovim in tmux did not occur in Herdr. [Reddit Herdr and tmux discussion](https://www.reddit.com/r/tmux/comments/1xon51r/still_running_coding_agents_in_tmux_or_did_you/).

**Real-world friction & gotchas.** One user found code review difficult in the terminal interface. A mobile user could list workspaces on a v0.9.5 host, but the terminal pane stayed on the connection screen. [Reddit terminal review discussion](https://www.reddit.com/r/herdr/comments/1xs1oy6/new_to_herdr/), [Herdr issue #6168](https://github.com/herdrdev/herdr/issues/6168).

**Primary HTTPS sources.** [Herdr agent guide](https://herdr.dev/tui/docs/agents/), [v0.9.5 release notes](https://github.com/herdrdev/herdr/releases/tag/v0.9.5).

### HAPI

**Real-world user use cases**

- HAPI's creator leaves Claude Code running on a desktop. While hiking, the creator answers questions and approves edits from a phone. [Creator's field report](https://www.reddit.com/r/ClaudeCode/comments/1qg4c0w/using_claude_code_anytime_anywhere/).
- A contributor runs a HAPI hub on a Tailscale host and built a terminal dashboard for connected Cursor, Claude, and Codex sessions. [HAPI discussion #779](https://github.com/tiann/hapi/discussions/779).

**What users praise.** A macOS user who deployed HAPI through Cloudflare Tunnel reported a stable browser connection. [HAPI discussion #98](https://github.com/tiann/hapi/discussions/98).

**Real-world friction & gotchas.** The same user initially mistook the runner for the service that keeps the hub active. Detached sessions stayed live after the user closed the terminal. This report predates v0.36.7. [HAPI discussion #98](https://github.com/tiann/hapi/discussions/98).

**Primary HTTPS sources.** [HAPI architecture and handoff discussion](https://github.com/tiann/hapi/discussions/1363), [HAPI FAQ](https://github.com/tiann/hapi/blob/main/docs/guide/faq.md).

### Happy

**Real-world user use cases**

- A developer switches between local Claude Code and Happy on a phone to continue development while away from the desk. [Happy practitioner discussion](https://github.com/slopus/happy/discussions/75#discussioncomment-14685695).
- Ankur Gupta used Happy as the phone interface for Claude Code while building a personal search engine for his digital files. [Search-engine build report](https://blog.gopenai.com/i-built-a-personal-search-engine-for-my-digital-life-in-one-evening-with-an-ai-pair-programmer-ae135ea7e88d).

**What users praise.** The developer who switched devices found Happy's presentation of Claude output easier to read even on a small screen. [Happy practitioner discussion](https://github.com/slopus/happy/discussions/75#discussioncomment-14685695).

**Real-world friction & gotchas.** That developer struggled to resume Codex locally. Another report describes a closed session that stayed offline on mobile. The later CLI release notes describe fixes for resumable sessions and explicitly preserve closed state. [Happy practitioner discussion](https://github.com/slopus/happy/discussions/75#discussioncomment-14685695), [Happy discussion #218](https://github.com/slopus/happy/discussions/218), [CLI 1.2.5 release notes](https://github.com/slopus/happy/releases/tag/cli-1.2.5).

**Primary HTTPS sources.** [Happy architecture](https://happy.engineering/how-it-works/), [Happy voice guide](https://happy.engineering/voice/).

### ColliePWA

Limited public community reports. The sampled reports cover phone chat and custom transcription.

**Real-world user use cases**

- A contributor reads an OpenCode pane as chat on a phone and tests responding to an agent's multiple-choice question. [ColliePWA chat feedback](https://github.com/AltanS/collie/discussions/326#discussioncomment-18704281).
- A user connects ColliePWA dictation to a self-hosted Parakeet service. A small proxy converts the phone's recorded audio to WAV. [ColliePWA transcription discussion](https://github.com/AltanS/collie/discussions/198).

**What users praise.** The OpenCode tester liked the collapsed tool calls and the detail shown in the session journal on a phone. [ColliePWA chat feedback](https://github.com/AltanS/collie/discussions/326#discussioncomment-18704281).

**Real-world friction & gotchas.** The tester found that v1.15.0 hid the agent's question text and choices. The maintainer reported a fix in v1.15.1. The Parakeet user found that their endpoint rejected WebM and MP4 audio. [Maintainer's chat fix](https://github.com/AltanS/collie/discussions/326#discussioncomment-18706190), [ColliePWA transcription discussion](https://github.com/AltanS/collie/discussions/198).

**Primary HTTPS sources.** [ColliePWA phone workflow](https://github.com/AltanS/collie/blob/main/docs/claude-code-on-your-phone.md), [v1.30.1 release notes](https://github.com/AltanS/collie/releases/tag/v1.30.1).

### Conduit

Limited public community reports. The maintainer's public setup thread had no replies at the time of the check. [Conduit discussion #1](https://github.com/dibstern/conduit/discussions/1).

**Real-world user use cases**

- Maintainer demo. A developer starts a message on a desktop browser and completes the same draft on a phone. Both show the same transcript and terminal. [Conduit continuity demo](https://github.com/dibstern/conduit/blob/f7653387e538b0a93c1f69584b8668b38f7ff27e/README.md).
- Documented workflow. A phone notification opens a session when an agent needs an answer or permission. The developer responds from the browser. [Conduit notification guide](https://github.com/dibstern/conduit/blob/f7653387e538b0a93c1f69584b8668b38f7ff27e/README.md#notifications).

**What users praise.** Limited public community reports. The available continuity example comes from the maintainer's demo. [Conduit discussion #1](https://github.com/dibstern/conduit/discussions/1), [Conduit continuity demo](https://github.com/dibstern/conduit/blob/f7653387e538b0a93c1f69584b8668b38f7ff27e/README.md).

**Real-world friction & gotchas.** Maintainer-documented constraint. The home-screen app and push notifications require HTTPS on the phone. A change of address requires a new home-screen install and push subscription. [Conduit phone setup](https://github.com/dibstern/conduit/blob/f7653387e538b0a93c1f69584b8668b38f7ff27e/README.md#phone-setup).

**Primary HTTPS sources.** [Conduit discussion #1](https://github.com/dibstern/conduit/discussions/1), [v0.1.3 release notes](https://github.com/dibstern/conduit/releases/tag/v0.1.3).

### Hermes Agent

**Real-world user use cases**

- A home-lab operator moved Hermes to a Raspberry Pi 5. A scheduled job transfers reviewed entries from a private Notion database to a subscriber-facing database. [Raspberry Pi and Notion field report](https://www.reddit.com/r/hermesagent/comments/1uz77ew/my_hermes_setup_w_notion_knowledge_base_crons_and/).
- A traveler used Hermes through Telegram to check in for a flight and prepare routes to the airport. [Traveler's field report](https://skerritt.blog/what-my-ai-agent-did-for-me-this-week-that-wasnt-coding/).

**What users praise.** The Raspberry Pi operator reported that Hermes helped migrate its own installation. The operator also used Hermes to process a PDF received by email. The traveler valued handling routine tasks through Telegram. [Raspberry Pi and Notion field report](https://www.reddit.com/r/hermesagent/comments/1uz77ew/my_hermes_setup_w_notion_knowledge_base_crons_and/), [Traveler's field report](https://skerritt.blog/what-my-ai-agent-did-for-me-this-week-that-wasnt-coding/).

**Real-world friction & gotchas.** A v0.20.2 operator reported that a scheduled job failed for about five hours after an update left the gateway on mixed code versions. The scheduler advanced the next-run time without sending a failure alert. GitHub marks that report closed. [Hermes issue #88655](https://github.com/NousResearch/hermes-agent/issues/88655).

**Primary HTTPS sources.** [Hermes user stories](https://hermes-agent.nousresearch.com/docs/user-stories), [Hermes cron troubleshooting guide](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/guides/cron-troubleshooting.md).

### OpenClaw

**Real-world user use cases**

- A Raspberry Pi operator uses Telegram to receive scheduled research summaries and trigger follow-up workflows. [Three-month operator report](https://www.reddit.com/r/openclaw/comments/1ta6cca/roughly_3_month_running_openclaw_as_my_daily/).
- A side-project operator uses a scheduled voice call for a morning briefing. The same setup checks project availability and escalates persistent failures from messages to calls. [Morning briefing and monitoring report](https://www.reddit.com/r/openclaw/comments/1rj00va/my_openclaw_agent_calls_me_every_morning_now_and/).
- The official showcase attributes a calendar workflow to @danpeguine. It includes time blocks, meeting briefings, and school deadlines. [OpenClaw showcase](https://openclaw.ai/showcase).

**What users praise.** The Raspberry Pi operator valued connecting chat, files, scheduled jobs, and APIs. They found recurring jobs dependable in their setup after several iterations. [Three-month operator report](https://www.reddit.com/r/openclaw/comments/1ta6cca/roughly_3_month_running_openclaw_as_my_daily/).

**Real-world friction & gotchas.** One scheduled job completed its child task, but the parent could not read the result because its configuration disabled agent-to-agent history. The operator changed the child to write its output directly. [Three-month operator report](https://www.reddit.com/r/openclaw/comments/1ta6cca/roughly_3_month_running_openclaw_as_my_daily/).

**Primary HTTPS sources.** [Community showcase](https://openclaw.ai/showcase), [v2026.11.10 release notes](https://docs.openclaw.ai/releases/2026.11.10).

### NanoClaw

**Real-world user use cases**

- An operator built an asynchronous bridge between NanoClaw and a separate Claude Code session used for server administration. NanoClaw can leave requests for diagnostics between sessions. [NanoClaw discussion #330](https://github.com/nanocoai/nanoclaw/discussions/330).
- A WhatsApp operator runs incoming messages through NanoClaw's container worker. Their field report documents what happened when a network interruption stopped processing. [NanoClaw issue #553](https://github.com/nanocoai/nanoclaw/issues/553).
- Documented workflow. An operator can send a report with key figures and charts to Slack using NanoClaw cards. [v2026.11.0 release notes](https://github.com/nanocoai/nanoclaw/releases/tag/v2026.11.0).

**What users praise.** The bridge author reported that their agents could exchange requests asynchronously. A separate developer praised the project's design as a foundation for agent management and shared a graphical derivative. [NanoClaw discussions #330](https://github.com/nanocoai/nanoclaw/discussions/330) and [#540](https://github.com/nanocoai/nanoclaw/discussions/540).

**Real-world friction & gotchas.** The WhatsApp reporter saw messages reach SQLite after the connection recovered, but the container worker stayed inactive until a restart. GitHub marks the issue closed. The current stable release also documents manual migration steps for some OneCLI users. [NanoClaw issue #553](https://github.com/nanocoai/nanoclaw/issues/553), [v2026.11.0 release notes](https://github.com/nanocoai/nanoclaw/releases/tag/v2026.11.0).

**Primary HTTPS sources.** [NanoClaw architecture](https://github.com/nanocoai/nanoclaw/blob/main/docs/architecture.md), [v2026.11.0 release notes](https://github.com/nanocoai/nanoclaw/releases/tag/v2026.11.0).

### OpenHands Agent Canvas

**Real-world user use cases**

- A developer connects a Pi agent in Docker to Agent Canvas through the Agent Client Protocol (ACP). Canvas starts the agent for GitHub work. The developer assigns separate roles for implementation and review. [Local Pi and Agent Canvas field report](https://www.reddit.com/r/LocalLLM/comments/1wnyon0/local_ai_dev_workflow_openhands_piqwen_what_would/).
- Maintainer demo. A scheduled agent collects five AI news stories each morning. The maintainer tests the automation and inspects its run history in Canvas. [OpenHands automation demo](https://www.youtube.com/watch?v=3FzRrT3HH3w).
- Documented workflow. A repository team can use a prebuilt automation to review pull requests and post comments. [Prebuilt automations guide](https://github.com/OpenHands/docs/blob/main/openhands/usage/agent-canvas/prebuilt-automations.mdx).

**What users praise.** The Pi operator found that Canvas worked as the automation layer after a custom Python controller hit repeated errors. Another user valued one self-hosted interface for Claude Code, Codex, and Gemini. [Local Pi and Agent Canvas field report](https://www.reddit.com/r/LocalLLM/comments/1wnyon0/local_ai_dev_workflow_openhands_piqwen_what_would/), [OpenHands community feedback](https://github.com/OpenHands/OpenHands/issues/19847).

**Real-world friction & gotchas.** A v1.42.0 report describes losing unsaved automation settings when switching conversations. A separate deployment with 21 automations reported about 30 seconds for run history to return. GitHub marks both reports closed. [OpenHands issues #19871](https://github.com/OpenHands/OpenHands/issues/19871) and [#16559](https://github.com/OpenHands/OpenHands/issues/16559).

**Primary HTTPS sources.** [Agent Canvas overview](https://github.com/OpenHands/docs/blob/main/openhands/usage/agent-canvas/overview.mdx), [Automation management guide](https://github.com/OpenHands/docs/blob/main/openhands/usage/agent-canvas/managing-automations.mdx).

### Zed

**Real-world user use cases**

- A developer runs several Claude Code terminals alongside Zed agents that use Codex. [Zed harness discussion](https://www.reddit.com/r/ZedEditor/comments/1tpyfln/which_harness_do_you_use_most_with_zed/).
- An early user tried parallel agents with Cursor in Zed. The user wanted to display two active agents at the same time. [Zed parallel-agent feedback](https://github.com/zed-industries/zed/discussions/53142#discussioncomment-16675068).
- A reviewer uses Zed to inspect code. Other participants describe pinning an external agent's terminal beside the editor tabs. [Zed code review discussion](https://www.reddit.com/r/ZedEditor/comments/1que2ez/i_love_zed_and_im_using_it_for_reviewing_code_but/).

**What users praise.** The early Cursor user liked the parallel-agent experience. A developer who alternates between ACP and Terminal Threads valued the available harness choices and felt more in control in the terminal. [Zed parallel-agent feedback](https://github.com/zed-industries/zed/discussions/53142#discussioncomment-16675068), [Zed harness discussion](https://www.reddit.com/r/ZedEditor/comments/1tpyfln/which_harness_do_you_use_most_with_zed/).

**Real-world friction & gotchas.** A reviewer reported losing conversation context with external agents. A separate issue describes a failed ACP connection that new threads reused until the user restarted Zed. [Zed code review discussion](https://www.reddit.com/r/ZedEditor/comments/1que2ez/i_love_zed_and_im_using_it_for_reviewing_code_but/), [Zed issue #62667](https://github.com/zed-industries/zed/issues/62667).

**Primary HTTPS sources.** [Zed external agents](https://zed.dev/docs/ai/external-agents), [Zed parallel agents](https://github.com/zed-industries/zed/blob/main/docs/src/ai/parallel-agents.md).

### OpenCode

**Real-world user use cases**

- A developer uses OpenCode for implementation and code review. They assign different models to the main agent and its review subagent. [OpenCode setup discussion](https://www.reddit.com/r/opencodeCLI/comments/1xi17tg/how_do_you_use_opencode/).
- A developer runs the OpenCode web server on a desktop and reaches the session from a phone. [Hacker News phone workflow](https://news.ycombinator.com/item?id=47148454).

**What users praise.** The phone user reported that OpenCode web worked well in that setup. Another user preferred background subagents when several tickets and their review steps ran in parallel. [Hacker News phone workflow](https://news.ycombinator.com/item?id=47148454), [OpenCode subagent discussion](https://www.reddit.com/r/opencodeCLI/comments/1y49g5n/is_the_change_background_subagents_by_default/).

**Real-world friction & gotchas.** An OpenCode 2 user reported repeated parent turns while waiting for four background workers. Another Go user observed intermittent cache misses when they ran concurrent subagents. That post reports a symptom and a suspected cause. [OpenCode issue #64073](https://github.com/anomalyco/opencode/issues/64073), [OpenCode Go cache report](https://www.reddit.com/r/opencodeCLI/comments/1xm00sa/session_cache_concurrency_issues_with_opencodego/).

**Primary HTTPS sources.** [OpenCode web and pairing guide](https://github.com/anomalyco/opencode/blob/dev/services/site/src/docs/content/cli/web.mdx), [OpenCode v2.4.2 release notes](https://github.com/anomalyco/opencode/releases/tag/v2.4.2).

### Claude Code Remote Control

**Real-world user use cases**

- A developer continues local Claude Code work by phone during an intercity bus commute. They reported saving time during the journey. [Bus commute field report](https://www.reddit.com/r/ClaudeCode/comments/1w2iojh/bug_or_missing_feature_no_interoperability/).
- A practitioner drives multiple concurrent Claude Code sessions from the mobile app. The sessions run in tmux on a Windows Subsystem for Linux host. [Claude Code issue #85187](https://github.com/anthropics/claude-code/issues/85187).

**What users praise.** A developer described frequent use of Remote Control on a phone while away from the desk and reported a positive experience. The commuter valued the ability to continue during travel. [Reddit Remote Control experience](https://www.reddit.com/r/ClaudeCode/comments/1t3pa15/experience_with_remote_control/), [Bus commute field report](https://www.reddit.com/r/ClaudeCode/comments/1w2iojh/bug_or_missing_feature_no_interoperability/).

**Real-world friction & gotchas.** The tmux operator reported that some phone replies appeared in the session but never started a turn on Claude Code v2.1.226. Another user reported intermittent disconnections. [Claude Code issues #85187](https://github.com/anthropics/claude-code/issues/85187) and [#33041](https://github.com/anthropics/claude-code/issues/33041).

**Primary HTTPS sources.** [Anthropic Remote Control guide](https://code.claude.com/docs/en/remote-control), [Anthropic data use guide](https://code.claude.com/docs/en/data-usage).

## Top 5 Cross-Tool User Archetypes

1. **The phone-first developer.** Use Claude Code Remote Control for a local Claude session during travel. Use Happy for local-to-phone Claude handoff or Paseo for the same workflow across multiple harnesses. [Commute report](https://www.reddit.com/r/ClaudeCode/comments/1w2iojh/bug_or_missing_feature_no_interoperability/), [Happy handoff report](https://github.com/slopus/happy/discussions/75#discussioncomment-14685695), [Paseo cross-device report](https://news.ycombinator.com/item?id=49234056).
2. **The maintainer with a queue of branches.** Use T3 Code for parallel worktrees on a dedicated server. Use Orca for reviewer gates and a view of sessions across machines. [T3 Code server setup](https://ma.ttias.be/remote-coding-environment-vps/), [Orca Scala workflow](https://www.reddit.com/r/scala/comments/1xmpwlc/reviewergates_for_a_scala_codebase_trading_speed/), [Orca two-machine report](https://www.reddit.com/r/ClaudeCode/comments/1vwjgyv/orca_ade_is_incredible/).
3. **The terminal operator with several hosts.** Use Herdr for SSH access and pane status. Use HAPI when browser handoff and monitoring connected agent runners matter more to the workflow. [Herdr machine guide](https://herdr.dev/tui/docs/connecting-machines/), [HAPI hub report](https://github.com/tiann/hapi/discussions/779).
4. **The always-on home-lab operator.** Use Hermes Agent for scheduled work that reads a knowledge base. Use OpenClaw for a Telegram assistant that sends briefings and monitors side projects. [Hermes Pi and Notion report](https://www.reddit.com/r/hermesagent/comments/1uz77ew/my_hermes_setup_w_notion_knowledge_base_crons_and/), [OpenClaw monitoring report](https://www.reddit.com/r/openclaw/comments/1rj00va/my_openclaw_agent_calls_me_every_morning_now_and/).
5. **The developer who splits implementation and review.** Use Zed for code review beside agent terminals. Use OpenCode to assign different models to worker and reviewer roles. Use Agent Canvas when GitHub events should start a review. [Zed review discussion](https://www.reddit.com/r/ZedEditor/comments/1que2ez/i_love_zed_and_im_using_it_for_reviewing_code_but/), [OpenCode role split](https://www.reddit.com/r/opencodeCLI/comments/1xi17tg/how_do_you_use_opencode/), [Agent Canvas review automation](https://github.com/OpenHands/docs/blob/main/openhands/usage/agent-canvas/prebuilt-automations.mdx).
