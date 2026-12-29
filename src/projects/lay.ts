import { type Earth, keptEarth } from "../globe/which";
import { layableOf, withEarth, withTwinsEarth } from "../globe/laid";
import type { Maps } from "../globe/maps";
import { type EditionFile } from "../library/editions/format";
import { asEdition } from "../library/editions/own";
import type { Design, Tension } from "../pattern/design";
import type { SweaterStitches } from "../pattern/knitted";

/**
 * A knitter's own Earth on a jumper, as knitting to keep: the edition, and
 * from the bottom up the same jumper from the neck down, which is laid first
 * and which it is drawn as (see library/fit's Fitted.twin).
 *
 * `down` is the jumper from the neck down, `up` the same one turned over
 * where it is to be knitted so: as published, or worked out for its knitter's
 * tension, which is then the `tension` it is at. An Earth laid
 * by another map than the published wants the size's `maps`: see library/maps.
 */
export const withOwnEarth = async (
  design: Pick<Design, "id" | "globe">,
  sizeId: string,
  { down, up }: { down: SweaterStitches; up?: SweaterStitches },
  tension: Tension,
  earth: Earth,
  maps?: Maps,
): Promise<{ file: EditionFile; twin?: EditionFile }> => {
  const laid = withEarth(down, layableOf(design, sizeId, down, tension, () => maps), keptEarth(earth));
  const file = await asEdition(laid, design.id, sizeId);
  if (!up) return { file };
  return { file: await asEdition(withTwinsEarth(up, laid, file.edition), design.id, sizeId), twin: file };
};
