# Harness × provider authentication and GitHub Copilot compatibility (2026-12-05)

Research date: 2026-12-05. Scope: subscription login routes, enterprise cloud routes, and GitHub Copilot (Free, Pro, Pro+, Business, Enterprise) compatibility across the coding harnesses that Bifrost tracks or compares.

Method: official documentation pages, GitHub changelog posts, GitHub site-policy text (fetched as raw article bodies), and **public source code** read through the GitHub REST API (`gh api repos/<repo>/contents/<path>`) on 2026-12-05. A claim without a primary source has the tag **Unverified**.

Baseline already in Bifrost: `src/data/harnesses.json` (12 entries) and `src/data/policies.json` (7 policies). Section 7 lists the data changes that this research supports.

---

## 1. Executive summary

1. **OpenCode is the only third-party harness with an official GitHub Copilot partnership.** On 2026-01-16 GitHub wrote: "GitHub Copilot now fully supports authentication with OpenCode through a formal partnership". It covers "paid GitHub Copilot subscriptions (Pro, Pro+, Business, or Enterprise)" — <https://blog.github.com/changelog/2026-01-16-github-copilot-now-supports-opencode/>. OpenCode uses its own OAuth app (`Ov23li8tweQw6odWQebz`) and supports GHE.com — <https://github.com/anomalyco/opencode/blob/HEAD/packages/core/src/plugin/provider/github-copilot.ts>.
2. **The official GitHub routes are:** GitHub Copilot CLI (`copilot`, `copilot --acp`), the Copilot SDK (GA 2026-06-02), IDE extensions, and the VS Code Language Model API (used by Cline and Roo Code). These are the only routes that a strict corporate compliance team can approve without a legal interpretation.
3. **Pi, Crush, and (in a mixed way) Oh My Pi impersonate GitHub clients.** Pi and Crush use the VS Code Copilot Chat OAuth client ID `Iv1.b507a08c87ecfe98`. Pi also sends `Editor-Version: vscode/1.107.0` and `Copilot-Integration-Id: vscode-chat`. Oh My Pi uses OpenCode's OAuth client ID on github.com and the Copilot CLI client ID on GHE.com, and mimics Copilot CLI request headers. Aider documents a manual route: copy an OAuth token out of a JetBrains IDE file. Treat all of these as **amber for personal use and violet for corporate use**.
4. **GitHub's written terms contain no explicit ban on third-party Copilot clients** (Unverified as a negative: no clause found). The applicable rules are general: the Acceptable Use Policies ban "excessive automated bulk activity" and resale of "access to the Service" without permission, and GitHub may suspend accounts for significantly excessive use — <https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies>. Business/Enterprise use is governed by the GitHub Generative AI Services Terms or Microsoft Product Terms, not by consumer ToS — <https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features>.
5. **Enterprise policy controls do not reach third-party clients.** GitHub lists policy surfaces as IDEs, Copilot in the cloud, Copilot CLI, the Copilot app, and code review — <https://docs.github.com/en/copilot/reference/supported-surfaces-for-policies>. No policy row covers OpenCode, Pi, or other non-GitHub clients. Model enablement still applies server-side (Unverified for third-party clients; inferred from the model list endpoint that OpenCode reads after login).
6. **Billing changed on 2026-06-01.** All monthly Copilot plans use GitHub AI Credits (1 credit = USD 0.01). Business includes 1,900 and Enterprise 3,900 credits per user per month, pooled; Copilot CLI and third-party coding agents consume credits; inline completions stay unlimited — <https://docs.github.com/en/copilot/concepts/billing/usage-based-billing-for-organizations-and-enterprises>. Premium-request multipliers remain only for legacy annual Pro/Pro+ plans — <https://docs.github.com/en/copilot/reference/copilot-billing/request-based-billing-legacy/what-changed-with-billing>.
7. **For a corporate developer with Copilot Enterprise only:** use Copilot CLI (`copilot --acp` into an ACP control plane such as Paseo, Zed, or T3 Code), VS Code/JetBrains Copilot, or OpenCode with the GitHub Copilot provider **after** the security team approves OpenCode. Do not use Pi, Crush, Oh My Pi, Aider-token copy, or `copilot-api` style proxies.

