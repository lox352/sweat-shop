import React, { useEffect, useRef, useState } from "react";
import type { Earth } from "../../globe/which";
import type { Turning } from "./useTurning";

/**
 * Where the device is, to the nearest degree: all the knitting can show, a
 * stitch being a degree or two of the Earth, and no nearer than it need be
 * in a link that may be shared.
 */
const whereYouAre = () =>
  new Promise<{ lat: number; lon: number }>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ lat: Math.round(coords.latitude), lon: Math.round(coords.longitude) }),
      reject,
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 60 * 60 * 1000 },
    ),
  );

/** What a browser gives as its reason where it was not allowed to say. */
const refused = 1;

/** How long it looks before it can be asked again, in milliseconds: some browsers never say that their question was put away unanswered. */
const patience = 20_000;

/** What is said over the globe, for as long as it takes to read. */
const words = { asking: "Looking for you", failed: "Couldn't find you", refused: "Your browser won't say" };

/**
 * Where you are, put at the front: a button at the globe's edge, as a map has
 * one. The place is asked for at a tap and not before, by the browser, and
 * goes nowhere but into the jumper and its link. Where the browser has been
 * told not to say, there is no button.
 *
 * It can be a while coming, and the globe is the knitter's meanwhile: turned
 * by hand since, or left for another page, it stays as they have it.
 */
const WhereYouAre: React.FC<{ turning: Turning<Earth> }> = ({ turning }) => {
  const [state, setState] = useState<"ready" | "asking" | "failed" | "refused">("ready");
  const [told, setTold] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    let gone = false;
    void navigator.permissions?.query({ name: "geolocation" }).then(
      (permission) => !gone && permission.state === "denied" && setState("refused"),
      () => undefined,
    );
    return () => {
      gone = true;
    };
  }, []);
  useEffect(() => {
    if (!told) return;
    const said = window.setTimeout(() => {
      setTold(false);
      setState((now) => (now === "failed" ? "ready" : now));
    }, 4000);
    return () => window.clearTimeout(said);
  }, [told]);
  // Only a page with a secure address is ever told.
  if (!("geolocation" in navigator) || !window.isSecureContext) return null;

  const find = () => {
    if (state === "asking") return;
    const was = turning.now();
    setTold(false);
    setState("asking");
    const waiting = window.setTimeout(() => setState((now) => (now === "asking" ? "ready" : now)), patience);
    void whereYouAre().finally(() => window.clearTimeout(waiting)).then(
      (place) => {
        setState("ready");
        const here = button.current && !button.current.closest("[inert]");
        if (here && turning.now() === was) turning.turn({ ...was, ...place, tilt: 0 }, true);
      },
      (why: Partial<GeolocationPositionError>) => {
        const not = why.code === refused;
        // The button is about to go, and the keyboard is not to go with it.
        if (not && document.activeElement === button.current) button.current?.parentElement?.querySelector("canvas")?.focus();
        setState(not ? "refused" : "failed");
        setTold(true);
      },
    );
  };
  const asking = state === "asking";
  return (
    <>
      {state !== "refused" && (
        <button
          ref={button}
          type="button"
          className={`earth-locate${asking ? " is-asking" : ""}`}
          aria-label="Put where you are at the front"
          title="Put where you are at the front. Your browser will ask first, and the place, to the nearest degree, goes nowhere but into the jumper and its link."
          aria-busy={asking || undefined}
          aria-disabled={asking || undefined}
          onClick={find}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="9" cy="9" r="5" />
            <circle cx="9" cy="9" r="1.6" fill="currentColor" stroke="none" />
            <path d="M9 1v3M9 14v3M1 9h3M14 9h3" />
          </svg>
        </button>
      )}
      {/* While it looks, the ring round the button is what is seen. */}
      <span className={told ? "earth-locate-said" : "visually-hidden"} role="status">
        {asking ? words.asking : told && state !== "ready" ? words[state] : ""}
      </span>
    </>
  );
};

export default WhereYouAre;
