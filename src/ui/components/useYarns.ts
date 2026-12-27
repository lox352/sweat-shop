import { useEffect, useState } from "react";

/**
 * Every yarn's shades, and the cards they are laid out on: fetched when
 * shades are first shown and kept, never on the way to a design, since most
 * visits never need them.
 */
export type Yarns = typeof import("../../pattern/yarns");

let fetched: Yarns | undefined;

export const useYarns = (): Yarns | undefined => {
  const [yarns, setYarns] = useState(fetched);
  useEffect(() => {
    if (yarns) return;
    let live = true;
    void import("../../pattern/yarns").then((module) => {
      fetched = module;
      if (live) setYarns(module);
    });
    return () => {
      live = false;
    };
  }, [yarns]);
  return yarns;
};