---

## 2. GitHub Copilot: official routes and policy

### 2.1 Copilot CLI authentication

Source: <https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli>

| Item | Fact |
|---|---|
| Default login | OAuth web flow or device code (`copilot login`, `/login`, `--web-flow`, `--device-code`). |
| Token variables | `COPILOT_GITHUB_TOKEN` > `GH_TOKEN` > `GITHUB_TOKEN` > keychain OAuth > `gh auth token`. |
| Token types | `gho_` (OAuth), `github_pat_` (fine-grained PAT with the **Copilot Requests** permission, personal account only), `ghu_` (GitHub App user-to-server). Classic `ghp_` PATs: "Not supported by Copilot CLI". |
| GHE.com (data residency) | `copilot login --host SUBDOMAIN.ghe.com`; `/login` offers "GitHub Enterprise Cloud with data residency (*.ghe.com)". |
| Microsoft Entra ID | Public preview, Copilot CLI 1.0.113+, Windows and macOS, requires Enterprise Managed Users over OIDC. |
| BYOK | "GitHub authentication is **not required**" with own LLM keys (`COPILOT_PROVIDER_BASE_URL`, `COPILOT_PROVIDER_API_KEY`). `/delegate`, GitHub MCP server, and code search are then unavailable. |
| Offline | `COPILOT_OFFLINE=true`. |
| GitHub Enterprise Server (self-hosted) | Not mentioned on the page. **Unverified.** |

Data residency routes Copilot requests to regional endpoints (US, EU) when the enterprise enforces "Restrict Copilot to data residency compliant models" — <https://docs.github.com/en/enterprise-cloud@latest/admin/data-residency/github-copilot-with-data-residency>.

### 2.2 Enterprise controls for Copilot CLI

Source: <https://docs.github.com/en/copilot/how-tos/copilot-cli/administer-copilot-cli-for-your-enterprise>

- Enable or disable at enterprise or organization level (AI controls → Copilot → "Configure features & clients" → Clients). "Enabled everywhere" or "Disabled everywhere" overrides organizations.
- "Users must have an assigned GitHub Copilot seat to access Copilot CLI."
- "Users can only access AI models that are enabled at the enterprise level."
- Content exclusion applies: "Excluded files are not used as context."
- MCP registry URL and allowlist policies apply.
- Policy changes go to the enterprise audit log.
- Enterprise owners can provide keys for custom models. Local user BYOK "is not controlled by enterprise policies." **Compliance risk:** a corporate user can point Copilot CLI at a personal key and bypass enterprise model policy.

Policy surface table: <https://docs.github.com/en/copilot/reference/supported-surfaces-for-policies>. Columns are IDEs, Copilot in the cloud (sandbox and Actions), Copilot CLI, the Copilot app, and Copilot code review. **No column covers third-party clients.**

### 2.3 Copilot SDK (official route for third-party apps)

- GA on 2026-06-02: "available to all existing GitHub Copilot subscribers, including Copilot Free for personal use, and to non-Copilot users via BYOK" — <https://blog.github.com/changelog/2026-06-02-copilot-sdk-is-now-generally-available/>.
- Auth methods: signed-in user, GitHub OAuth App, environment token, server-to-server ("No user subscription; organization policy required"), BYOK — <https://docs.github.com/en/copilot/how-tos/copilot-sdk/authenticate-copilot-sdk/authenticate-copilot-sdk>.
- Business/Enterprise seats are not named explicitly; "all existing subscribers" implies them. **Unverified** for EMU and GHE.com.
- No harness in this survey uses the Copilot SDK for its Copilot provider (checked in source for OpenCode, Pi, Oh My Pi, Crush, Hermes). Hermes `copilot-acp` drives the Copilot CLI instead.

### 2.4 Third-party coding agents inside Copilot (reverse direction)

