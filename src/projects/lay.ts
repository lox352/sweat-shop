import type { Globe } from "../globe/kinds";
import { kindOf } from "../globe/kinds";
import type { Maps } from "../globe/maps";
import { type Layable, asTwin, layableOf } from "../globe/relaid";
import { type EditionFile } from "../library/editions/format";
import { asEdition } from "../library/editions/own";
import type { Design, Tension } from "../pattern/design";
import type { SweaterStitches } from "../pattern/knitted";

/** What puts a globe on a jumper knitted from the neck down: laid's withEarth, or sky/laid's withSky. */
export type Lay<G extends Globe> = (knitted: SweaterStitches, on: Layable, globe: G) => SweaterStitches;

/**
 * A knitter's own globe on a jumper, as knitting to keep: the edition, and
 * from the bottom up the same jumper from the neck down, which is laid first
 * and which it is drawn as (see library/fit's Fitted.twin).
 *
 * `down` is the jumper from the neck down, `up` the same one turned over
 * where it is to be knitted so: as published, or worked out for its knitter's
 * tension, which is then the `tension` it is at. A globe laid
 * by another map than the published wants the size's `maps`: see library/maps.
 */
export const withOwn = async <G extends Globe>(
  lay: Lay<G>,
  design: Pick<Design, "id" | "globe">,
  sizeId: string,
  { down, up }: { down: SweaterStitches; up?: SweaterStitches },
  tension: Tension,
  globe: G,
  maps?: Maps,
): Promise<{ file: EditionFile; twin?: EditionFile }> => {
  const laid = lay(down, layableOf(design, sizeId, down, tension, () => maps), kindOf(globe).keep(globe) as G);
  const file = await asEdition(laid, design.id, sizeId);
  if (!up) return { file };
  return { file: await asEdition(asTwin(up, laid, file.edition), design.id, sizeId), twin: file };
};
