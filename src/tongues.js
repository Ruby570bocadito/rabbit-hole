// The same page in the other language, on the first screen. It is a plain link: everything starts again, and the address keeps
// what it was asking for.

import { others } from './copy.js';

export function tongues() {
  const list = Object.assign(document.createElement('nav'), { className: 'tongues' });
  for (const [lang, name] of others) {
    const there = new URLSearchParams(location.search);
    there.set('lang', lang);
    list.append(Object.assign(document.createElement('a'), { href: `?${there}`, lang, hreflang: lang, textContent: name }));
  }
  return list;
}
