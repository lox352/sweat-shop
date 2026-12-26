import { useEffect, useState } from "react";
import type { Body } from "../body/body";
import type { SizeAbout } from "../pattern/design";
import { loadBody, wearerOf } from "../library/bodies";
import { loadShape, shapeOf } from "../library/shapes";
import type { Worn } from "../worn/worn";

/** How a size of a design is worn: the surfaces it hangs in, and who is in it. */
export interface Shape {
  /** None, where the size is not settled yet or its shape can't be fetched: it is drawn laid out, with nobody in it. */
  worn?: Worn;
  body?: Body;
}

/**
 * "?settled=0" draws the sweater laid out, as it starts, rather than as it is
 * worn, which is the only way to see what the settling is worth.
 */
const settledWanted = () =>
  typeof window === "undefined" ||
  new URLSearchParams(window.location.hash.split("?")[1] ?? "").get("settled") !== "0";

/** Shapes and bodies had already this visit, so that moving between pages fetches none again. What could not be had is asked for afresh. */
const known = new Map<string, Shape>();

/** And each body fetched once, and the one body whatever it is wearing, which is how the camera knows them: see model/FrameModel. */
const bodies = new Map<number, Promise<Body | undefined>>();
const bodyOf = (chest: number): Promise<Body | undefined> => {
  const asked = bodies.get(chest);
  if (asked) return asked;
  const loading = loadBody(chest).then((body) => {
    if (!body) bodies.delete(chest);
    return body;
  });
  bodies.set(chest, loading);
  return loading;
};

const none: Shape = {};

/**
 * How a size is worn, and whether that is still on its way: nothing should be
 * drawn until it has answered, so that a sweater is never seen jumping into
 * its shape.
 */
export const useShape = (sweaterId: string, size: SizeAbout): { waiting: boolean; shape: Shape } => {
  const name = settledWanted() ? shapeOf(sweaterId, size.id) : undefined;
  const chest = wearerOf(size);
  const [answered, setAnswered] = useState<{ name: string; shape: Shape }>();

  useEffect(() => {
    if (!name || known.has(name)) return;
    let live = true;
    void Promise.all([loadShape(name), bodyOf(chest)]).then(([worn, body]) => {
      // Laid out, a sweater fits nobody.
      const shape = worn ? { worn, body } : none;
      if (worn && body) known.set(name, shape);
      if (live) setAnswered({ name, shape });
    });
    return () => {
      live = false;
    };
  }, [name, chest]);

  if (!name) return { waiting: false, shape: none };
  const shape = known.get(name) ?? (answered?.name === name ? answered.shape : undefined);
  return { waiting: !shape, shape: shape ?? none };
};
