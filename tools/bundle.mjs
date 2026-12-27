// Joins index.html, the stylesheet and every module into one file that opens
// anywhere, with no server and no network. Usage: node tools/bundle.mjs

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
const style = readFileSync(join(root, 'src/style.css'), 'utf8');
const page = readFileSync(join(root, 'index.html'), 'utf8')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${style}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, () => `<script>\n(() => {\n${script}\n})();\n</script>`);
if (/(src|href)="(?!#)/.test(page.replace(/<script>[\s\S]*<\/script>/, ''))) throw new Error('Something still points outside the file');

mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/la-madriguera.html'), page);
console.log(`dist/la-madriguera.html  ${(page.length / 1024).toFixed(0)} KB, ${done.size} modules`);
