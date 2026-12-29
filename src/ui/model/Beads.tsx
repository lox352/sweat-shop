import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { type BeadId, beadOf } from "../../pattern/beads";

/** Beads on a sweater: each on a stitch, by its place among the stitches drawn, and which bead it is. */
export interface Strung {
  at: ArrayLike<number>;
  beads: ArrayLike<BeadId>;
}

/**
 * A bead's material: its own colour, by the light everything on the stage is
 * seen by, and a glint where it throws that back at whoever is looking. Not
 * one of three's lit ones, as the stitches' is not (see stitch-quad).
 */
const createMaterial = () => {
  const material = new THREE.MeshBasicMaterial({ toneMapped: false });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying vec3 vFacing;\n${shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n  vFacing = normalMatrix * mat3(instanceMatrix) * normal;",
    )}`;
    shader.fragmentShader = `varying vec3 vFacing;\n${shader.fragmentShader.replace(
      "#include <color_fragment>",
      /* glsl */ `#include <color_fragment>
{
  vec3 facing = normalize(vFacing);
  float towards = dot(facing, normalize(vec3(-0.35, 0.5, 0.79)));
  diffuseColor.rgb *= mix(0.45, 1.0, smoothstep(-0.4, 0.7, towards));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), 0.85 * smoothstep(0.93, 0.985, towards));
}
`,
    )}`;
  };
  material.customProgramCacheKey = () => "bead";
  return material;
};

const matrix = new THREE.Matrix4();
const place = new THREE.Vector3();
const out = new THREE.Vector3();
const colour = new THREE.Color();

/**
 * The beads on a sweater, each a little ball on the outside of its stitch.
 *
 * Where a stitch is and which way it faces is read back from the stitches as
 * they were placed (see StitchInstances), so nothing is drawn until they all
 * are. Nor is a bead on a stitch still to be knitted, whose wool is not shown
 * either: it goes on as the stitch is.
 */
const Beads: React.FC<{
  strung: Strung;
  /** 1 where a stitch has been worked, by its place among those drawn. */
  worked: Float32Array;
  /** The stitches, all of them in their places. */
  stitches: React.RefObject<THREE.InstancedMesh>;
}> = ({ strung, worked, stitches }) => {
  const invalidate = useThree((state) => state.invalidate);
  // Eighty triangles, and no more: there can be more than a thousand of them, and each is a few pixels across.
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const material = useMemo(createMaterial, []);
  const ref = useRef<THREE.InstancedMesh>(null);
  // Room for as many as it has had to hold: a sky turned has a few more or fewer each time, and a mesh made anew for each would be a stutter.
  const room = useRef(0);
  room.current = Math.max(room.current, Math.ceil(strung.at.length / 512) * 512);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  // Before the next frame, which would otherwise have a mesh made anew with nothing in its places yet.
  useLayoutEffect(() => {
    const mesh = ref.current;
    const from = stitches.current;
    if (!mesh || !from) return;
    let shown = 0;
    for (let k = 0; k < strung.at.length; k++) {
      const index = strung.at[k];
      if (!worked[index] || index >= from.count) continue;
      const bead = beadOf(strung.beads[k]);
      const radius = bead.mm / 20;
      from.getMatrixAt(index, matrix);
      place.setFromMatrixPosition(matrix);
      out.setFromMatrixColumn(matrix, 2).normalize();
      // Sitting on the fabric, sunk a little into the stitch that holds it.
      place.addScaledVector(out, radius * 0.7);
      matrix.makeScale(radius, radius, radius).setPosition(place);
      mesh.setMatrixAt(shown, matrix);
      mesh.setColorAt(shown, colour.set(bead.hex));
      shown++;
    }
    mesh.count = shown;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    invalidate();
  }, [strung, worked, stitches, invalidate]);

  return <instancedMesh ref={ref} key={room.current} args={[geometry, material, room.current]} frustumCulled={false} />;
};

export default Beads;
