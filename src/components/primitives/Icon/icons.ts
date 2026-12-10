/**
 * Every mark the site draws as an icon, on one 24-unit grid.
 *
 * Each is two strokes — a shaft and a head — so an arrow can be drawn at any
 * size with one stroke width, and `travel` says where it goes when it is
 * pointed at. Link and Row both read from here, so the arrow after a word and
 * the arrow at the end of a row are the same arrow.
 */
export type IconName = 'arrow-right' | 'arrow-left' | 'arrow-out' | 'arrow-down' | 'close';

export type Icon = {
  paths: readonly string[];
  /** Direction of travel on hover, in multiples of `motion.nudge`. */
  travel: { x: number; y: number };
};

export const ICONS: Record<IconName, Icon> = {
  'arrow-right': { paths: ['M4 12h15', 'm13 6 6 6-6 6'], travel: { x: 1, y: 0 } },
  /* The way back, on a case study and a note. It steps away, not on. */
  'arrow-left': { paths: ['M20 12H5', 'm11 6-6 6 6 6'], travel: { x: -1, y: 0 } },
  'arrow-out': { paths: ['M8 7h9v9', 'M17 7 7 17'], travel: { x: 1, y: -1 } },
  'arrow-down': { paths: ['M12 4v15', 'm6 13 6 6 6-6'], travel: { x: 0, y: 1 } },
  close: { paths: ['M6 6 18 18', 'M18 6 6 18'], travel: { x: 0, y: 0 } },
};

export const VIEW_BOX = '0 0 24 24';
