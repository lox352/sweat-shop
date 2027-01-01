import { useMemo, useRef, useState } from "react";
import type * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { cmPerUnit } from "../../constants";
import type { Body } from "../../body/body";
import type { SlotId, Tension } from "../../pattern/design";
import { isFabric } from "../../pattern/Stitch";
import type { SweaterStitches } from "../../pattern/knitted";
import { type Palette, type Pulse, rgbOf, yarnFor } from "../../reading/palette";
import { type SoFar, isWorked } from "../../reading/places";
import type { Shape } from "../useShape";
import type { BeadId } from "../../pattern/beads";
import Beads, { type Strung } from "./Beads";
import SewnLines from "./SewnLines";
import type { Sewing } from "../../reading/sewing";
import BodyMesh from "./BodyMesh";
import { neckOf } from "./framing";
import { place } from "./placed";
import FrameModel, { OrbitLike } from "./FrameModel";
import { type Look, useLook } from "./look";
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
  /** A wool to point out on it, once. */
  pulse?: Pulse;
  /** Given the way to look closely at the sweater shown, while one is; and told when there is none. */
  onLook?: (look: Look | undefined) => void;
  /** Its tension, which is how big its stitches are. */
  tension: Pick<Tension, "stitchesPer10cm">;
  /** How its size is worn, and by whom: see ui/useShape. */
  shape: Shape;
  /** What the camera is placed for, where that is more than this sweater: several, drawn to one scale. */
  frame?: [number, number, number][];
  /** What it is turned, moved and zoomed from, where that is not its own canvas: one surface over several stages, each doing the same with what happens on it. See SweaterComparison. */
  surface?: HTMLElement;
  /** Knitted the other way up from this knitting, which it is drawn as: every stitch turned over. See StitchInstances. */
  turned?: boolean;
  /**
   * Yarns to draw it in instead of its own, where something is being laid on
   * it (see globe/lay): each stitch's, in the order they are drawn, by its
   * number among `slots`. The stitches are where they were, so another set
   * costs their colours and no more. And the beads on it, where what is laid
   * has any, in place of its own.
   */
  dyed?: { yarns: Uint8Array; slots: SlotId[]; strung?: Strung };
  /** What is sewn on it, and in which of its yarns. */
  sewn?: { lines: Sewing; slot: SlotId };
}

/** A sweater as it is drawn: what it is, where its stitches are, and who is in it. */
interface Scene extends Pick<SweaterStageProps, "knitting" | "palette" | "soFar" | "worked" | "tension" | "turned" | "dyed" | "sewn"> {
  /** Which sweater it is, and which way up its stitches are: its wools and what is worked of it may change, and it is still that one. */
  key: string;
  positions: Float32Array;
  /** What the camera is placed for. */
  seen: [number, number, number][];
  body?: Body;
}

const keys = new WeakMap<Float32Array, number>();
let lastKey = 0;
const keyOf = (positions: Float32Array, turned: boolean | undefined): string => {
  if (!keys.has(positions)) keys.set(positions, ++lastKey);
  return `${keys.get(positions)}${turned ? " turned" : ""}`;
};

