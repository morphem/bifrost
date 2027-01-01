import toolClaudeRemote from '../assets/tool-claude-remote.webp';
import toolColliePwa from '../assets/tool-collie-pwa.webp';
import toolConduit from '../assets/tool-conduit.webp';
import toolHapi from '../assets/tool-hapi.webp';
import toolHapiLight from '../assets/tool-hapi-light.webp';
import toolHappy from '../assets/tool-happy.webp';
import toolHerdr from '../assets/tool-herdr.webp';
import toolHerdrLight from '../assets/tool-herdr-light.webp';
import toolHermes from '../assets/tool-hermes.webp';
import toolNanoclaw from '../assets/tool-nanoclaw.webp';
import toolOpenclaw from '../assets/tool-openclaw.webp';
import toolOpencode from '../assets/tool-opencode.webp';
import toolOpenhands from '../assets/tool-openhands.webp';
import toolOrca from '../assets/tool-orca.webp';
import toolOrcaLight from '../assets/tool-orca-light.webp';
import toolPaseo from '../assets/tool-paseo.webp';
import toolPaseoLight from '../assets/tool-paseo-light.webp';
import toolT3Code from '../assets/tool-t3-code.webp';
import toolT3CodeLight from '../assets/tool-t3-code-light.webp';
import toolZed from '../assets/tool-zed.webp';
import toolHermesLight from '../assets/tool-hermes-light.webp';
import toolOpenclawLight from '../assets/tool-openclaw-light.webp';
import toolNanoclawLight from '../assets/tool-nanoclaw-light.webp';
import toolOpencodeLight from '../assets/tool-opencode-light.webp';
import toolZedLight from '../assets/tool-zed-light.webp';
import toolOpenhandsLight from '../assets/tool-openhands-light.webp';
import toolHappyLight from '../assets/tool-happy-light.webp';
import toolColliePwaLight from '../assets/tool-collie-pwa-light.webp';
import toolConduitLight from '../assets/tool-conduit-light.webp';
import toolClaudeRemoteLight from '../assets/tool-claude-remote-light.webp';
import toolAgentOrchestrator from '../assets/tool-agent-orchestrator.webp';
import toolCodeg from '../assets/tool-codeg.webp';
import toolAgentOfEmpires from '../assets/tool-agent-of-empires.webp';
import toolHappier from '../assets/tool-happier.webp';
import toolAgentOrchestratorLight from '../assets/tool-agent-orchestrator-light.webp';
import toolCodegLight from '../assets/tool-codeg-light.webp';
import toolAgentOfEmpiresLight from '../assets/tool-agent-of-empires-light.webp';
import toolHappierLight from '../assets/tool-happier-light.webp';
import toolMultica from '../assets/tool-multica.webp';
import toolMulticaLight from '../assets/tool-multica-light.webp';
import toolParadev from '../assets/tool-paradev.webp';
import toolParadevLight from '../assets/tool-paradev-light.webp';
import type { ToolCategory, ToolRecord } from '../core/types.ts';
import { el } from './dom.ts';

const TOOL_SPECIFIC_ART: Record<string, string> = {
  paseo: toolPaseo,
  hapi: toolHapi,
  orca: toolOrca,
  herdr: toolHerdr,
  't3-code': toolT3Code,
  'collie-pwa': toolColliePwa,
  happy: toolHappy,
  'hermes-agent': toolHermes,
  opencode: toolOpencode,
  openclaw: toolOpenclaw,
  nanoclaw: toolNanoclaw,
  conduit: toolConduit,
  zed: toolZed,
  'openhands-canvas': toolOpenhands,
  'claude-remote-control': toolClaudeRemote,
  'agent-orchestrator': toolAgentOrchestrator,
  codeg: toolCodeg,
  'agent-of-empires': toolAgentOfEmpires,
  happier: toolHappier,
  multica: toolMultica,
  paradev: toolParadev,
};

const CATEGORY_ART: Record<ToolCategory, string> = {
  'control-plane': toolPaseo,
  'autonomous-bot': toolHermes,
  'acp-editor': toolOpencode,
};

// Light lab-aluminum renders for all 21 tools. A tool without an entry uses its dark art in both themes.
const TOOL_LIGHT_ART: Record<string, string> = {
  paseo: toolPaseoLight,
  hapi: toolHapiLight,
  orca: toolOrcaLight,
  herdr: toolHerdrLight,
  't3-code': toolT3CodeLight,
  'hermes-agent': toolHermesLight,
  openclaw: toolOpenclawLight,
  nanoclaw: toolNanoclawLight,
  opencode: toolOpencodeLight,
  zed: toolZedLight,
  'openhands-canvas': toolOpenhandsLight,
  happy: toolHappyLight,
  'collie-pwa': toolColliePwaLight,
  conduit: toolConduitLight,
  'claude-remote-control': toolClaudeRemoteLight,
  'agent-orchestrator': toolAgentOrchestratorLight,
  codeg: toolCodegLight,
  'agent-of-empires': toolAgentOfEmpiresLight,
  happier: toolHappierLight,
  multica: toolMulticaLight,
  paradev: toolParadevLight,
};

type ArtTool = Pick<ToolRecord, 'id' | 'category'>;
type Theme = 'dark' | 'light';

/** Return the theme that the page shows now: the stored override, else the system preference. */
export function effectiveTheme(): Theme {
  const override = document.documentElement.dataset.theme;
  if (override === 'dark' || override === 'light') return override;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function toolArtFor(tool: ArtTool, theme: Theme = 'dark'): string {
  const dark = TOOL_SPECIFIC_ART[tool.id] ?? CATEGORY_ART[tool.category];
  return theme === 'light' ? TOOL_LIGHT_ART[tool.id] ?? dark : dark;
}

/**
 * Make an <img> that shows the tool art for the current theme.
 * The browser fetches only one variant. refreshToolArt() swaps the src when the theme changes.
 */
export function toolArtImage(tool: ArtTool, attributes: Record<string, string | number>): HTMLImageElement {
  return el('img', {
    ...attributes,
    src: toolArtFor(tool, effectiveTheme()),
    alt: '',
    'data-art-tool': tool.id,
    'data-art-category': tool.category,
  });
}

/** Set each tool art image to the variant for the current theme. Call this on each theme change. */
export function refreshToolArt(root: ParentNode = document) {
  const theme = effectiveTheme();
  for (const image of root.querySelectorAll<HTMLImageElement>('img[data-art-tool]')) {
    const src = toolArtFor({ id: image.dataset.artTool!, category: image.dataset.artCategory as ToolCategory }, theme);
    if (image.getAttribute('src') !== src) image.src = src;
  }
}
