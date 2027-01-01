import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Colourway, Design, SlotId } from "../../pattern/design";
import { viewChart } from "../../reading/counted";
import { ballsOf, keyOf, ownBalls, paletteOf, pulseOf, yarnFor, type Overrides, type Palette, type Pulse } from "../../reading/palette";
import type { useKnitted } from "../useSweater";
import Chart from "../chart/Chart";
import { upTo } from "../../reading/places";
import { woolName } from "../../reading/wools";
import Shades, { type Chosen } from "./Shades";
import type { Zoom } from "./ShadeCard";
import Sheet from "./ui/Sheet";
import Button from "./ui/Button";
import { StageSlot } from "./ui/stage-slot";
import "./Customise.css";

/** Nothing knitted: every stitch in its wool. */
const notBegun = upTo(0);

/** How the jumper on the stage is shown while its wools are being changed: see SweaterModel and StageLayout. */
export interface Showing {
  /** Its wools, the one being changed in the shade being tried where one is; and that one pointed out, as it is picked. */
  palette: Palette;
  pulse: Pulse;
  /** Told the yarn picked on it; not to be picked on, while the chart is. */
  onPick?: (slot: SlotId) => void;
  /** Where it is on the stage, with what this draws there. */
  jumper: "stays" | "small";
}

/** A change that can be taken back: the yarns it was made to, and what each was before. */
type Change = [slot: SlotId, was: Chosen | undefined][];

/**
 * A colourway made the knitter's own, a wool at a time, with the jumper over
 * it on its stage: in a card up from the foot of the page it was opened from.
 *
 * One wool is always the one being changed. Another is picked where it is
 * knitted, on the jumper - tapped, or found stitch by stitch with the glass
 * that lies there (see Glass) - or from the strip of them all. It pulses once
 * on the jumper, so that where it is knitted is seen, and the rest are left
 * as they are to be matched to. Under the strip are the shades to change it
 * to (see Shades): one tapped is in the jumper at once, and can be taken back.
 *
 * Where the jumper will not do, there is the chart: the whole of it, from the
 * neck, since it is for finding a wool and not for knitting from, and the
 * yoke is where nearly every wool is. It takes the stage, and the jumper is
 * small in the corner of it, to go back to.
 *
 * A ball of wool does every yarn of the design it is put in, so changing it
 * changes them together. Which yarns go together is settled as this opens: a
 * wool changed to one that another is in already is still a wool of its own
 * here, and can be changed again without the other.
 *
 * What is changed is the page's to keep - the design's, before a project
 * exists, or the project's - and Done goes back to it.
 */
