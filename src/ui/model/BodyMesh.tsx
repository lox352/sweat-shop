import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { type Body, type Point, bodyParts } from "../../body/body";
import type { Knitting } from "../../pattern/knitting";
import { coveredBy } from "./covered";
import { litBy } from "./light";

/** What the wearer is: a plain mannequin, in plain dark trousers from the waist, fading out where it ends at the knees. */
const skin = "#d8d1c6";
const trousers = "#59595c";
const fadeCm = 14;

/** How far in the skin is drawn where the sweater lies on it, in centimetres, and how near a stitch is to be lying on it. */
const inset = 0.5;
const near = 1.6;
/** How dark the skin is under a sweater: seen, between two stitches that do not quite meet, it would glint. */
const shaded = 0.22;

/** Which of a body's vertices a stitch is near enough to be lying on. */
const nearOf = (vertices: Float32Array, positions: Float32Array): Uint8Array => {
  const cellOf = (x: number, y: number, z: number) => (Math.floor(x / near) + 512) * 1048576 + (Math.floor(y / near) + 512) * 1024 + Math.floor(z / near) + 512;
  const cells = new Set<number>();
  for (let i = 0; i < positions.length; i += 3) cells.add(cellOf(positions[i], positions[i + 1], positions[i + 2]));
  const out = new Uint8Array(vertices.length / 3);
  for (let v = 0; v < out.length; v++) {
    for (let step = 0; step < 27 && !out[v]; step++) {
      const [dx, dy, dz] = [(step % 3) - 1, (Math.floor(step / 3) % 3) - 1, Math.floor(step / 9) - 1];
      if (cells.has(cellOf(vertices[v * 3] + dx * near, vertices[v * 3 + 1] + dy * near, vertices[v * 3 + 2] + dz * near))) out[v] = 1;
    }
  }
  return out;
};

/** Values a vertex evened out over the mesh, a triangle further each time. */
const evened = (values: Float32Array, triangles: Uint16Array, times: number): Float32Array => {
  let out = values;
  for (let time = 0; time < times; time++) {
    const sum = new Float32Array(out.length);
    const count = new Uint16Array(out.length);
    for (let t = 0; t < triangles.length; t += 3) {
      const mean = (out[triangles[t]] + out[triangles[t + 1]] + out[triangles[t + 2]]) / 3;
      for (let k = t; k < t + 3; k++) {
        sum[triangles[k]] += mean;
        count[triangles[k]]++;
      }
    }
    out = sum.map((value, v) => value / Math.max(count[v], 1));
  }
  return out;
};

/**
 * A body's triangles, but for those of a hand up a cuff, or an upper arm in
 * its sleeve. A cuff is settled on a hand as if it were a mitten, and a
 * child's thumb would stick out through the side of it; and a sweater much
 * too big for its shape is laid under the arms by rule, and not settled there.
 * A forearm is drawn, for whoever looks up a wide cuff.
 */
const drawnOf = ({ vertices, parts, triangles, arms }: Body, covered: Uint8Array): Uint16Array => {
  const hidden = Uint8Array.from(parts, (part, v) => {
    if (!covered[v] || (part !== bodyParts.left && part !== bodyParts.right)) return 0;
    const { elbow, wrist } = part === bodyParts.left ? arms.left : arms.right;
    const past = (joint: Point) => [0, 1, 2].reduce((sum, axis) => sum + (vertices[v * 3 + axis] - joint[axis]) * (wrist[axis] - elbow[axis]), 0) > 0;
    return past(wrist) || !past(elbow) ? 1 : 0;
  });
  return triangles.filter((_, at) => {
    const first = at - (at % 3);
    return !(hidden[triangles[first]] && hidden[triangles[first + 1]] && hidden[triangles[first + 2]]);
  });
};

const createGeometry = (body: Body, knitting: Knitting, positions: Float32Array): THREE.BufferGeometry => {
  const geometry = new THREE.BufferGeometry();
  const vertices = body.vertices.slice();
  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geometry.setIndex(new THREE.BufferAttribute(body.triangles, 1));
  geometry.computeVertexNormals();
  const normals = geometry.getAttribute("normal").array;
  const covered = coveredBy(body, knitting, positions);
  // Where the sweater lies on the skin, both are drawn as flat pieces - the skin's larger than a stitch - and the one would show through the other.
  nearOf(body.vertices, positions).forEach((is, v) => {
    if (is && covered[v]) for (let axis = 0; axis < 3; axis++) vertices[v * 3 + axis] -= inset * normals[v * 3 + axis];
  });
  geometry.setIndex(new THREE.BufferAttribute(drawnOf(body, covered), 1));
  geometry.setAttribute("under", new THREE.BufferAttribute(evened(Float32Array.from(covered), body.triangles, 3), 1));
  // The hands hang below the waist, and are in nobody's trousers.
  geometry.setAttribute("trunk", new THREE.BufferAttribute(Float32Array.from(body.parts, (part) => (part === bodyParts.trunk ? 1 : 0)), 1));
  return geometry;
};

const createMaterial = (body: Body): THREE.ShaderMaterial => {
  let foot = Infinity;
  for (let i = 1; i < body.vertices.length; i += 3) foot = Math.min(foot, body.vertices[i]);
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      skin: { value: new THREE.Color(skin) },
      trousers: { value: new THREE.Color(trousers) },
      waist: { value: body.waist },
      foot: { value: foot },
    },
    vertexShader: /* glsl */ `
attribute float trunk;
attribute float under;
varying vec3 vFacing;
varying float vHeight;
varying float vTrunk;
varying float vUnder;
void main() {
  vUnder = under;
  vFacing = normalMatrix * normal;
  vHeight = position.y;
  vTrunk = trunk;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,
    fragmentShader: /* glsl */ `
uniform vec3 skin;
uniform vec3 trousers;
uniform float waist;
uniform float foot;
varying vec3 vFacing;
varying float vHeight;
varying float vTrunk;
varying float vUnder;
${litBy("skin")}
void main() {
  vec3 colour = vTrunk > 0.5 && vHeight < waist ? trousers : skin;
  // Darker the further in under the sweater, from its edges, as a shadow is.
  colour *= mix(1.0, ${shaded.toFixed(2)}, vUnder * vUnder * vUnder);
  gl_FragColor = vec4(colour * litBy(vFacing), smoothstep(foot + 1.0, foot + ${fadeCm.toFixed(1)}, vHeight));
  #include <colorspace_fragment>
}
`,
  });
};

/** Whoever is wearing the sweater, so that it is seen at the size it is and hanging as it does. */
const BodyMesh: React.FC<{
  body: Body;
  knitting: Knitting;
  /** Where the sweater's stitches are, to be drawn under them: see model/placed. */
  positions: Float32Array;
}> = ({ body, knitting, positions }) => {
  const invalidate = useThree((state) => state.invalidate);
  const geometry = useMemo(() => createGeometry(body, knitting, positions), [body, knitting, positions]);
  const material = useMemo(() => createMaterial(body), [body]);
  useEffect(() => {
    invalidate();
    return () => geometry.dispose();
  }, [geometry, invalidate]);
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
};

export default BodyMesh;