GitHub runs Anthropic Claude and OpenAI Codex as agents "powered by your existing Copilot subscription" (public preview) — <https://docs.github.com/en/copilot/concepts/agents/about-third-party-agents>. Business/Enterprise admins enable them through org or enterprise policy. In VS Code, "Sign in with Copilot" for these agents is "only available to GitHub Copilot Pro+ and Copilot Max subscribers" (same page). The plans page conflicts on Pro coverage — <https://github.com/features/copilot/plans>. This route uses Claude/Codex **models and agents through GitHub**, not the `claude` or `codex` binaries with a Copilot login.

### 2.5 Terms and compliance posture

| Plan | Governing terms | Training on prompts | IP indemnity |
|---|---|---|---|
| Free, Pro, Pro+, Max (individual) | GitHub ToS §J — <https://docs.github.com/en/site-policy/github-terms/github-terms-of-service> | Licensed for training "unless (a) you opt out" (§J.3). | Not included (plans page). User carries indemnity duty (§J.5). |
| Business, Enterprise (bought from GitHub) | GitHub Generative AI Services Terms — <https://github.com/customer-terms/github-generative-ai-services-terms> | "GitHub will not use Inputs or Outputs to train generative AI models" (§3). | "If your Agreement provides for the defense of third party claims, that provision will apply" (§4). No clause limits this to GitHub-owned clients; whether GitHub defends output produced through a third-party harness is **Unverified**. |
| Business, Enterprise (bought through Microsoft) | Microsoft Product Terms (per the Additional Products page). | Not checked. **Unverified.** | Not checked. **Unverified.** |

Clauses that can apply to third-party harness use:

- AUP: no "excessive automated bulk activity"; no reselling or exploiting "access to the Service without our express written permission"; suspension for "significantly excessive" usage — <https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies>.
- Copilot usage limits: advice to adjust "frequent or automated requests" — <https://docs.github.com/en/copilot/concepts/usage-limits>.
- No public GitHub list of approved third-party Copilot clients other than the OpenCode changelog. **Unverified** as a negative.
- Enforcement reports exist for proxy users (account suspension), but only in third-party READMEs and community threads, for example <https://github.com/FlorianBruniaux/cc-copilot-bridge>. **Unverified** as GitHub policy.

Corporate rule of thumb: an internal security policy usually limits approved software, not only provider terms. Even OpenCode, which GitHub endorses, needs the employer's approval as software that handles source code.

---

## 3. GitHub Copilot login in each harness

Legend: **Official** = GitHub-owned runtime or GitHub-announced partner. **Own app** = harness registers its own OAuth app. **Impersonation** = harness uses another client's OAuth ID or headers.

