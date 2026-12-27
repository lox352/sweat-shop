import React, { useEffect, useMemo, useRef, useState } from "react";
import type { Wool, WoolRange } from "../../pattern/yarns";
import { weightName, weights, yarnName } from "../../reading/wools";
import type { Yarns } from "./useYarns";
import "./YarnList.css";

/** A yarn's colours in a glance: a few of its card, from one end to the other. */
const glance = 13;
const Glance: React.FC<{ shades: Wool[] }> = ({ shades }) => {
  const shown = Math.min(glance, shades.length);
  return (
    <span className="yarn-glance" aria-hidden="true">
      {Array.from({ length: shown }, (_, at) => (
        <i key={at} style={{ background: shades[Math.floor(((at + 0.5) * shades.length) / shown)].hex }} />
      ))}
    </span>
  );
};

/** No list of finds is longer than this: past it, another word finds the shade sooner than reading on. */
const most = 100;

/**
 * Every yarn there are shades of, to choose from another's: those as thick as
 * the pattern is written for first, any of which it can be knitted in, and
 * the rest after, by how thick they are, since they would change the
 * knitter's tension. Over them a search of every shade of every yarn, by
 * name, number or spinner; and the ways to a colour that is on no card: one
 * matched to a ball in the hand, and the pattern's own again.
 */
const YarnList: React.FC<{
  yarns: Yarns;
  /** The yarn whose shades were being looked at. */
  at?: WoolRange;
  /** How thick the pattern's yarn is, where it says. */
  weight?: string;
  /** What the wool is now, for a colour of the knitter's own to start from. */
  hex: string;
  /** The ways back to the pattern's wools, where there are any. */
  back?: React.ReactNode;
  onYarn: (yarn: WoolRange) => void;
  onShade: (wool: Wool) => void;
  /** A colour of their own as it is being looked for, and once it is found. */
  onColour: (hex: string, found: boolean) => void;
  onClose: () => void;
}> = ({ yarns, at, weight, hex, back, onYarn, onShade, onColour, onClose }) => {
  const [query, setQuery] = useState("");
  // A colour well says it is done with by a change event of the page's own; React's comes with every colour passed over on the way.
  const well = useRef<HTMLInputElement>(null);
  const telling = useRef(onColour);
  useEffect(() => {
    telling.current = onColour;
  });
  const wellShown = !query.trim();
  useEffect(() => {
    const input = well.current;
    if (!input) return;
    const onChange = () => telling.current(input.value, true);
    input.addEventListener("change", onChange);
    return () => input.removeEventListener("change", onChange);
  }, [wellShown]);
  const groups = useMemo(() => {
    const ranges = [...yarns.woolRanges()].sort((a, b) => b.wools.length - a.wools.length);
    const every = weight ? yarns.everyYarnOf(weight) : undefined;
    const names = [...new Set([...weights, ...ranges.map((range) => range.weight)])];
    return [...(weight ? [weight] : []), ...names.filter((name) => name !== weight)]
      .map((name) => ({
        weight: name,
        title: !weight ? weightName(name) : name === weight ? `As thick as this pattern's: ${weightName(name).toLowerCase()}` : `${weightName(name)}: would change your tension`,
        ranges: [...(name === weight && every ? [every] : []), ...ranges.filter((range) => range.weight === name)],
      }))
      .filter((group) => group.ranges.length > 0);
  }, [yarns, weight]);
  const found = useMemo(() => (query.trim() ? yarns.searchWools(query) : undefined), [yarns, query]);

  return (
    <>
      <div className="yarn-find">
        <input type="search" aria-label="Search every shade" value={query} placeholder="Name, number or spinner" onChange={(event) => setQuery(event.target.value)} />
        <button type="button" className="yarn-find-close" aria-label="Back to the shades" onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="yarn-list">
        {found?.length === 0 && <p className="quiet">No wool of that name or number.</p>}
        {found?.slice(0, most).map((wool) => (
          <button key={wool.id} type="button" className="yarn-row" onClick={() => onShade(wool)}>
            <span>
              <strong>
                {wool.name} {wool.code}
              </strong>
              <small>
                {yarnName(wool)}
                {wool.soldOut ? ", not in stock" : ""}
              </small>
            </span>
            <Glance shades={[wool]} />
          </button>
        ))}
        {found && found.length > most && <p className="quiet">And {found.length - most} more: another word would find the one.</p>}
        {!found &&
          groups.map((group, index) => (
            <section key={group.weight}>
              <h3>{group.title}</h3>
              {group.ranges.map((range) => (
                <button key={range.id} type="button" className="yarn-row" aria-pressed={range.id === at?.id} onClick={() => onYarn(range)}>
                  <span>
                    <strong>{range.range || yarnName(range)}</strong>
                    <small>
                      {range.spinner} · {range.wools.length} shade{range.wools.length === 1 ? "" : "s"}
                    </small>
                  </span>
                  <Glance shades={yarns.shadeCard(range).whole} />
                </button>
              ))}
              {/* After the yarns it can be knitted in, and before those it can't: what is on no card. */}
              {index === 0 && (
                <>
                  <label className="yarn-row yarn-own">
                    <span>
                      <strong>A colour of your own</strong>
                      <small>Matched to the ball in your hands</small>
                    </span>
                    <input ref={well} type="color" value={hex} onChange={(event) => onColour(event.target.value, false)} />
                  </label>
                  {back}
                </>
              )}
            </section>
          ))}
      </div>
    </>
  );
};

export default YarnList;
