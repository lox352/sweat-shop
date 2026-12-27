import React, { useMemo, useState } from "react";
import type { Wool, WoolId, WoolRange } from "../../pattern/yarns";
import { woolName, yarnName } from "../../reading/wools";
import Button from "./ui/Button";
import ShadeCard, { ZoomButtons, type Zoom } from "./ShadeCard";
import YarnList from "./YarnList";
import { useYarns } from "./useYarns";
import "./Shades.css";

/** A wool to put in place of another: one of the yarns' shades, or a colour of the knitter's own. */
export interface Chosen {
  wool?: WoolId;
  name?: string;
  code?: string;
  hex?: string;
}

/**
 * The shades to change a wool to: a yarn's, on a card of them laid out by
 * colour that is looked at from nearer or farther (ShadeCard); and, by the
 * line that says which yarn it is, another yarn's, or any shade by its name
 * (YarnList).
 *
 * There are nine hundred and ninety-eight, of twenty-seven yarns. The card
 * opens on the yarn the wool is of, at the shade it is in. Another yarn's
 * opens at the one nearest to that, ringed and offered, since a wool changed
 * to another spinner's is most often wanted the colour it was.
 *
 * A shade tapped is taken there and then. One a finger is passing over, on
 * its way to another, is tried (onTry), and none again once it is let go.
 */
const Shades: React.FC<{
  /** Which time a wool was picked it is for: at another it opens again, at the shade the wool is then in. */
  of: number;
  /** The wool as the pattern has it, as it is now, and the shade being tried in its place, if one is. */
  given: { hex: string };
  current: Chosen & { hex: string };
  tried?: Chosen;
  onTry: (chosen: Chosen | undefined) => void;
  onTake: (chosen: Chosen) => void;
  /** The yarn the pattern is written for: where to look for a wool that is of none here, and how thick a yarn is wanted. */
  suggest?: string;
  zoom: Zoom;
  onZoom: (zoom: Zoom) => void;
  /** Over the card, before the ways nearer and farther; the ways back to the pattern's wools, among the yarns; and at the foot, after the shade it is in, the way on. */
  lead: React.ReactNode;
  back?: React.ReactNode;
  action: React.ReactNode;
}> = ({ of, given, current, tried, onTry, onTake, suggest, zoom, onZoom, lead, back, action }) => {
  const yarns = useYarns();
  const [listed, setListed] = useState(false);
  /** The yarn chosen from the list, whatever yarn the wool is of. */
  const [yarn, setYarn] = useState<WoolRange>();
  /** That it was chosen just now, and its nearest shade is still to be taken up or passed over. */
  const [offering, setOffering] = useState(false);
  /*
   * Another wool is looked for in its own yarn, not the last one's - unless
   * it is on the card shown as well, as every wool of a pattern may be where
   * that is of every yarn there is as thick.
   */
  const [wasOf, setWasOf] = useState(of);
  if (wasOf !== of) {
    setWasOf(of);
    setListed(false);
    setOffering(false);
    if (yarn && !yarn.wools.some((one) => one.id === current.wool)) setYarn(undefined);
  }
  const now = tried ?? current;
  const hex = now.hex ?? current.hex;

  const wool = yarns?.woolById(now.wool);
  const range = useMemo(() => {
    const ranges = yarns?.woolRanges();
    return yarn ?? ranges?.find((one) => one.id === (wool?.rangeId ?? suggest)) ?? ranges?.[0];
  }, [yarns, yarn, wool, suggest]);
  const laid = useMemo(() => range && yarns?.shadeCard(range), [yarns, range]);
  // The shade it is in, where that is one of these, and otherwise the nearest to it.
  const chosen = useMemo(() => range?.wools.find((one) => one.id === now.wool), [range, now.wool]);
  const closest = useMemo(() => (yarns && range && !chosen ? yarns.nearestTo(hex, range.wools) : undefined), [yarns, range, chosen, hex]);
  const offered = offering ? closest : undefined;

  const asChosen = (one: Wool): Chosen => ({ wool: one.id, name: one.name, code: one.code, hex: one.hex });
  const take = (one: Wool) => {
    setOffering(false);
    onTake(asChosen(one));
  };

  return (
    <div className="shades">
      {listed && yarns ? (
        <YarnList
          yarns={yarns}
          at={range}
          weight={yarns.woolRanges().find((one) => one.id === suggest)?.weight}
          hex={hex}
          back={back}
          onYarn={(one) => {
            setYarn(one);
            setOffering(true);
            setListed(false);
          }}
          onShade={(one) => {
            // To its own yarn's card, where it is among its like.
            setYarn(undefined);
            take(one);
            setListed(false);
          }}
          onColour={(colour, found) => {
            setOffering(false);
            (found ? onTake : onTry)({ hex: colour, name: "Your own" });
          }}
          onClose={() => setListed(false)}
        />
      ) : (
        <>
          <div className="shades-over">
            <div className="shades-lead">{lead}</div>
            <ZoomButtons zoom={zoom} onZoom={onZoom} />
          </div>
          {range && laid ? (
            <ShadeCard
              label={`${yarnName(range)}, ${range.wools.length} shades by colour`}
              laid={laid}
              zoom={zoom}
              onZoom={onZoom}
              chosen={chosen?.id}
              closest={closest?.id}
              of={of}
              onTry={(one) => onTry(one && asChosen(one))}
              onTake={take}
            />
          ) : (
            <p className="quiet shades-coming">Fetching the wool…</p>
          )}
        </>
      )}
      <div className="shades-foot" role="status">
        <span className="shades-swap" aria-hidden="true">
          <span style={{ background: given.hex }} />
          <span style={{ background: offered?.hex ?? hex }} />
        </span>
        <button type="button" className="shades-yarn" aria-expanded={listed} onClick={() => setListed(!listed)}>
          <strong>{woolName(offered ?? now)}</strong>
          <span>
            {offered && range ? `Closest in ${yarnName(range)}` : wool ? `${yarnName(wool)}${wool.soldOut ? ", not in stock" : ""}` : "Choose a yarn"} <span aria-hidden="true">▾</span>
          </span>
        </button>
        {offered ? (
          <Button variant="primary" onClick={() => take(offered)}>
            Try it
          </Button>
        ) : (
          action
        )}
      </div>
    </div>
  );
};

export default Shades;
