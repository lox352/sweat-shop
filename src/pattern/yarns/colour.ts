/**
 * A colour as it is seen: how light it is, and how far from grey towards red
 * or green and towards yellow or blue (OKLab), so that two colours as far
 * apart by these as another two look about as different. What a yarn's shades
 * are laid out by (scripts/shade-cards.mjs), and one matched to another.
 */
export type Seen = [lightness: number, red: number, yellow: number];

const linear = (part: number) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4);

export const seenAs = (hex: string): Seen => {
  const [r, g, b] = [1, 3, 5].map((at) => linear(parseInt(hex.slice(at, at + 2), 16) / 255));
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b);
  const m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b);
  const s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.026 * l + 0.7828 * m - 0.8087 * s];
};

/**
 * How unlike two colours are, for a wool to stand in for another: another hue
 * is a worse stand-in than the same one a little lighter or darker.
 */
export const unlike = (a: Seen, b: Seen): number => Math.hypot(a[0] - b[0], 2 * (a[1] - b[1]), 2 * (a[2] - b[2]));