| Harness | Copilot route | OAuth client identity | Business / Enterprise | GHE.com | Posture | Source |
|---|---|---|---|---|---|---|
| GitHub Copilot CLI | Native `copilot`, `copilot --acp` | GitHub-owned | Yes (seat + CLI policy) | Yes (`--host`) | Official, cyan | <https://docs.github.com/en/copilot/how-tos/copilot-cli/set-up-copilot-cli/authenticate-copilot-cli> |
| OpenCode | `/connect` → GitHub Copilot, device flow | Own app `Ov23li8tweQw6odWQebz`, scope `read:user` | Yes (changelog names Business and Enterprise) | Yes (`enterpriseUrl`, `copilot-api.<domain>`) | Official partner, cyan; corporate approval still needed | <https://blog.github.com/changelog/2026-01-16-github-copilot-now-supports-opencode/>, <https://opencode.ai/docs/providers/>, <https://github.com/anomalyco/opencode/blob/HEAD/packages/core/src/plugin/provider/github-copilot.ts> |
| Pi (`pi-coding-agent`) | `/login` → GitHub Copilot, device flow, then `copilot_internal/v2/token` exchange | VS Code Copilot Chat ID `Iv1.b507a08c87ecfe98` (base64 in source); headers `GitHubCopilotChat/0.35.0`, `vscode/1.107.0`, `vscode-chat` | Technically works with any seat that has Copilot Chat; no GitHub approval | Yes (enterprise domain prompt) | Impersonation: amber personal, violet corporate | <https://github.com/earendil-works/pi/blob/HEAD/packages/ai/src/auth/oauth/github-copilot.ts> |
| Oh My Pi (`omp`) | Device flow | OpenCode app ID on github.com; "GitHub-owned Copilot CLI client" `Ov23ctDVkRmgkPke0Mmm` on GHE; API headers "mimic the Copilot CLI" (source comment) | Technically yes | Yes | Impersonation of two other clients: violet corporate | <https://github.com/can1357/oh-my-pi/blob/HEAD/packages/ai/src/registry/oauth/github-copilot.ts> |
| Hermes Agent | Labs plugin `github-copilot`: `copilot` (device flow "using the Copilot editor OAuth app", token exchange) and `copilot-acp` (runs Copilot CLI over ACP) | `copilot` = editor app (impersonation); `copilot-acp` = official CLI | `copilot-acp` inherits CLI support | `copilot-acp`: yes through CLI; `copilot`: hard-coded `api.github.com` (test catalog note) | `copilot-acp` cyan; `copilot` amber/violet | <https://github.com/NousResearch/hermes-agent/blob/HEAD/plugin-catalog/github-copilot.yaml>, <https://github.com/NousResearch/hermes-agent/blob/HEAD/website/docs/integrations/providers.md> |
| Crush | Copilot OAuth module, token exchange at `api.github.com/copilot_internal/v2/token` | VS Code ID `Iv1.b507a08c87ecfe98` | Technically yes | No enterprise domain found in the OAuth file (**Unverified**) | Impersonation | <https://github.com/charmbracelet/crush/blob/HEAD/internal/oauth/copilot/oauth.go> |
| Goose | "GitHub Copilot" provider, device flow, "No manual key" | Not checked in source (**Unverified**) | **Unverified** | **Unverified** | Unclassified until source check | <https://github.com/aaif-goose/goose/blob/main/documentation/docs/getting-started/providers.md> |
| Aider | `OPENAI_API_BASE=https://api.githubcopilot.com` + OAuth token copied from a JetBrains IDE `apps.json` | Borrows the IDE's token | Technically yes | Not documented | Token extraction: violet corporate | <https://aider.chat/docs/llms/github.html> |
| Cline | "VS Code LM API" provider: uses models that VS Code exposes (Copilot Chat when installed) | VS Code's official extension API | Inherits Copilot extension policy (**Unverified**) | Inherits VS Code Copilot sign-in | Sanctioned extension API, cyan | <https://docs.cline.bot/provider-config/vscode-language-model-api>, <https://code.visualstudio.com/docs/copilot/customization/language-models> |
| Roo Code | Same as Cline, "experimental"; "If you have a Copilot subscription and the extension installed" | VS Code API | Same as Cline | Same as Cline | cyan, experimental | <https://roocodeinc.github.io/Roo-Code/providers/vscode-lm> |
| Claude Code | None | — | — | — | Not possible natively. Third-party proxies (for example `cc-copilot-bridge`) are violet. | <https://code.claude.com/docs/en/llm-gateway> (no non-Claude gateway routing) |
| Codex CLI | None documented | — | — | — | Codex as an agent *inside* Copilot exists (§2.4). | <https://learn.chatgpt.com/docs/auth> |
| Antigravity CLI (`agy`) | None | — | — | — | — | <https://antigravity.google/docs/faq> |
| Gemini CLI | None | — | — | — | — | <https://github.com/google-gemini/gemini-cli/blob/main/docs/get-started/authentication.mdx> |
| Cursor Agent CLI | None found (**Unverified**) | — | — | — | Note: `cursor.com/docs/cli/*` now returns HTTP 308 to `docs.grok.com` (observed 2026-12-05). | <https://cursor.com/docs/cli/acp> |
| Amp | None found (**Unverified**) | — | — | — | — | <https://ampcode.com/manual> |
| Deep Agents | None native; any LangChain chat model (**Unverified** for Copilot) | — | — | — | — | <https://github.com/langchain-ai/deepagents> |
| DeepSeek Harness | Through the `pi-ai` adapter, Pi's Copilot module may be reachable (**Unverified**) | Would inherit Pi impersonation | — | — | — | <https://github.com/deepseek-ai/deepseek-harness> |

