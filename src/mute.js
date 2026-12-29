// The button that turns the sound off. There is only one, in a corner.

import { press } from './press.js';
import { sound } from './sound.js';

const SPEAKER = '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="box" d="M4 12.500Q3.500 16 4 19.500L9.500 20L17 26.500Q18 16 17 5.500L9.500 12z"/><path class="on" d="M21.500 11.500Q24 16 21.500 20.500M25.500 7.500Q30 16 25.500 24.500"/><path class="off" d="M22 12L29 20M29 12L22 20"/></svg>';

const button = Object.assign(document.createElement('button'), { type: 'button', className: 'mute', innerHTML: SPEAKER });
let words;

const tell = () => {
  button.classList.toggle('silent', sound.muted);
  button.setAttribute('aria-label', sound.muted ? words.on : `${words.better}. ${words.off}`);
};
press(button, () => { sound.mute(!sound.muted); tell(); });

// Puts it on the page again, in the language of the page.
export function muteButton(stage, copy) {
  words = copy.sound;
  tell();
  stage.append(button);
}
