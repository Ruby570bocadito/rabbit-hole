// Which language: the one in the address (?lang=es), or the one of the browser.

import { en } from './copy.en.js';
import { es } from './copy.es.js';

const address = new URLSearchParams(location.search);
const asked = address.get('lang') ?? (address.has('clase') || address.has('amigo') ? 'es' : navigator.language);
export const lang = asked.startsWith('es') ? 'es' : 'en';
export const copy = { en, es }[lang];
