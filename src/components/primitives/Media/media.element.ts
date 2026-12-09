/**
 * A poster that becomes a short loop.
 *
 * The loop is for someone with a pointer who has not asked for less motion.
 * Everyone else keeps the still, which is the first frame of the loop anyway,
 * so nothing is lost — the cut is only ever felt as motion starting.
 *
 * The file is fetched when the card comes near the window, so it is ready by
 * the time a pointer arrives, and never on a connection that will not use it.
 */
import { motion } from '~/lib/tokens';

/** How far ahead of the window to start fetching. */
const PREFETCH_MARGIN = '240px';

class MediaElement extends HTMLElement {
  #video: HTMLVideoElement | null = null;
  #wanted = false;
  #stopTimer = 0;
  #observer: IntersectionObserver | null = null;

  connectedCallback(): void {
    this.#video = this.querySelector('video');
    if (!this.#video || !this.#allowed()) return;

    this.#prefetchWhenNear();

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
    this.#observer?.disconnect();
  }

  #allowed(): boolean {
    return (
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      window.matchMedia('(hover: hover)').matches
    );
  }

  #prefetchWhenNear(): void {
    const video = this.#video;
    if (!video || !('IntersectionObserver' in window)) return;

    this.#observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        video.preload = 'auto';
        video.load();
        this.#observer?.disconnect();
        this.#observer = null;
      },
      { rootMargin: PREFETCH_MARGIN },
    );
    this.#observer.observe(video);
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
    }, motion.swap.duration);
  }
}

if (!customElements.get('dm-media')) {
  customElements.define('dm-media', MediaElement);
}
