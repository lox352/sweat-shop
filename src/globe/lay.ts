import { cmPerUnit } from "../constants";
import type { SlotId, Tension } from "../pattern/design";
import type { Knitting } from "../pattern/knitting";
import { earthCells } from "./earth";
import { paint } from "./dye";
import { type Fabric, fabricOf } from "./fabric";
import { hangOf } from "./hangs";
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

/** A jumper as something to lay a globe on: one of a construction and a size (see hangs), knitted from the neck down at a tension. Shapes keep true on it, or `areas` do. */
export const layable = (knitting: Knitting, construction: string, size: string, tension: Tension, areas = false): Fabric => fabricOf(knitting, cmPerUnit(tension), hangOf(construction, size), areas);

/** Each fabric stitch's yarn, by its place in the fabric. */
export const yarnsOf = (fabric: Fabric, earth: Earth, out?: Uint8Array): Uint8Array => paint(fabric, rotationOf(earth), earthCells(earth), earth.two, out);
