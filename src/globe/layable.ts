import { cmPerUnit } from "../constants";
import type { Tension } from "../pattern/design";
import type { Knitting } from "../pattern/knitting";
import { type Fabric, fabricOf } from "./fabric";
import { hangOf } from "./hangs";

/** A jumper as something to lay a globe on: one of a construction and a size (see hangs), knitted from the neck down at a tension. Shapes keep true on it, or `areas` do. */
export const layable = (knitting: Knitting, construction: string, size: string, tension: Tension, areas = false): Fabric => fabricOf(knitting, cmPerUnit(tension), hangOf(construction, size), areas);