const Customise: React.FC<{
  sweater: Design;
  built: ReturnType<typeof useKnitted>;
  /** The base: the colourway started from, with its trim. */
  colourway: Colourway;
  overrides: Overrides;
  /** Metres of each slot the size knits up: see reading/yardage. */
  metres: Record<string, number>;
  onChange: (slots: SlotId[], chosen: Chosen | undefined) => void;
  /** Every wool back to the base's. */
  onReset: () => void;
  onDone: () => void;
  /** The ball it opens on, by the yarns it does, where one was chosen from a list of them. */
  first?: SlotId[];
  /** Told how to show the jumper while this is up, and that there is nothing to show once it is not. */
  onShow: (showing: Showing | undefined) => void;
}> = ({ sweater, built, colourway, overrides, metres, onChange, onReset, onDone, first, onShow }) => {
  // Only the wool this size knits: a smaller size leaves the last bands' colours out.
  const wooled = (some: Record<string, number>) => ballsOf(colourway, some, overrides).filter((ball) => ball.metres > 0).map((ball) => ball.slots);
  const [together, setTogether] = useState(() => wooled(metres));
  // And what is only known of once it is open: what a sky's lines are sewn in, worked out after the page is there.
  const listed = new Set(together.flat());
  const late = wooled(Object.fromEntries(Object.entries(metres).filter(([slot]) => !listed.has(slot)))).map((slots) => slots.filter((slot) => !listed.has(slot)));
  if (late.length > 0) setTogether([...together, ...late]);
  /** The yarn picked, for the wool it is of; and how many have been, so that the same one picked again is pointed out again, and its shade gone back to. */
  const [picked, setPicked] = useState<{ slot: SlotId; time: number }>({ slot: first?.[0] ?? together[0][0], time: 0 });
  /** The shade a finger is passing over, in that wool's place. */
  const [tried, setTried] = useState<Chosen>();
  const [changes, setChanges] = useState<Change[]>([]);
  /** How near the shades are looked at: near enough to tap, to begin with, and then however the last wool's were. */
  const [zoom, setZoom] = useState<Zoom>("near");

  const kept = useMemo(() => paletteOf(colourway, overrides), [colourway, overrides]);
  // Those that went together, each its own again where the pattern's own wools, put back, are not one.
  const wools = useMemo(() => together.flatMap((slots) => keyOf(slots, kept)), [together, kept]);
  const current = wools.find((wool) => wool.slots.includes(picked.slot)) ?? wools[0];
  const slots = current.slots;
  const palette = useMemo(
    () => (tried ? paletteOf(colourway, { ...overrides, ...Object.fromEntries(slots.map((slot) => [slot, tried])) }) : kept),
    [colourway, overrides, kept, tried, slots],
  );

  const pick = useCallback((slot: SlotId) => {
    setTried(undefined);
    setPicked(({ time }) => ({ slot, time: time + 1 }));
  }, []);
  /** Makes a change that can be taken back. */
  const change = (to: SlotId[], make: () => void) => {
    setChanges((made) => [...made, to.map((slot): Change[number] => [slot, overrides[slot]])]);
    make();
  };
  /** Puts back the pattern's wools, and goes to the shade that leaves this one in. */
  const putBack = (to: SlotId[], make: () => void) => {
    change(to, make);
    pick(picked.slot);
  };
  const take = (chosen: Chosen) => {
    setTried(undefined);
    if (chosen.wool !== undefined && chosen.wool === current.yarn.wool) return;
    change(slots, () => onChange(slots, chosen));
  };
  const takeBack = () => {
    const last = changes[changes.length - 1];
    setChanges(changes.slice(0, -1));
    // Together those that were alike, so that a jumper being kept is not written once for every yarn.
    const alike = new Map<string, { slots: SlotId[]; was: Chosen | undefined }>();
    for (const [slot, was] of last) {
      const key = JSON.stringify(was ?? null);
      if (!alike.has(key)) alike.set(key, { slots: [], was });
      alike.get(key)!.slots.push(slot);
    }
    alike.forEach(({ slots: some, was }) => onChange(some, was));
    pick(last[0][0]);
  };

  // Pointed out as it is picked, in the wool it is in then: and not again for each shade it is changed to.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pulse = useMemo(() => pulseOf(kept, slots), [picked]);
  const [charted, setCharted] = useState(false);
  useEffect(() => {
    onShow({ palette, pulse, onPick: charted ? undefined : pick, jumper: charted ? "small" : "stays" });
  }, [palette, pulse, charted, pick, onShow]);
  useEffect(() => () => onShow(undefined), [onShow]);

  // The wool picked, in sight in the strip.
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = strip.current;
    const chip = box?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (box && chip) box.scrollLeft = chip.offsetLeft - (box.clientWidth - chip.offsetWidth) / 2;
  }, [picked]);

  const over = useContext(StageSlot);
  const own = ownBalls(colourway, overrides);
  return (
    <>
      {over &&
        createPortal(
          charted ? (
            <PickChart sweater={sweater} built={built} palette={palette} picked={picked.slot} slots={slots} onPick={pick} onClose={() => setCharted(false)} />
          ) : (
            <Button className="customise-to-chart" onClick={() => setCharted(true)}>
              Chart
            </Button>
          ),
          over,
        )}
      <Sheet full bare title="Customise the colours" className="customise" onClose={onDone}>
        <Shades
          of={picked.time}
          given={yarnFor(paletteOf(colourway), slots[0])}
          current={current.yarn}
          tried={tried}
          onTry={setTried}
          onTake={take}
          suggest={colourway.wool}
          zoom={zoom}
          onZoom={setZoom}
          lead={
            <div className="customise-strip" ref={strip} role="group" aria-label="Your wools">
              {wools.map((wool) => {
                // While a shade is being tried, it is on its wool here too.
                const yarn = yarnFor(palette, wool.slots[0]);
                return (
                  <button
                    key={wool.slots.join()}
                    type="button"
                    className="customise-wool"
                    style={{ background: yarn.hex }}
                    aria-label={woolName(wool.yarn)}
                    aria-pressed={wool === current}
                    title={wool.yarn.name}
                    onClick={() => pick(wool.slots[0])}
                  />
                );
              })}
            </div>
          }
          back={
            own > 0 && (
              <div className="customise-back">
                {slots.some((slot) => overrides[slot]) && (
                  <Button variant="quiet" onClick={() => putBack(slots, () => onChange(slots, undefined))}>
                    Back to the pattern's wool
                  </Button>
                )}
                <Button variant="quiet" onClick={() => putBack(Object.keys(overrides), onReset)}>
                  Every wool back to {colourway.name}
                </Button>
              </div>
            )
          }
          action={
            <>
              {changes.length > 0 && (
                <button type="button" className="customise-undo" aria-label="Take back the last change" onClick={takeBack}>
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M8 4L4 8l4 4M4 8h9a5 5 0 010 10H8" />
                  </svg>
                </button>
              )}
              <Button variant="primary" onClick={onDone}>
                Done
              </Button>
            </>
          }
        />
      </Sheet>
    </>
  );
};

