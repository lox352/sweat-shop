import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { type Body, bodyParts } from "../../body/body";
import { litBy } from "./light";

/** What the wearer is: a plain mannequin, in plain dark trousers from the waist, fading out where it ends at the knees. */
const skin = "#d8d1c6";
const trousers = "#59595c";
const fadeCm = 14;

/** How far in the skin is drawn where the sweater lies on it, in centimetres, and how near a stitch is to be lying on it. */
const inset = 0.5;
const near = 1.6;
/** How far out from the skin a sweater may hang and still be over it, and how dark the skin is under one. */
const over = 6;
const shaded = 0.22;

/**
 * Which vertices are out of the sweater: those joined over the skin to the
 * head, a hand or the legs without going under it. Skin with none over it
 * that is joined to none of them is under it all the same - the fold of an
 * armpit, which faces the arm and not the fabric across it.
 */
const bareOf = ({ vertices, parts, triangles }: Body, under: Float32Array): Uint8Array => {
  const bare = new Uint8Array(parts.length);
  // The lowest of the trunk and of each arm is the end of it.
  for (const part of [bodyParts.trunk, bodyParts.left, bodyParts.right]) {
    let lowest = -1;
    for (let v = 0; v < parts.length; v++) if (parts[v] === part && (lowest < 0 || vertices[v * 3 + 1] < vertices[lowest * 3 + 1])) lowest = v;
    if (lowest >= 0) bare[lowest] = 1;
  }
  for (let v = 0; v < parts.length; v++) if (parts[v] === bodyParts.head && !under[v]) bare[v] = 1;
  for (let grew = true; grew; ) {
    grew = false;
    for (let t = 0; t < triangles.length; t += 3) {
      const corners = [triangles[t], triangles[t + 1], triangles[t + 2]];
      if (!corners.some((v) => bare[v])) continue;
      for (const v of corners) {
        if (bare[v] || under[v]) continue;
        bare[v] = 1;
        grew = true;
      }
    }
  }
  return bare;
};

/**
 * Which of a body's vertices the sweater lies on, and which it is over.
 *
 * Where it lies on the skin, both are drawn as flat pieces - the skin's
 * larger than a stitch - and the one would show through the other. And where
 * it is over it at all, the skin is in the dark: seen, between two stitches
 * that do not quite meet, it would glint.
 */
const underneath = (body: Body, normals: ArrayLike<number>, positions: Float32Array): { lies: Uint8Array; under: Float32Array } => {
  const { vertices } = body;
  const cellOf = (x: number, y: number, z: number) => (Math.floor(x / near) + 512) * 1048576 + (Math.floor(y / near) + 512) * 1024 + Math.floor(z / near) + 512;
  const cells = new Set<number>();
  for (let i = 0; i < positions.length; i += 3) cells.add(cellOf(positions[i], positions[i + 1], positions[i + 2]));
  const lies = new Uint8Array(vertices.length / 3);
  const under = new Float32Array(lies.length);
  for (let v = 0; v < lies.length; v++) {
    const [x, y, z] = [vertices[v * 3], vertices[v * 3 + 1], vertices[v * 3 + 2]];
    for (let step = 0; step < 27 && !lies[v]; step++) {
      const [dx, dy, dz] = [(step % 3) - 1, (Math.floor(step / 3) % 3) - 1, Math.floor(step / 9) - 1];
      if (cells.has(cellOf(x + dx * near, y + dy * near, z + dz * near))) lies[v] = 1;
    }
    // Straight out from the skin, to the first of the fabric.
    for (let out = 0; out <= over && !under[v]; out += near / 2) {
      if (cells.has(cellOf(x + out * normals[v * 3], y + out * normals[v * 3 + 1], z + out * normals[v * 3 + 2]))) under[v] = 1;
    }
  }
  const bare = bareOf(body, under);
  return { lies, under: under.map((_, v) => 1 - bare[v]) };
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

const createGeometry = (body: Body, positions: Float32Array): THREE.BufferGeometry => {
  const geometry = new THREE.BufferGeometry();
  const vertices = body.vertices.slice();
  geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geometry.setIndex(new THREE.BufferAttribute(body.triangles, 1));
  geometry.computeVertexNormals();
  const normals = geometry.getAttribute("normal").array;
  const { lies, under } = underneath(body, normals, positions);
  lies.forEach((is, v) => {
    if (is) for (let axis = 0; axis < 3; axis++) vertices[v * 3 + axis] -= inset * normals[v * 3 + axis];
  });
  geometry.setAttribute("under", new THREE.BufferAttribute(evened(under, body.triangles, 3), 1));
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
  /** Where the sweater's stitches are, to be drawn under them: see model/placed. */
  positions: Float32Array;
}> = ({ body, positions }) => {
  const invalidate = useThree((state) => state.invalidate);
  const geometry = useMemo(() => createGeometry(body, positions), [body, positions]);
  const material = useMemo(() => createMaterial(body), [body]);
  useEffect(() => {
    invalidate();
    return () => geometry.dispose();
  }, [geometry, invalidate]);
  useEffect(() => () => material.dispose(), [material]);
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
};

export default BodyMesh;
