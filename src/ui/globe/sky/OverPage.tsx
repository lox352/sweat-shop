import React, { useEffect, useId, useRef, useState } from "react";
import { earliest, latest, momentOf, now } from "../../../globe/sky/clock";
import { skyOver } from "../../../globe/sky/over";
import { asSeen, nearestConstellation } from "../../../globe/sky/places";
import { type Town, type Towns, fetchTowns } from "../../../globe/sky/towns";
import { type Sky, keptSky } from "../../../globe/sky/which";
import OptionCard from "../../components/OptionCard";
import Button from "../../components/ui/Button";
import Dial from "../Dial";
import { type Turning, useLive } from "../useTurning";
import "../globe.css";

/** The ways to face, an eighth of a turn each, from north through east. */
const ways = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

/** Where somebody was, when, and which way round. */
interface Night {
  town?: Town;
  when: string;
  /** Until they say, facing the sun's side of the sky, where there is most to see: see wayOf. */
  way?: number;
  lying: boolean;
}

/** To the south, or south of the equator to the north, unless it was said. */
const wayOf = ({ town, way }: Night) => way ?? (town && town.lat < 0 ? 0 : 4);

/** The last asked for of each globe there is to turn, for as long as its design is on show: a knitter who goes to another tab comes back to it. */
const nights = new WeakMap<object, Night>();

/** How a sky is turned to be the one over them: nothing, until there is a place, and a time there was. */
const turnedTo = (sky: Sky, night: Night): Sky | undefined => {
  const { town, when, lying } = night;
  const moment = town && momentOf(when, town.zone);
  if (!town || !moment) return undefined;
  return keptSky({ ...sky, ...asSeen({ ...skyOver({ ...town, at: moment.at, bearing: wayOf(night) * 45, lying }), outside: sky.outside }) });
};

/**
 * The sky over somewhere, at some time: the night somebody was born, or was
 * married. A town, what the clocks there said, and which way round whoever
 * was under it is to have been. The jumper on the stage has it as soon as
 * there is a town, and turns with every change after. The town goes nowhere:
 * the names are all fetched, and looked through here.
 *
 * It can still be turned by hand, on the page before, and then it is no
 * longer that sky: which is said, with a way back.
 */
