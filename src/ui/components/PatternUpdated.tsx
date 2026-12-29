import { useEffect, useState } from "react";
import { type Globe, kindOf } from "../../globe/kinds";
import type { Design, Placement, Shade, SizeAbout, Tension } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import { type RoundIndex, roundNames } from "../../reading/progress";
import { whenKnitting } from "../../library/knitting";
import { type Update, updateFor } from "../../library/editions/difference";
import { type Fitted, mayFit } from "../../library/fit";
import type { ProjectFit } from "../../projects/projects";
import type { Palette } from "../../reading/palette";
import { type Places, type Saved, type SoFar, carriedTo, savedOf } from "../../reading/places";
import Refit from "./Refit";

const rounds = (count: number) => `${count} round${count === 1 ? "" : "s"}`;

/**
 * A note on a project whose design's knitting has moved on since it was
 * started. It still knits what it was started on, and nothing is ever done
 * to what is knitted: what the update is to this knitter depends on where it
 * falls from their needles (see editions/difference), and the note says
 * which, and offers what can be had - nothing to decide, the update from
 * here, the update from a round ahead, or the rest worked out afresh.
 *
 * Its pieces knitted in an order of the knitter's own (see reading/places),
 * what falls behind them or ahead is what falls behind or ahead of every
 * piece; and the update is theirs only where each piece can be carried to
 * it, where it was.
 */
