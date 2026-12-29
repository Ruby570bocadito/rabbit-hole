// Which language: the one in the address (?lang=es), or the first one of the browser that we speak.

import { en } from './copy.en.js';
import { es } from './copy.es.js';

const LANGUAGES = { en, es };
const address = new URLSearchParams(location.search);
const wanted = [address.get('lang') ?? '', address.has('clase') || address.has('amigo') ? 'es' : '', ...navigator.languages, 'en'];
export const lang = wanted.map((one) => one.slice(0, 2)).find((one) => one in LANGUAGES);
export const copy = LANGUAGES[lang];
export const others = Object.keys(LANGUAGES).filter((one) => one !== lang).map((one) => [one, LANGUAGES[one].name]);
