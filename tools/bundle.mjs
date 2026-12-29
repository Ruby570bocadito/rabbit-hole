// Joins index.html, the stylesheet and every module into one file that opens
// anywhere, with no server and no network. Fonts named in the stylesheet as
// url("fonts/x.woff2") travel inside it. Its own rules forbid the browser to
// connect to anything: "nothing leaves this page" is not only a promise.
// Usage: node tools/bundle.mjs [name]
// With SITE=https://somewhere/ the page also says where the picture for its link is: chats only take a whole address.

import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const done = new Set();
const parts = [];

function add(file) {
  if (done.has(file)) return;
  done.add(file);
  let code = readFileSync(file, 'utf8');
  code = code.replace(/^import\s*\{([^}]*)\}\s*from\s*'([^']+)';?$/gm, (_, names, from) => {
    const target = join(dirname(file), from);
    add(target);
    return `const {${names.replace(/\s+as\s+/g, ': ')}} = modules['${basename(target)}'];`;
  });
  const names = [];
  code = code.replace(/^export\s+(async\s+function|function|class|const|let)\s+([\w$]+)/gm, (_, kind, name) => {
    names.push(name);
    return `${kind} ${name}`;
  });
  if (/^\s*(import|export)\b/m.test(code)) throw new Error(`Unsupported import or export in ${file}`);
  parts.push(`modules['${basename(file)}'] = (() => {\n${code}\nreturn { ${names.join(', ')} };\n})();`);
}

add(join(root, 'src/main.js'));
const script = `'use strict';\nconst modules = {};\n${parts.join('\n')}`;
if (/<\/script/i.test(script)) throw new Error('A script would close early');
const style = readFileSync(join(root, 'src/style.css'), 'utf8').replace(/url\("?(fonts\/[^")]+)"?\)/g, (_, file) =>
  `url("data:font/woff2;base64,${readFileSync(join(root, 'src', file)).toString('base64')}")`);
const inline = `\n(() => {\n${script}\n})();\n`.replace(/\r\n/g, '\n');
const rules = ["default-src 'none'", `script-src 'sha256-${createHash('sha256').update(inline).digest('base64')}'`, "style-src 'unsafe-inline'", 'img-src data:', 'font-src data:', "base-uri 'none'", "form-action 'none'"].join('; ');
const { SITE } = process.env;
const page = readFileSync(join(root, 'index.html'), 'utf8')
  .replace('<title>', () => (SITE ? `<meta property="og:url" content="${SITE}">\n<meta property="og:image" content="${SITE}link.jpg">\n<title>` : '<title>'))
  .replace('<meta charset="utf-8">', () => `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${rules}">`)
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${style}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script>${inline}</script>`);
if (!page.includes(rules)) throw new Error('The page has no rules of its own');
if (/(src|href)="(?!#|data:)/.test(page.replace(/<script>[\s\S]*<\/script>/, ''))) throw new Error('Something still points outside the file');

mkdirSync(join(root, 'dist'), { recursive: true });
const out = `dist/${process.argv[2] ?? 'rabbit-hole'}.html`;
writeFileSync(join(root, out), page);
copyFileSync(join(root, 'link.jpg'), join(root, 'dist/link.jpg'));
console.log(`${out}  ${(page.length / 1024).toFixed(0)} KB, ${done.size} modules`);
