import { useEffect } from "react";
import type { RefObject } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { SlotId } from "../../pattern/design";
import { stitchMet } from "./met";

/** The sweater on the stage looked at closely. Places on it are the stage's own pixels, from its top left. */
export interface Look {
  /** The yarn of the stitch seen at a place; or nothing, where there is no sweater there to see. */
  yarnAt: (x: number, y: number) => SlotId | undefined;
  /** Draws what is about a place, so many of the stage's pixels across, on a square canvas: drawn at that size, not blown up. */
  closeUp: (canvas: HTMLCanvasElement, x: number, y: number, across: number) => void;
}

/**
 * Gives whoever shows the stage a way to look closely at the sweater on it,
 * while there is one: see Look.
 */
export const useLook = (
  { slotAt, stitches, body, hidden }: { /** The yarn of each stitch, in the order they are drawn. */ slotAt: RefObject<(index: number) => SlotId | undefined>; stitches: RefObject<THREE.InstancedMesh>; body: RefObject<THREE.Mesh>; hidden: boolean },
  onLook: ((look: Look | undefined) => void) | undefined,
) => {
  const get = useThree((state) => state.get);

  useEffect(() => {
    if (!onLook || hidden) return;
    const sight = new THREE.Raycaster();
    onLook({
      yarnAt: (x, y) => {
        const { camera, size } = get();
        const mesh = stitches.current;
        if (!mesh) return undefined;
        sight.setFromCamera(new THREE.Vector2((x / size.width) * 2 - 1, 1 - (y / size.height) * 2), camera);
        const { origin, direction } = sight.ray;
        const met = stitchMet(mesh.instanceMatrix.array, mesh.count, origin.toArray(), direction.toArray());
        // Behind a hand or an arm it is not seen.
        const skin = met && body.current ? sight.intersectObject(body.current, false)[0]?.distance : undefined;
        return met && !(skin !== undefined && skin < met.distance) ? slotAt.current?.(met.index) : undefined;
      },
      closeUp: (canvas, x, y, across) => {
        const { gl, scene, camera, size } = get();
        const context = canvas.getContext("2d");
        if (!context || !(camera instanceof THREE.PerspectiveCamera)) return;
        const side = canvas.width;
        const units = side / gl.getPixelRatio();
        // Drawn in the stage's own corner and copied from there, and the stage then drawn over it: all before any of it is shown.
        camera.setViewOffset(size.width, size.height, x - across / 2, y - across / 2, across, across);
        gl.setViewport(0, 0, units, units);
        gl.setScissor(0, 0, units, units);
        gl.setScissorTest(true);
        gl.render(scene, camera);
        context.clearRect(0, 0, side, side);
        context.drawImage(gl.domElement, 0, gl.domElement.height - side, side, side, 0, 0, side, side);
        camera.clearViewOffset();
        gl.setScissorTest(false);
        gl.setViewport(0, 0, size.width, size.height);
        gl.render(scene, camera);
      },
    });
    return () => onLook(undefined);
  }, [onLook, hidden, slotAt, stitches, body, get]);
};