const PatternUpdated: React.FC<{
  sweater: Design;
  size: SizeAbout;
  knitted: SweaterStitches;
  index: RoundIndex;
  /** What is worked, and the piece in hand: see reading/places. */
  soFar: SoFar;
  /** Where each piece is: see reading/places. */
  places: Places;
  /** The knitter's own tension, where they have said, and where their knitting is fitted to it. */
  tension: Tension | undefined;
  fit: ProjectFit | undefined;
  /** The globe of the knitter's own its knitting has on it, if any: see projects' globeOf. */
  globe?: Globe;
  palette: Palette;
  /** The colourway as it would be on a sweater planned otherwise, and the wools that would add: see useColourway. */
  coloursOn: (placement: Placement | undefined) => { palette: Palette; added: Shade[] };
  /** Said by whoever published the update, where it puts right a mistake: see the editions manifest. */
  errata?: string;
  /** Told of an update that changes nothing ahead: nothing more to say of it. */
  onSeen: () => void;
  /**
   * Taking the update as published: every stitch knitted is the same in it.
   * Knitted in any order, with each piece's place on it: otherwise progress
   * stays where it is.
   */
  onSwitch: (placed?: Saved) => void;
  /** Taking the update from a round: the knitter's rounds to it, and the update's from there; with each piece's place on it, as onSwitch. */
  onJoin: (knitting: SweaterStitches, round: number, placed?: Saved) => void;
  /** Taking the rest worked out afresh from the updated pattern. */
  onFit: (fitted: Fitted) => void;
}> = ({ sweater, size, knitted, index, soFar, places, tension, fit, globe, palette, coloursOn, errata, onSeen, onSwitch, onJoin, onFit }) => {
  const [update, setUpdate] = useState<Update>();
  // The size's knitting now: what the update is taken as.
  const [now, setNow] = useState<SweaterStitches>();
  const { progress } = soFar;
  /*
   * Knitted in any order, each piece's place on other knitting, as the
   * project keeps it: where they can't be carried, undefined. In the
   * pattern's order, nothing to carry: progress stays where it is.
   */
  const carried = (to: SweaterStitches): Saved | undefined => {
    const placed = carriedTo(knitted, to, places);
    return placed && savedOf(to, placed);
  };

  useEffect(() => {
    let open = true;
    // The size's knitting now, the way up it is knitted; where it cannot be fetched, the note does without how the two differ.
    void whenKnitting(sweater, size.id, undefined, knitted.bottomUp).then((now) => {
      if (!open) return;
      const found = updateFor(knitted, now, soFar.runs ?? progress);
      // Knitted in any order, the update is not to be had where its pieces can't be carried to it, each where it was.
      const stays = soFar.runs && ((found.kind === "ahead" && !carried(now)) || (found.kind === "joined" && !carried(found.knitting)));
      setNow(now);
      // Knitting fitted to its knitter is not the pattern's to join an update to: only ever worked out again. Nor is knitting with a globe of
      // their own on it: the update has the design's, and would put that in its place. Nor is knitting from the bottom up,
      // which is the same sweater from the top down stitch for stitch, and an update's rounds joined to it would be no sweater's.
      setUpdate(((fit || globe) && found.kind !== "behind") || (knitted.bottomUp && found.kind === "joined") || stays ? { kind: "apart" } : found);
    }, () => undefined);
    return () => {
      open = false;
    };
    // Where the knitter is when the note is first shown: it does not change under them as they knit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sweater, size.id, knitted, fit, !!globe]);

  /*
   * Taken from where the knitting is now, which need not be where it was as
   * the note was first shown: knitted in any order, each piece carried to
   * the update from where it is, and where they can't be, the update is not
   * to be had after all.
   */
  const take = (to: SweaterStitches, then: (placed?: Saved) => void) => {
    if (!soFar.runs) return then();
    const placed = carried(to);
    if (placed) then(placed);
    else setUpdate({ kind: "apart" });
  };
  const switchTo = (to: SweaterStitches | undefined) => to && take(to, onSwitch);
  const joinAt = (knitting: SweaterStitches, round: number) => take(knitting, (placed) => onJoin(knitting, round, placed));

  const names = roundNames(index);
  const lead = errata ? "This pattern has been corrected since you started it." : "This pattern has been updated since you started it.";

  if (update?.kind === "behind") {
    // Which rounds they are is the update's doing only on the pattern's own knitting: with the knitter's tension or Earth, most differ and always did.
    const [first, last] = fit || globe ? [] : [update.changed[0], update.changed[update.changed.length - 1]];
    return (
      <aside className="pattern-updated" aria-label="This pattern has been updated">
        <p>
          <strong>{lead}</strong>{" "}
          {first && last
            ? `The change is in what you have already knitted, ${first === last ? names[first - 1] : `from ${names[first - 1]} to ${names[last - 1]}`}. `
            : ""}
          Nothing ahead of you changes, and your chart stays as you knitted it.
        </p>
        {errata && <p className="pattern-updated-errata">{errata}</p>}
        <p className="pattern-updated-actions">
          <button type="button" className="btn" onClick={onSeen}>
            Understood
          </button>
        </p>
      </aside>
    );
  }

  return (
    <aside className="pattern-updated" aria-label="This pattern has been updated">
      <p>
        <strong>{lead}</strong> You are still knitting the version you started, and nothing you have knitted is ever changed.
      </p>
      {errata && <p className="pattern-updated-errata">{errata}</p>}
      {update?.kind === "ahead" && (
        <>
          <p>
            Everything you have knitted is the same in the update. {rounds(update.changed.length)} ahead of you {update.changed.length === 1 ? "is" : "are"}{" "}
            different.
          </p>
          <p className="pattern-updated-actions">
            <button type="button" className="btn btn-primary" onClick={() => switchTo(now)}>
              Update from here
            </button>
          </p>
        </>
      )}
      {update?.kind === "joined" && (
        <>
          <p>
            The update differs from what you have knitted, and is the same pattern again at <strong>{names[update.round - 1]}</strong>. Your rounds to the
            end of that one stay as they are, and the update is knitted from there: {rounds(update.changed.length)} ahead of you{" "}
            {update.changed.length === 1 ? "is" : "are"} different.
          </p>
          <p className="pattern-updated-actions">
            <button type="button" className="btn btn-primary" onClick={() => joinAt(update.knitting, update.round)}>
              Update from the end of {names[update.round - 1]}
            </button>
          </p>
        </>
      )}
      {update?.kind === "apart" && globe && (
        <p>The update has the design's own {kindOf(globe).inLine} on it, so it can't be joined to your knitting, which has yours. You knit on as you were.</p>
      )}
      {update?.kind === "apart" &&
        !globe &&
        // Recalculated from the stitches on the needles of the one piece knitted so far: knitted in any order, there is more than one.
        (!soFar.runs && mayFit(sweater, knitted, progress) ? (
          <Refit
            sweater={sweater}
            size={size}
            knitted={knitted}
            progress={progress}
            tension={tension ?? { stitchesPer10cm: size.stitchesPer10cm, roundsPer10cm: size.roundsPer10cm }}
            fit={undefined}
            palette={palette}
            coloursOn={coloursOn}
            roundNames={names}
            title="Recalculate the rest from the updated pattern"
            lead={
              fit
                ? "The rest of your pattern was recalculated for your tension from the pattern as it was. It can be recalculated from the pattern as it is now."
                : "The update is on other stitch counts from where you are on, so it can't be joined to your knitting as it is. The rest can be recalculated from the updated pattern, for the stitches on your needles."
            }
            onTake={onFit}
            onGoBack={() => undefined}
          />
        ) : soFar.runs ? (
          <p>The update can't be joined to your knitting with each piece where it is. You knit on as you were.</p>
        ) : (
          <p>The update is on other stitch counts from where you are on, so it can't be joined to your knitting. You knit on as you were.</p>
        ))}
    </aside>
  );
};

export default PatternUpdated;
