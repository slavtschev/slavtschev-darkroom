/**
 * The Storytel hero's version track, upgraded: pointing at a version names it.
 *
 * A pointer moving over the versions, or pressing one, fills that version
 * with the brand and reads it out under the track ("Version 7 · NL · OOH
 * 2:1"). Leaving the track with a mouse puts the resting words back; a finger
 * leaving keeps the last one, since a tap is all a finger gets.
 *
 * The track is a picture of the sentence above it and is hidden from
 * assistive technology, so the read-out is not announced: it would only
 * narrate a pointer.
 */
import { define } from '~/lib/island';

class StorytelTrack extends HTMLElement {
  #ready = false;
  #on: HTMLElement | null = null;
  #readout: HTMLElement | null = null;

  connectedCallback(): void {
    if (this.#ready) return;
    const versions = this.querySelector<HTMLElement>('[data-versions]');
    this.#readout = this.querySelector('[data-readout]');
    if (!versions || !this.#readout) return;
    this.#ready = true;
    const pick = (event: PointerEvent) => this.#pick(event.target);
    versions.addEventListener('pointermove', pick);
    versions.addEventListener('pointerdown', pick);
    versions.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'touch') this.#pick(null);
    });
  }

  #pick(target: EventTarget | null): void {
    const version = target instanceof HTMLElement && target.dataset.v !== undefined ? target : null;
    if (version === this.#on) return;
    this.#on?.removeAttribute('data-on');
    this.#on = version;
    const readout = this.#readout!;
    if (!version) {
      readout.removeAttribute('data-picked');
      readout.textContent = readout.dataset.resting ?? '';
      return;
    }
    version.setAttribute('data-on', '');
    readout.setAttribute('data-picked', '');
    readout.textContent = `Version ${Number(version.dataset.v) + 1} · ${version.dataset.code} · ${version.dataset.format}`;
  }
}

define('dm-storytel-track', StorytelTrack);
