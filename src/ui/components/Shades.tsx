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
 * A shade tapped is only tried: what keeps it is whoever shows this's.
 */
const Shades: React.FC<{
  /** The wool as it is, whether from the pattern or chosen already; and the shade being tried in its place, if one is. */
  current: Chosen & { hex: string };
  tried?: Chosen;
  onTry: (chosen: Chosen | undefined) => void;
  /** The yarn the pattern is written for: where to look for a wool that is of none here, and how thick a yarn is wanted. */
  suggest?: string;
  /** Whether it is wool of the knitter's own: only then is there a pattern's wool to go back to. */
  own: boolean;
  onPatterns: () => void;
  zoom: Zoom;
  onZoom: (zoom: Zoom) => void;
  /** Over the card, before the ways nearer and farther; and at its foot, after the shade it is in, what to do with it. */
  lead?: React.ReactNode;
  action?: React.ReactNode;
}> = ({ current, tried, onTry, suggest, own, onPatterns, zoom, onZoom, lead, action }) => {
  const yarns = useYarns();
  const [listed, setListed] = useState(false);
  /** The yarn chosen from the list, whatever yarn the wool is of. */
  const [yarn, setYarn] = useState<WoolRange>();
  /** That it was chosen just now, and its nearest shade is still to be taken up or passed over. */
  const [offering, setOffering] = useState(false);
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

  const attempt = (one: Wool) => {
    setOffering(false);
    onTry({ wool: one.id, name: one.name, code: one.code, hex: one.hex });
  };
  /** What is being tried now, kept to go back to: a finger put down to pinch with is first a finger put down. */
  const mark = () => () => onTry(tried);

  return (
    <div className="shades">
      {listed && yarns ? (
        <YarnList
          yarns={yarns}
          at={range}
          weight={yarns.woolRanges().find((one) => one.id === suggest)?.weight}
          hex={hex}
          own={own}
          onYarn={(one) => {
            setYarn(one);
            setOffering(true);
            setListed(false);
          }}
          onShade={(one) => {
            // To its own yarn's card, where it is among its like.
            setYarn(undefined);
            attempt(one);
            setListed(false);
          }}
          onColour={(colour) => {
            setOffering(false);
            onTry({ hex: colour, name: "Your own" });
          }}
          onPatterns={onPatterns}
          onClose={() => setListed(false)}
        />
      ) : (
        <>
          <div className="shades-over">
            <div className="shades-lead">{lead}</div>
            <ZoomButtons zoom={zoom} onZoom={onZoom} />
          </div>
          {range && laid ? (
            <ShadeCard label={`${yarnName(range)}, ${range.wools.length} shades by colour`} laid={laid} zoom={zoom} onZoom={onZoom} chosen={chosen?.id} closest={closest?.id} onTry={attempt} mark={mark} />
          ) : (
            <p className="quiet shades-coming">Fetching the wool…</p>
          )}
        </>
      )}
      <div className="shades-foot" role="status">
        <span className="shades-swap" aria-hidden="true">
          <span style={{ background: current.hex }} />
          <span style={{ background: offered?.hex ?? hex }} />
        </span>
        <button type="button" className="shades-yarn" aria-expanded={listed} onClick={() => setListed(!listed)}>
          <strong>{woolName(offered ?? now)}</strong>
          <span>
            {offered && range ? `Closest in ${yarnName(range)}` : wool ? `${yarnName(wool)}${wool.soldOut ? ", not in stock" : ""}` : "Choose a yarn"} <span aria-hidden="true">▾</span>
          </span>
        </button>
        {offered ? (
          <Button variant="primary" onClick={() => attempt(offered)}>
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
