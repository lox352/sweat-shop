/**
 * The sums of a glide: the chart's box carried to a stitch over a few
 * frames by the chart itself (see TileView.glideTo), rather than by the
 * browser's smooth scroll.
 *
 * A browser's smooth scroll goes its own way once set going. While the
 * chart is following the knitting, columns open as it goes, and the sheet
 * grows under it: a browser animates the scroll in its own terms, from the
 * sheet's far edge, and is carried past the stitch by however much opened,
 * then sent back; and asked again on the way, as the chart must to keep it
 * going to the right place, Safari begins its easing afresh from a
 * standstill each time, so the box moves in fits and starts, and the chart
 * shakes from side to side until it settles. Moved every frame from where
 * it is going as it is now, nothing else decides where it is.
 *
 * Each way goes on a cubic - Hermite's, as the tiles' lines do - from where
 * it is and as fast as it is going to its goal, coming to rest there. Sent
 * somewhere else on the way, it goes on from where it has got to, as fast
 * as it was going, with no jolt.
 */

/** How long a glide takes, in milliseconds: longer the further it goes, within bounds. */
export const glideTime = (distance: number) => Math.min(550, Math.max(250, 200 + Math.sqrt(distance) * 8));
/** And never less than this, sent somewhere else on the way. */
export const least = 120;
/** Further than this many of the box's widths away, or heights, a glide goes most of the way at once: see TileView.glideTo. */
export const farOff = 1.5;

/** Where a cubic from `from`, going at `speed` a millisecond, to rest at `to` over `time`, is `t` in: and how fast. */
export const hermite = (from: number, speed: number, to: number, time: number, t: number): [number, number] => {
  const s = Math.min(1, Math.max(0, t / time));
  const s2 = s * s;
  const s3 = s2 * s;
  const at = (2 * s3 - 3 * s2 + 1) * from + (s3 - 2 * s2 + s) * time * speed + (-2 * s3 + 3 * s2) * to;
  const going = ((6 * s2 - 6 * s) / time) * from + (3 * s2 - 4 * s + 1) * speed + ((6 * s - 6 * s2) / time) * to;
  return [at, s >= 1 ? 0 : going];
};