/** A sweater, and whoever is wearing it. */
const Dressed: React.FC<{ scene: Scene; hidden: boolean; onPlaced: () => void; reducedMotion: boolean; pulse?: Pulse; onLook?: SweaterStageProps["onLook"] }> = ({
  scene: { knitting: built, palette, soFar, worked: given, tension, turned, dyed, sewn, positions, body },
  hidden,
  onPlaced,
  reducedMotion,
  pulse,
  onLook,
}) => {
  // In the order StitchInstances draws them, which the colours have to match.
  const drawn = useMemo(() => built.stitches.filter(isFabric), [built]);
  const laid = dyed && dyed.yarns.length === drawn.length ? dyed : undefined;
  const slotAt = useRef<(index: number) => SlotId | undefined>(() => undefined);
  // The stitches with thread over them, which is what is seen there, and so the wool to be had by pointing at it.
  const under = useMemo(() => new Set(sewn?.lines.flat()), [sewn]);
  slotAt.current = (index) => (sewn && under.has(index) ? sewn.slot : laid ? laid.slots[laid.yarns[index]] : drawn[index]?.slot);
  const colours = useMemo(() => {
    const out = new Float32Array(drawn.length * 3);
    // Each yarn's colour, worked out once and not once a stitch.
    const wools = new Map<SlotId, [number, number, number]>();
    const woolOf = (slot: SlotId) => {
      let wool = wools.get(slot);
      if (!wool) {
        const [r, g, b] = rgbOf(yarnFor(palette, slot).hex);
        wools.set(slot, (wool = [r / 255, g / 255, b / 255]));
      }
      return wool;
    };
    drawn.forEach((stitch, index) => out.set(woolOf(laid ? laid.slots[laid.yarns[index]] : stitch.slot), index * 3));
    return out;
  }, [drawn, palette, laid]);

  const worked = useMemo(
    () => (given && given.length === drawn.length ? given : new Float32Array(drawn.map((stitch) => (isWorked(soFar, stitch.id) ? 1 : 0)))),
    [given, drawn, soFar],
  );

  const own = useMemo(() => {
    const strung: { at: number[]; beads: BeadId[] } = { at: [], beads: [] };
    drawn.forEach(({ bead }, index) => {
      if (!bead) return;
      strung.at.push(index);
      strung.beads.push(bead);
    });
    return strung;
  }, [drawn]);
  const strung = laid ? laid.strung : own;
  // They go on the stitches as they are placed: which way up those are drawn, or another shape for them, places them again.
  const [settled, setSettled] = useState(false);

  const stitchesRef = useRef<THREE.InstancedMesh>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  useLook({ slotAt, stitches: stitchesRef, body: bodyRef, hidden }, onLook);

  return (
    <group visible={!hidden}>
      <StitchInstances
        stitches={built.stitches}
        rounds={built.knitting.rounds}
        positions={positions}
        cm={cmPerUnit(tension)}
        roundHeight={built.roundHeight}
        colours={colours}
        worked={worked}
        reducedMotion={reducedMotion}
        pulse={pulse}
        turned={turned}
        onPlaced={() => {
          setSettled(true);
          onPlaced();
        }}
        mesh={stitchesRef}
      />
      {settled && strung && strung.at.length > 0 && <Beads strung={strung} worked={worked} stitches={stitchesRef} />}
      {settled && sewn && sewn.lines.length > 0 && <SewnLines sewing={sewn.lines} hex={yarnFor(palette, sewn.slot).hex} stitches={stitchesRef} pulse={pulse?.slots.includes(sewn.slot) ? pulse : undefined} reducedMotion={reducedMotion} />}
      {body && <BodyMesh body={body} knitting={built.knitting} positions={positions} mesh={bodyRef} />}
    </group>
  );
};

/**
 * A sweater in three dimensions, on whoever wears its size.
 *
 * Given another sweater, it goes on showing the one it has until every stitch
 * of the other is in its place, out of sight, and then shows that instead: so
 * going from one to another there is always a sweater to see. And it is seen
 * from the same place, unless somebody else is wearing it: see FrameModel.
 */
export default function SweaterStage({ knitting, tension, shape: { worn, body }, palette, soFar, worked, reducedMotion, pulse, onLook, frame, surface, turned, dyed, sewn }: SweaterStageProps) {
  const controls = useRef<OrbitLike | null>(null);
  const { positions, extremes } = useMemo(() => place(knitting, tension, worn), [knitting, tension, worn]);
  // With whoever wears it, a little of their neck too.
  const seen = useMemo(() => (body ? [...extremes, neckOf(body)] : extremes), [extremes, body]);
  const scene: Scene = useMemo(
    () => ({ key: keyOf(positions, turned), knitting, tension, palette, soFar, worked, turned, dyed, sewn, positions, seen, body }),
    [knitting, tension, palette, soFar, worked, turned, dyed, sewn, positions, seen, body],
  );
  const [shown, setShown] = useState(scene);
  /** The sweater to come that has every stitch in its place. */
  const [placed, setPlaced] = useState<string>();
  if (scene !== shown && (scene.key === shown.key || scene.key === placed)) setShown(scene);
  if (placed !== undefined && placed !== scene.key) setPlaced(undefined);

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
      {/* Several to one scale are each placed for them all, whoever is in them. */}
      <FrameModel subject={frame ? shown.positions : (shown.body ?? shown.positions)} extremes={frame ?? shown.seen} controls={controls} />
      <OrbitControls
        ref={controls as never}
        enableDamping={!reducedMotion}
        dampingFactor={0.08}
        rotateSpeed={0.65}
        zoomSpeed={0.7}
        domElement={surface}
        makeDefault
      />
      {(scene.key === shown.key ? [scene] : [shown, scene]).map((one) => (
        <Dressed key={one.key} scene={one} hidden={one.key !== shown.key} onPlaced={() => setPlaced(one.key)} reducedMotion={reducedMotion} pulse={pulse} onLook={onLook} />
      ))}
    </Canvas>
  );
}
