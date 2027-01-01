import React, { useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { choicesOf, familyOf, madeWith, sweaterById } from "../../library/catalogue";
import type { SizeAbout, SlotId, Tension } from "../../pattern/design";
import { defaultSize, yokeRounds } from "../../reading/counted";
import { useKnitted, useKnitting } from "../useSweater";
import { useFits } from "../useFits";
import { useColourway } from "../useColourway";
import { currentEdition, knitsUp } from "../../library/editions";
import { decodeEdition } from "../../library/editions/format";
import type { Fitted } from "../../library/fit";
import { type Way, nearestFirst } from "../../library/fits";
import { sameTension, yarnPerStitch } from "../../reading/tension";
import { ballsOf, colourwayLabel, ownCarried, paletteOf, trimmed, woolsAdded, yarnFor, type Overrides } from "../../reading/palette";
import { totals } from "../../reading/progress";
import { upTo } from "../../reading/places";
import { crowdedOf, metresFor } from "../../reading/yardage";
import { type Step, chartPath, keepKnitting, startProject } from "../../projects/projects";
import { beadsIn } from "../../pattern/beads";
import { type Globe, kinds } from "../../globe/kinds";
import { mapsToHand } from "../../library/maps";
import { fetchLaying, useLaying } from "../globe/useLaying";
import { sewnIn } from "../globe/useEmbroidered";
import { useLaid } from "../globe/useLaid";
import { useTurning, useWhenAsked } from "../globe/useTurning";
import PageLayout from "./ui/PageLayout";
import StageLayout from "./ui/StageLayout";
import type { PageGroup } from "./ui/Pages";
import Button from "./ui/Button";
import Customise, { type Showing } from "./Customise";
import { type Chosen } from "./Shades";
import { ColourwayGrid } from "./ColourwayChoice";
import { ColoursAdjust, TrimSheet } from "./ColoursAdjust";
import { useColourwayChoice } from "../useColourwayChoice";
import { useTabAddress } from "../useTabAddress";
import OptionCard from "./OptionCard";
import SweaterModel, { type SweaterModelProps } from "./SweaterModel";
import TensionSheet from "./TensionSheet";
import { Schematic } from "./Schematic";
import { Measurements } from "./Measurements";
import { yokePicture } from "./bodyPicture";
import "./Sweater.css";

/**
 * One design: the jumper itself, kept on screen, and under it, a page at a
 * time, what it is, then what there is to choose - a size, with the tension
 * it is to be knitted at, and its colours - and at the end of them what was
 * chosen and the one way to start knitting it. See StageLayout and Pages.
 *
 * Every size of a sweater is different knitting - its own cast-on, its own
 * increases, its own divide - so changing size rebuilds the knitting, where
 * changing colourway only recolours it.
 *
 * And so is a size at another tension. The pattern's own is said under the
 * sizes; a knitter whose swatch measures otherwise changes it, in a card up
 * from the foot (see TensionSheet), and has the pattern recalculated for
 * theirs where the design can (see Design.fitting). It is worked out under a
 * bar, and then the page is that pattern's: the jumper on the
 * stage, the size laid flat and its measurements, the colours and the wool
 * they take, and what Start knitting starts. Then every other choice there
 * is on the page - the sizes, the ways up, the family's other designs - is
 * worked out for that tension behind it, and can be made once it is: so a
 * choice goes from one recalculated pattern to another, and never by way of
 * the pattern as written (see useFits). A choice the design can't be laid out
 * for at that tension - a child's size, at a tension of few stitches - is
 * ruled out by itself, its card saying so; the tension stands for the rest.
 *
 * And every size can be knitted either way up: from the top down, as it is
 * designed, or from the bottom up, the same sweater turned over (see
 * compiler/engine/bottom-up) - each sleeve from its cuff and the body from
 * its hem, joined for the yoke. Chosen under the sizes, as the size is. It is
 * pictured either way as it is worn, in the same shape and the same colours,
 * but with its stitches pointing the way they were knitted: from the bottom
 * up, each V points down to the cuff or the hem (see SweaterModel).
 *
 * And a design that is one of a family - one jumper made different ways, with
 * a raglan yoke or a round one, say - offers each of the family's options
 * there too, as it offers the way up (see pattern/design's Family). Another
 * choice is another of the family's designs: the page becomes that one's, at
 * its own address, and stays where it is, with everything chosen so far.
 */
/** The two ways up a sweater is knitted, as the size page offers them. */
const constructions = [
  { id: "down", up: false, label: "Top down", about: "From the neck, the yoke first" },
  { id: "up", up: true, label: "Bottom up", about: "From the cuffs and hem, the yoke last" },
] as const;

const Sweater: React.FC = () => {
  const { sweaterId } = useParams();
  const sweater = sweaterId ? sweaterById(sweaterId) : undefined;
  if (!sweater) {
    return (
      <PageLayout title="Not a design we know">
        <p>
          <Link to="/">Back to the designs</Link>
        </p>
      </PageLayout>
    );
  }
  // One page for a family's designs, which goes from one to another keeping what was chosen: see SweaterPage's makeAs.
  return <SweaterPage key={familyOf(sweater.id)?.id ?? sweater.id} sweaterId={sweater.id} />;
};

const tabs = ["about", "size", "earth", "sky", "colours", "start"] as const;

const SweaterPage: React.FC<{ sweaterId: string }> = ({ sweaterId }) => {
  const sweater = sweaterById(sweaterId)!;
  const family = familyOf(sweaterId);
  /** This design's choice of each of its family's options. */
  const chose = family ? choicesOf(family, sweaterId) : {};
  /*
   * Another of the family's designs chosen, until the page is that one's: it
   * is gone to once its knitting is to hand (see makeAs), and meanwhile the
   * page is still wholly this one's. Its choices are what is chosen, and
   * what another choice is made on.
   */
  const [goingTo, setGoingTo] = useState<string>();
  const switching = goingTo !== undefined && goingTo !== sweaterId;
  const choices = family && switching ? choicesOf(family, goingTo) : chose;
  const navigate = useNavigate();
  const { search } = useLocation();
  const [params] = useSearchParams();
  const requested = params.get("size");
  /*
   * The size chosen, and the way up: from the bottom up, or as designed, from
   * the top down. Each is shown chosen at once, and the page comes to be of
   * it once its knitting is to hand: until then it is wholly as it was, and
   * nothing is started (see arriving).
   */
  const [sizeChosen, chooseSize] = useState(
    (requested && sweater.sizes.some((size) => size.id === requested) ? requested : undefined) ??
      defaultSize(sweater).id,
  );
  const [upChosen, chooseUp] = useState(params.get("knit") === "up");
  const sizeId = useDeferredValue(sizeChosen);
  const wantsUp = useDeferredValue(upChosen);
  /** What is chosen is not yet what the page is of, so not what would be started. */
  const arriving = switching || sizeChosen !== sizeId || upChosen !== wantsUp;
  // Every size published is knitted either way up (see library/editions): one not frozen yet, as a dev server shows it, only as designed.
  const upKnown = knitsUp(sweater.id, sizeId);
  const up = wantsUp && upKnown;
  // The tab shown is kept in the address: see useTabAddress. An address from when the tension had a tab of its own is given the page it is now chosen on, with the size.
  const { first, firstPage, onShown, pager, go, keepingTab } = useTabAddress(tabs, { tension: ["size", "choose"] });

  const [colourwayId, setColourwayId] = useState(sweater.colourways[0].id);
  const [trim, setTrim] = useState<string>();
  /*
   * The wool a knitter has chosen for themselves, over the colourway they
   * started from. Starting again from another of the design's clears it.
   */
  const [own, setOwn] = useState<Overrides>({});
  const size = sweater.sizes.find((s) => s.id === sizeId) ?? sweater.sizes[0];
  /** The knitter's own tension, where they have given one that is not the pattern's: see TensionSheet. */
  const [given, setGiven] = useState<Tension>();
  const tension = given && !sameTension(size, given) ? given : undefined;
  /*
   * The pattern recalculated for that tension, worked out on the device as
   * soon as it is given, and after it every other way the page offers of
   * making the sweater, those nearest what is chosen first: see useFits. A
   * design that can't be recalculated is not, and nor is a size whose own
   * tension it is: they are as written.
   */
  const wayTo = (design: string, sizeOf: string, bottomUp: boolean): Way => ({ design, sizeId: sizeOf, bottomUp: bottomUp && knitsUp(design, sizeOf) });
  const way = wayTo(sweater.id, size.id, up);
  const aim = switching ? goingTo : sweater.id;
  const ways = useMemo(() => {
    if (!given) return [];
    const all = (family?.designs ?? [{ id: sweaterId }]).flatMap(({ id }) => {
      const design = sweaterById(id);
      if (!design?.fitting) return [];
      return design.sizes
        .filter((one) => !sameTension(one, given))
        .flatMap((one) => [false, true].filter((bottomUp) => !bottomUp || knitsUp(id, one.id)).map((bottomUp) => ({ design: id, sizeId: one.id, bottomUp })));
    });
    const chosen = family ? choicesOf(family, aim) : {};
    const apart = (id: string) => (family ? family.options.filter((option) => choicesOf(family, id)[option.id] !== chosen[option.id]).length : 0);
    return nearestFirst(all, { design: aim, sizeId: size.id, bottomUp: up }, sweater.sizes.map((one) => one.id), apart);
  }, [given, family, sweaterId, sweater, aim, size.id, up]);
  const fitOf = useFits(ways, sweater.fitting ? given : undefined);
  const isWay = (a: Way, b: Way) => a.design === b.design && a.sizeId === b.sizeId && a.bottomUp === b.bottomUp;
  /** The choices still to be worked out: until one is, there is nothing of it to show. */
  const toCome = ways.filter((one) => ["waiting", "working"].includes(fitOf(one).at));
  const coming = (to: Way) => toCome.some((one) => isWay(one, to));
  const left = toCome.length;
  /** Why a choice can't be made, where it is the knitter's tension that rules it out: that choice and no other. */
  const cannot = (to: Way) => (tension && fitOf(to).at === "failed" ? "Not at your tension" : undefined);
  const answer = tension && sweater.fitting ? fitOf(way) : undefined;
  const working = answer?.at === "waiting" || answer?.at === "working";
  const soFar = answer?.at === "working" ? answer.fraction : 0;
  /** The pattern recalculated, once it is: what is started, and what the card says the changes of. */
  const fitted = answer?.at === "shown" ? answer.fitted : undefined;
  /*
   * And what the page is of: that, or while it is being worked out for
   * another tension, the one it was of: it goes from the one to the other,
   * and not back to the pattern as written between. Where it was of the
   * pattern as written, it is still.
   */
  const [lastShown, setLastShown] = useState<{ way: Way; fitted: Fitted }>();
  if (!working && lastShown?.fitted !== fitted) setLastShown(fitted && { way, fitted });
  const pageOf = fitted ?? (working && lastShown && isWay(lastShown.way, way) ? lastShown.fitted : undefined);
  const remade = useMemo(() => {
    if (!pageOf) return undefined;
    // Knitted from the bottom up, it is drawn as the sweater it was turned over from: see SweaterModel.
    const knitting = decodeEdition(pageOf.file);
    return { knitting, drawn: pageOf.twin ? decodeEdition(pageOf.twin) : knitting };
  }, [pageOf]);

  // What a globe is laid on by, fetched alongside the knitting: see globe/laying.
  const of = sweater.globe?.of;
  const kind = kinds[of ?? "earth"];
  if (of) void fetchLaying(of);
  // The knitting the page is of: the pattern's, or the one recalculated, the way up it is to be knitted.
  const written = useKnitting(sweater, size.id, undefined, up);
  const recalculated = remade?.knitting;
  // And as it is pictured, whichever way up it is knitted: from the top down, as it is worn, its first piece the yoke.
  const asDesigned = useKnitting(sweater, size.id);
  const laying = useLaying(of);
  /*
   * On a globe's design, the knitter's own Earth or sky over the one it has,
   * once it has come to rest: the same knitting in other yarns (see
   * globe/relaid). The jumper on the stage is in them as it is turned: see
   * EarthStage, and SkyStage.
   */
  /** Whether what can be embroidered on it is to be: a sky's constellations, unless they are asked to be left off. */
  const [embroidered, setEmbroidered] = useState(kind.embroidered);
  const { turning, settled, resting } = useTurning(kind);
  const maps = sweater.globe?.maps;
  const asLaid = useLaid(maps, size.id, settled, turning);
  const globe = laying && !kind.same(asLaid.globe, kind.published) ? asLaid.globe : undefined;
  const plain = { down: remade?.drawn ?? asDesigned, ...(up ? { up: recalculated ?? written } : {}) };
  const madeAt = pageOf?.tension ?? size;
  const mapsNow = () => (maps ? mapsToHand(maps, size.id) : undefined);
  const layable = useWhenAsked(() => laying!.layableOf(sweater, size.id, plain.down, madeAt, mapsNow), [sweater, size.id, plain.down, madeAt]);
  const laidOn = useMemo(() => {
    if (!laying || !globe) return undefined;
    const down = laying.lay(plain.down, layable(), globe);
    return { down, ...(plain.up ? { up: laying.asTwin(plain.up, down) } : {}) };
  }, [laying, plain.down, plain.up, layable, globe]);
  const pictured = laidOn?.down ?? plain.down;
  const built = useKnitted(sweater, laidOn ? (laidOn.up ?? laidOn.down) : (recalculated ?? written));
  const { stitches, rounds, index } = built;
  /** What there is to say of it but what is at the front. */
  const chosenOfIt = [...kind.chosen(settled), ...(embroidered === kind.embroidered ? [] : ["no embroidery"])];
  const lean = kind.lean(settled);
  const front = (one: Globe) => kind.front(one).replace(/^./, (first) => first.toUpperCase());
  /** And for the stage, where it is turned from how it is published. */
  const turnedTo = globe && (lean || front(globe) !== front(kind.published)) ? [front(globe), lean].filter(Boolean).join(", ") : "";
  const globeSaid = [
    [...(chosenOfIt.length > 0 ? [] : ["at the front"]), ...(lean ? [lean] : []), ...chosenOfIt].join(", "),
    ...(asLaid.choosing.failed ? ["the map chosen could not be fetched"] : []),
  ].join("; ");
  /** The size as it will be knitted: recalculated, at the knitter's tension and what that comes to. */
  const sized: SizeAbout = useMemo(() => (pageOf ? { ...size, ...pageOf.tension, finished: pageOf.finished } : size), [size, pageOf]);
  /** What is up from the foot over the pages, if anything: the trim, or the colourway's wools to change. See Sheet. */
  const [sheet, setSheet] = useState<"trim" | "customise" | "tension">();
  const closeSheet = useCallback(() => setSheet(undefined), []);
  /** How the jumper is shown while its wools are being changed: see Customise. */
  const [showing, setShowing] = useState<Showing>();

  const published = useMemo(() => sweater.colourways.find((c) => c.id === colourwayId) ?? sweater.colourways[0], [sweater, colourwayId]);
  // A colourway that steps down the garment follows where a sweater recalculated puts its bands.
  const { colourway: laid } = useColourway(published, pageOf?.placement);
  const colourway = useMemo(() => trimmed(laid, trim), [laid, trim]);
  const palette = useMemo(() => paletteOf(colourway, own), [colourway, own]);
  const onStage = showing?.palette ?? palette;
  // What that adds to the wools the design lists.
  const added = useMemo(() => woolsAdded(trimmed(published, trim), colourway), [published, trim, colourway]);
  // A sweater recalculated is not the one a printed list of wool was for, and its stitches are the knitter's.
  const carriesAll = !!sweater.globe;
  // What is embroidered on it once it is knitted, where that is wanted: of the globe it has come to rest on, and by the stitches it has laid on it.
  // It is a good part of a second's work on a phone, so the page shows what was chosen first, a sky or a size - or is there, to begin with - and this when it comes.
  const toSew = useMemo(() => (embroidered && laying?.embroidered ? { globe: asLaid.globe, layable, madeAt, embroider: laying.embroidered } : undefined), [embroidered, laying, asLaid.globe, layable, madeAt]);
  const [sewnFor, setSewnFor] = useState<typeof toSew>();
  useEffect(() => {
    // Once that has been drawn, and not only handed over to be: a render left till later can still come before the next frame.
    let after: number | undefined;
    const drawn = window.requestAnimationFrame(() => (after = window.setTimeout(() => setSewnFor(toSew))));
    return () => {
      window.cancelAnimationFrame(drawn);
      window.clearTimeout(after);
    };
  }, [toSew]);
  const worked = useMemo(() => {
    const fabric = sewnFor?.layable()(sewnFor.globe);
    return fabric && sewnFor!.embroider(fabric, sewnFor!.globe, sewnFor!.madeAt);
  }, [sewnFor]);
  const comes = sewnFor === toSew ? worked : undefined;
  const sewing = { on: embroidered, set: setEmbroidered, comes, yarn: yarnFor(palette, sewnIn).name };
  const knittedMetres = useMemo(
    () => (pageOf ? metresFor({ carriesAll }, stitches, rounds, yarnPerStitch(size, pageOf.tension)) : metresFor({ yardage: size.yardage, carriesAll }, stitches, rounds)),
    [size, pageOf, stitches, rounds, carriesAll],
  );
  const metres = useMemo(() => (comes ? { ...knittedMetres, [sewnIn]: (knittedMetres[sewnIn] ?? 0) + comes.metres } : knittedMetres), [knittedMetres, comes]);
  // The wools they have changed, of those that are knitted, or sewn on: the white of a sky's stars, once the stars are beads again, is kept but is not one.
  const changedWools = useMemo(() => (sweater.globe ? Object.fromEntries(Object.entries(own).filter(([slot]) => (metres[slot] ?? 0) > 0 || (embroidered && slot === sewnIn))) : own), [sweater, own, metres, embroidered]);
  const counts = useMemo(() => totals(index, upTo(0)), [index]);
  // A globe's rounds, those of them in three yarns or more, and the stars on it: see OnItPage.
  const crowds = useMemo(
    () => ({ on: asLaid.globe, rounds: rounds.length, crowded: of ? crowdedOf(stitches, rounds) : 0, ...(of === "sky" ? { stars: stitches.filter(({ bead, slot }) => bead || slot === "C").length } : {}) }),
    [of, stitches, rounds, asLaid.globe],
  );
  // Pictured whole, every stitch in its wool.
  const allWorked = useMemo(() => upTo(stitches[stitches.length - 1]?.id ?? 0), [stitches]);
  const balls = useMemo(() => ballsOf(colourway, metres, own).filter((ball) => ball.metres > 0), [colourway, metres, own]);
  const beads = useMemo(() => beadsIn(stitches).reduce((sum, { count }) => sum + count, 0), [stitches]);
  const anyApproximate = balls.some((ball) => ball.yarn.approximate);

  /*
   * A ball of wool does every yarn of the design it is put in, so choosing
   * one sets them together. See Customise.
   */
  const choose = useCallback(
    (slots: SlotId[], chosen: Chosen | undefined) =>
      setOwn((current) => {
        const next = { ...current };
        slots.forEach((slot) => {
          if (chosen) next[slot] = chosen;
          else delete next[slot];
        });
        return next;
      }),
    [],
  );
  const resetOwn = useCallback(() => setOwn({}), []);
  // Starting from another of the design's colourways: every yarn its own again, and its own trim.
  const startFrom = useCallback((id: string) => {
    setColourwayId(id);
    setTrim(undefined);
    setOwn({});
  }, []);
  const choice = useColourwayChoice({ colourways: sweater.colourways, colourway, overrides: changedWools, onStartFrom: startFrom });

  const [starting, setStarting] = useState(false);
  /*
   * A project is made only now, so browsing designs never leaves one behind.
   *
   * On the pattern as published, or on knitting of its own from the cast-on,
   * which is kept on the device first: a pattern worked out for its knitter's
   * tension, or with a globe of theirs on it, or both. A tension given here
   * and not recalculated for goes with it, as the knitter's own: the jumper's
   * page compares it with the pattern, and offers to fit the rest to it.
   */
  const start = async () => {
    const from = currentEdition(sweater.id, size.id, up);
    const laid = laying && globe && (await laying.withOwn(laying.lay, sweater, size.id, plain, madeAt, globe, mapsNow()));
    const { file, twin } = laid ?? { file: fitted?.file, twin: fitted?.twin };
    // From the bottom up, with the sweater it was turned over from, which it is drawn as.
    if ((file && !keepKnitting(file)) || (twin && !keepKnitting(twin))) return setStarting(false);
    // How it was made, to be made again where it is not kept: see projects' Made.
    const steps: Step[] = [...(fitted ? [{ fit: fitted.tension, ...(fitted.option ? { option: fitted.option } : {}) }] : []), ...(globe ? [{ lay: globe }] : [])];
    const project = startProject(sweater.id, size.id, colourway.id, changedWools, trim, {
      ...(file ? { edition: file.edition } : {}),
      ...(up ? { bottomUp: true as const } : {}),
      ...(embroidered ? { embroidered: true as const } : {}),
      ...(tension ? { tension: fitted?.tension ?? tension } : {}),
      ...(fitted
        ? {
            fit: {
              tension: fitted.tension,
              finished: fitted.finished,
              // The pattern as written, to go back to: but it has not the knitter's globe.
              ...(from && !globe ? { from } : {}),
              ...(fitted.option ? { option: fitted.option } : {}),
              ...(fitted.placement ? { placement: fitted.placement } : {}),
            },
          }
        : {}),
      ...(steps.length > 0 ? { made: { ...(from && !fitted ? { from } : {}), steps } } : {}),
      ...(from && steps.length > 0 ? { upTo: from } : {}),
    });
    navigate(chartPath(project.id, true));
  };
  /** Pressed once: a globe of the knitter's own is a moment in the laying. */
  const begin = () => {
    setStarting(true);
    start().catch(() => setStarting(false));
  };

  // The yoke's bands, for the strips that show each colourway: placed, where a strip would not do. See yokePicture.
  const placed = yokePicture(pictured, !!sweater.globe);
  const body = useMemo(() => ({ stitches: pictured.stitches, rounds: yokeRounds(pictured), front: placed }), [pictured, placed]);
  const bought = balls.reduce((total, ball) => total + ball.balls, 0);
  const changed = choice.own;

  // The pattern as written again: whatever was being worked out, or was, is let go.
  const usePatterns = () => {
    setGiven(undefined);
    setSheet(undefined);
  };
  // A tension taken from its card: the knitter's from now, and the pattern recalculated for it where the design can be.
  const take = (taken: Tension) => {
    setSheet(undefined);
    // As its own object, so that the same one taken again, where it could not be worked out, is asked for again: see useFits.
    setGiven({ ...taken });
  };
  /*
   * Another of the family's designs, by a choice of one of its options: that
   * design's page, at its own address in place of this one's, and the same
   * page all the same - the same tab, and the same size, the same way up,
   * the same colours and tension. It is gone to as another size is: the
   * router's changes are transitions, so the page stays wholly this one's
   * until the other's knitting is to hand, but for the choice, shown made at
   * once, and nothing started meanwhile (see goingTo).
   */
  const makeAs = (designId: string) => {
    if (!sweaterById(designId) || designId === (goingTo ?? sweater.id)) return;
    // Back to this one before the other came: going nowhere.
    setGoingTo(designId === sweater.id ? undefined : designId);
    setSheet(undefined);
    setShowing(undefined);
    navigate({ pathname: `/sweater/${designId}`, search: keepingTab(search) }, { replace: true });
  };
  /*
   * Come to be another of the family's designs, once its knitting is to hand
   * and before it is first shown: the knitter's own wools go with it a ball
   * at a time, by the wools they were shown it in (see ownCarried).
   */
  const designWas = useRef({ design: sweater.id, colourway });
  useLayoutEffect(() => {
    const was = designWas.current;
    designWas.current = { design: sweater.id, colourway };
    if (was.design === sweater.id) return;
    setGoingTo((going) => (going === sweater.id ? undefined : going));
    setOwn((current) => ownCarried(was.colourway, current, colourway));
  }, [sweater, colourway]);
  const openTension = () => setSheet("tension");
  /** The tension the page is of: the pattern's, or the knitter's. */
  const shown = tension ?? size;
  const addedNote = added.length > 0 && (
    <li>
      This colourway steps down the sweater, so each year takes the yarns for where it now sits. That adds {added.length} {added.length === 1 ? "yarn" : "yarns"} to what the
      pattern listed: {added.map((shade) => (shade.code ? `${shade.name} (${shade.code})` : shade.name)).join(", ")}.
    </li>
  );

  const construction = constructions.find((way) => way.up === up) ?? constructions[0];
  /** How it is made, of its family's ways, as one line says it: "Fitted yoke, sleeves lined up". */
  const made =
    family &&
    family.options
      .map((option) => {
        const choice = option.choices.find((one) => one.id === chose[option.id]);
        return choice?.said ?? `${choice?.label ?? ""} ${option.label}`.toLowerCase();
      })
      .join(", ")
      .replace(/^./, (first) => first.toUpperCase());
  const choosing = (
    <>
      <div className="size-chooser">
        {sweater.sizes.map((option) => (
          <OptionCard
            key={option.id}
            className="size-option"
            label={option.label}
            about={option.fits ?? `to fit ${option.toFitChestCm}cm`}
            chosen={option.id === sizeChosen}
            coming={coming(wayTo(aim, option.id, up))}
            cannot={cannot(wayTo(aim, option.id, up))}
            onChoose={() => chooseSize(option.id)}
          />
        ))}
      </div>
      {family?.options.map((option) => (
        <section key={option.id} className="size-style" aria-labelledby={`size-style-${option.id}-heading`}>
          <h3 id={`size-style-${option.id}-heading`}>{option.label}</h3>
          {/* Each choice is another of the family's designs, as it is made that way and as this one is in every other. */}
          <div className="style-chooser">
            {option.choices.map((choice) => {
              const to = madeWith(family, { ...choices, [option.id]: choice.id });
              const chosen = choices[option.id] === choice.id;
              return (
                <OptionCard
                  key={choice.id}
                  className="style-option"
                  label={choice.label}
                  about={choice.about}
                  chosen={chosen}
                  coming={!!to && coming(wayTo(to, size.id, up))}
                  cannot={to && cannot(wayTo(to, size.id, up))}
                  disabled={!to}
                  onChoose={() => to && makeAs(to)}
                />
              );
            })}
          </div>
        </section>
      ))}
      {upKnown && (
        <section className="size-construction" aria-labelledby="size-construction-heading">
          <h3 id="size-construction-heading">Construction</h3>
          {/* The same sweater either way up: which end it is begun from. */}
          <div className="construction-chooser">
            {constructions.map((one) => (
              <OptionCard
                key={one.id}
                className="construction-option"
                label={one.label}
                about={one.about}
                chosen={one.up === upChosen}
                coming={coming(wayTo(aim, size.id, one.up))}
                cannot={cannot(wayTo(aim, size.id, one.up))}
                onChoose={() => chooseUp(one.up)}
              />
            ))}
          </div>
        </section>
      )}
      <section className="size-tension" aria-labelledby="size-tension-heading">
        <h3 id="size-tension-heading">Tension</h3>
        {/* What the size is to be knitted at, and whose that is; the way to change it is a card up from the foot. */}
        <div className={`size-tension-row${fitted ? " size-recalculated" : ""}`}>
          <p>
            {shown.stitchesPer10cm} stitches and {shown.roundsPer10cm} rounds to 10cm
            <span className="quiet">
              {working ? "Recalculating the pattern. This can take up to a minute." : fitted ? "Recalculated for yours" : tension ? (sweater.fitting ? "Yours: the pattern is not recalculated for it" : "Yours: the pattern is as written") : "The pattern's own"}
            </span>
          </p>
          {working ? (
            <Button variant="quiet" onClick={usePatterns}>
              Cancel
            </Button>
          ) : (
            <Button aria-haspopup="dialog" onClick={openTension}>
              Change
            </Button>
          )}
        </div>
        {/* The choices still to come, which turn a ring until they are here. */}
        {!working && left > 0 && (
          <p className="quiet size-coming">
            Recalculating the other choices: {ways.length - left} of {ways.length} ready.
          </p>
        )}
        {working && (
          <div role="status" className="size-working">
            <progress value={soFar} max={1} aria-label="How far the recalculating has got" />
          </div>
        )}
        {answer?.at === "lost" && (
          <p role="alert">
            <strong>The pattern can't be recalculated for that tension.</strong> {answer.why}
          </p>
        )}
        {answer?.at === "failed" && (
          <p role="alert">
            <strong>{size.label} can't be made at that tension.</strong> {answer.why} Any size not marked above can be; until you
            choose one, the jumper shown is the pattern as written.
          </p>
        )}
      </section>
    </>
  );

  // At the foot of the colours' tab, what is done to the colourway chosen: see ColoursAdjust.
  const adjust = (
    <ColoursAdjust
      trim={sweater.trim}
      colourway={colourway}
      given={published}
      trimChosen={trim}
      own={changed}
      onTrim={() => setSheet("trim")}
      onWool={() => setSheet("customise")}
    />
  );

  /*
   * The end of the pages: what was chosen, each line the way back to where
   * it is chosen, and the one way forward.
   */
  const ready = (
    <div className="ready">
      <div className="ready-choices">
        <button type="button" onClick={() => go("size")}>
          <span className="ready-what">Size</span>
          <span className="ready-chosen">
            <strong>{size.label}</strong> <span className="quiet">{size.fits ?? `to fit ${size.toFitChestCm}cm`}</span>
          </span>
        </button>
        {/* Of a family, how this one of it is made, in place of what the way up is: a line more each, and the way forward would go down out of sight. */}
        <button type="button" onClick={() => go("size")}>
          <span className="ready-what">Construction</span>
          <span className="ready-chosen">
            <strong>{construction.label}</strong> <span className="quiet">{made ?? construction.about}</span>
          </span>
        </button>
        {of && (
          <button type="button" onClick={() => go(of, asLaid.choosing.failed ? "laid" : (kind.chosenOn(settled) ?? (embroidered === kind.embroidered ? undefined : "constellations")))}>
            <span className="ready-what">{kind.name}</span>
            <span className="ready-chosen">
              <strong>{front(settled)}</strong> <span className="quiet">{globeSaid}</span>
            </span>
          </button>
        )}
        <button type="button" onClick={() => go("colours")}>
          <span className="ready-what">Colours</span>
          <span className="ready-chosen">
            <strong>{colourwayLabel(colourway, changedWools)}</strong>{" "}
            <span className="quiet">
              {balls.length} {balls.length === 1 ? "shade" : "shades"}, {bought} {bought === 1 ? "ball" : "balls"}
              {beads > 0 && <>, {beads.toLocaleString()} beads</>}
            </span>
          </span>
        </button>
        <button type="button" aria-haspopup="dialog" onClick={openTension}>
          <span className="ready-what">Tension</span>
          <span className="ready-chosen">
            {fitted ? (
              <>
                <strong>Recalculated for yours</strong>{" "}
                <span className="quiet">
                  {fitted.tension.stitchesPer10cm} stitches &amp; {fitted.tension.roundsPer10cm} rounds to 10cm
                </span>
              </>
            ) : working ? (
              <>
                <strong>Being recalculated for yours</strong>{" "}
                <span className="quiet">
                  {tension?.stitchesPer10cm} stitches &amp; {tension?.roundsPer10cm} rounds to 10cm
                </span>
              </>
            ) : (
              <>
                <strong>As the pattern</strong>{" "}
                <span className="quiet">
                  {size.stitchesPer10cm} stitches &amp; {size.roundsPer10cm} rounds to 10cm
                  {tension ? `; yours is ${tension.stitchesPer10cm} & ${tension.roundsPer10cm}` : ""}
                </span>
              </>
            )}
          </span>
        </button>
      </div>
      {/* Not while the pattern is being worked out, or what was last chosen is on its way: what would be started is not what is asked for. */}
      <Button variant="primary" size="lg" className="ready-start" disabled={working || arriving || !!asLaid.choosing.coming || starting || !resting} onClick={begin}>
        Start knitting
      </Button>
      <p className="quiet ready-note">
        {working
          ? "The pattern is still being recalculated for your tension."
          : arriving || asLaid.choosing.coming
            ? "What you've just chosen is still loading."
            : `${counts.total.toLocaleString()} stitches over ${rounds.length} rounds. Nothing is kept until you start.`}
      </p>
    </div>
  );

  const about = (
    <div className="sweater-about">
      <p>{sweater.story}</p>
      <p>By {sweater.designer}.</p>
      <p className="quiet">{sweater.credit}</p>
      <p className="quiet">
        {colourway.brand} {colourway.yarn}
        {colourway.ballMetres !== undefined && colourway.ballGrams !== undefined ? `, ${colourway.ballMetres}m per ${colourway.ballGrams}g ball` : ""} ·{" "}
        <a href={colourway.url} target="_blank" rel="noreferrer">
          {colourway.url.replace(/^https?:\/\//, "")}
        </a>
        . The colours come from the spinners' own photographs of the wool, so they are close rather than exact.
        {anyApproximate ? " Some shades use approximate colours where an exact match is unavailable." : ""}
      </p>
    </div>
  );

  /** The lines sewn on it, but not while it is turned: they are of the sky it was last at rest on. */
  const sewn = useMemo(() => (comes && resting ? { lines: comes.lines, slot: sewnIn } : undefined), [comes, resting]);
  /** The jumper on the stage. */
  const onIt: SweaterModelProps = {
    sewn,
    sweaterId: sweater.id,
    sizeId: size.id,
    bottomUp: up,
    own: remade && pageOf ? { knitting: remade.drawn, tension: pageOf.tension, turned: !!pageOf.twin } : undefined,
    palette: onStage,
    pulse: showing?.pulse,
    onPick: showing?.onPick,
    soFar: allWorked,
    fill: true,
  };

  const groups: PageGroup[] = [
    // What the design is, before anything is chosen of it.
    { id: "about", label: "About", pages: [{ id: "about", label: "About this design", content: about }] },
    {
      // Its address says "size", as it did when that was its name.
      id: "size",
      label: "Construction",
      pages: [
        // The size, and the tension it is to be knitted at: what the pages after are of.
        { id: "choose", label: "Size", content: choosing },
        { id: "flat", label: `Size ${size.label}${pageOf ? " at your tension" : ""}, laid flat, to scale`, content: <Schematic size={sized} /> },
        { id: "measurements", label: `Size ${size.label}${pageOf ? " at your tension" : ""}, finished`, content: <Measurements size={sized} /> },
      ],
    },
    // Where the design is a globe, how it is turned: after the size, which is what it is laid on, and before its colours.
    ...(laying && of ? [{ id: of, label: kind.name, pages: [
      { id: "front", label: "What's at the front", content: <laying.TurnPage turning={turning} palette={palette} /> },
      ...(laying.over ? [{ id: laying.over.id, label: laying.over.label, content: <laying.over.Page turning={turning} /> }] : []),
      { id: "laid", label: "How it's laid", content: <laying.LaidPage turning={turning} choosing={asLaid.choosing} /> },
      ...laying.more.map(({ id, label, Page }) => ({ id, label, content: <Page turning={turning} crowds={crowds} sewing={sewing} /> })),
    ] }] : []),
    {
      id: "colours",
      label: "Colours",
      foot: adjust,
      pages: choice.groups.map(([name, options]) => ({
        id: `group-${name ?? ""}`,
        label: name ?? "Colourways",
        content: <ColourwayGrid options={options} chosen={colourway.id} body={body} onChoose={choice.choose} />,
      })),
    },
    { id: "start", label: "Start", forward: true, pages: [{ id: "ready", label: "Ready to knit", content: ready }] },
  ];

  return (
    <>
      <StageLayout
        title={sweater.name}
        // Of a family, the family's name over the design's own.
        eyebrow={family?.name ?? "a design"}
        stage={
          laying ? <laying.Stage {...onIt} turning={turning} layable={layable} /> : <SweaterModel {...onIt} />
        }
        // What the jumper on the stage is: its size, the tension it is recalculated for where it is, and its colours.
        badge={`${size.label} · ${up ? "bottom up · " : ""}${pageOf ? `${pageOf.tension.stitchesPer10cm} sts & ${pageOf.tension.roundsPer10cm} rounds · ` : ""}${turnedTo ? `${turnedTo} · ` : ""}${colourwayLabel(colourway, changedWools)}`}
        tabsLabel="This design"
        groups={groups}
        first={first}
        firstPage={firstPage}
        onShown={onShown}
        pages={pager}
        jumper={showing?.jumper}
        sheet={
          sheet === "customise" ? (
            <Customise
              sweater={sweater}
              built={built}
              colourway={colourway}
              overrides={changedWools}
              metres={metres}
              onChange={choose}
              onReset={resetOwn}
              onDone={closeSheet}
              onShow={setShowing}
            />
          ) : sheet === "tension" ? (
            <TensionSheet size={size} tension={tension} fitted={fitted} fitting={!!sweater.fitting} added={addedNote} onTake={take} onPatterns={usePatterns} onClose={closeSheet} />
          ) : sheet === "trim" ? (
            <TrimSheet trim={sweater.trim} colourway={colourway} given={published} chosen={trim} onTrim={setTrim} onClose={closeSheet} />
          ) : undefined
        }
      />
      {choice.confirm}
    </>
  );
};

export default Sweater;
