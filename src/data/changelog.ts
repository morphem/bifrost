export interface ChangelogEntry {
  version: string;
  date: string;
  summary: string;
  items: readonly string[];
}

export const VERSION = '0.20.0';

export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '0.20.0',
    date: '2027-01-01',
    summary: 'Added Multica and Paradev control planes, Amp and fx harnesses, a full 2027-01-01 refresh across all existing tools, harnesses, and provider policies, and release pagination in the GitHub snapshot updater.',
    items: [
      'Added two verified control planes (Multica and Paradev) with dark and light hardware renders and link-preview artwork, bringing the catalog to 21 tools and 100 sourced field notes.',
      'Added Amp and fx (vercel-labs/fx) to src/data/harnesses.json (now 19 comparable harnesses and the ACP protocol reference) so all seven apps in the Google AI Ultra third-party pilot are tracked cleanly.',
      'Updated all 19 existing tools, 18 harnesses, and 7 provider policies to 2027-01-01 primary sources: Codeg native host Claude launch, built-in voice/custom STT, Copilot, and optional E2EE relay; Agent of Empires custom STT and Pi default; Agent Orchestrator computer use, local GGUF dictation, and stable AO Cloud Antigravity proxy; Paseo v0.23.0 dictation fix and multi-account UI; Orca fixed Claude model cache and Official ACP Registry; T3 Code Copilot and tiered telemetry; Hermes v1.1.2 native mobile apps and OpenCode Go; OpenCode Rust/Rune desktop; OpenHands Antigravity preset; OpenClaw custom STT; Cline acquisition by Replit and ClinePass sunset; and the harness license audit.',
      'Fixed prerelease pagination in scripts/refresh-github.mjs (scanning up to five pages before falling back to /releases/latest) and refreshed all 35 product repositories in src/data/github-snapshot.json.',
    ],
  },
  {
    version: '0.19.0',
    date: '2026-12-21',
    summary: 'Added release-day model update tracking across all 19 tools, a new day-zero models use case, and fresh field notes from the Claude Opus 5.6 and Sonnet 5.6 release.',
    items: [
      'Each tool now records how it picks up newly released models (Native CLI, Live discovery, Remote catalog, Bundled runtime, or Static list) and its documented release-day workaround, verified on 2026-12-21.',
      'Added a sortable New models column after Hosting in Capabilities & Surfaces, a New model updates row under Sessions and models in the side-by-side comparator, and model update notes on every tool guide.',
      'Added the "Use newly released models on day zero" use case for tools that can adopt new models without waiting for a control-plane release (subject to provider, plan, host CLI, and catalog refresh interval).',
      'Added sourced field notes from the 2026-12-21 Opus/Sonnet 5.6 release: Paseo static manifest and Opus 5 label bug (#14375), Orca stale Claude cache (#76492), Happy mobile picker lag, Conduit and Zed ACP bundled runtimes, and Agent Orchestrator live discovery. Refreshed GitHub metadata for 30 of 32 repositories (all 19 tools; two harness entries kept their 2026-12-14 snapshot after GitHub rate limiting).',
    ],
  },
  {
    version: '0.18.5',
    date: '2026-12-15',
    summary: 'A consistent navigation bar.',
    items: ['The service links stay in place. The button on the right shows the theme you can switch to.'],
  },
  {
    version: '0.18.4',
    date: '2026-12-15',
    summary: 'Usage settings in the footer.',
    items: ['Find usage settings in the footer after you choose. Privacy stays in place when you open it.'],
  },
  {
    version: '0.18.3',
    date: '2026-12-14',
    summary: 'Optional usage statistics.',
    items: ['Choose whether to share feature counts and time on the page. You can withdraw at any time.'],
  },
  {
    version: '0.18.2',
    date: '2026-12-14',
    summary: 'Tool guides now work without JavaScript.',
    items: ['Browse the directory and read each tool’s best fit, limitations and sources before the comparison loads.'],
  },
  {
    version: '0.18.1',
    date: '2026-12-14',
    summary: 'Updated the home and Harnesses headers to match the BlinkNeuron design.',
    items: [
      'The bridge art sits beside the title and is hidden on smaller screens and in forced colors.',
      'Open the Bifrost myth with a pointer, keyboard focus, or a tap. Press Escape to close it.',
      'The changelog keeps the Close and Got it buttons in view when you scroll the release notes.',
    ],
  },
  {
    version: '0.18.0',
    date: '2026-12-14',
    summary: 'One harness registry feeds both views. GitHub data covers all 32 product repositories. Tool guides, the harness picker, Kvasir, and Edda now link to each other.',
    items: [
      'All harness data is in one registry (src/data/harnesses.json): 17 comparable harnesses and the ACP protocol reference. The duplicate harness-compare.json file is removed. "Listed by" associations come from the tool data.',
      'The GitHub snapshot refresh and the data validator cover all 32 distinct tool and harness repositories. The --missing option fetches only new entries. HTTP 403 or 429 stops the refresh. Verification dates stay separate from release dates.',
      'Each tool guide (/tools/<id>/) opens a harness picker that is limited to the harnesses of that tool on /harnesses/. Harness rows show all "Tool guides" links. Contextual links open Kvasir (#agents, #models) and Edda (#view=catalog&lab=..., #view=changes&lab=...) without tracking.',
      'The /harnesses/ comparison has no horizontal overflow at 390 px. The "Only matching tools" filter limits the deep comparison matrices on the home page. A scale check (scripts/check-scale.mjs) tests the layout with 30 tools.',
    ],
  },
  {
    version: '0.17.0',
    date: '2026-12-14',
    summary: 'Added three phone playbooks for Paseo and a side-by-side comparison of two to four control planes. The Orca Claude route now shows its terms caveat.',
    items: [
      'The Paseo guide has three phone playbooks: split implementation and review (#split-review), split providers (#split-providers), and Polish dictation (#polish-dictation). Each step has a snippet that you copy with one tap and a field caution. Links from the home page and from /harnesses/ open each playbook.',
      'The home page compares two to four control planes side by side. At 390 px, each feature is a stacked card. Feature headings stay visible during scrolling, and "Jump to a feature" moves to a feature. Shortlist links (#cmp=...) keep your profile.',
      'The Orca Claude route is now amber, not cyan, because Orca stores and swaps Claude.ai OAuth credentials. Scoring, the Optical Router, the matrices, and the comparison show this caveat. Clean routes that use the unmodified binary stay Supported, and their notes are in the sign-in route details.',
    ],
  },
  {
    version: '0.16.1',
    date: '2026-12-14',
    summary: 'Tool guides show the route of each tool for each scenario plan. Harness guides show which named harnesses their preset excludes.',
    items: [
      'Each use case on a tool guide shows the route status of that tool for each listed plan. The guide opens the use case from your profile.',
      'Paseo is now listed for parallel worktrees and for split implementation and review, with links to its primary documentation.',
      'Each harness path card shows the harnesses that its preset excludes and the reasons. A path with two to four harnesses has a button that opens them in the side-by-side comparison.',
      'Removed unsupported claims about approval, terms friction, and data retention. Cloud tenant routes now require a check of the contract, retention settings, and local security approval.',
      'Every use case and harness guide has a verification date.',
    ],
  },
  {
    version: '0.16.0',
    date: '2026-12-13',
    summary: 'Find tools by strict requirements and see which provider routes have current evidence.',
    items: [
      'The home page puts requirements and results first. The exclusion drawer and tool guides explain which requirements a tool fails.',
      'Rechecked the Copilot, Grok Build, OpenCode Go, and API key policies. Every policy requires a verification date.',
      'Both finders show the Google AI Ultra pilot notice during its UTC date range. Pilot-only routes become unverified after the last day.',
      'Notice links open the relevant comparison tab and preserve filters and selected harnesses.',
      'The Optical Router marks unnamed harnesses as unverified and shows conditional routes as usable. The subway example shows manual provider selection.',
      'The comparator checks the full set of control planes and saves the differences toggle in shared links. Unavailable and unverified routes earn zero subscription credit.',
    ],
  },
  {
    version: '0.15.2',
    date: '2026-12-11',
    summary: 'Documented account switching within a provider and the terms that apply at rate limits.',
    items: [
      'Paseo, T3 Code, and OpenCode support manual account selection. Orca, Agent Orchestrator, and Agent of Empires offer opt-in switching at usage limits.',
      'Hermes Agent, OpenClaw, and Oh My Pi can rotate credentials. Using subscription OAuth for rotation can breach provider terms or lead to suspension.',
      'Added the documented Claude Code and Codex login directories and Google’s clarification for two separately paid Antigravity accounts.',
    ],
  },
  {
    version: '0.15.1',
    date: '2026-12-11',
    summary: 'Verified custom transcription, live dictation preview, and Polish language support across control planes.',
    items: [
      'T3 Code and Happy have no released custom transcription endpoint. Herdr Mobile uses on-device dictation. Agent Orchestrator supports native mobile dictation.',
      'Orca, Happier, HAPI, ColliePWA, and OpenHands Canvas send completed recordings to custom endpoints. Orca shows live text with local models on the host.',
      'Documented language settings, editing before sending in Happier, and the T3 Code nightly dictation changes.',
    ],
  },
  {
    version: '0.15.0',
    date: '2026-12-10',
    summary: 'Added the Google AI Ultra 30-day third-party pilot (2026-12-09 to 2027-01-09) for 7 listed apps, with its data terms and the Google AI Pro exclusion.',
    items: [
      'The Google policy now covers Google AI Pro and Ultra: Antigravity routes plus the Ultra pilot for Amp, fx, Hermes Agent, omp, OpenClaw, OpenCode, and Pi (per-app OAuth with PKCE and DPoP, machine-bound sign-in, re-login every 7 days, a separate monthly allowance, and 4 Gemini models). The Antigravity FAQ link is fixed.',
      'Data caveat: pilot requests follow the Gemini API Unpaid Services terms, so Google may log prompts and code and use them to train models. Google AI Pro, Plus, Workspace, Education, Ultra for Business, and family members are not eligible.',
      'Harness comparator: OpenCode v2.5.1, Pi v1.9.0, Hermes Agent v1.0.0, and Oh My Pi v19.4.10 show an Official amber Google AI Pro / Ultra route. The Oh My Pi antigravity-cli provider stays unauthorized. Other harnesses are not on the pilot list.',
      'Control planes: OpenCode gets a Partial Google route, OpenClaw and Hermes Agent show the pilot end date, T3 Code cites Google as an allowed ACP route, and Orca v1.4.304 account switching now also covers Antigravity terminals. Added 3 field notes and refreshed GitHub metadata.',
    ],
  },
  {
    version: '0.14.0',
    date: '2026-12-08',
    summary: 'Refreshed all 19 control planes to the 2026-12-08 releases, added 9 field notes, and started a watchlist for candidate tools.',
    items: [
      'Updated release facts and sources for Paseo v0.20.2, T3 Code v0.1.15, Orca v1.4.299, HAPI v0.37.3, Happy cli-1.2.8, Happier v0.2.28, Hermes Agent v1.0.0, OpenClaw v2026.12.5, Claude Code v2.1.339, OpenCode v2.4.6, OpenHands v1.50.0, Agent Orchestrator v0.15.10, Codeg v0.52.0, Agent of Empires v1.27.0, and ColliePWA v1.32.0. GitHub metadata is current for all 19 repositories.',
      'New ToS warnings: Orca Beta automatic account switching rotates Claude and Codex plan accounts at usage limits, and nightly Agent Orchestrator Cloud keeps the Google agy token in an Orchestrator proxy. Local agy acp stays the clean route.',
      'Voice and privacy changes: T3 Code optional read-aloud, the open Paseo dictation defect at each 15 s auto-commit, OpenHands dictation that needs a transcription endpoint and an install event before consent, Happy iOS analytics v7 sending a hashed account ID when signed in (install ID fallback), and the paid Happy Cloud in development.',
      'Added docs/watchlist.md with Multica and Paradev as candidates, and Paperclip and Vibe Kanban as deferred or rejected.',
    ],
  },
  {
    version: '0.13.1',
    date: '2026-12-07',
    summary: 'Fixed side-by-side comparator state preservation, difference filtering, focus/scroll stability, clipboard fallback, and light/mobile polish.',
    items: [
      'Clicking section anchor links (#harness-compare, #harness-finder, #harness-comparison) now preserves shared URL state and selected comparison columns.',
      'Show only differences now compares visible authentication summaries alongside status badges, keeping distinct OAuth mechanisms visible when statuses match.',
      'Swapping columns, toggling differences, or clicking + Compare preserves horizontal table scroll, keyboard focus, and pinned cells in the deep matrices; clipboard fallback opens inline below the comparator toolbar.',
      'Raised light-theme contrast on active ✓ In compare buttons and select borders, pinned the Dimension corner header and group labels during horizontal scroll, and widened mobile 4-column tables so harness names stay readable.',
    ],
  },
  {
    version: '0.13.0',
    date: '2026-12-07',
    summary: 'Added interactive 2–4 harness side-by-side comparison with Vision, Browser/Computer use, WSL2, and OpenCode governance highlights.',
    items: [
      'New Side-by-Side Comparator on /harnesses/: pick any 2 to 4 harnesses (default: OpenCode vs GitHub Copilot CLI & Copilot app vs Claude Code), toggle Show only differences, swap columns, add harnesses from verdict cards (+ Compare), and share the exact comparison via URL hash.',
      'Verified and separated Vision / image input, Browser use, Computer use, WSL2 backend workflows, and managed infrastructure/governance across all 17 harnesses.',
      'Reframed the corporate Windows + WSL2 workflow around formal approval and coexistence of OpenCode (MIT, zero default telemetry, official GitHub Copilot partnership, EU/US no-training Go/Zen hosting) alongside the first-party GitHub Copilot desktop app.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-12-06',
    summary: 'Added verified GitHub Copilot app (WSL2 + Git worktrees) data and featured migration workflows on /harnesses/.',
    items: [
      'Upgraded GitHub Copilot CLI & Copilot app data with verified GitHub Docs facts: standalone desktop app (Windows, macOS, Linux), native WSL2 session targeting on Windows, isolated Git worktrees, multi-repo Projects, Copilot Fusion, and its separate Enterprise policy (enabled by default).',
      'Added Featured migration paths & setups on /harnesses/: replacing OpenCode on a corporate Windows + WSL2 laptop under GitHub Copilot Enterprise, running inside AWS Bedrock / Vertex AI / Azure Foundry cloud tenants, and personal multi-subscription setups.',
    ],
  },
  {
    version: '0.11.1',
    date: '2026-12-06',
    summary: 'Edda is now in the BlinkNeuron services bar.',
    items: [
      'The services bar and the footer link to Edda, the archive of official AI Model Cards and System Cards.',
      'The page keeps a stable scrollbar gutter, so the masthead does not shift between short and tall pages.',
    ],
  },
  {
    version: '0.11.0',
    date: '2026-12-05',
    summary: 'Added the Harnesses layer alongside Control Planes, with Organization and Individual profiles for 17 coding harnesses.',
    items: [
      'New top-level Harnesses view (/harnesses/) with two operating profiles: Organization (corporate seats such as GitHub Copilot Enterprise, Bedrock, Vertex, and Foundry with sanctioned OAuth filtering) and Individual (personal subscriptions, API keys, and local models).',
      'Added 6 harnesses (Goose, Cline, Qwen Code, Kilo CLI, Mistral Vibe, Kiro CLI) and updated the 11 existing entries—including Cursor rebranding to Grok Build CLI after the SpaceX acquisition.',
      'Verified GitHub Copilot auth mechanics in public source code: official Copilot CLI (+ Copilot Fusion router), OpenCode official partnership, Cline via VS Code LM API, vs OAuth client ID impersonation in Pi and Oh My Pi.',
      'Added native Windows vs WSL support, OS sandbox posture, source-verified telemetry defaults, cross-layer Control Plane links, and Artificial Analysis Coding Agent Index v2.1 context with a link to Kvasir.',
    ],
  },
  {
    version: '0.10.3',
    date: '2026-12-04',
    summary: 'OpenClaw runs Antigravity in native chat. Orca checks Antigravity usage by default.',
    items: [
      'OpenClaw v2026.12.2 runs the unmodified agy acp in native chat and stores no Antigravity credential. Do not share the Antigravity model with group-chat members: the terms forbid shared entitlements.',
      'Orca v1.4.288 turns the Antigravity usage meter on by default. It polls agy -p /usage while its status bar item shows. Hide the item to stop it.',
      'Orca v1.4.290 runs concurrent Antigravity chats on one shared agy acp server.',
    ],
  },
  {
    version: '0.10.2',
    date: '2026-12-03',
    summary: 'Added the shared BlinkNeuron services bar at the top of every page.',
    items: [
      'Replaced the separate Kvasir header link with the shared BlinkNeuron services bar (blinkneuron · Kvasir · Bifrost), matching Kvasir and blinkneuron.eu.',
    ],
  },
  {
    version: '0.10.1',
    date: '2026-12-03',
    summary: 'Antigravity quota is back in Paseo. Agent Orchestrator nightly builds show it too.',
    items: [
      'Paseo v0.19.0 shows Antigravity quota on the Usage card. It checks only when you select Refresh.',
      'Paseo v0.19.0 relay connections require end-to-end encryption by default.',
      'Agent Orchestrator nightly builds show agy 5-hour and weekly quota under Usage > Limits. The stable v0.15.9 does not have it yet.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-12-03',
    summary: 'Four new control planes: Agent Orchestrator, Codeg, Agent of Empires, and Happier.',
    items: [
      'Agent Orchestrator: a lead agent runs parallel workers in worktrees through CI, review, and merge. Native phone apps. Telemetry is on by default.',
      'Codeg: every ACP agent in one structured chat, with delegation, scheduled tasks, and phone or Telegram access. No telemetry and no voice input.',
      'Agent of Empires: persistent tmux sessions, Docker sandboxes, and a phone web dashboard without an account. Telemetry is opt-in.',
      'Happier: an end-to-end encrypted phone, desktop, and web client with strong voice and a relay you can host. Its Claude and Antigravity account pools conflict with provider terms.',
      'Each new tool has a guide page, dark and light card art, field notes, and use-case links.',
    ],
  },
  {
    version: '0.9.2',
    date: '2026-12-03',
    summary: 'Google confirmed the new Antigravity terms. Fresh data for all 15 tools.',
    items: [
      'On 2026-12-02 Google confirmed that the 2026-12-01 terms replace its earlier guidance. One person may run parallel unmodified agy workers from a coordinating agent, on one personal quota.',
      'Orca v1.4.287 adds an optional Antigravity usage meter (off by default) and now identifies itself to agy as Orca.',
      'HAPI v0.37.0 gives agy its MCP tools through an agy extension, imports local Cursor sessions, and shows account quotas in its phone apps.',
      'ColliePWA v1.31.0 no longer reads agent login tokens and makes its local speech engine the default. Its privacy score went up.',
      'Coming soon: Paseo shows Antigravity usage again in v0.19, refreshed only when you ask.',
    ],
  },
  {
    version: '0.9.1',
    date: '2026-12-01',
    summary: 'Google changed the Antigravity terms. We re-checked every tool.',
    items: [
      'The Antigravity terms now permit the unmodified agy CLI through ACP, in headless mode (agy -p), and as a tool or subagent from another harness.',
      'Still forbidden: Antigravity OAuth tokens inside third-party software, a modified runtime, agy as a raw model proxy for another agent loop, and shared accounts.',
      'Updated the Google plan policy and the Google route of every tool. Happy (agy -p) is now allowed. Hermes Agent and OpenCode plugins that proxy agy or reuse its tokens are not.',
      'Caveat: on 2026-11-30 a Google maintainer still called automated worker dispatch a breach. Google has not said if the new terms replace that answer.',
      'Added a terms notice below the hero.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-12-01',
    summary: 'Fresh data for all 15 tools, light card art, and link previews.',
    items: [
      'Checked all 15 tools again on 2026-12-01. Herdr desktop telemetry is on by default, so its privacy score went down. OpenCode v2.4.3 adds schedules. Paseo, Orca, and OpenClaw notes are updated.',
      'Tool cards and guide pages show light lab-aluminum art in the light theme. The art changes when you change the theme.',
      'Shared links to the home page and to each tool guide show a preview image, title, and summary.',
      'A weekly job checks GitHub stars and releases and opens a pull request when they change.',
    ],
  },
  {
    version: '0.8.0',
    date: '2026-12-01',
    summary: 'Added the Layers section. It shows how an inbox bot and a control plane work together.',
    items: [
      'Added an animated two-layer view between the workflow story and the Studio. Layer 01 is the inbox bot (Hermes Agent, OpenClaw, NanoClaw). Layer 02 is the coding control plane (Paseo, Herdr, Orca, T3 Code).',
      'Added focus pills: Side by side, Inbox bot, Control plane, and Handoff. Handoff shows how a screenshot goes from Telegram to the project inbox and then to a coding session.',
      'Added a Layer 03 strip for deep editors (Zed, OpenCode). Each layer has a button that sets the Studio agent style filter.',
      'The animation has a Pause button, stops when the section is off screen, and stays still when your system asks for reduced motion.',
    ],
  },
  {
    version: '0.7.0',
    date: '2026-11-27',
    summary: 'Added sourced field notes, use-case filters, and saved presets. Calibrated the ranking against fresh releases.',
    items: [
      'Updated the data to the 2026-11-27 releases (Paseo v0.18.0, T3 Code v0.1.13, Orca v1.4.280) and corrected their privacy notes.',
      'Calibrated the ranking. Policy penalties now apply only to routes with an explicit policy note. Added sourced GitHub Copilot and Cursor routes.',
      'Added "From the field" notes on each tool guide, with provenance, month, and source link. Verdict cards show a praise and friction count.',
      'Added a use-case filter above the ranked verdicts. The filter narrows the list, does not change scores, and is kept in the share link.',
      'Added custom saved presets. They stay in browser storage, and you can export or import them as JSON.',
      'Made the Deep comparison fit a desktop screen without scrolling. Pills have one uniform style, and the Provider Terms layout is clearer.',
      'Increased light-mode text contrast and fixed accessibility issues: duplicate group names, tab panel attributes, and plan tier hints.',
    ],
  },
  {
    version: '0.6.0',
    date: '2026-11-27',
    summary: 'Added Herdr (herdrdev/herdr) with primary-source verification, dedicated guide page, and hardware-macro artwork.',
    items: [
      'Added Herdr (53k+ stars, Apache-2.0) across all comparison matrices, the Optical Router, and /tools/herdr/, covering herdr TUI, herdr-core, herdr-app, and SSH mobile apps.',
      'Kept ColliePWA alongside Herdr as the open-source web PWA and custom-STT companion option for Herdr panes.',
      'Added bespoke brushed-titanium blade-rack artwork for Herdr and uploaded the full-resolution render to Brokkr.',
    ],
  },
  {
    version: '0.5.1',
    date: '2026-11-27',
    summary: 'Completed the unified 14/14 hardware-macro card series and synced all renders to Brokkr.',
    items: [
      'Added bespoke modular titanium-and-glass renders for Hermes Agent, OpenClaw, OpenHands Agent Canvas, and Claude Code Remote Control.',
      'Removed legacy fallback thumbnails so every tool page and verdict card uses unique artwork from the same visual series.',
      'Uploaded the four final full-resolution renders into the lab Brokkr library under project bifrost.',
    ],
  },
  {
    version: '0.5.0',
    date: '2026-11-27',
    summary: 'Added matching dark and light hardware-macro heroes and expanded the modular card series.',
    items: [
      'Replaced the hero with matching dark titanium and daylight aluminum modular bridge renders that switch automatically with the theme toggle.',
      'Added bespoke modular hardware renders for ColliePWA, Happy, NanoClaw, and OpenCode, bringing 12 of 14 tools onto dedicated artwork.',
      'Published all Bifrost source renders into the lab Brokkr library under project bifrost.',
    ],
  },
  {
    version: '0.4.1',
    date: '2026-11-27',
    summary: 'Unified the card artwork with a cohesive futuristic modular hardware series.',
    items: [
      'Generated six cohesive dark-titanium and smoked-glass modular engineering renders for Paseo, HAPI, Orca, T3 Code, Zed, and Conduit.',
      'Preserved the confirmed optical-bridge hero banner along with the OpenCode and Hermes Agent visuals so all top-ranked cards share consistent craft.',
    ],
  },
  {
    version: '0.4.0',
    date: '2026-11-26',
    summary: 'Rebuilt the workflow showcase as a centered, dynamic 16:9 product cockpit.',
    items: [
      'Replaced low-level git and diff snippets with four product-level scenes: Parallel build (4 agents), Multi-project cockpit, On the subway (mobile preview, user feedback, and voice), and Shipped.',
      'Framed the story in a centered 16:9 showcase with animated signal pulses, live progress bars, scanning UI previews, voice equalizer bars, and a step timer.',
    ],
  },
  {
    version: '0.3.0',
    date: '2026-11-26',
    summary: 'Refined hero and card visuals, connected blocked routes in the Optical Router, and stabilized Deep Comparison.',
    items: [
      'Replaced the bright hero triangle with the calmer enhanced optical-bridge banner and removed rejected card illustrations in favor of cohesive dark-glass renders.',
      'Connected violet blocked paths in the Bifrost Optical Router directly from each subscription node to the break marker beside its target tool.',
      'Replaced cryptic table abbreviations with full status pills and column headers (Supported, Conditional, Caution, Unverified, Unavailable; Desktop, Terminal, Mobile, Hosting).',
      'Stabilized the Deep Comparison detail panel height and pre-selected the first cell so hovering across rows never shifts the table vertically.',
    ],
  },
  {
    version: '0.2.0',
    date: '2026-11-26',
    summary: 'Expanded the workflow studio and added a dedicated guide for every tool.',
    items: [
      'Aligned the 1560 px layout with Kvasir and moved the theme toggle beside the BlinkNeuron wordmark.',
      'Added a symmetrical Tron-inspired optical hero and an interactive animation for the four-step continuity workflow.',
      'Placed the Studio controls side by side, with a full-width Optical Router for the eight highest-ranked tools.',
      'Added custom Nano Banana artwork and a dedicated guide at /tools/<id>/ for each tool.',
      'Made the comparison matrices easy to scan without horizontal scrolling. Open details on demand.',
    ],
  },
  {
    version: '0.1.0',
    date: '2026-11-26',
    summary: 'Initial public release of Bifrost on bifrost.blinkneuron.eu.',
    items: [
      'Added 14 verified tools across Control Planes, Autonomous Bots, and ACP Editors & Harnesses, plus 10 harness profiles and 7 provider policy cards.',
      'Built the Token Sink Studio with a two-way Quick Setup + 5-step Fine-tune Criteria flow covering OpenAI, Claude, Antigravity, GitHub Copilot, Cursor, OpenCode Go, and API keys.',
      'Added the live Bifrost Optical Router canvas, BlinkNeuron fit-axis tracks with explicit shortfall indicators, deep audit drawer, and five searchable comparison tabs.',
      'Shipped zero-tracking static architecture with URL-fragment sharing, dark/light theme sync (bn.theme), and hash-based CSP.',
    ],
  },
];
