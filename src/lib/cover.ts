/**
 * How a piece sits in its card's cover.
 *
 * Every piece card has the same 4:3 cover (`card.ratio-piece`), but pieces
 * come in every shape: a 300×600 banner, a square post, a 16:9 film. The
 * canvas's board does not crop them to fit. It places them:
 *
 *   · already the cover's shape  → fills it
 *   · wide (`card.piece-wide`+)  → the whole width, letterboxed on the hatch
 *   · squarer or taller          → in the middle, on a mat of hatch (`media.mat`)
 *
 * The numbers are tokens, so the card's CSS and this rule cannot disagree
 * about what shape the cover is.
 */
import type { MediaSource } from '~/components/primitives/Media/Media.astro';
import { piece } from '~/lib/tokens';

export type CoverPlacement = { fit: 'cover' | 'contain'; mat: boolean };

/** Close enough to the frame's shape to fill it without anyone seeing a crop. */
const SAME_SHAPE = 0.02;

/** '16 / 10' → 1.6. Undefined for anything that is not two positive numbers. */
export function ratioOf(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const [w, h] = value.split('/').map((part) => Number(part.trim()));
  if (!w || !h || !Number.isFinite(w) || !Number.isFinite(h)) return undefined;
  return w / h;
}

/** The shape of a picture: its stated ratio, or the image's own size. */
function shapeOf(media: MediaSource): number | undefined {
  const stated = ratioOf(media.ratio);
  if (stated) return stated;
  const { poster } = media;
  if (typeof poster === 'object' && poster !== null && poster.width && poster.height) {
    return poster.width / poster.height;
  }
  return undefined;
}

export function pieceCover(media: MediaSource | undefined): CoverPlacement {
  const shape = media ? shapeOf(media) : undefined;
  if (shape === undefined || Math.abs(shape - piece.frame) < SAME_SHAPE) {
    return { fit: 'cover', mat: false };
  }
  return { fit: 'contain', mat: shape < piece.wide };
}
