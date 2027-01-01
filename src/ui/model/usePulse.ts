import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Pulse } from "../../reading/palette";

/** How far what is pointed out has gone to another colour, 0 to 1, and which: a material's uniforms, set as it pulses. */
export interface Pulsing {
  pulse: { value: number };
  pulseTo: { value: THREE.Color };
}
export const pulseUniforms = (): Pulsing => ({ pulse: { value: 0 }, pulseTo: { value: new THREE.Color() } });

/** How long a wool pointed out takes to go to its other colour and back, in milliseconds, and how far it goes. */
const pulseTime = 620;
const pulseReach = 0.85;

/**
 * Points a wool out, once, each time there is another to be: takes a material
 * to the other colour and back, which costs a frame the setting of one
 * number. Which of what it draws goes there is the material's to know. One
 * pointed out before this was here has been seen.
 */
export const usePulse = (pulse: Pulse | undefined, pulsing: Pulsing, reducedMotion: boolean) => {
  const invalidate = useThree((state) => state.invalidate);
  const pointed = useRef(pulse);
  const pulsed = useRef<number | "due">();
  useEffect(() => {
    if (pulse) pulsing.pulseTo.value.set(pulse.to);
    if (pulse === pointed.current) return;
    pointed.current = pulse;
    pulsing.pulse.value = 0;
    pulsed.current = pulse && "due";
    invalidate();
  }, [pulse, pulsing, invalidate]);

  useFrame(() => {
    if (pulsed.current === undefined) return;
    // From the first frame drawn of it, however long that was in coming.
    if (pulsed.current === "due") pulsed.current = performance.now();
    const gone = (performance.now() - pulsed.current) / pulseTime;
    if (gone >= 1) pulsed.current = undefined;
    // Shown and put away, for somebody who would rather nothing moved.
    pulsing.pulse.value = gone >= 1 ? 0 : reducedMotion ? pulseReach : pulseReach * Math.sin(gone * Math.PI) ** 2;
    if (gone < 1) invalidate();
  });
};
