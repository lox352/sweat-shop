import { type Mat3, type Turn, type Vec3, axisAngle, multiply, rotationOf } from "./turn";

/**
 * A globe turned by hand.
 *
 * It is seen as the jumper's front is: what is in the middle of it is at the
 * middle of the front, and up is up the jumper. It goes with the finger, as a
 * globe on its stand does: dragged along its equator it spins about its own
 * poles, and dragged along a meridian it tips, whichever way it leans;
 * twisted, it leans. A drag is one or the other from its first few pixels,
 * so that spinning it never tips the ice off the neck by accident.
 *
 * With a pole at the front there is no spinning it by a drag through the
 * middle, and no telling one meridian from another: there it turns like a
 * wheel, dragged round, and otherwise rolls whichever way it is dragged.
 */
const D = Math.PI / 180;

const transposed = (m: Mat3): Mat3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];

/** A rotation as a turn, as rotationOf would have it back: with a pole at the front, which leaves the longitude open, north straight up the jumper. */
export const turnOf = (m: Mat3): Turn => {
  const lat = Math.asin(Math.max(-1, Math.min(1, m[6]))) / D;
  if (Math.hypot(m[0], m[3]) < 1e-9) return { lat, lon: Math.atan2(-m[1], m[4]) / D, tilt: 0 };
  const lon = Math.atan2(m[3], m[0]) / D;
  const rest = multiply(transposed(rotationOf({ lat, lon, tilt: 0 })), m);
  return { lat, lon, tilt: Math.atan2(rest[7], rest[8]) / D };
};

/** A longitude, or a lean, from -180 to 180. */
export const wrapped = (degrees: number) => degrees - 360 * Math.floor((degrees + 180) / 360);

/** A drag across and down, in the globe's own directions where it faces whoever drags it: along its equator, to the east, and along the meridian, to the south. */
export const along = ({ tilt }: Turn, across: number, down: number): { east: number; south: number } => {
  const [c, s] = [Math.cos(tilt * D), Math.sin(tilt * D)];
  return { east: across * c + down * s, south: down * c - across * s };
};

/** As near a pole as there is no spinning it, in degrees of latitude. */
const polar = 75;

/** Spun about its poles by a drag of so many radians to its east, what is at the front going with the finger. */
export const spun = (turn: Turn, east: number): Turn => ({ ...turn, lon: wrapped(turn.lon - east / D / Math.max(Math.cos(polar * D), Math.cos(turn.lat * D))) });

/** Spun by a finger drawn round the pole at the front, clockwise. */
export const wheeled = (turn: Turn, clockwise: number): Turn => ({ ...turn, lon: wrapped(turn.lon + (Math.sign(turn.lat) * clockwise) / D) });

/** Tipped by a drag to its south, and on over a pole and down the other side, where that takes it. */
export const tipped = (turn: Turn, south: number): Turn => {
  const lat = turn.lat + south / D;
  if (Math.abs(lat) <= 90) return { ...turn, lat };
  return { lat: Math.sign(lat) * 180 - lat, lon: wrapped(turn.lon + 180), tilt: wrapped(turn.tilt + 180) };
};

/** Twisted, clockwise as it is looked at. */
export const leant = (turn: Turn, clockwise: number): Turn => ({ ...turn, tilt: wrapped(turn.tilt + clockwise / D) });

/** Rolled any way at all under the drag, its poles wherever that takes them. */
export const rolled = (turn: Turn, across: number, down: number): Turn => {
  const length = Math.hypot(across, down);
  if (length === 0) return turn;
  // About the line square to the drag, as the front is looked at: the wearer's left is to the right of it.
  const axis: Vec3 = [0, down / length, across / length];
  return turnOf(multiply(rotationOf(turn), transposed(axisAngle(axis, length))));
};

/** What a drag does, from its first few pixels until it is let go. Taken hold of beyond a pole, where it all goes the other way, it is spun by its `far` side. */
export type Drag = "spin" | "far" | "tip" | "wheel" | "roll";

/** What one is that has gone so far across and down, begun so far across and down from the middle, all in radii of the globe. */
export const dragOf = (turn: Turn, [across, down]: readonly [number, number], [x, y]: readonly [number, number]): Drag => {
  const { east, south } = along(turn, across, down);
  const out = Math.hypot(x, y);
  if (Math.abs(turn.lat) <= polar) {
    if (Math.abs(south) > Math.abs(east)) return "tip";
    // How fast what is under the finger goes east, as what is at the front does.
    const near = Math.cos(turn.lat * D) * Math.sqrt(Math.max(0, 1 - out * out)) + Math.sin(turn.lat * D) * along(turn, x, y).south;
    return near < 0 ? "far" : "spin";
  }
  // More round the middle than to or from it, and not begun at the middle itself.
  if (out > 0.3 && Math.abs(x * down - y * across) > Math.abs(x * across + y * down)) return "wheel";
  return Math.abs(south) > 2 * Math.abs(east) ? "tip" : "roll";
};

/** Turned a little further by a drag: so far across and down, and so far round the middle, clockwise. */
export const dragged = (turn: Turn, drag: Drag, across: number, down: number, around: number): Turn => {
  const { east, south } = along(turn, across, down);
  return drag === "spin" ? spun(turn, east) : drag === "far" ? spun(turn, -east) : drag === "tip" ? tipped(turn, south) : drag === "wheel" ? wheeled(turn, around) : rolled(turn, across, down);
};
