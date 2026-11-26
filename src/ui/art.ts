import heroImage from '../assets/bifrost-bridge-hero.webp';
import catAcpEditor from '../assets/cat-acp-editor.webp';
import catAutonomousBot from '../assets/cat-autonomous-bot.webp';
import catControlPlane from '../assets/cat-control-plane.webp';
import toolHapi from '../assets/tool-hapi.webp';
import toolHermes from '../assets/tool-hermes.webp';
import toolOpenclaw from '../assets/tool-openclaw.webp';
import toolOrca from '../assets/tool-orca.webp';
import toolPaseo from '../assets/tool-paseo.webp';
import toolT3Code from '../assets/tool-t3-code.webp';
import toolZed from '../assets/tool-zed.webp';
import type { ToolCategory, ToolRecord } from '../core/types.ts';

export const HERO_ART = heroImage;

const TOOL_SPECIFIC_ART: Record<string, string> = {
  paseo: toolPaseo,
  't3-code': toolT3Code,
  orca: toolOrca,
  hapi: toolHapi,
  'hermes-agent': toolHermes,
  openclaw: toolOpenclaw,
  zed: toolZed,
  // Distinct assignments for remaining tools so adjacent ranked cards never repeat art.
  happy: catControlPlane,
  'collie-pwa': toolHapi,
  conduit: toolT3Code,
  nanoclaw: catAutonomousBot,
  'openhands-canvas': toolOrca,
  opencode: catAcpEditor,
  'claude-remote-control': toolPaseo,
};

const CATEGORY_ART: Record<ToolCategory, string> = {
  'control-plane': catControlPlane,
  'autonomous-bot': catAutonomousBot,
  'acp-editor': catAcpEditor,
};

export function toolArtFor(tool: Pick<ToolRecord, 'id' | 'category'>): string {
  return TOOL_SPECIFIC_ART[tool.id] ?? CATEGORY_ART[tool.category];
}
