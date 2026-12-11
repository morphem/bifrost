# Multiple accounts from the same provider (2026-12-11)

Verified on: 2026-12-11. Question: can one user connect two or more subscriptions from the same provider (for example two Claude Max plans, two ChatGPT Plus/Pro plans, two Google AI Pro/Ultra plans) and switch between them easily? Section 10 lists every link with its HTTP status.

## 1. Summary

1. **Paseo: yes, by configuration. It does not switch automatically.** Paseo has no "Add account" button and no automatic switch on a usage limit. The supported pattern is a **custom provider alias**: an entry in `~/.paseo/config.json` with `extends: "claude"` (or `"codex"`, `"opencode"`, `"pi"`, `"omp"`, `"copilot"`) and its own `env`, for example `CLAUDE_CONFIG_DIR` or `CODEX_HOME`. Each alias shows as a separate provider in the app, the CLI, and MCP. You choose the account when you create the agent. A running agent cannot move to a different alias. The maintainers closed the feature request (#2475) with "already supported through provider profiles". They closed the UI PR (#2785) and the in-session switch request (#2780) and moved them to Discussions (#9930, open).
2. **Antigravity in Paseo:** the built-in `antigravity` plugin cannot be the target of `extends`. Only the built-in IDs and `acp` are valid. A second Google account needs a generic ACP alias, `extends: "acp"` with `command: ["agy", "acp", "--gemini-dir", "<dir>"]`. This follows from the schema and the `agy acp` flags. I did not test it.
3. **Multi-host:** each Paseo daemon starts the agent CLIs on its own machine, with its own `config.json` and the CLI logins of that machine. A second host can hold a second account.
4. **Native multi-account with automatic switch on a limit:** Orca (Claude, Codex, Antigravity, OpenCode; automatic switch is opt-in), Agent Orchestrator (Claude Code and Codex; opt-in, one retry), Agent of Empires (Claude; opt-in failover), Oh My Pi (automatic ranking and rotation of OAuth accounts), Hermes Agent (credential pools), and OpenClaw (auth-profile rotation).
5. **Native multi-account with manual choice:** T3 Code (provider instances with their own home path), OpenCode (`opencode auth switch`; one active account at a time), Emdash and Codeg (per-agent environment), and Happier (profile environment).
6. **ToS:** no provider forbids one person to pay for two personal plans. Every provider forbids shared accounts. OpenAI forbids "circumventing any rate limits". Anthropic forbids creating multiple accounts "to ... circumvent product guardrails", and it forbids third-party developers to "collect, store, or intermediate Claude.ai credentials". A Google Antigravity collaborator confirmed on 2026-12-10 that manual switching between two paid accounts that you own "is not a violation". **Automatic rotation to avoid a usage limit is the highest-risk pattern for all three providers.**

## 2. Method

- Local install (lab container): Paseo CLI `0.20.2` (latest release `v0.21.1`, 2026-12-11), Claude Code `2.1.339`, Codex CLI `0.174.0`, OpenCode `2.4.6`, `agy` `1.5.29`. I read `--help` output and the Paseo package source in `~/.local/lib/node_modules/@getpaseo/cli`. For config files I listed file names and key paths only, not values.
- Paseo MCP (read-only): `list_providers`, `list_profiles`, `list_hosts`.
- GitHub: `gh api`, `gh search issues/prs`, `gh release view`, GraphQL discussion search, on each repository in `src/data/tools.json` and `src/data/harnesses.json`.
- Web documents: `curl` with a generic User-Agent; text extracted locally.

## 3. Paseo in detail

### 3.1 Local state (lab host)

| Item | Value |
|---|---|
| Providers (MCP `list_providers`) | `claude` (available), `codex` (available), `opencode` (available), `antigravity` (available), `copilot`, `pi`, `muse` (unavailable), `omp` (disabled). |
| Agent profiles (`list_profiles`) | None configured. |
| Hosts (`list_hosts`) | One host (`lab`); no other hosts registered. |
| `config.json` provider keys | `agents.providers.antigravity.env.*` (one env key), `agents.providers.opencode.command`. There is no custom account alias. |
| CLI | `paseo provider ls | models | diagnostic`. There is no `provider add` command. `paseo reload` reloads `config.json`. |

### 3.2 Schema: what a provider alias can set

Source: `ProviderOverrideSchema` in [`packages/protocol/src/provider-config.ts`](https://github.com/getpaseo/paseo/blob/main/packages/protocol/src/provider-config.ts). The installed 0.20.2 build has the same fields.

| Field | Use for multiple accounts |
|---|---|
| `extends` | A built-in ID (`claude`, `codex`, `copilot`, `opencode`, `pi`, `omp`) or `acp`. Other values fail validation ("extends unknown provider"). |
| `label` | Required for a custom alias. Shows in pickers. |
| `env` | Any `string → string` map. Paseo merges it into the launch environment. `CLAUDE_CONFIG_DIR`, `CODEX_HOME`, `HOME`, `XDG_DATA_HOME`, `PI_CODING_AGENT_DIR` are all possible. |
| `command` | Replaces the launch command (binary path plus arguments). Required for `extends: "acp"`. |
| `models`, `additionalModels`, `enabled`, `order`, `options` | Per-alias model list and ordering. |

The Usage plugin boundary reads only a fixed list of "locator" variables from an alias `env`: `HOME`, `XDG_*`, `CLAUDE_CONFIG_DIR`, `CLAUDE_SECURESTORAGE_CONFIG_DIR`, `CODEX_HOME`, `OPENCODE_CONFIG_DIR`, `OPENCODE_DB`, `PI_CODING_AGENT_DIR`, `PI_CONFIG_DIR`, `PI_PROFILE`, `OMP_PROFILE`, and others ([`provider-env.ts`](https://github.com/getpaseo/paseo/blob/main/packages/server/src/server/plugins/usage-sources/provider-env.ts)). This makes per-account usage cards work for `CLAUDE_CONFIG_DIR` and `CODEX_HOME` aliases ([PR #11149](https://github.com/getpaseo/paseo/pull/11149), merged 2026-11-28, closes [#3589](https://github.com/getpaseo/paseo/issues/3589)).

### 3.3 Documentation

- [`docs/custom-providers.md` § Multiple profiles for the same provider](https://github.com/getpaseo/paseo/blob/main/docs/custom-providers.md#multiple-profiles-for-the-same-provider): "two different Anthropic accounts as separate profiles … Each profile appears as a separate provider in the Paseo app. You can select which one to use when launching an agent." The example uses `ANTHROPIC_API_KEY`. The docs do not show the `CLAUDE_CONFIG_DIR` subscription variant. Issue #9305 and Discussion #9930 describe that variant.
- [`public-docs/custom-providers.md`](https://github.com/getpaseo/paseo/blob/main/public-docs/custom-providers.md): "Create as many entries as you want against the same first-class provider. Each one shows up as a separate option in the app with its own credentials and models."

### 3.4 Issues, PRs, and discussions

| Item | State | Finding |
|---|---|---|
| [#2475](https://github.com/getpaseo/paseo/issues/2475) "Support multiple accounts from the same provider" | Closed 2026-07-30 | Bot reply: "already supported through provider profiles … shipped in [v0.1.55](https://github.com/getpaseo/paseo/releases/tag/v0.1.55)". |
| [#2785](https://github.com/getpaseo/paseo/pull/2785) "Add UI and CLI for creating multiple provider accounts" | Closed, not merged (2026-09-08) | The "Add account" UI and `provider add/rm` CLI were built and then closed. They are not in the product. |
| [#2780](https://github.com/getpaseo/paseo/issues/2780) "Provider cannot be changed mid-session …" | Closed 2026-09-08 (moved to Discussions) | You cannot move a running agent to another account alias. Three users reported quota exhaustion in the middle of a session. |
| [#9305](https://github.com/getpaseo/paseo/issues/9305) "Add another Claude/Codex account from Settings" | Closed 2026-11-10 (moved to Discussions) | Describes the manual steps: `extends: "claude"` + `env.CLAUDE_CONFIG_DIR`, `CLAUDE_CONFIG_DIR=... claude` → `/login`, then `paseo reload`. |
| [Discussion #9930](https://github.com/getpaseo/paseo/discussions/9930) "Multiple accounts per provider: add, pick and switch" | Open | Asks for an account selector, Settings sign-in, and switching. No maintainer commitment. |
| [Discussion #4302](https://github.com/getpaseo/paseo/discussions/4302) | Open | Terminal profiles have no `env`. Workaround: `"command": "/usr/bin/env", "args": ["CLAUDE_CONFIG_DIR=...", "claude"]`. |
| [Discussion #8222](https://github.com/getpaseo/paseo/discussions/8222) | Open | Routing plugins cannot bind an account before the first session opens. Automatic routing is not supported today. |
| [#4648](https://github.com/getpaseo/paseo/issues/4648) | Open, p2 | "Copy resume command" fails for any custom alias (`extends` not resolved). |
| [#6977](https://github.com/getpaseo/paseo/issues/6977) | Open | Two Codex seats in one ChatGPT Team are merged into one usage card. |
| [#11964](https://github.com/getpaseo/paseo/issues/11964) | Open | An agent bound to a model fails to load after an `agy` account switch to an account without that model. |
| [PR #10236](https://github.com/getpaseo/paseo/pull/10236) | Merged | Usage refreshes after you switch logins in the same Claude home. |
| Search "failover", "rate limit switch" | — | No account failover feature. Results are about host connection failover only. |

### 3.5 Antigravity

The `antigravity` plugin launches `["agy", "acp"]` ([`plugins/antigravity-provider/server/provider.ts`](https://github.com/getpaseo/paseo/blob/main/plugins/antigravity-provider/server/provider.ts)). A config entry with the same ID can override its `env` and `command` (the lab config already sets one `env` key). A second entry cannot use `extends: "antigravity"`. The schema allows only the built-in IDs and `acp`. Thus a second Google account in Paseo needs:

```json
"agy-b": {
  "extends": "acp",
  "label": "Antigravity (Account B)",
  "command": ["agy", "acp", "--gemini-dir", "/data/home/.gemini-b"]
}
```

`agy acp --help` lists `--gemini-dir`, `--app-data-dir`, and `--login` ("Log in with Google interactively, then exit"). The main `agy` command does not accept `--gemini-dir` ([antigravity-cli#1784](https://github.com/google-antigravity/antigravity-cli/issues/1784), open). On macOS the OAuth token goes into one global Keychain item that is not scoped to `--gemini-dir` ([#1833](https://github.com/google-antigravity/antigravity-cli/issues/1833), open), so parallel accounts overwrite each other. On Linux, the CLI keeps a token file in its data directory (`~/.gemini/antigravity-cli/` on the lab host). **I did not test this alias.** The generic ACP alias also loses the plugin's Antigravity-specific mode and command handling.

### 3.6 Multiple hosts

The README says: "Agents run on your machine with your full dev environment" and "You need at least one agent CLI installed and configured with your credentials" ([README](https://github.com/getpaseo/paseo/blob/main/README.md)). `paseo run --host <host>` starts the agent on that daemon. Each daemon reads its own `$PASEO_HOME/config.json`. The provider process starts on the daemon host, so it uses that host's `~/.claude`, `~/.codex`, and `~/.gemini`. Account B on a second host (for example X1-255) is a valid separation and needs no alias. The Hub docs say that an enrolled daemon holds its own relationship credential, separate from the CLI login ([`public-docs/hub/daemons.md`](https://github.com/getpaseo/paseo/blob/main/public-docs/hub/daemons.md)).

### 3.7 Paseo answer

| Question | Answer |
|---|---|
| Native "Add account" UI? | No (PR #2785 closed, not merged). |
| Supported workaround? | Yes: a documented provider alias with `extends` + `env` (+ optional `command`). |
| Switch mode | Manual. You choose the alias when you create an agent, a schedule, or an agent profile. No switch inside a running agent. No automatic failover. |
| Per-account usage | Yes for `CLAUDE_CONFIG_DIR` and `CODEX_HOME` aliases (since PR #11149). |
| Open work | Discussion #9930 (account picker), #4648 (resume command for aliases), #6977 (Team seats). |

## 4. Control-plane comparison

| Tool | Native same-provider multi-account | Switch mode | Providers | Workaround | Evidence link |
|---|---|---|---|---|---|
| Paseo | Partial (config aliases, no UI) | Manual (at agent creation) | Claude, Codex, OpenCode, Pi, OMP, Copilot; Antigravity through a generic ACP alias | `extends` + `env` (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`) | [custom-providers.md](https://github.com/getpaseo/paseo/blob/main/docs/custom-providers.md#multiple-profiles-for-the-same-provider) |
| Orca | Yes (Accounts in Settings, status-bar switcher) | Manual and automatic (opt-in; switches on a usage limit) | Claude, Codex, Antigravity, OpenCode (and others for usage) | — | [v1.4.304](https://github.com/stablyai/orca/releases/tag/v1.4.304) |
| T3 Code | Yes (provider instances with their own home path) | Manual (choose an instance; hand a thread off after a limit) | Claude, Codex, Antigravity, OpenCode, Cursor | `CLAUDE_CONFIG_DIR` per instance | [PR #2277](https://github.com/pingdotgg/t3code/pull/2277) |
| Agent Orchestrator | Yes (account vault, global switch) | Manual and automatic (opt-in; one retry) | Claude Code, Codex | — | [PR #7534](https://github.com/OrchestratorInc/agent-orchestrator/pull/7534) |
| Agent of Empires | Yes (per-profile env, `aoe acp switch-account`) | Manual and automatic (opt-in failover) | Claude (failover); env for any CLI | `environment` per profile | [PR #5451](https://github.com/agent-of-empires/agent-of-empires/pull/5451) |
| Herdr | No | None | Any CLI | `herdr agent start --env CLAUDE_CONFIG_DIR=… -- claude` | [#1269](https://github.com/herdrdev/herdr/issues/1269) |
| Happier | Partial (profile environment variables) | Manual | Claude, Codex, others | Profile env, `HAPPIER_HOME_DIR` | [#924](https://github.com/happier-dev/happier/issues/924) |
| HAPI | No | None | Inherits the shell login | Start `hapi` with `CLAUDE_CONFIG_DIR` set | [#1526](https://github.com/tiann/hapi/issues/1526) |
| Happy | No (PR open) | None today | Inherits the shell login | Start `happy` with env set; PR #2192 adds `happy account` | [PR #2192](https://github.com/slopus/happy/pull/2192) |
| ColliePWA | Partial (usage per `CLAUDE_CONFIG_DIR`) | Manual | Claude | Start the agent with `CLAUDE_CONFIG_DIR` | [PR #693](https://github.com/AltanS/collie/pull/693) |
| Codeg | Partial (custom agents with own env) | Manual | Claude, Codex, Grok, Gemini, OpenCode | Agent env `CLAUDE_CONFIG_DIR` / `CODEX_HOME` | [v0.35.2](https://github.com/spacering-net/codeg/releases/tag/v0.35.2) |
| OpenHands Canvas | Not found | None | API keys; ACP agents | Credential file per deployment | [PR #14319](https://github.com/OpenHands/OpenHands/pull/14319) |
| Emdash | Partial (agent and project env) | Manual | Claude (alias file PR open) | Agent env `CLAUDE_CONFIG_DIR` | [PR #3562](https://github.com/generalaction/emdash/pull/3562) |
| Omnara | No | None | Claude | Start with `CLAUDE_CONFIG_DIR` | [PR #267](https://github.com/omnara-ai/omnara/pull/267) |
| Hermes Agent | Yes (credential pools) | Automatic (rotation on 429 / plan limit) | API keys and OAuth tokens per provider | — | [credential-pools.md](https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/features/credential-pools.md) |
| OpenClaw | Yes (auth profiles) | Automatic (profile rotation and cooldowns) | API keys and OAuth | — | [model-failover.md](https://github.com/openclaw/openclaw/blob/main/docs/concepts/model-failover.md) |
| NanoClaw | Not found | None | — | — | No match in issue search |
| Zed | No | None | Inherits each external agent's login | `agent_servers.<id>.env` | [External agents](https://zed.dev/docs/ai/external-agents) |
| OpenCode (control plane) | Yes (`opencode auth switch`) | Manual (one active account per provider) | Any integration | — | [CLI providers](https://opencode.ai/docs/cli/providers) |
| Claude Code Remote Control | No | None | Claude | One `CLAUDE_CONFIG_DIR` per `claude` process | [Authentication docs](https://code.claude.com/docs/en/authentication#log-in-with-multiple-accounts) |
| Conduit | Not checked | — | — | Retired in the lab on 2026-11-29 | — |

## 5. Per-tool notes

**Orca (most complete).**
- History: Codex account switching started in [PR #483](https://github.com/stablyai/orca/pull/483) (2026-04-11). [PR #768](https://github.com/stablyai/orca/pull/768) keeps one shared `~/.codex` and swaps only `auth.json` per managed account. A Claude account switcher followed in [PR #1050](https://github.com/stablyai/orca/pull/1050) (2026-04-24). It stores per-account credentials (Keychain on macOS) and writes the active one into Claude's shared config dir. It blocks a switch while a Claude PTY runs.
- Antigravity Accounts card: [PR #24691](https://github.com/stablyai/orca/pull/24691), release [v1.4.221](https://github.com/stablyai/orca/releases/tag/v1.4.221). It snapshots and selects the credential that `agy` uses: the macOS `gemini`/`antigravity` Keychain item, or the CLI's private file.
- Automatic switching: opt-in and experimental in [v1.4.291](https://github.com/stablyai/orca/releases/tag/v1.4.291) ("Orca picks your next eligible saved account when an agent runs out of usage"). Claude terminals in [v1.4.302](https://github.com/stablyai/orca/releases/tag/v1.4.302) ([PR #61080](https://github.com/stablyai/orca/pull/61080)). Codex and Antigravity terminals in [v1.4.304](https://github.com/stablyai/orca/releases/tag/v1.4.304): "idle ones move to the next account right away, busy ones move when their turn ends".
- Accounts are added in Settings → Accounts. The order is set under "Account order and auto-switching". [v1.4.305](https://github.com/stablyai/orca/releases/tag/v1.4.305) adds quota for every saved Antigravity account.
- **ToS risk:** Orca stores and swaps Claude and Antigravity OAuth tokens. This conflicts with Anthropic's "may not collect, store, or intermediate Claude.ai credentials" and Google's "may not use Antigravity … credentials (such as OAuth tokens) directly inside third-party software". The automatic switch on a limit is a limit-avoidance pattern.

**T3 Code.**
- "Multi-Provider support" ([PR #2277](https://github.com/pingdotgg/t3code/pull/2277), merged 2026-04-29) adds provider instances, "to nicely support multi-account codex or custom claude code instances". Each Claude instance can have its own home path (`CLAUDE_CONFIG_DIR`).
- After a usage limit you hand a thread off to another instance by hand. Related bugs: [#51219](https://github.com/pingdotgg/t3code/issues/51219) (open), [#15997](https://github.com/pingdotgg/t3code/issues/15997).
- [#46070](https://github.com/pingdotgg/t3code/issues/46070): `CLAUDE_CODE_OAUTH_TOKEN` in the server environment overrides every instance's config dir. Fix [PR #52696](https://github.com/pingdotgg/t3code/pull/52696) is open.
- Antigravity instances share one macOS Keychain entry since antigravity-acp 1.5.22 ([#50337](https://github.com/pingdotgg/t3code/issues/50337), duplicate of open [#41973](https://github.com/pingdotgg/t3code/issues/41973)).

**Agent Orchestrator.**
- [PR #4722](https://github.com/OrchestratorInc/agent-orchestrator/pull/4722) adds "a secure AO vault for multiple Codex accounts" and device-global switching.
- [PR #7534](https://github.com/OrchestratorInc/agent-orchestrator/pull/7534) (merged 2026-11-13) adds the opt-in "Move to another account at a usage limit". It moves a Claude Code or Codex Chat session to the account with the most room and retries once. It is off by default.
- [PR #8417](https://github.com/OrchestratorInc/agent-orchestrator/pull/8417) shows the toggle only when two accounts exist. [#9030](https://github.com/OrchestratorInc/agent-orchestrator/issues/9030) asks for account labels in the composer.

**Agent of Empires.**
- Per-profile host env ([PR #1117](https://github.com/agent-of-empires/agent-of-empires/pull/1117)).
- `aoe acp switch-account` ([PR #5449](https://github.com/agent-of-empires/agent-of-empires/pull/5449)) and web switching ([PR #5450](https://github.com/agent-of-empires/agent-of-empires/pull/5450)).
- Opt-in Claude failover `acp.rate_limit_failover` ([PR #5451](https://github.com/agent-of-empires/agent-of-empires/pull/5451)). Per-session choice at create time is still open ([#4557](https://github.com/agent-of-empires/agent-of-empires/issues/4557)).

**Herdr, HAPI, Happy, Omnara, ColliePWA.**
- These tools wrap a CLI that you start. The CLI uses whatever `CLAUDE_CONFIG_DIR` / `CODEX_HOME` its environment has.
- Herdr keeps `--env` across restore after [#1269](https://github.com/herdrdev/herdr/issues/1269) (closed).
- Happy [PR #2192](https://github.com/slopus/happy/pull/2192) (open, 2026-12-11) adds `happy account list|add|login|label|remove` and `--account <id>`.
- HAPI multi-account is only a fork proposal ([#1526](https://github.com/tiann/hapi/issues/1526), open).

**Happier.**
- Profiles carry environment variables. [PR #810](https://github.com/happier-dev/happier/pull/810) documents `HAPPIER_HOME_DIR` for "a second account side-by-side".
- Open bug [#595](https://github.com/happier-dev/happier/issues/595): resume from the app uses the daemon env, which is the wrong account.

**Codeg, Emdash.**
- Codeg: per-agent environment. [v0.35.2](https://github.com/spacering-net/codeg/releases/tag/v0.35.2) fixed history for agents with `CLAUDE_CONFIG_DIR` / `CODEX_HOME`. [PR #1455](https://github.com/spacering-net/codeg/pull/1455) (open) isolates usage per custom account.
- Emdash: agent env in Settings → Agents → Advanced ([PR #3562](https://github.com/generalaction/emdash/pull/3562), merged 2026-12-02). Multiple Claude instances by file ([PR #3202](https://github.com/generalaction/emdash/pull/3202), open).

**OpenHands Canvas.**
- No same-provider multi-account feature found. ACP credentials are injected per deployment ([PR #14319](https://github.com/OpenHands/OpenHands/pull/14319)).

**Hermes Agent, OpenClaw (autonomous bots).**
- Both rotate accounts automatically.
- Hermes credential pools: "When one key hits a rate limit or billing quota, Hermes automatically rotates to the next healthy key."
- OpenClaw rotates auth profiles before model fallback.
- With subscription OAuth tokens, this is the high-risk pattern in Section 7.

## 6. Harnesses

| Harness | Native multi-account | Isolation variable / flag | Switch | Notes |
|---|---|---|---|---|
| Claude Code | Documented through config dirs | `CLAUDE_CONFIG_DIR` | Manual (one dir per process) | Official docs section "Log in with multiple accounts". |
| Codex CLI | No | `CODEX_HOME` | Manual | Keyring entry is keyed to the `CODEX_HOME` path. |
| OpenCode | Yes | `opencode auth switch <provider> <label>` | Manual, one active account per provider | Per-session choice open ([#54136](https://github.com/anomalyco/opencode/issues/54136)). |
| Pi | No | `PI_CODING_AGENT_DIR` / `--agent-dir` | Manual | Maintainers suggest extension aliases ([#12639](https://github.com/earendil-works/pi/issues/12639)). |
| Oh My Pi | Yes | Several `/login` per provider; `OMP_PROFILE` | Automatic rotation | Per-session pin PRs open. |
| Antigravity `agy` | No | `agy acp --gemini-dir` (ACP only) | Manual (`/logout` + `agy login`) | Feature request [#1695](https://github.com/google-antigravity/antigravity-cli/issues/1695) open. |

### 6.1 Claude Code

From the [authentication docs](https://code.claude.com/docs/en/authentication#log-in-with-multiple-accounts): "To stay signed in to multiple accounts at once … give each account its own configuration directory." The docs also say that with `CLAUDE_CONFIG_DIR` set, Claude Code "keeps the `.credentials.json` file under that directory … and keys the macOS Keychain entry to that directory too". [`env-vars`](https://code.claude.com/docs/en/env-vars) gives the alias `alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'`.

```bash
mkdir -p ~/.claude-b
CLAUDE_CONFIG_DIR=~/.claude-b claude            # first run: /login with account B
alias claude-b='CLAUDE_CONFIG_DIR=~/.claude-b claude'
CLAUDE_CONFIG_DIR=~/.claude-b claude -p "..."   # headless on account B
```

Known gaps:
- The IDE / Desktop account switcher does not bind config dirs ([#109077](https://github.com/anthropics/claude-code/issues/109077), open).
- The VS Code extension ignored `CLAUDE_CONFIG_DIR` ([#30538](https://github.com/anthropics/claude-code/issues/30538), closed).
- `CLAUDE_SECURESTORAGE_CONFIG_DIR` is undocumented ([#79223](https://github.com/anthropics/claude-code/issues/79223)).
- A macOS report says that the unused account's quota drained ([#114395](https://github.com/anthropics/claude-code/issues/114395), open, unconfirmed).
- `CLAUDE_CODE_OAUTH_TOKEN` takes precedence over stored credentials. Do not export it globally when you use config dirs.
- [#24963](https://github.com/anthropics/claude-code/issues/24963) was closed by an Anthropic member with the `CLAUDE_CONFIG_DIR` answer.

### 6.2 Codex CLI

From the [Codex auth docs](https://developers.openai.com/codex/auth): credentials go to `auth.json` under `CODEX_HOME` or to the OS credential store (`cli_auth_credentials_store = file | keyring | auto | ephemeral`). The keyring key is `cli|<sha256(CODEX_HOME)[:16]>` ([`storage.rs`](https://github.com/openai/codex/blob/main/codex-rs/login/src/auth/storage.rs)), so each `CODEX_HOME` has its own login. Codex profiles (`$CODEX_HOME/<name>.config.toml`) change config only, not the account ([config reference](https://developers.openai.com/codex/config-reference)). The desktop app has no account switcher ([#53247](https://github.com/openai/codex/issues/53247), open).

```bash
mkdir -p ~/.codex-b
CODEX_HOME=~/.codex-b codex login --device-auth   # headless sign-in for account B
CODEX_HOME=~/.codex-b codex
```

### 6.3 OpenCode

From the [CLI providers docs](https://opencode.ai/docs/cli/providers): "Each successful API-key, OAuth, or command login creates a saved account. The newest account becomes active; switch the active account by its label." The desktop app has Settings → Providers → Manage accounts from v2.0.29 ([#50556](https://github.com/anomalyco/opencode/issues/50556)). One account is active per provider for all sessions ([#54136](https://github.com/anomalyco/opencode/issues/54136), open).

```bash
opencode auth login          # repeat once per account
opencode auth list
opencode auth switch openai work
```

OpenCode is not a legal route for a Claude subscription (Section 7). Paseo runs OpenCode, so a Paseo alias with `extends: "opencode"` and its own `XDG_DATA_HOME` or `OPENCODE_DB` is another way to isolate logins. I did not test it.

### 6.4 Pi and Oh My Pi

- Pi stores logins in `auth.json` in the agent directory (`~/.pi/agent`, override `PI_CODING_AGENT_DIR` or `--agent-dir`). See [configuration.md](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md). Example: `PI_CODING_AGENT_DIR=~/.pi/agent-b pi`.
- Oh My Pi, [providers.md](https://github.com/can1357/oh-my-pi/blob/main/docs/providers.md): "multiple accounts are ranked and rotated automatically. For Anthropic and ChatGPT (Codex), each organization or workspace counts as its own account". It also rotated several Antigravity accounts ([#20247](https://github.com/can1357/oh-my-pi/issues/20247), [#14924](https://github.com/can1357/oh-my-pi/issues/14924)). Per-session pins are open ([PR #13528](https://github.com/can1357/oh-my-pi/pull/13528), [PR #19134](https://github.com/can1357/oh-my-pi/pull/19134)).

### 6.5 Antigravity CLI (`agy`)

- `agy login` has only `--no-browser` and `--status`. `agy logout` clears saved credentials. There is no account list.
- No environment variable moves `~/.gemini` ([#2115](https://github.com/google-antigravity/antigravity-cli/issues/2115), [#155](https://github.com/google-antigravity/antigravity-cli/issues/155), open). Overriding `HOME` breaks the tools that `agy` starts ([#1784](https://github.com/google-antigravity/antigravity-cli/issues/1784)).
- Only `agy acp` accepts `--gemini-dir` / `--app-data-dir`.

```bash
agy acp --gemini-dir ~/.gemini-b --login              # sign in account B for ACP use
agy acp --gemini-dir ~/.gemini-b                      # ACP server on account B
agy logout && agy login --no-browser                  # manual switch for the main CLI
```

## 7. Provider terms

### 7.1 Clauses

**Anthropic.**
- [Consumer Terms](https://www.anthropic.com/legal/consumer-terms): "You may not share your Account login information, Anthropic API key, or Account credentials with anyone else or make your Account available to anyone else."
- The same Terms forbid access "through automated or non-human means, whether through a bot, script, or otherwise" "Except when you are accessing our Services via an Anthropic API Key or where we otherwise explicitly permit it". They also forbid "bypassing any of our systems or protective measures".
- [Usage Policy](https://www.anthropic.com/legal/aup) (effective Dec 8, 2026): "Coordinate malicious activity across multiple accounts, or create multiple accounts, to avoid detection, circumvent product guardrails, or generate identical or similar inputs that otherwise violate our Usage Policy", and "Circumvent a ban through the use of a different account".
- [Claude Code legal and compliance](https://code.claude.com/docs/en/legal-and-compliance): OAuth "is designed to support ordinary use of Claude Code and other native Anthropic applications"; "developers may not collect, store, or intermediate Claude.ai credentials or session tokens"; "Anthropic reserves the right to take measures to enforce these restrictions and may do so without prior notice."
- Silent: the terms do not say whether one person may hold two personal Pro/Max plans. They do not define usage limits as "product guardrails".

**OpenAI.**
- [Terms of Use](https://openai.com/policies/terms-of-use/), with the same text in the [EEA terms](https://openai.com/policies/eu-terms-of-use/): "You may not share your account credentials or make your account available to anyone else."
- The same terms forbid "Interfering with or disrupting our Services, including circumventing any rate limits or restrictions or bypassing any protective measures".
- [Usage policies](https://openai.com/policies/usage-policies/) (effective November 20, 2026): "breaking or circumventing our rules and safeguards may mean you lose access".
- [Using Codex with your ChatGPT plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan): "OpenAI Support does not reset ChatGPT or Codex usage limits. If you reach a limit, wait until it resets or use another available option shown in your app."
- Silent: the terms do not mention holding several personal accounts.

**Google (Antigravity, AI Pro/Ultra).**
- [Antigravity terms](https://antigravity.google/terms) forbid "(c) sharing, pooling, or reselling individual entitlements across multiple users". They also forbid using credentials "outside the official Antigravity runtime" and "modifying or bypassing the Antigravity runtime". "Violations may result in suspension of your Antigravity access with an appeal path for re-enablement. This will have no impact on your broader Google account."
- [FAQ](https://antigravity.google/docs/faq): "you may not use Antigravity entitlements or credentials (such as OAuth tokens) directly inside third-party software, tools, or services outside the official Antigravity runtime."
- Collaborator reply on [antigravity-cli#2224](https://github.com/google-antigravity/antigravity-cli/issues/2224#issuecomment-7595463895) (2026-12-10): "One person paying for two subscriptions on two accounts they own, used one at a time in the unmodified `agy` by signing out and back in, is not that, and nothing else in the Additional Terms or FAQ restricts it", and "Switching by hand between two paid accounts you own is not a violation". The same reply says: "avoid secondary accounts that come from discounted or shared pools"; "a new or secondary account carries more of that generic risk"; "keep usage personal and interactive on the official binary with no proxies or wrappers". A family-shared plan shares Antigravity limits across the group ([Google One help](https://support.google.com/googleone/answer/9004015)).
- [antigravity-cli#1976](https://github.com/google-antigravity/antigravity-cli/issues/1976#issuecomment-7276467647): one account on several machines that you own is allowed, and all machines share one quota.
- Google AI Ultra third-party pilot ([ai.dev/connect](https://ai.dev/connect)): it is silent on several Ultra accounts. It warns: "Using your subscription in unlisted apps, unofficial plugins, or proxies may result in permanent loss of access to this feature."

### 7.2 Risk table

| Pattern | Anthropic (Claude Pro/Max) | OpenAI (ChatGPT Plus/Pro) | Google (AI Pro/Ultra, Antigravity) |
|---|---|---|---|
| (a) Hold several personal paid plans | Terms silent. **Low–medium.** The AUP clause on multiple accounts targets misuse; usage limits are not defined as guardrails. | Terms silent. **Low.** | Explicitly OK by maintainer reading (#2224). **Low.** Use full-price accounts, not family or discount pools. |
| (b) Manual switch, official binary, own config dir | **Low–medium.** This is the documented `CLAUDE_CONFIG_DIR` pattern. Running two accounts in parallel to get more total usage is not addressed. | **Low–medium.** `CODEX_HOME` is documented. Parallel use to beat limits may count as "circumventing any rate limits". | **Low** for one at a time. Parallel accounts are not addressed (open question). |
| (c) Automatic rotation on a rate limit (Orca, AO, AoE, OMP, Hermes, OpenClaw) | **High.** Limit avoidance plus a third-party tool that stores and swaps Claude.ai tokens ("collect, store, or intermediate"). Enforcement "without prior notice". | **High.** Direct conflict with "circumventing any rate limits or restrictions". | **High.** Third-party handling of Antigravity OAuth tokens is forbidden; rotation is not "personal and interactive". Penalty: Antigravity suspension with appeal. |
| (d) Share one account or entitlement across users | **Forbidden.** | **Forbidden.** | **Forbidden** for individual entitlements. Google One family sharing uses one Antigravity quota across separate family accounts. |

## 8. Recommendation for the owner

The owner uses Paseo with Claude Max, ChatGPT, and Google AI Pro/Ultra.

1. **Claude, second Max plan:** add a Paseo alias. Sign in once in a terminal. Choose the alias per agent. Do not use Orca, Agent Orchestrator, Oh My Pi, Hermes, or OpenClaw rotation with Claude subscription tokens.

   ```bash
   CLAUDE_CONFIG_DIR=/data/home/.claude-b claude      # run /login, then /exit
   ```

   ```json
   "claude-b": { "extends": "claude", "label": "Claude (Max B)",
                 "env": { "CLAUDE_CONFIG_DIR": "/data/home/.claude-b" } }
   ```

   Then run `paseo reload`. Do not set `CLAUDE_CODE_OAUTH_TOKEN` in the daemon environment. It overrides every config dir (see T3 #46070 for the same mechanism).
2. **ChatGPT, second plan:** use the same pattern: `CODEX_HOME=/data/home/.codex-b codex login --device-auth`, alias `codex-b` with `"extends": "codex"`, `"env": {"CODEX_HOME": "/data/home/.codex-b"}`. Paseo shows per-account usage for it.
3. **Google:** the safest route is one account at a time on the official `agy` (`agy logout` / `agy login`), as confirmed in #2224. For two accounts at once, test an `extends: "acp"` alias with `agy acp --gemini-dir`. The Linux alias is untested. macOS has the Keychain bug #1833. Ask Google in antigravity-cli before you use it regularly in parallel.
4. **Alternative:** put account B on a second host (X1-255) and route agents there with `--host`. No alias is necessary, and the logins stay physically separate.
5. **Switch manually, at task boundaries.** Do not automate the switch on a 429 or a "usage limit" for any of the three providers.

## 9. Open questions

1. Does Paseo's built-in `antigravity` provider accept a `command` override with `--gemini-dir`, and does a generic `extends: "acp"` alias for `agy` keep modes and slash commands? Not tested.
2. Google has not said whether two personal paid accounts may run **in parallel** (not one at a time). Ask in antigravity-cli.
3. Anthropic has no public statement on one person running two Max plans in parallel through `CLAUDE_CONFIG_DIR`. The docs show the pattern for "work and personal accounts" only.
4. OpenAI has no public statement on several personal ChatGPT plans for one person.
5. Pi multi-account through extension aliases: I did not check the extension API in depth.
6. NanoClaw and Conduit: no evidence searched beyond the issue search (Conduit is retired).

## 10. Sources and HTTP status

The table lists the final HTTP status after redirects for each source in this report on 2026-12-11. Checks used HEAD, with GET for Google One Help. The GitHub API also returned 200 for the collaborator comment in issue #2224.

<!-- STATUS-TABLE -->

| Source | HTTP status | Method |
|---|---|---|
| <https://github.com/getpaseo/paseo/blob/main/packages/protocol/src/provider-config.ts> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/blob/main/packages/server/src/server/plugins/usage-sources/provider-env.ts> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/pull/11149> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/issues/3589> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/blob/main/docs/custom-providers.md#multiple-profiles-for-the-same-provider> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/blob/main/public-docs/custom-providers.md> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/issues/2475> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/releases/tag/v0.1.55> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/pull/2785> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/issues/2780> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/issues/9305> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/discussions/9930> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/discussions/4302> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/discussions/8222> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/issues/4648> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/issues/6977> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/issues/11964> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/pull/10236> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/blob/main/plugins/antigravity-provider/server/provider.ts> | 200 | HEAD |
| <https://github.com/google-antigravity/antigravity-cli/issues/1784> | 200 | HEAD |
| <https://github.com/google-antigravity/antigravity-cli/issues/1833> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/blob/main/README.md> | 200 | HEAD |
| <https://github.com/getpaseo/paseo/blob/main/public-docs/hub/daemons.md> | 200 | HEAD |
| <https://github.com/stablyai/orca/releases/tag/v1.4.304> | 200 | HEAD |
| <https://github.com/pingdotgg/t3code/pull/2277> | 200 | HEAD |
| <https://github.com/OrchestratorInc/agent-orchestrator/pull/7534> | 200 | HEAD |
| <https://github.com/agent-of-empires/agent-of-empires/pull/5451> | 200 | HEAD |
| <https://github.com/herdrdev/herdr/issues/1269> | 200 | HEAD |
| <https://github.com/happier-dev/happier/issues/924> | 200 | HEAD |
| <https://github.com/tiann/hapi/issues/1526> | 200 | HEAD |
| <https://github.com/slopus/happy/pull/2192> | 200 | HEAD |
| <https://github.com/AltanS/collie/pull/693> | 200 | HEAD |
| <https://github.com/spacering-net/codeg/releases/tag/v0.35.2> | 200 | HEAD |
| <https://github.com/OpenHands/OpenHands/pull/14319> | 200 | HEAD |
| <https://github.com/generalaction/emdash/pull/3562> | 200 | HEAD |
| <https://github.com/omnara-ai/omnara/pull/267> | 200 | HEAD |
| <https://github.com/NousResearch/hermes-agent/blob/main/apps/docs/content/en/user-guide/features/credential-pools.md> | 200 | HEAD |
| <https://github.com/openclaw/openclaw/blob/main/docs/concepts/model-failover.md> | 200 | HEAD |
| <https://zed.dev/docs/ai/external-agents> | 200 | HEAD |
| <https://opencode.ai/docs/cli/providers> | 200 | HEAD |
| <https://code.claude.com/docs/en/authentication#log-in-with-multiple-accounts> | 200 | HEAD |
| <https://github.com/stablyai/orca/pull/483> | 200 | HEAD |
| <https://github.com/stablyai/orca/pull/768> | 200 | HEAD |
| <https://github.com/stablyai/orca/pull/1050> | 200 | HEAD |
| <https://github.com/stablyai/orca/pull/24691> | 200 | HEAD |
| <https://github.com/stablyai/orca/releases/tag/v1.4.221> | 200 | HEAD |
| <https://github.com/stablyai/orca/releases/tag/v1.4.291> | 200 | HEAD |
| <https://github.com/stablyai/orca/releases/tag/v1.4.302> | 200 | HEAD |
| <https://github.com/stablyai/orca/pull/61080> | 200 | HEAD |
| <https://github.com/stablyai/orca/releases/tag/v1.4.305> | 200 | HEAD |
| <https://github.com/pingdotgg/t3code/issues/51219> | 200 | HEAD |
| <https://github.com/pingdotgg/t3code/issues/15997> | 200 | HEAD |
| <https://github.com/pingdotgg/t3code/issues/46070> | 200 | HEAD |
| <https://github.com/pingdotgg/t3code/pull/52696> | 200 | HEAD |
| <https://github.com/pingdotgg/t3code/issues/50337> | 200 | HEAD |
| <https://github.com/pingdotgg/t3code/issues/41973> | 200 | HEAD |
| <https://github.com/OrchestratorInc/agent-orchestrator/pull/4722> | 200 | HEAD |
| <https://github.com/OrchestratorInc/agent-orchestrator/pull/8417> | 200 | HEAD |
| <https://github.com/OrchestratorInc/agent-orchestrator/issues/9030> | 200 | HEAD |
| <https://github.com/agent-of-empires/agent-of-empires/pull/1117> | 200 | HEAD |
| <https://github.com/agent-of-empires/agent-of-empires/pull/5449> | 200 | HEAD |
| <https://github.com/agent-of-empires/agent-of-empires/pull/5450> | 200 | HEAD |
| <https://github.com/agent-of-empires/agent-of-empires/issues/4557> | 200 | HEAD |
| <https://github.com/happier-dev/happier/pull/810> | 200 | HEAD |
| <https://github.com/happier-dev/happier/issues/595> | 200 | HEAD |
| <https://github.com/spacering-net/codeg/pull/1455> | 200 | HEAD |
| <https://github.com/generalaction/emdash/pull/3202> | 200 | HEAD |
| <https://github.com/anomalyco/opencode/issues/54136> | 200 | HEAD |
| <https://github.com/earendil-works/pi/issues/12639> | 200 | HEAD |
| <https://github.com/google-antigravity/antigravity-cli/issues/1695> | 200 | HEAD |
| <https://code.claude.com/docs/en/env-vars> | 200 | HEAD |
| <https://github.com/anthropics/claude-code/issues/109077> | 200 | HEAD |
| <https://github.com/anthropics/claude-code/issues/30538> | 200 | HEAD |
| <https://github.com/anthropics/claude-code/issues/79223> | 200 | HEAD |
| <https://github.com/anthropics/claude-code/issues/114395> | 200 | HEAD |
| <https://github.com/anthropics/claude-code/issues/24963> | 200 | HEAD |
| <https://developers.openai.com/codex/auth> | 200 | HEAD |
| <https://github.com/openai/codex/blob/main/codex-rs/login/src/auth/storage.rs> | 200 | HEAD |
| <https://developers.openai.com/codex/config-reference> | 200 | HEAD |
| <https://github.com/openai/codex/issues/53247> | 200 | HEAD |
| <https://github.com/anomalyco/opencode/issues/50556> | 200 | HEAD |
| <https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/configuration.md> | 200 | HEAD |
| <https://github.com/can1357/oh-my-pi/blob/main/docs/providers.md> | 200 | HEAD |
| <https://github.com/can1357/oh-my-pi/issues/20247> | 200 | HEAD |
| <https://github.com/can1357/oh-my-pi/issues/14924> | 200 | HEAD |
| <https://github.com/can1357/oh-my-pi/pull/13528> | 200 | HEAD |
| <https://github.com/can1357/oh-my-pi/pull/19134> | 200 | HEAD |
| <https://github.com/google-antigravity/antigravity-cli/issues/2115> | 200 | HEAD |
| <https://github.com/google-antigravity/antigravity-cli/issues/155> | 200 | HEAD |
| <https://www.anthropic.com/legal/consumer-terms> | 200 | HEAD |
| <https://www.anthropic.com/legal/aup> | 200 | HEAD |
| <https://code.claude.com/docs/en/legal-and-compliance> | 200 | HEAD |
| <https://openai.com/policies/terms-of-use/> | 200 | HEAD |
| <https://openai.com/policies/eu-terms-of-use/> | 200 | HEAD |
| <https://openai.com/policies/usage-policies/> | 200 | HEAD |
| <https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan> | 200 | HEAD |
| <https://antigravity.google/terms> | 200 | HEAD |
| <https://antigravity.google/docs/faq> | 200 | HEAD |
| <https://github.com/google-antigravity/antigravity-cli/issues/2224#issuecomment-7595463895> | 200 | HEAD and GitHub API |
| <https://support.google.com/googleone/answer/9004015> | 200 | GET |
| <https://github.com/google-antigravity/antigravity-cli/issues/1976#issuecomment-7276467647> | 200 | HEAD |
| <https://ai.dev/connect> | 200 | HEAD |
