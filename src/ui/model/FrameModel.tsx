import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/** The bit of OrbitControls this needs, without depending on drei's types. */
export interface OrbitLike {
  target: THREE.Vector3;
  update: () => void;
}

interface FrameModelProps {
  /** Who, or what, is being looked at: the camera is placed once for it, whatever they are seen in after. */
  subject: unknown;
  /** The stitches at the edges of the silhouette: see framing.ts. */
  extremes: [number, number, number][];
  controls: React.MutableRefObject<OrbitLike | null>;
}

const centre = new THREE.Vector3();
const projected = new THREE.Vector3();
/** Where it is looked at from, in degrees: its front, a little to one side, so that it reads as round; and a little above level, so that a yoke is seen to go round the neck. */
const turn = -16;
const above = 9;
const degrees = Math.PI / 180;
const direction = new THREE.Vector3(Math.sin(turn * degrees) * Math.cos(above * degrees), Math.sin(above * degrees), Math.cos(turn * degrees) * Math.cos(above * degrees));

/**
 * How much of the frame the silhouette should fill, measured from its middle,
 * where 1 reaches the edge.
 */
const fillFraction = 0.96;

/**
 * Places the camera once for what it is looking at, from where the sweater's
 * extremes are, and then leaves it alone - the hat site learned that a camera
 * that reframes itself fights whoever is turning the model. Nothing moves it
 * afterwards except the person using it: another sweater on the same person
 * is seen from where the last one was, so that what differs is the sweater.
 * Only somebody else to look at places it again. Another size of frame fits
 * them to that, seen from the side they were and as much closer in.
 *
 * The fit is iterated rather than calculated: the camera looks down at the
 * sweater a little, and in perspective the nearer parts are larger, so
 * aiming at the middle of the extremes does not put them in the middle of
 * the frame, and their size there depends on where it is aimed. Each pass
 * steps back or in by how far the silhouette over- or under-fills the frame,
 * and moves the aim by how far off centre it lands.
 */
const FrameModel: React.FC<FrameModelProps> = ({ subject, extremes, controls }) => {
  const camera = useThree((state) => state.camera);
  const viewport = useThree((state) => state.size);
  /** What it was last placed for, and where: what was aimed at, and from how far. */
  const framed = useRef<{ subject: unknown; width: number; height: number; aim: THREE.Vector3; distance: number }>();

  useEffect(() => {
    if (extremes.length === 0) return;
    const was = framed.current;
    if (was && was.subject === subject && was.width === viewport.width && was.height === viewport.height) return;

    const perspective = camera as THREE.PerspectiveCamera;
    const orbit = controls.current;
    // The same person in another frame: where whoever is turning them had got to.
    const kept = was && was.subject === subject && orbit ? { was, target: orbit.target.clone(), offset: perspective.position.clone().sub(orbit.target) } : undefined;
    const points = extremes.map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const box = new THREE.Box3().setFromPoints(points);
    const aim = box.getCenter(new THREE.Vector3());

    /** Aims at `aim` from `distance` away; reports how far the silhouette reaches, and where its middle lands. */
    const placeAt = (distance: number) => {
      centre.copy(aim);
      perspective.position.copy(centre).addScaledVector(direction, distance);
      perspective.lookAt(centre);
      perspective.near = Math.max(distance / 100, 0.1);
      perspective.far = distance * 8;
      perspective.updateProjectionMatrix();
      perspective.updateMatrixWorld();
      let [top, bottom, left, right] = [-Infinity, Infinity, Infinity, -Infinity];
      for (const point of points) {
        projected.copy(point).project(perspective);
        top = Math.max(top, projected.y);
        bottom = Math.min(bottom, projected.y);
        left = Math.min(left, projected.x);
        right = Math.max(right, projected.x);
      }
      return {
        reach: Math.max((top - bottom) / 2, (right - left) / 2),
        middle: [(left + right) / 2, (top + bottom) / 2] as const,
      };
    };

    const fov = (perspective.fov * Math.PI) / 180;
    const radius = box.getSize(new THREE.Vector3()).length() / 2;
    let distance = radius / Math.sin(fov / 2);
    const right = new THREE.Vector3();
    const upward = new THREE.Vector3();
    for (let pass = 0; pass < 8; pass++) {
      const { reach, middle } = placeAt(distance);
      if (reach <= 0) break;
      if (Math.abs(reach - fillFraction) < 0.01 && Math.hypot(...middle) < 0.01) break;
      // Clip space is two units across; at the aim point that is this far in the world.
      const halfHeight = distance * Math.tan(fov / 2);
      right.setFromMatrixColumn(perspective.matrixWorld, 0);
      upward.setFromMatrixColumn(perspective.matrixWorld, 1);
      aim.addScaledVector(right, middle[0] * halfHeight * perspective.aspect);
      aim.addScaledVector(upward, middle[1] * halfHeight);
      distance *= reach / fillFraction;
    }
    placeAt(distance);
    framed.current = { subject, width: viewport.width, height: viewport.height, aim: centre.clone(), distance };

    if (!orbit) return;
    orbit.target.copy(centre);
    if (kept) {
      const scale = distance / kept.was.distance;
      orbit.target.addScaledVector(kept.target.sub(kept.was.aim), scale);
      perspective.position.copy(orbit.target).addScaledVector(kept.offset, scale);
    }
    orbit.update();
  }, [subject, extremes, camera, controls, viewport.width, viewport.height]);

  return null;
};

export default FrameModel;
