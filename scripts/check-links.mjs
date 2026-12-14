import { globSync, readFileSync, statSync } from 'node:fs';
import { posix } from 'node:path';

const bundleOrigin = 'https://bifrost.invalid';
const basePaths = ['/', '/dev/bifrost/'];
// Link previews (canonical, Open Graph, Twitter card) must use absolute URLs on the production origin.
const productionOrigin = 'https://bifrost.blinkneuron.eu';
const previewMetaKeys = new Set(['og:url', 'og:image', 'twitter:image']);
const rawTextTags = new Set(['script', 'style', 'title', 'textarea', 'iframe', 'xmp', 'noembed', 'noframes']);
const htmlEntities = { amp: '&', apos: "'", quot: '"', lt: '<', gt: '>', sol: '/', colon: ':' };
const cssString = /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'/.source;
const cssComment = /\/\*[\s\S]*?\*\//.source;
const cssBareUrl = /(?:\\[\s\S]|[^\\)'"])*?/.source;
const cssTokens = new RegExp([
  cssComment,
  `@import(?:\\s|${cssComment})*(?<importPath>${cssString})`,
  `\\burl\\(\\s*(?<urlPath>${cssString}|${cssBareUrl})\\s*\\)`,
  cssString,
].join('|'), 'gi');

function decodeHtml(value) {
  return value.replace(/&#(x[0-9a-f]+|\d+);?|&([a-z]+);/gi, (match, numeric, name) => {
    if (!numeric) return Object.hasOwn(htmlEntities, name) ? htmlEntities[name] : match;
    const code = Number(numeric.replace(/^x/i, '0x'));
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '\uFFFD';
  });
}

