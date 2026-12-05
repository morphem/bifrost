import { createHash } from 'node:crypto';
import { globSync, readFileSync, writeFileSync } from 'node:fs';

import { themeScript } from './check-links.mjs';

function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('base64');
}

try {
  const index = 'dist/index.html';
  const { content } = themeScript(readFileSync(index, 'utf8'), index);
  const digest = sha256(content);
  for (const file of ['dist/harnesses/index.html', ...globSync('dist/tools/*/index.html').sort()]) {
    const toolScript = themeScript(readFileSync(file, 'utf8'), file);
    if (sha256(toolScript.content) !== digest) {
      throw new Error(file + ': The theme-init script must match ' + index + '.');
    }
  }
  const template = readFileSync('deploy/nginx.conf.template', 'utf8');
  if (template.split('__THEME_HASH__').length !== 2) {
    throw new Error('deploy/nginx.conf.template: Include exactly one theme hash placeholder.');
  }

  // HTML parsers normalize line endings before CSP checks the script.
  const cspHash = sha256(content.replace(/\r\n?/g, '\n'));
  writeFileSync('nginx.generated.conf', template.replace('__THEME_HASH__', 'sha256-' + cspHash));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
