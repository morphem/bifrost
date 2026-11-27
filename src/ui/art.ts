import heroImage from '../assets/bifrost-bridge-hero.webp';
import heroLightImage from '../assets/bifrost-bridge-hero-light.webp';
import toolClaudeRemote from '../assets/tool-claude-remote.webp';
import toolColliePwa from '../assets/tool-collie-pwa.webp';
import toolConduit from '../assets/tool-conduit.webp';
import toolHapi from '../assets/tool-hapi.webp';
import toolHappy from '../assets/tool-happy.webp';
import toolHerdr from '../assets/tool-herdr.webp';
import toolHermes from '../assets/tool-hermes.webp';
import toolNanoclaw from '../assets/tool-nanoclaw.webp';
import toolOpenclaw from '../assets/tool-openclaw.webp';
import toolOpencode from '../assets/tool-opencode.webp';
import toolOpenhands from '../assets/tool-openhands.webp';
import toolOrca from '../assets/tool-orca.webp';
import toolPaseo from '../assets/tool-paseo.webp';
import toolT3Code from '../assets/tool-t3-code.webp';
import toolZed from '../assets/tool-zed.webp';
import type { ToolCategory, ToolRecord } from '../core/types.ts';

export const HERO_ART = heroImage;
export const HERO_ART_LIGHT = heroLightImage;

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
};

const CATEGORY_ART: Record<ToolCategory, string> = {
  'control-plane': toolPaseo,
  'autonomous-bot': toolHermes,
  'acp-editor': toolOpencode,
};

export function toolArtFor(tool: Pick<ToolRecord, 'id' | 'category'>): string {
  return TOOL_SPECIFIC_ART[tool.id] ?? CATEGORY_ART[tool.category];
}
