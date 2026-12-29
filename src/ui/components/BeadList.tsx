import React, { useMemo } from "react";
import { beadsIn } from "../../pattern/beads";
import type { Stitch } from "../../pattern/Stitch";
import { BeadSwatch } from "../chart/ChartHelp";
import "./WoolList.css";

/** How many more than it needs to buy: a tenth, as with the wool, to a round number. Some are cracked, and some roll under the sofa. */
const toBuy = (count: number) => Math.ceil((count * 1.1) / 10) * 10;

/** The beads a sweater is knitted with, if any: what to buy, a row a bead, under its wool. */
const BeadList: React.FC<{ stitches: Stitch[] }> = ({ stitches }) => {
  const all = useMemo(() => beadsIn(stitches), [stitches]);
  if (all.length === 0) return null;
  const count = all.reduce((total, one) => total + one.count, 0);
  return (
    <section className="bead-list" aria-label="Beads">
      <p>
        <strong>Beads</strong>{" "}
        <span className="quiet">
          · {all.length} {all.length === 1 ? "kind" : "kinds"} · {count.toLocaleString()} {count === 1 ? "bead" : "beads"}
        </span>
      </p>
      <ul>
        {all.map(({ bead, count: on }) => (
          <li key={bead.id}>
            <BeadSwatch bead={bead} />
            <span>
              <strong>{bead.tone}</strong> {bead.size}
              <span className="quiet wool-row-count">
                {on.toLocaleString()} on the jumper · buy about {toBuy(on).toLocaleString()}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <p className="quiet">And a crochet hook fine enough to go through the smallest: 0.75mm or so. Each bead is slid onto its stitch as you come to it, so there are none to string beforehand.</p>
    </section>
  );
};

export default React.memo(BeadList);
