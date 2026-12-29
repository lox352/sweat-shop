import type { SlotId } from "../pattern/design";
import { earthCells } from "./earth";
import { paint } from "./dye";
import type { Fabric } from "./fabric";
import { rotationOf } from "./turn";
import type { Earth } from "./which";

/**
 * The Earth laid on a jumper: which yarn each stitch of it is in.
 *
 * A pattern here is a sequence of stitches with a yarn to each, worked out
 * beforehand. An Earth jumper is one of those too, but its picture is of the
 * whole of it, which can be turned; so it is made in two parts. The knitting
 * comes first and says nothing of colour; then the Earth is laid on it, and
 * each stitch is in the yarn of the place on the globe it lies over.
 */
/** The Earth's yarns as an Earth jumper's slots: see earth's Yarn. */
export const slots: SlotId[] = ["A", "B", "C", "D"];

/** Each fabric stitch's yarn, by its place in the fabric. */
export const yarnsOf = (fabric: Fabric, earth: Earth, out?: Uint8Array): Uint8Array => paint(fabric, rotationOf(earth), earthCells(earth), earth.two, out);