Other notable Copilot consumers outside the list: OpenClaw (`docs.openclaw.ai/providers/github-copilot`), LiteLLM `github_copilot` provider (<https://docs.litellm.ai/docs/providers/github_copilot>), Docker Agent (<https://docs.docker.com/ai/docker-agent/providers/github-copilot/>). Their OAuth identities were not checked.

### 3.1 Why client identity matters for Enterprise

- Organizations can restrict OAuth app access to organization data — <https://docs.github.com/en/organizations/managing-oauth-access-to-your-organizations-data/about-oauth-app-access-restrictions>. The Oh My Pi source says Enterprise orgs that restrict OAuth apps block the Copilot CLI app's broad historic grant, and that is why it switched to OpenCode's narrow `read:user` app (oh-my-pi issue #11275, cited in the source comment). Whether a Copilot token exchange needs org approval at all is **Unverified**: the exchange reads the user's seat, not organization resources.
- An audit of "Authorized OAuth Apps" in a user's settings shows the borrowed app name (for example "Visual Studio Code" or "OpenCode"), not the real harness. This hides the actual client from the security team. This is the main compliance argument against impersonation, independent of ToS text.

---

## 4. Full provider × harness matrix

Legend: **Sub** = subscription/account login. **✓** documented, **✗** not available, **~** indirect or unofficial, **?** Unverified.

### 4.1 Subscription and account login

| Harness | Claude plan | ChatGPT plan | Google AI Pro/Ultra | GitHub Copilot | Cursor | OpenCode Go/Zen |
|---|---|---|---|---|---|---|
| Claude Code | ✓ native (Pro/Max/Team/Enterprise, SSO) | ✗ | ✗ | ✗ | ✗ | ✗ |
| Codex CLI | ✗ | ✓ native (`codex login`, device auth, enterprise access token) | ✗ | ✗ | ✗ | ✗ |
| Antigravity CLI `agy` | ✗ | ✗ | ✓ native | ✗ | ✗ | ✗ |
| Gemini CLI | ✗ | ✗ | ✓ Sign in with Google (AI Pro/Ultra, Workspace, Code Assist) | ✗ | ✗ | ✗ |
| GitHub Copilot CLI | ✗ (Claude models via Copilot ✓) | ✗ (GPT via Copilot ✓) | ✗ (Gemini via Copilot ✓) | ✓ native | ✗ | ✗ |
| Cursor Agent CLI | ✗ | ✗ | ✗ | ✗ | ✓ native | ✗ |
| OpenCode | ~ through `claude-agent` (runs Claude Code) | ✓ ChatGPT Plus/Pro | ✗ | ✓ official partner | ✗ | ✓ native |
| Pi | ~ Anthropic OAuth module (outside Claude Code: amber) | ✓ Codex OAuth | ✗ (no Google OAuth module) | ~ impersonation | ✗ | ✓ provider files `opencode.ts`, `opencode-go.ts` |
| Oh My Pi | ~ (`claude-code-fingerprint.ts` exists: violet) | ✓ Codex OAuth | ~ `antigravity-cli` provider (violet per Bifrost) | ~ impersonation | ~ `cursor.ts` OAuth module (?) | ? |
| Hermes Agent | ~ Claude Max with purchased extra usage only | ✓ Codex OAuth | ✗ | ✓ via `copilot-acp`; ~ via `copilot` | ✗ | ✓ (quota plugin lists OpenCode Go) |
| Goose | ✓ via Claude Code ACP | ✓ ChatGPT Codex provider (OAuth) | ✗ (API key only) | ✓ device flow (identity ?) | ✓ via Cursor CLI provider | ? |
| Cline / Roo Code | ? | Roo: ChatGPT Plus/Pro listed in nav (?) | ✗ | ✓ via VS Code LM API | ✗ | ? |
| Amp | ✗ | ✓ "Use your ChatGPT Plus or Pro subscription" | ✗ | ✗ (?) | ✗ | ✗ |
| Crush | ✗ | ✗ | ✗ | ~ impersonation | ✗ | ✗ (Charm Hyper subscription instead) |
| Aider | ? | ? | ✗ | ~ copied IDE token | ✗ | ✗ |
| Deep Agents | ✗ | ✗ | ✗ | ✗ | ✗ | ✗ |
| DeepSeek Harness | ? via `pi-ai` | ? via `pi-ai` | ✗ | ? via `pi-ai` | ✗ | ? |

### 4.2 Enterprise cloud, gateways, and local models

| Harness | AWS Bedrock | Google Vertex AI | Azure (AI Foundry / Azure OpenAI) | Custom gateway / LiteLLM | Local (Ollama, vLLM, llama.cpp) |
|---|---|---|---|---|---|
| Claude Code | ✓ (keys, profile, SSO, `AWS_BEARER_TOKEN_BEDROCK`) | ✓ (ADC, service account) | ✓ Foundry (API key, Entra ID, bearer); Claude models only | ~ `ANTHROPIC_BASE_URL` with Anthropic/Bedrock/Vertex wire formats only; no non-Claude models | ✗ |
| Codex CLI | ✓ built-in `amazon-bedrock` | ? (reserved id `gcp`) | ✓ custom provider (`wire_api = "responses"`) | ✓ custom `base_url` | ✓ `--oss` (Ollama, LM Studio) |
| `agy` | ✗ | ✓ Google Cloud route (per Bifrost data) | ✗ | ✗ | ✗ |
| Gemini CLI | ✗ | ✓ (ADC, service account, API key) | ✗ | ✗ (?) | ✗ |
| Copilot CLI | ~ BYOK base URL (?) | ~ BYOK (?) | ✓ BYOK (enterprise custom models; Foundry named in SDK docs) | ✓ `COPILOT_PROVIDER_BASE_URL` | ~ BYOK to local OpenAI-compatible server (?) |
| Cursor Agent CLI | ✗ (?) | ✗ (?) | ✗ (?) | ✗ (?) | ✗ |
| OpenCode | ✓ (credential chain, bearer key) | ✓ (ADC) | ✓ (API key, Entra ID via Azure CLI) | ✓ custom provider | ✓ Ollama auto-detect |
| Pi | ✓ `amazon-bedrock.ts` | ✓ `google-vertex.ts` | ✓ `azure.ts` | ✓ (OpenAI-compatible, Cloudflare AI Gateway) | ? |
| Oh My Pi | ✓ (`bedrock-*.ts`) | ✓ `google-vertex.ts` | ✓ `azure-openai-responses.ts` | ✓ | ✓ `ollama.ts` |
| Hermes Agent | ? | ? | ? | ✓ API-key providers | ? |
| Goose | ✓ | ✓ | ✓ (API key, Entra ID, credential chain) | ✓ LiteLLM provider, custom providers | ✓ Ollama |
| Cline / Roo | ? / nav lists Bedrock | ✓ / nav lists Vertex | ? | ✓ OpenAI-compatible / LiteLLM | ? / Ollama in nav |
| Amp | ? | ? | ? | ? | ? |
| Crush | ✓ | ✓ | ? | ✓ OpenAI/Anthropic-compatible | ✓ |
| Aider | ✓ | ✓ | ✓ (key only) | ✓ OpenAI-compatible | ✓ Ollama |
| Deep Agents | ✓ via LangChain integrations (?) | ✓ (?) | ✓ (?) | ✓ | ✓ (?) |
| DeepSeek Harness | ? | ? | ? | ? | ? |

Sources for §4: Claude Code <https://code.claude.com/docs/en/third-party-integrations>, <https://code.claude.com/docs/en/amazon-bedrock>, <https://code.claude.com/docs/en/google-vertex-ai>, <https://code.claude.com/docs/en/microsoft-foundry>, <https://code.claude.com/docs/en/llm-gateway>; Codex <https://learn.chatgpt.com/docs/auth>, <https://learn.chatgpt.com/docs/config-file/config-advanced>; Gemini CLI <https://github.com/google-gemini/gemini-cli/blob/main/docs/get-started/authentication.mdx>; Copilot CLI (§2.1); OpenCode <https://opencode.ai/docs/providers/>; Pi provider files <https://github.com/earendil-works/pi/tree/HEAD/packages/ai/src/providers>; Oh My Pi provider files <https://github.com/can1357/oh-my-pi/tree/HEAD/packages/ai/src/providers>; Hermes <https://github.com/NousResearch/hermes-agent/blob/HEAD/website/docs/integrations/providers.md>; Goose <https://github.com/aaif-goose/goose/blob/main/documentation/docs/getting-started/providers.md>; Cline <https://docs.cline.bot/provider-config/vscode-language-model-api>; Roo <https://roocodeinc.github.io/Roo-Code/providers/vscode-lm>; Amp <https://ampcode.com/manual>; Crush <https://github.com/charmbracelet/crush>; Aider <https://aider.chat/docs/llms.html>, <https://aider.chat/docs/llms/bedrock.html>, <https://aider.chat/docs/llms/vertex.html>, <https://aider.chat/docs/llms/azure.html>, <https://aider.chat/docs/llms/ollama.html>.

### 4.3 Provider ToS posture (summary)

| Provider | Third-party posture | Tone | Source |
|---|---|---|---|
| Anthropic (Pro/Max) | Plan login only in the unmodified Claude Code binary and native apps; third-party products must not route plan credentials. Team/Enterprise: SSO into Claude Code. | amber | <https://code.claude.com/docs/en/legal-and-compliance> |
| OpenAI (ChatGPT) | "Sign in with ChatGPT" open for eligible third-party tools. | cyan | <https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites> |
| Google (AI Pro/Ultra) | Unmodified `agy` through ACP, headless, or as a subagent; no OAuth tokens in third-party software. | amber | <https://antigravity.google/terms>, <https://antigravity.google/docs/faq> |
| GitHub Copilot | Official: Copilot CLI, SDK, IDEs, VS Code LM API, OpenCode (partner). No explicit ban on others; AUP bulk/resale rules apply. Business/Enterprise: customer agreement terms. | cyan for official routes; amber for impersonating clients (personal); violet in corporate settings | §2.5 |
| Cursor | Official Cursor CLI / ACP only (per Bifrost data). Docs domain now redirects to `docs.grok.com`: re-verify. | cyan, re-check | <https://cursor.com/docs/cli/acp> |
| OpenCode Go/Zen | API-key style plan for OpenCode and tools that ship its provider (Pi, Hermes). | cyan | <https://opencode.ai/docs/providers/> |
| Bedrock / Vertex / Foundry | Covered by the employer's cloud contract; data stays in the tenant. | cyan (corporate default) | §4.2 sources |
| Local models | No provider terms beyond model licenses. | cyan | — |

---

## 5. Trade-offs: corporate Copilot Enterprise developer vs personal lab user

### 5.1 Corporate developer (Copilot Enterprise only, no personal API keys)

Recommended routes, in order of compliance safety:

1. **VS Code / JetBrains Copilot** and **Copilot CLI** (`copilot`, `copilot --acp`). All enterprise policies apply: model allowlist, content exclusion, MCP allowlist, audit log, data residency.
2. **ACP control plane over Copilot CLI** (Paseo, Zed, T3 Code, Hermes `copilot-acp`). The model traffic still goes through the GitHub-owned binary, so policies still apply. The control plane itself needs internal software approval.
3. **Cline / Roo Code via the VS Code LM API.** The Copilot extension stays the client. Roo marks this as experimental.
4. **OpenCode with the GitHub Copilot provider.** GitHub endorses it for Business and Enterprise. Limits: enterprise "Clients" policies do not list OpenCode, so the admin cannot switch it on or off separately (**Unverified** whether the Copilot CLI policy affects it; no evidence found). Content exclusion enforcement in OpenCode is **Unverified**. Get written approval from the security team.

Do not use: Pi, Oh My Pi, Crush, Hermes `copilot`, Aider token copy, and any `copilot-api` proxy. They present another client's identity to GitHub. That hides the real software from the audit trail and can break the employer's software policy even when GitHub tolerates it.

Watch-outs:

- Copilot CLI local BYOK is not controlled by enterprise policy. A personal key in the CLI moves company code to a non-contracted provider.
- AI credit pools are shared across the organization; agent loops consume them fast. Additional usage is on by default for Business/Enterprise.
- Model availability depends on enterprise model policy (Claude, GPT, Gemini families).
- GitHub Enterprise Server (self-hosted) support for Copilot CLI and OpenCode is **Unverified**; GHE.com (data residency) is documented for both.

### 5.2 Personal lab user (several consumer subscriptions)

- Use each provider's native harness for its own plan: `claude` (Claude), `codex` (ChatGPT), `agy` (Google AI), `copilot` (Copilot), `cursor-agent`/`agent` (Cursor). Combine them under an ACP control plane (Paseo, T3 Code, Zed).
- OpenCode is the broadest clean single harness: official Copilot, ChatGPT plan, OpenCode Go/Zen, Bedrock/Vertex/Azure, Ollama. Its Claude route (`claude-agent`) runs Claude Code and stays amber.
- Pi and Oh My Pi give the widest provider choice, but their Anthropic, Copilot, and Antigravity routes use credentials outside the official clients. Account risk sits with the user (amber to violet).
- Copilot Pro+ (or Max) is the cheapest single plan that gives Claude, GPT, and Gemini models in one quota, and it unlocks Claude/Codex third-party agents in VS Code.

---

## 6. Open questions (Unverified)

1. Do enterprise model policies and content exclusion apply to OpenCode's Copilot traffic? Ask GitHub or test with a Business org.
2. Does the Copilot SDK support GHE.com, EMU, and Entra ID for third-party apps?
3. Goose's Copilot OAuth client ID (source not read).
4. Crush GHE.com support.
5. Cursor documentation now redirects from `cursor.com/docs/cli/*` to `docs.grok.com` (observed with `curl -sIL` on 2026-12-05). The reason is not verified. Re-check Cursor CLI auth and ACP pages before the next Bifrost release.
6. Copilot purchased through Microsoft: Product Terms on training and indemnity.
7. Copilot plan page conflict on third-party agents for Pro vs Pro+/Max.

---

## 7. Suggested Bifrost data changes (not applied)

| File | Entry | Change |
|---|---|---|
| `harnesses.json` | `opencode` | Add "GitHub Copilot (official partner, Pro/Pro+/Business/Enterprise, GHE.com)" to `subscriptions`; cite the 2026-01-16 changelog. |
| `harnesses.json` | `pi` | Add to `tosNote`: GitHub Copilot module uses the VS Code Copilot Chat OAuth client ID and VS Code headers. |
| `harnesses.json` | `oh-my-pi` | Add: Copilot OAuth borrows OpenCode and Copilot CLI client IDs; `claude-code-fingerprint` provider exists. |
| `harnesses.json` | `hermes` | Add: Copilot moved to the `github-copilot` labs plugin; `copilot-acp` (official CLI) vs `copilot` (editor app). |
| `harnesses.json` | `copilot-cli` | Replace "Bifrost has no separate Copilot terms research" with GHE.com, Entra (preview), BYOK, and CLI policy facts (§2.1–2.2). |
| `harnesses.json` | `cursor-agent` | Re-verify `sourceUrl`: it now redirects to `docs.grok.com`. |
| `policies.json` | `github-copilot` | Add sources: OpenCode changelog, Copilot CLI admin page, AI Credits billing page, Generative AI Services Terms, AUP. Add the hard line: impersonating GitHub clients is outside the official routes. Update `priceLabel` to "Free · Pro · Pro+ · Max · Business · Enterprise". |
| new field note (optional) | — | "Copilot Enterprise developer" use case pointing to Copilot CLI + ACP control plane. |
