import { useEffect, useState } from "react";
import { type Globe, kinds } from "../../globe/kinds";
import { wantsMaps } from "../../globe/maps";
import { loadMaps, mapsToHand } from "../../library/maps";
import type { Design, Tension } from "../../pattern/design";
import type { SweaterStitches } from "../../pattern/knitted";
import type { Sewing } from "../../reading/sewing";
import { fetchLaying, layingToHand } from "./useLaying";

/** What is embroidered on a jumper once it is knitted: its lines, how many constellations have any of theirs among them, and the metres of yarn it all takes. */
export interface Embroidered {
  lines: Sewing;
  figures: number;
  metres: number;
}

/** That, on a design's page: whether it is wanted, and what it comes to, once that is worked out. */
export interface Sewn {
  on: boolean;
  set: (on: boolean) => void;
  comes?: Embroidered;
  /** The name of the yarn it is sewn in. */
  yarn: string;
}

/** The slot of the yarn it is sewn in: a sky's white. */
export const sewnIn = "C";

/**
 * What is embroidered on a project's jumper, worked out a moment after its
 * page is there: what lays its sky is fetched, and its maps where it is laid
 * by one. Nothing where it has none, and until then; nor where that can't be
 * had, which is no reason to be without the rest of the page.
 *
 * `down` is its knitting from the neck down, at a `tension`. A globe of its
 * own is gone by what is in it, and not by the object, which every write of a
 * project makes anew: with each stitch knitted, that is.
 */
export const useEmbroidered = (wanted: boolean, sweater: Design, sizeId: string, down: SweaterStitches | undefined, tension: Tension, own: Globe | undefined): Embroidered | undefined => {
  const [found, setFound] = useState<{ of: SweaterStitches; globe: string; embroidered: Embroidered }>();
  const { stitchesPer10cm, roundsPer10cm } = tension;
  const written = own ? JSON.stringify(own) : "";
  useEffect(() => {
    const of = sweater.globe?.of;
    if (!wanted || !down || !of) return;
    let live = true;
    const globe = written ? (JSON.parse(written) as Globe) : kinds[of].published;
    const maps = sweater.globe!.maps;
    void Promise.all([fetchLaying(of), wantsMaps(globe) ? loadMaps(maps, sizeId) : undefined])
      .then(() => {
        const kit = layingToHand(of);
        if (!live || !kit?.embroidered) return;
        const at = { stitchesPer10cm, roundsPer10cm };
        const fabric = kit.layableOf(sweater, sizeId, down, at, () => mapsToHand(maps, sizeId))(globe);
        if (fabric) setFound({ of: down, globe: written, embroidered: kit.embroidered(fabric, globe, at) });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [wanted, sweater, sizeId, down, stitchesPer10cm, roundsPer10cm, written]);
  return wanted && found && found.of === down && found.globe === written ? found.embroidered : undefined;
};