const OverPage: React.FC<{ turning: Turning<Sky> }> = ({ turning }) => {
  const sky = useLive(turning);
  const [night, setNight] = useState<Night>(() => nights.get(turning) ?? { when: now(), lying: false });
  const [asked, setAsked] = useState<string>();
  const [towns, setTowns] = useState<Towns | "failed">();
  const [at, setAt] = useState(0);
  const list = useId();
  const page = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const chosen = useRef<HTMLLIElement>(null);
  const gone = useRef(false);
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);

  const change = (what: Partial<Night>) => {
    const next = { ...night, ...what };
    setNight(next);
    nights.set(turning, next);
    const turned = turnedTo(turning.now(), next);
    if (turned) turning.turn(turned, true);
  };
  const look = () => {
    if (towns && towns !== "failed") return;
    setTowns(undefined);
    fetchTowns().then(
      (all) => !gone.current && setTowns(all),
      () => !gone.current && setTowns("failed"),
    );
  };
  const { town, when, lying } = night;
  const way = wayOf(night);
  const found = asked?.trim() && towns && towns !== "failed" ? towns.find(asked) : [];
  const choose = (one: Town | undefined) => {
    if (!one) return;
    setAsked(undefined);
    change({ town: one });
  };
  // The one the arrow keys are on, where the list is longer than there is room for.
  useEffect(() => {
    chosen.current?.scrollIntoView?.({ block: "nearest" });
  }, [at]);
  /** Its text selected, once what was pressed has been done with it. */
  const selectSoon = () => requestAnimationFrame(() => field.current?.select());
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      if (!found[at]) return;
      choose(found[at]);
      // Ready for another to be typed over it.
      selectSoon();
    } else if (event.key === "Escape" && asked !== undefined) setAsked(undefined);
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") setAt((was) => (found.length ? (was + (event.key === "ArrowDown" ? 1 : -1) + found.length) % found.length : 0));
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  const moment = town && momentOf(when, town.zone);
  const turned = turnedTo(sky, night);
  const still = turned && turned.lat === sky.lat && turned.lon === sky.lon && turned.tilt === sky.tilt;
  const looking = !!asked?.trim();
  // A press on anything else is an end to it, whether or not the browser gives that the focus.
  useEffect(() => {
    if (!looking) return;
    const elsewhere = (event: PointerEvent) => !page.current?.contains(event.target as Node) && setAsked(undefined);
    document.addEventListener("pointerdown", elsewhere);
    return () => document.removeEventListener("pointerdown", elsewhere);
  }, [looking]);
  /** So is the focus going to something else, but not to what is with the list; nor to nothing, as when a phone's keyboard is put away to see the list under it. */
  const onBlur = ({ relatedTarget }: React.FocusEvent) => (!looking || (relatedTarget && !page.current?.contains(relatedTarget))) && setAsked(undefined);
  return (
    <div className="sky-page sky-over" ref={page} onBlur={onBlur}>
      <label className="sky-over-field">
        <span>Over</span>
        <input
          ref={field}
          type="text"
          role="combobox"
          aria-expanded={looking && found.length > 0}
          aria-controls={list}
          aria-autocomplete="list"
          aria-activedescendant={found[at] && looking ? `${list}-${at}` : undefined}
          autoComplete="off"
          placeholder="Find a town"
          value={asked ?? (town ? `${town.name}, ${town.region}` : "")}
          onPointerDown={look}
          onFocus={(event) => event.target.select()}
          // There already, with a town in it: another is to be typed over that.
          onClick={() => asked === undefined && selectSoon()}
          onChange={(event) => {
            look();
            setAt(0);
            setAsked(event.target.value);
          }}
          onKeyDown={onKeyDown}
        />
      </label>
      {looking ? (
        <>
          <ul id={list} role="listbox" aria-label="Towns" className="sky-over-found">
            {found.map((one, i) => (
              <li
                key={i}
                ref={i === at ? chosen : undefined}
                id={`${list}-${i}`}
                role="option"
                aria-selected={i === at}
                // Before the field loses the keyboard, and the list with it.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  choose(one);
                  // And the phone's keyboard goes, from over the rest.
                  field.current?.blur();
                }}
              >
                <strong>{one.name}</strong> <span className="quiet">{one.region}</span>
              </li>
            ))}
          </ul>
          <p className="quiet" role="status">
            {!towns ? "Fetching the towns" : towns === "failed" ? "The towns couldn't be fetched. Type again to try again." : found.length ? <span className="visually-hidden">{found.length} found</span> : "No town of that name. Try one near it."}
          </p>
          <p className="quiet sky-over-from">
            Towns from Wikidata, time zones ©{" "}
            <a href={`${import.meta.env.BASE_URL}licences/towns.txt`} target="_blank" rel="noreferrer">
              OpenStreetMap contributors
            </a>
            .
          </p>
        </>
      ) : (
        <>
          <label className="sky-over-field">
            <span>When</span>
            <input type="datetime-local" value={when} min={earliest} max={latest} onChange={(event) => change({ when: event.target.value.slice(0, 16) })} />
          </label>
          <div className="earth-choices">
            <OptionCard className="earth-place" label="Standing" about="Overhead at your neck" chosen={!lying} onChoose={() => change({ lying: false })} />
            <OptionCard className="earth-place" label="Lying down" about="Overhead on your chest" chosen={lying} onChoose={() => change({ lying: true })} />
          </div>
          <Dial
            label={lying ? "Head to the" : "Facing"}
            value={ways[way]}
            less={{ arrow: "left", label: "Round to the left" }}
            more={{ arrow: "right", label: "Round to the right" }}
            onStep={(by) => change({ way: (way + by + ways.length) % ways.length })}
          />
          {turned && !still ? (
            <p>
              <Button onClick={() => turning.turn(turned, true)}>Turn it back to this sky</Button>
            </p>
          ) : (
            <p className="quiet" role="status">
              {!town
                ? "The night somebody was born, say. By the clocks there."
                : !moment
                  ? "It needs a date and a time, from 1900 to 2100."
                  : `On your chest, ${lying ? "what was overhead" : `the horizon to the ${ways[way]}`}: near ${nearestConstellation(-asSeen(sky).lon, sky.lat)}. ${moment.note ?? ""}`}
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default OverPage;
