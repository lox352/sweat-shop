import { type Worn, numbers } from "./worn";

/** How far apart what is kept of a shape is looked up by, in centimetres: further than its points are apart. */
const near = 2.4;
/** How far apart the rows that are kept are: a yoke with short rows in it has one for every round, and a few say as much. */
const rowsApart = 1.2;

/**
 * A worn sweater's own idea of the skin under it: every point of its shape
 * says how far it is clear of the skin, and so where the skin is, facing the
 * way the shape does there. Moves a point that is under it out to it, in
 * place, and leaves any other where it is - one nowhere near the shape too,
 * as a stitch off the end of it is.
 */
export const skinUnder = (worn: Worn): ((positions: Float32Array, id: number) => void) => {
  /** Six numbers a point: where the skin under it is, and which way is out. */
  const skin: number[] = [];
  const cells = new Map<number, number[]>();
  const cellOf = (x: number, y: number, z: number) => (Math.floor(x / near) + 512) * 1048576 + (Math.floor(y / near) + 512) * 1024 + Math.floor(z / near) + 512;

  for (const { rows, cols, points, length: long } of Object.values(worn)) {
    const every = Math.max(Math.floor((rowsApart * (rows - 1)) / long), 1);
    const facing: number[][] = [];
    /** Whether the way worked out is out from the middle of its row, as a rule. */
    let outward = 0;
    for (let row = 0; row < rows; row++) {
      const middle = [0, 1, 2].map((axis) => Array.from({ length: cols }, (_, col) => points[(row * cols + col) * numbers + axis]).reduce((sum, value) => sum + value, 0) / cols);
      const [above, below] = [Math.max(row - 1, 0), Math.min(row + 1, rows - 1)];
      for (let col = 0; col < cols; col++) {
        const across = (axis: number) => points[(row * cols + ((col + 1) % cols)) * numbers + axis] - points[(row * cols + ((col + cols - 1) % cols)) * numbers + axis];
        const down = (axis: number) => points[(below * cols + col) * numbers + axis] - points[(above * cols + col) * numbers + axis];
        const [x, y, z] = [0, 1, 2].map((axis) => across((axis + 1) % 3) * down((axis + 2) % 3) - across((axis + 2) % 3) * down((axis + 1) % 3));
        const length = Math.hypot(x, y, z) || 1;
        facing.push([x / length, y / length, z / length]);
        outward += facing[facing.length - 1].reduce((sum, value, axis) => sum + value * (points[(row * cols + col) * numbers + axis] - middle[axis]), 0);
      }
    }
    facing.forEach((way, index) => {
      if (Math.floor(index / cols) % every !== 0) return;
      const at = index * numbers;
      const out = way.map((value) => value * Math.sign(outward));
      const [x, y, z] = [0, 1, 2].map((axis) => points[at + axis] - points[at + 3] * out[axis]);
      const cell = cellOf(x, y, z);
      if (!cells.has(cell)) cells.set(cell, []);
      cells.get(cell)!.push(skin.length);
      skin.push(x, y, z, ...out);
    });
  }

  const way = new Float64Array(3);
  return (positions, id) => {
    const x = positions[id * 3];
    const y = positions[id * 3 + 1];
    const z = positions[id * 3 + 2];
    let total = 0;
    let under = 0;
    way.fill(0);
    for (let step = 0; step < 27; step++) {
      const cell = cells.get(cellOf(x + ((step % 3) - 1) * near, y + ((Math.floor(step / 3) % 3) - 1) * near, z + (Math.floor(step / 9) - 1) * near));
      if (!cell) continue;
      for (const at of cell) {
        const dx = x - skin[at];
        const dy = y - skin[at + 1];
        const dz = z - skin[at + 2];
        const apart = dx * dx + dy * dy + dz * dz;
        if (apart >= near * near) continue;
        // Evened over all that is near, the nearest counting most, so that a stitch and the next are moved alike.
        const weight = (1 - apart / (near * near)) ** 2;
        total += weight;
        under -= weight * (dx * skin[at + 3] + dy * skin[at + 4] + dz * skin[at + 5]);
        way[0] += weight * skin[at + 3];
        way[1] += weight * skin[at + 4];
        way[2] += weight * skin[at + 5];
      }
    }
    if (total === 0 || under <= 0) return;
    const length = Math.hypot(way[0], way[1], way[2]) || 1;
    for (let axis = 0; axis < 3; axis++) positions[id * 3 + axis] += (under / total) * (way[axis] / length);
  };
};
