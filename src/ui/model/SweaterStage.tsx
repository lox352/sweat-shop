import { useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { cmPerUnit } from "../../constants";
import type { Tension } from "../../pattern/design";
import { isFabric } from "../../pattern/Stitch";
import type { SweaterStitches } from "../../pattern/knitted";
import { Palette, rgbOf, yarnFor } from "../../reading/palette";
import { type SoFar, isWorked } from "../../reading/places";
import type { Shape } from "../useShape";
import BodyMesh from "./BodyMesh";
import { chinOf } from "./framing";
import { place } from "./placed";
import { type View, front } from "./views";
import FrameModel, { OrbitLike } from "./FrameModel";
import StitchInstances from "./StitchInstances";

export interface SweaterStageProps {
  /** The knitting to draw: whose it is, and where it came from, is no business of the stage's. */
  knitting: SweaterStitches;
  palette: Palette;
  /** What is worked, shown in its wool: see reading/places. */
  soFar: SoFar;
  /**
   * Which of its stitches are worked, a 1 or a 0 each in the order they are
   * drawn, where that is not what `soFar` says of them: a sweater drawn for
   * its twin knitted from the bottom up (see reading/twins).
   */
  worked?: Float32Array;
  reducedMotion: boolean;
  /** Its tension, which is how big its stitches are. */
  tension: Pick<Tension, "stitchesPer10cm">;
  /** How its size is worn, and by whom: see ui/useShape. */
  shape: Shape;
  /** Whether whoever wears it is drawn. */
  showBody?: boolean;
  /** Which side of it is seen first, and again whenever another is asked for. */
  view?: View;
  /** What the camera is placed for, where that is more than this sweater: several, drawn to one scale. */
  frame?: [number, number, number][];
  /** What it is turned, moved and zoomed from, where that is not its own canvas: one surface over several stages, each doing the same with what happens on it. See SweaterComparison. */
  surface?: HTMLElement;
  /** Knitted the other way up from this knitting, which it is drawn as: every stitch turned over. See StitchInstances. */
  turned?: boolean;
}

export default function SweaterStage({ knitting: built, tension, shape: { worn, body }, showBody = true, view = front, palette, soFar, worked: given, reducedMotion, frame, surface, turned }: SweaterStageProps) {
  const controls = useRef<OrbitLike | null>(null);
  const { positions, extremes } = useMemo(() => place(built, tension, worn), [built, tension, worn]);
  // With whoever wears it, a little of their neck too.
  const seen = useMemo(() => (body ? [...extremes, chinOf(body)] : extremes), [extremes, body]);
  // In the order StitchInstances draws them, which the colours have to match.
  const drawn = useMemo(() => built.stitches.filter(isFabric), [built]);
  const colours = useMemo(() => {
    const out = new Float32Array(drawn.length * 3);
    drawn.forEach((stitch, index) => {
      const [r, g, b] = rgbOf(yarnFor(palette, stitch.slot).hex);
      out.set([r / 255, g / 255, b / 255], index * 3);
    });
    return out;
  }, [drawn, palette]);

  const worked = useMemo(
    () => (given && given.length === drawn.length ? given : new Float32Array(drawn.map((stitch) => (isWorked(soFar, stitch.id) ? 1 : 0)))),
    [given, drawn, soFar],
  );

  return (
    /*
     * Drawn on demand rather than sixty times a second: nothing here moves on
     * its own, so a frame is only worth drawing when someone turns it, when
     * the wool changes, or while a newly worked stitch fades in.
     */
    <Canvas
      frameloop="demand"
      camera={{ fov: 34 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
    >
      <FrameModel subject={positions} extremes={frame ?? seen} view={view} controls={controls} />
      <OrbitControls
        ref={controls as never}
        enableDamping={!reducedMotion}
        dampingFactor={0.08}
        rotateSpeed={0.65}
        zoomSpeed={0.7}
        domElement={surface}
        makeDefault
      />
      <StitchInstances
        stitches={built.stitches}
        rounds={built.knitting.rounds}
        positions={positions}
        cm={cmPerUnit(tension)}
        roundHeight={built.roundHeight}
        colours={colours}
        worked={worked}
        reducedMotion={reducedMotion}
        turned={turned}
      />
      {showBody && body && <BodyMesh body={body} knitting={built.knitting} positions={positions} />}
    </Canvas>
  );
}
