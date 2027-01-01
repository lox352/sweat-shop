import React from "react";
import OptionCard from "../../components/OptionCard";
import type { Sewn } from "../useEmbroidered";
import "../globe.css";

/** The constellations: whether their figures are embroidered on it, star to star, once it is knitted. */
const ConstellationsPage: React.FC<{ sewing: Sewn }> = ({ sewing: { on, set, comes, yarn } }) => (
  <div className="earth-on-it sky-page">
    <div className="earth-choices">
      <OptionCard className="earth-place" label="Embroidered" about="In chain stitch, star to star" chosen={on} onChoose={() => set(true)} />
      <OptionCard className="earth-place" label="Stars alone" about="Nothing between them" chosen={!on} onChoose={() => set(false)} />
    </div>
    <p className="quiet" role="status">
      {on && comes
        ? `${comes.lines.length.toLocaleString("en-GB")} lines of ${comes.figures} constellations, in about ${comes.metres}m of ${yarn}. Sewn on once it is knitted, when its chart draws each one.`
        : "Sewn on once it is knitted, and no part of the pattern: you can change your mind on the jumper's own page."}
    </p>
  </div>
);

export default ConstellationsPage;
