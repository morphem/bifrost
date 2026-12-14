import { globSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;
const toolPages = globSync('tools/*/index.html', { cwd: root }).sort();

export default defineConfig({
  base: './',
  plugins: [{
    name: 'static-tool-directory',
    transformIndexHtml(html, context) {
      if (context.filename !== resolve(root, 'index.html')) return html;
      const directory = readFileSync(resolve(root, 'tools/directory.inc'), 'utf8');
      return html.replace('<div id="spotlight" class="verdict-grid">', (start) => start + directory);
    },
  }],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: ['index.html', 'harnesses/index.html', ...toolPages].map((file) => resolve(root, file)),
    },
    target: 'es2022',
    sourcemap: false,
  },
});
