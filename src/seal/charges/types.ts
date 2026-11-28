/**
 * A figure drawn by someone else: art from Wikimedia Commons, reduced by tools/charges.py to
 * paths and groups. The body is an SVG fragment in which roles stand in for colours, so the
 * renderer can press it into wax of any colour: %B the figure, %W claws, teeth and eyes,
 * %T a tongue, %K outlines and inner lines.
 */
export interface ChargeArt {
  /** The size of the drawing the fragment was made in. */
  w: number;
  h: number;
  /** Where the drawing's ink is, in the same units: x0, y0, x1, y1. */
  box: readonly [number, number, number, number];
  body: string;
}

/** Who made it, and on what terms, as Wikimedia Commons states them. */
export interface ArtCredit {
  /** The file's name on Commons. */
  title: string;
  /** Its page there. */
  page: string;
  author: string;
  licence: string;
  /** Empty for public-domain work. */
  licenceUrl: string;
}
