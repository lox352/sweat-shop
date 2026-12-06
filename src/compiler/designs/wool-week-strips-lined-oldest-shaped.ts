import { stripSampler } from "./wool-week/strips/design";

/**
 * Thirteen Strips, its yoke shaped to the body: the same thirteen strips in
 * the same places, the same bands and the same counts round by round, with
 * each round's increases put where bodies of the size have room for them -
 * fewer down the middle of the back, more over the shoulders, the same on the
 * left as on the right. One of the strip samplers; see
 * wool-week/strips/design.ts and body.ts.
 */
export default stripSampler({
  id: "wool-week-strips-lined-oldest-shaped",
  name: "Thirteen Strips, shaped",
  story:
    "Every Shetland Wool Week hat from 2014 to 2026, each in a strip of about " +
    "the same height, the oldest round the neck and the newest at the hem, " +
    "and the same strips down each sleeve, round for round, as Thirteen " +
    "Strips has them. The yoke is shaped to the body: where a round yoke " +
    "increases evenly all the way round, this one makes fewer new stitches " +
    "down the middle of the back and more over the shoulders, where a body " +
    "has the room for them, and the same on the left as on the right.",
  layout: { kind: "lined" },
  shaped: true,
});