function* htmlElements(html) {
  const tags = /<!--[\s\S]*?(?:-->|$)|<([a-z][a-z0-9:-]*)(?=[\s/>])((?:"[^"]*"|'[^']*'|[^'">])*)>/gi;
  for (let tag; (tag = tags.exec(html));) {
    if (!tag[1]) continue;
    const name = tag[1].toLowerCase();
    const attributes = new Map();
    for (const match of tag[2].matchAll(/([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      const key = match[1].toLowerCase();
      if (!attributes.has(key)) attributes.set(key, decodeHtml(match[2] ?? match[3] ?? match[4] ?? ''));
    }

    let content = null;
    if (rawTextTags.has(name)) {
      const closeTag = new RegExp('</' + name + '(?=[\\s/>])[^>]*>', 'gi');
      closeTag.lastIndex = tags.lastIndex;
      const close = closeTag.exec(html);
      if (close) content = html.slice(tags.lastIndex, close.index);
      tags.lastIndex = close ? closeTag.lastIndex : html.length;
    }
    yield { name, attributes, content, start: tag.index, end: tags.lastIndex };
  }
}

export function themeScript(html, file) {
  const scripts = [...htmlElements(html)]
    .filter(({ name, attributes }) => name === 'script' && attributes.get('id') === 'theme-init');
  if (scripts.length !== 1 || scripts[0].content === null || scripts[0].attributes.has('src')) {
    throw new Error(file + ': Include exactly one inline script with id="theme-init".');
  }
  const { start, end, content } = scripts[0];
  return { block: html.slice(start, end), content };
}

function decodeCss(value) {
  return value.replace(/\\(?:([0-9a-f]{1,6})(?:\r\n|[ \t\r\n\f])?|(\r\n|[\r\n\f])|(.))/gi,
    (_match, hex, newline, character) => {
      if (newline) return '';
      if (!hex) return character;
      const code = Number.parseInt(hex, 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : '\uFFFD';
    });
}

function* cssLinks(css) {
  // Ignore comments and strings that occur outside a URL or import.
  for (const { groups: { importPath, urlPath } } of css.matchAll(cssTokens)) {
    const value = importPath ?? urlPath;
    if (value !== undefined) {
      yield decodeCss(/^['"]/.test(value) ? value.slice(1, -1) : value);
    }
  }
}

function checkLinks() {
  const toolPages = globSync('tools/*/index.html', { cwd: 'dist' });
  if (toolPages.length < 15) {
    throw new Error('dist/tools/: Expected at least 15 tool pages. Found ' + toolPages.length + '.');
  }

  const fragments = new Map();
  const references = [];
  const previews = [];
  const issues = new Set();
  const htmlFiles = ['index.html', ...globSync('**/*.html', { cwd: 'dist' }).filter((file) => file !== 'index.html').sort()];
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  const home = readFileSync('dist/index.html', 'utf8');
  if (!readFileSync('dist/robots.txt', 'utf8').includes('Sitemap: ' + productionOrigin + '/sitemap.xml')) {
    issues.add('robots.txt must link to the production sitemap.');
  }
  for (const file of htmlFiles) {
    // Google serves this public ownership proof as a single line of plain text.
    if (/^google[0-9a-f]{16}\.html$/.test(file) &&
        readFileSync('dist/' + file, 'utf8') === 'google-site-verification: ' + file) continue;
    const path = file.slice(0, -'index.html'.length);
    if (!sitemap.includes('<loc>' + productionOrigin + '/' + path + '</loc>')) issues.add('Missing sitemap entry for ' + file);
    if (path.startsWith('tools/') && !home.includes('href="./' + path + '"')) issues.add('Missing directory link to ' + file);
    const html = readFileSync('dist/' + file, 'utf8');
    themeScript(html, 'dist/' + file);
    const anchors = new Set();
    fragments.set(file, anchors);
    for (const { name, attributes, content } of htmlElements(html)) {
      for (const [key, value] of attributes) {
        if (key === 'style' || key.startsWith('on')) {
          issues.add('dist/' + file + ': Remove the inline ' + key + ' attribute from <' + name + '>.');
        }
        if (key === 'href' || key === 'src' || key === 'xlink:href') {
          references.push({ file, value, checkFragment: key === 'href' && name === 'a' });
        }
        if (key === 'id' || (name === 'a' && key === 'name')) anchors.add(value);
      }
      if (name === 'link' && attributes.get('rel') === 'canonical') {
        previews.push({ file, value: attributes.get('href') ?? '' });
      }
      if (name === 'meta' && previewMetaKeys.has(attributes.get('property') ?? attributes.get('name'))) {
        previews.push({ file, value: attributes.get('content') ?? '' });
      }
      if (name === 'style' && content !== null) {
        for (const value of cssLinks(content)) references.push({ file, value });
      }
    }
  }
  for (const file of globSync('**/*.css', { cwd: 'dist' })) {
    for (const value of cssLinks(readFileSync('dist/' + file, 'utf8'))) {
      references.push({ file, value });
    }
  }

  for (const { file, value, checkFragment } of references) {
    const label = 'dist/' + file + ': ' + JSON.stringify(value);
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value.trim())) continue;
    if (/^\/(?:assets|tools)(?:[/?#]|$)/.test(value.trim())) {
      issues.add(label + ' starts with a root-relative path.');
      continue;
    }
    for (const base of basePaths) {
      try {
        const page = base + file.split('/').map(encodeURIComponent).join('/');
        const url = new URL(value, bundleOrigin + page);
        const path = decodeURIComponent(url.pathname);
        if (url.origin !== bundleOrigin || !path.startsWith(base)) {
          issues.add(label + ' is outside the site at ' + base + '. Use a relative path.');
          continue;
        }
        const relative = path.slice(base.length);
        const target = posix.normalize(relative.endsWith('/') || relative === '' ? relative + 'index.html' : relative);
        if (target.startsWith('../') || target === '..' || !statSync('dist/' + target, { throwIfNoEntry: false })?.isFile()) {
          issues.add(label + ' does not resolve to a file at ' + base + '.');
          continue;
        }
        if (checkFragment && fragments.has(target) && url.hash.length > 1) {
          const anchor = decodeURIComponent(url.hash.slice(1).split(':~:')[0]);
          if (anchor && anchor.toLowerCase() !== 'top' && !fragments.get(target).has(anchor)) {
            issues.add(label + ' does not match an anchor in dist/' + target + '.');
          }
        }
      } catch {
        issues.add(label + ' is not a valid file reference.');
      }
    }
  }
  for (const { file, value } of previews) {
    const label = 'dist/' + file + ': Preview URL ' + JSON.stringify(value);
    let url;
    try {
      url = new URL(value);
    } catch {
      issues.add(label + ' is not an absolute URL.');
      continue;
    }
    if (url.origin !== productionOrigin) {
      issues.add(label + ' must start with ' + productionOrigin + '/.');
      continue;
    }
    const path = decodeURIComponent(url.pathname).slice(1);
    const target = posix.normalize(path.endsWith('/') || path === '' ? path + 'index.html' : path);
    if (target.startsWith('../') || !statSync('dist/' + target, { throwIfNoEntry: false })?.isFile()) {
      issues.add(label + ' does not resolve to a file in dist/.');
    }
  }
  if (issues.size > 0) throw new Error([...issues].join('\n'));

  console.log('Checked ' + htmlFiles.length + ' HTML files and ' + references.length + ' references at / and /dev/bifrost/, and ' + previews.length + ' preview URLs.');
}

if (import.meta.main) {
  try {
    checkLinks();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
