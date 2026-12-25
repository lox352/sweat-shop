/**
 * The one light everything on the stage is seen by, fixed to the camera: a
 * little up and to the left of whoever is looking, so that a sweater turned
 * is lit the same whichever side of it is towards them.
 *
 * In the camera's own directions - right, up, towards - as both the stitches'
 * shader and the wearer's read it.
 */
const light = [-0.35, 0.5, 0.79];

/** How bright a surface turned from the light still is, against one that faces it. */
const shadow = { wool: 0.52, skin: 0.6 };

/**
 * How brightly a surface is lit, 0 to 1, from which way it faces in the
 * camera's directions. Never over one: a stitch that faces the light is
 * exactly the colour of its wool, which was measured, and the rest is only
 * ever that in shadow.
 */
export const litBy = (of: keyof typeof shadow) => /* glsl */ `
float litBy(vec3 facing) {
  float towards = dot(normalize(facing), normalize(vec3(${light.map((value) => value.toFixed(3)).join(", ")})));
  return mix(${shadow[of].toFixed(3)}, 1.0, smoothstep(-0.35, 0.95, towards));
}
`;
