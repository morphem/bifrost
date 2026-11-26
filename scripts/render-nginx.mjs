import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

import { themeScript } from './check-links.mjs';

try {
  const html = readFileSync('dist/index.html', 'utf8');
  const digest = createHash('sha256').update(themeScript(html), 'utf8').digest('base64');
  const template = readFileSync('deploy/nginx.conf.template', 'utf8');
  if (template.split('__THEME_HASH__').length !== 2) {
    throw new Error('deploy/nginx.conf.template: Include exactly one theme hash placeholder.');
  }

  writeFileSync('nginx.generated.conf', template.replace('__THEME_HASH__', 'sha256-' + digest));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
