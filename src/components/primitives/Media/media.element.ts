/**
 * A poster that becomes a short loop.
 *
 * The loop is for someone with a pointer who has not asked for less motion.
 * Everyone else keeps the still, which is the first frame of the loop anyway,
 * so nothing is lost — the cut is only ever felt as motion starting.
 *
 * The file is fetched the first time the card is pointed at and not before:
 * the covers' loops are megabytes together, and most visitors scroll past.
 */
import { media } from '~/lib/tokens';

class MediaElement extends HTMLElement {
  #video: HTMLVideoElement | null = null;
  #wanted = false;
  #stopTimer = 0;

  connectedCallback(): void {
    this.#video = this.querySelector('video');
    if (!this.#video || !this.#allowed()) return;

    /*
     * The trigger is the card, not the picture: a pointer over the title
     * should start the loop too. Focus counts as pointing.
     */
    const trigger = this.closest('a, [data-media-trigger]') ?? this;
    trigger.addEventListener('pointerenter', () => this.#start());
    trigger.addEventListener('pointerleave', () => this.#stop());
    trigger.addEventListener('focusin', () => this.#start());
    trigger.addEventListener('focusout', () => this.#stop());
  }

  disconnectedCallback(): void {
    window.clearTimeout(this.#stopTimer);
  }

  #allowed(): boolean {
    return (
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      window.matchMedia('(hover: hover)').matches
    );
  }

  #start(): void {
    const video = this.#video;
    if (!video) return;
    this.#wanted = true;
    window.clearTimeout(this.#stopTimer);
    video.preload = 'auto';

    /*
     * Only shown once it is actually playing. A loop that has not started is
     * a black rectangle over the picture.
     */
    const show = () => {
      if (this.#wanted) this.dataset['playing'] = '';
    };
    const started = video.play();
    if (started) started.then(show).catch(() => undefined);
    else show();
  }

  #stop(): void {
    this.#wanted = false;
    delete this.dataset['playing'];
    window.clearTimeout(this.#stopTimer);
    /* Rewound only after the fade, so the cut back is never seen. */
    this.#stopTimer = window.setTimeout(() => {
      const video = this.#video;
      if (!video || this.#wanted) return;
      video.pause();
      video.currentTime = 0;
    }, media.fade);
  }
}

if (!customElements.get('dm-media')) {
  customElements.define('dm-media', MediaElement);
}
