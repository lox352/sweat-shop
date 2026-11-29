/**
 * What the chart's sums cost, away from any browser: building a sweater's
 * scene, working out what a phone's box shows from each place up the chart,
 * and painting a phone's screen and a desktop window of it.
 *
 *     node scripts/chart-bench.mjs
 *
 * The painting is timed against a context that draws nothing, so it is the
 * JavaScript's share of a frame; the browser's own drawing comes on top.
 * Each figure is the median of several runs, in milliseconds.
 */
import { withSite } from "./settlement-plan.mjs";

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const time = (runs, work) => {
  const out = [];
  for (let i = 0; i < runs; i++) {
    const started = performance.now();
    work(i);
    out.push(performance.now() - started);
  }
  return median(out);
};

/** A canvas that draws nothing, for timing what is asked of it. */
const nothing = new Proxy(
  {},
  {
    get: (target, key) => (key in target ? target[key] : () => {}),
    set: (target, key, value) => {
      target[key] = value;
      return true;
    },
  },
);

await withSite(async (load) => {
  const { sweaterById } = await load("/src/compiler/designs/index.ts");
  const { buildSweater } = await load("/src/compiler/engine/engine.ts");
  const { layOutSweater } = await load("/src/reading/layout.ts");
  const { sceneOf } = await load("/src/ui/chart/chart-scene.ts");
  const { PlaceChart } = await load("/src/ui/chart/place.ts");
  const { gutter, paintRegion, laidOutPlaces, laidOutRows, defaultColours } = await load("/src/ui/chart/chart-painter.ts");
  /** A phone's box, scrolled from the right, as places are worked out for it: see place. */
  const phone = (cell, width = 390, height = 664) => ({
    cell,
    across: { size: width, near: 0, far: gutter(cell), home: 1 },
    down: { size: height, near: 0, far: 0, home: 0 },
  });

  for (const [id, size] of [["hamefarin", "4xl"], ["paul-klee", "6xl"]]) {
    const sweater = sweaterById(id);
    const built = buildSweater(sweater, size);
    const layout = layOutSweater(built.stitches, built.rounds, built.roundKinds, built.roundPieces);
    const scene = sceneOf(layout, built.stitches, built.rounds);
    const build = time(5, () => sceneOf(layout, built.stitches, built.rounds));

    // A walk up the chart a row at a time, half way across it: what the box shows from each place, worked out for the first time.
    const chart = new PlaceChart(scene);
    const middle = Math.round(layout.columns / 2);
    let changes = 0;
    let was = "";
    const steps = [];
    for (let row = 1; row <= layout.rows; row++) {
      const started = performance.now();
      const screen = chart.screen(middle, row, phone(16));
      steps.push(performance.now() - started);
      const lines = `${screen.columns.order.join()}|${screen.rows.order.join()}`;
      if (lines !== was) changes++;
      was = lines;
    }

    const palette = Object.fromEntries(scene.slots.map((slot, i) => [slot, { name: slot, hex: `#${(i * 2654435761 >>> 8).toString(16).padStart(6, "0").slice(0, 6)}` }]));
    const paint = (width, height, cell, closed) => {
      let places = { ...laidOutPlaces(layout.columns, cell), ...laidOutRows(layout.rows, cell) };
      let y = layout.rows * cell - height;
      if (closed) {
        // As the box shows it from the chart's foot, half way across: its lines closed up.
        const screen = new PlaceChart(scene).screen(Math.round(layout.columns / 2), 1, phone(cell, width, height));
        places = { left: screen.across.start, width: screen.across.size, top: screen.down.start, height: screen.down.size };
        y = screen.down.start[0] - height;
      }
      const state = { cell, ...places, palette, progress: built.stitches.length / 2, hatch: [], onHold: [], colours: defaultColours, ratio: 3 };
      return time(9, (i) => paintRegion(nothing, { x: (i % 3) * 40, y, width, height }, scene, state));
    };

    console.log(`${id} ${size}: ${layout.columns} columns, ${layout.rows} rows, ${layout.cells.size} stitches`);
    console.log(`  scene built                 ${build.toFixed(1)} ms`);
    console.log(`  what the box shows, a place ${median(steps).toFixed(3)} ms median, ${Math.max(...steps).toFixed(3)} ms at most; ${changes} changes of the lines showing up the whole chart`);
    console.log(`  phone screen, 390 x 664     ${paint(390, 664, 8).toFixed(2)} ms at cell 8, ${paint(390, 664, 16).toFixed(2)} ms at cell 16`);
    console.log(`  desktop window, 1440 x 900  ${paint(1440, 900, 8).toFixed(2)} ms at cell 8, ${paint(1440, 900, 16).toFixed(2)} ms at cell 16`);
    console.log(`  phone screen, closed up     ${paint(390, 664, 8, true).toFixed(2)} ms at cell 8`);
  }
});
