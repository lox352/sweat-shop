import React, { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { Pulse } from "../../reading/palette";
import type { Sewing } from "../../reading/sewing";
import { pulseUniforms, usePulse } from "./usePulse";

/** How long a link of chain stitch is, and how wide and how deep, in centimetres. */
const [LINK, WIDE, DEEP] = [0.4, 0.13, 0.09];
/** How many of a line's stitches either side of one its place is evened out over. */
const SMOOTH = 8;

const matrix = new THREE.Matrix4();
const [here, along, out, side] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

/**
 * Shaded as the beads are, by the light the stitches are seen by: see Beads.
 * Pointed out (see usePulse), it swells and whitens: a thread is too thin for
 * a change of colour alone to be seen, and a pale one that darkened would only
 * fade into the dark wool it is on.
 */
const createMaterial = () => {
  const material = new THREE.MeshBasicMaterial({ toneMapped: false });
  const pulse = pulseUniforms();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, pulse);
    shader.vertexShader = `varying vec3 vFacing;\nuniform float pulse;\n${shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  transformed.yz *= 1.0 + 2.5 * pulse;\n  vFacing = normalMatrix * mat3(instanceMatrix) * normal;")}`;
    shader.fragmentShader = `varying vec3 vFacing;\nuniform float pulse;\n${shader.fragmentShader.replace(
      "#include <color_fragment>",
      "#include <color_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), pulse);\n  diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(-0.4, 0.7, dot(normalize(vFacing), normalize(vec3(-0.35, 0.5, 0.79)))));",
    )}`;
  };
  material.customProgramCacheKey = () => "thread";
  return { material, pulse };
};

/**
 * Lines of chain stitch over a sweater, link by link. Each line is straight
 * over the knitting: the places of the stitches it passes over, evened out
 * along it but for its ends, and put back on the fabric, so that it follows
 * the jumper round and doesn't cut through it.
 */
const SewnLines: React.FC<{
  sewing: Sewing;
  hex: string;
  /** The stitches, all of them in their places: see Beads. */
  stitches: React.RefObject<THREE.InstancedMesh>;
  /** Its wool, pointed out: see StitchInstances. */
  pulse?: Pulse;
  reducedMotion: boolean;
}> = ({ sewing, hex, stitches, pulse, reducedMotion }) => {
  const invalidate = useThree((state) => state.invalidate);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(0.5, 1), []);
  const { material, pulse: pulsing } = useMemo(createMaterial, []);
  usePulse(pulse, pulsing, reducedMotion);
  const ref = useRef<THREE.InstancedMesh>(null);
  // Room for a link to each stitch passed over, and some: a stitch is not much shorter than a link. It only ever grows, as the beads' does.
  const room = useRef(0);
  const wanted = useMemo(() => sewing.reduce((sum, line) => sum + line.length * 3, 0), [sewing]);
  room.current = Math.max(room.current, Math.ceil(wanted / 4096) * 4096);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  useEffect(() => {
    material.color.set(hex);
    invalidate();
  }, [material, hex, invalidate]);

  useLayoutEffect(() => {
    const mesh = ref.current;
    const from = stitches.current;
    if (!mesh || !from) return;
    let count = 0;
    for (const line of sewing) {
      const n = line.length;
      const at = new Float32Array(n * 3);
      const facing = new Float32Array(n * 3);
      line.forEach((index, k) => {
        from.getMatrixAt(index, matrix);
        here.setFromMatrixPosition(matrix).toArray(at, k * 3);
        out.setFromMatrixColumn(matrix, 2).normalize().toArray(facing, k * 3);
      });
      const path = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) {
        const w = Math.min(SMOOTH, k, n - 1 - k);
        let off = 0;
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let j = k - w; j <= k + w; j++) sum += at[j * 3 + c];
          path[k * 3 + c] = sum / (2 * w + 1);
          off += (path[k * 3 + c] - at[k * 3 + c]) * facing[k * 3 + c];
        }
        for (let c = 0; c < 3; c++) path[k * 3 + c] += (0.12 - off) * facing[k * 3 + c];
      }
      let along0 = LINK / 2;
      for (let k = 0; k + 1 < n; k++) {
        const length = along.set(path[k * 3 + 3] - path[k * 3], path[k * 3 + 4] - path[k * 3 + 1], path[k * 3 + 5] - path[k * 3 + 2]).length();
        if (length < 1e-6) continue;
        along.divideScalar(length);
        for (; along0 < length && count < room.current; along0 += LINK) {
          here.fromArray(path, k * 3).addScaledVector(along, along0);
          out.fromArray(facing, k * 3);
          out.addScaledVector(along, -out.dot(along)).normalize();
          side.crossVectors(out, along);
          matrix.makeBasis(along, side, out).scale(side.set(LINK * 1.25, WIDE, DEEP)).setPosition(here);
          mesh.setMatrixAt(count++, matrix);
        }
        along0 -= length;
      }
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [sewing, stitches, invalidate]);

  return <instancedMesh ref={ref} key={room.current} args={[geometry, material, room.current]} frustumCulled={false} />;
};

export default SewnLines;