/** The chart on the stage, to find a wool on by its stitch; and over the jumper, small in the corner, the way back to it. */
const PickChart: React.FC<{
  sweater: Design;
  built: ReturnType<typeof useKnitted>;
  palette: Palette;
  /** The yarn picked, and those of the same wool. */
  picked: SlotId;
  slots: SlotId[];
  onPick: (slot: SlotId) => void;
  onClose: () => void;
}> = ({ sweater, built, palette, picked, slots, onPick, onClose }) => {
  const { stitches, view: counted, views, holdRegions } = built;
  // The chart from the neck: the first of the finished pattern's views.
  const view = useMemo(() => views.find((one) => !one.stageOf), [views]);
  const chart = useMemo(() => (view ? viewChart(built, counted, view) : { layout: counted.layout, markers: counted.markers }), [built, counted, view]);
  const cells = chart.layout?.cells;
  /*
   * It opens on the wool picked, where that is first knitted, and goes to
   * another picked by its name, from the strip: most are nowhere near where
   * it is. One picked by its stitch, here, is under the finger already, and
   * the chart stays where it is.
   */
  const tapped = useRef<SlotId>();
  const [finding, setFinding] = useState(slots);
  useEffect(() => {
    if (tapped.current !== picked) setFinding(slots);
    tapped.current = undefined;
    // The yarns of a wool are told again with every colour it is changed to: only another picked is gone to.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked]);
  const found = useMemo(() => {
    const some = new Set<string>(finding);
    return cells && stitches.find((stitch) => some.has(stitch.slot) && cells.has(stitch.id))?.id;
  }, [finding, cells, stitches]);

  return (
    <>
      <div className="customise-chart chart-fills">
        <section className="chart-page" data-view={view?.id}>
          <Chart
            stitches={stitches}
            rounds={counted.rounds}
            layout={chart.layout}
            markers={chart.markers}
            palette={palette}
            // A chart draws what is knitted faded, as done with: here nothing is, so every stitch is in its wool.
            soFar={notBegun}
            follow
            showAt={found}
            // Up the window a way, so the rounds either side of it are seen too.
            followAt={0.4}
            onPick={(id) => {
              const slot = stitches[id]?.slot;
              if (slot === undefined) return;
              tapped.current = slot;
              onPick(slot);
            }}
            stitchNotes={sweater.stitchNotes}
            pieces={sweater.pieces}
            kinds={counted.kinds}
            roundPieces={counted.pieces}
            holdRegions={holdRegions}
          />
        </section>
      </div>
      <button type="button" className="customise-to-jumper" aria-label="Back to the jumper" onClick={onClose} />
    </>
  );
};

export default Customise;
