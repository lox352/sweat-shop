import { type Body, bodyParts } from "../body/body";

/**
 * A body as the settling feels it: how far any point is from its skin, and
 * which way is out.
 *
 * A signed distance field: at each point of a grid, the distance to the
 * nearest skin, negative inside. The grid is worked out once from the body's
 * mesh, and a stitch then asks for eight numbers however many triangles the
 * body has.
 *
 * Three of them, since not every piece lies on every part. The yoke goes
 * over all of it. The sweater's body lies on the trunk and each sleeve on its
 * arm: were they held off the whole, the armpit, where trunk and arm are one
 * solid, would push both out of the place where the fabric does go.
 *
 * And not the skin itself, but the body as a ball rolled over it would leave
 * it, the hollows filled that the ball cannot get into: knitting lies
 * straight across a small hollow and follows a wide one. The head is left
 * off, and only the neck kept, for a collar to rest on.
 */
export interface Field {
  /** The grid's first corner, its cells along each axis and how wide each is, in centimetres. */
  origin: readonly [number, number, number];
  size: readonly [number, number, number];
  cell: number;
  /** A distance a point, x quickest, then y, then z. */
  distance: Float32Array;
}

export interface Touch {
  whole: Field;
  trunk: Field;
  arms: Field;
}

const cell = 0.6;
/** How far beyond the skin the grid goes: past it, a stitch touches nothing. */
const margin = 6;
/** The radius of the ball rolled over the body, and over an arm alone, whose own curve is tighter. */
const ball = { whole: 5, trunk: 5, arms: 2 };

type Grid = Pick<Field, "origin" | "size" | "cell">;

/** The square of each cell's distance, in cells, to the nearest cell marked; into `nearest`, which cell that is. Felzenszwalb and Huttenlocher's, an axis at a time. */
const squaredDistances = ([nx, ny, nz]: Grid["size"], marked: (index: number) => boolean, nearest?: Int32Array): Float32Array => {
  const far = 1e12;
  const out = new Float32Array(nx * ny * nz);
  for (let index = 0; index < out.length; index++) {
    out[index] = marked(index) ? 0 : far;
    if (nearest) nearest[index] = index;
  }
  const longest = Math.max(nx, ny, nz);
  const line = new Float64Array(longest);
  const lineNearest = new Int32Array(longest);
  const roots = new Int32Array(longest);
  const edges = new Float64Array(longest + 1);
  const sweep = (start: number, step: number, count: number) => {
    for (let q = 0; q < count; q++) {
      line[q] = out[start + q * step];
      if (nearest) lineNearest[q] = nearest[start + q * step];
    }
    let k = 0;
    roots[0] = 0;
    edges[0] = -Infinity;
    edges[1] = Infinity;
    for (let q = 1; q < count; q++) {
      let cross = (line[q] + q * q - line[roots[k]] - roots[k] * roots[k]) / (2 * (q - roots[k]));
      while (cross <= edges[k]) {
        k--;
        cross = (line[q] + q * q - line[roots[k]] - roots[k] * roots[k]) / (2 * (q - roots[k]));
      }
      k++;
      roots[k] = q;
      edges[k] = cross;
      edges[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < count; q++) {
      while (edges[k + 1] < q) k++;
      const root = roots[k];
      out[start + q * step] = (q - root) * (q - root) + line[root];
      if (nearest) nearest[start + q * step] = lineNearest[root];
    }
  };
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) sweep((z * ny + y) * nx, 1, nx);
  for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) sweep(z * ny * nx + x, nx, ny);
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) sweep(y * nx + x, nx * ny, nz);
  return out;
};

/** The cells inside the skin: along each row of them, between every odd crossing of it and the next. */
const insideOf = ({ vertices, triangles }: Body, { origin, size: [nx, ny, nz] }: Grid): Uint8Array => {
  const inside = new Uint8Array(nx * ny * nz);
  const crossings: number[][] = Array.from({ length: ny * nz }, () => []);
  // A hair off the grid, so no row runs through a vertex.
  const nudge = 1e-4;
  for (let t = 0; t < triangles.length; t += 3) {
    const [a, b, c] = [triangles[t] * 3, triangles[t + 1] * 3, triangles[t + 2] * 3];
    const [ay, by, cy] = [a, b, c].map((v) => (vertices[v + 1] - origin[1]) / cell + nudge);
    const [az, bz, cz] = [a, b, c].map((v) => (vertices[v + 2] - origin[2]) / cell + 2 * nudge);
    const area = (by - ay) * (cz - az) - (cy - ay) * (bz - az);
    if (Math.abs(area) < 1e-12) continue;
    const [y0, y1] = [Math.max(0, Math.ceil(Math.min(ay, by, cy))), Math.min(ny - 1, Math.floor(Math.max(ay, by, cy)))];
    const [z0, z1] = [Math.max(0, Math.ceil(Math.min(az, bz, cz))), Math.min(nz - 1, Math.floor(Math.max(az, bz, cz)))];
    for (let z = z0; z <= z1; z++) {
      for (let y = y0; y <= y1; y++) {
        const v = ((y - ay) * (cz - az) - (cy - ay) * (z - az)) / area;
        const w = ((by - ay) * (z - az) - (y - ay) * (bz - az)) / area;
        if (v < 0 || w < 0 || v + w > 1) continue;
        const x = vertices[a] + v * (vertices[b] - vertices[a]) + w * (vertices[c] - vertices[a]);
        crossings[z * ny + y].push((x - origin[0]) / cell);
      }
    }
  }
  crossings.forEach((row, at) => {
    row.sort((p, q) => p - q);
    for (let k = 0; k + 1 < row.length; k += 2) {
      for (let x = Math.max(0, Math.ceil(row[k])); x <= Math.min(nx - 1, row[k + 1]); x++) inside[at * nx + x] = 1;
    }
  });
  return inside;
};

/** The solid as a ball rolled over it leaves it: grown by the ball, and what is further inside that than the ball kept. */
const filled = (size: Grid["size"], solid: (index: number) => boolean, radius: number): Uint8Array => {
  const reach = (radius / cell) ** 2;
  const grown = squaredDistances(size, solid);
  const back = squaredDistances(size, (index) => grown[index] > reach);
  return Uint8Array.from(back, (d, index) => (d > reach || solid(index) ? 1 : 0));
};

/** How far each cell is from the edge of a solid, evened over its neighbours so that its steps are not felt. */
const fieldOf = (grid: Grid, solid: Uint8Array): Field => {
  const [nx, ny, nz] = grid.size;
  const outside = squaredDistances(grid.size, (index) => solid[index] === 1);
  const within = squaredDistances(grid.size, (index) => solid[index] === 0);
  let from: Float32Array = Float32Array.from(outside, (d, index) => (Math.sqrt(d) - Math.sqrt(within[index])) * cell);
  for (const [step, count] of [[1, nx], [nx, ny], [nx * ny, nz]]) {
    const to = new Float32Array(from.length);
    for (let index = 0; index < from.length; index++) {
      const place = Math.floor(index / step) % count;
      const before = place > 0 ? from[index - step] : from[index];
      const after = place + 1 < count ? from[index + step] : from[index];
      to[index] = (before + 2 * from[index] + after) / 4;
    }
    from = to;
  }
  return { ...grid, distance: from };
};

/** A body as it is felt. A second or two's work, once a body. */
export const touchOf = (body: Body): Touch => {
  const { vertices, parts } = body;
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let v = 0; v < parts.length; v++) {
    if (parts[v] === bodyParts.head) continue;
    for (let axis = 0; axis < 3; axis++) {
      low[axis] = Math.min(low[axis], vertices[v * 3 + axis]);
      high[axis] = Math.max(high[axis], vertices[v * 3 + axis]);
    }
  }
  // Not below where the mesh ends: there it is open, and has no inside.
  const origin = [low[0] - margin, low[1] + 1, low[2] - margin] as const;
  const size = [0, 1, 2].map((axis) => Math.ceil((high[axis] + margin - origin[axis]) / cell) + 1) as [number, number, number];
  const grid: Grid = { origin, size, cell };
  const [nx, ny] = size;

  const inside = insideOf(body, grid);
  // Each cell is of the part its nearest vertex is of.
  const partAt = new Int8Array(inside.length).fill(-1);
  for (let v = 0; v < parts.length; v++) {
    const [x, y, z] = [0, 1, 2].map((axis) => Math.round((vertices[v * 3 + axis] - origin[axis]) / cell));
    if (x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < size[2]) partAt[(z * ny + y) * nx + x] = parts[v];
  }
  const nearest = new Int32Array(inside.length);
  squaredDistances(size, (index) => partAt[index] >= 0, nearest);
  const partOf = (index: number) => partAt[nearest[index]];

  const solid = (of: (part: number) => boolean, radius: number) => filled(size, (index) => inside[index] === 1 && of(partOf(index)), radius);
  const left = solid((part) => part === bodyParts.left, ball.arms);
  const right = solid((part) => part === bodyParts.right, ball.arms);
  return {
    whole: fieldOf(grid, solid((part) => part !== bodyParts.head, ball.whole)),
    trunk: fieldOf(grid, solid((part) => part === bodyParts.trunk, ball.trunk)),
    arms: fieldOf(grid, left.map((value, index) => value | right[index])),
  };
};

/** How far a point is from the skin, positive outside it; into `out`, which way is out. Beyond the grid, further than anything is felt. */
export const distanceAt = (field: Field, x: number, y: number, z: number, out?: Float64Array): number => {
  const { origin, size, distance } = field;
  const [nx, ny] = size;
  const fx = (x - origin[0]) / field.cell;
  const fy = (y - origin[1]) / field.cell;
  const fz = (z - origin[2]) / field.cell;
  if (!(fx >= 0 && fy >= 0 && fz >= 0 && fx < nx - 1 && fy < ny - 1 && fz < size[2] - 1)) return margin;
  const [ix, iy, iz] = [fx | 0, fy | 0, fz | 0];
  const [tx, ty, tz] = [fx - ix, fy - iy, fz - iz];
  const at = (iz * ny + iy) * nx + ix;
  const up = at + nx;
  const on = at + nx * ny;
  const both = on + nx;
  // Along x on each of the cell's four edges that way, then y, then z: and the slope of each, which is the field's own.
  const [a0, a1, b0, b1] = [distance[at], distance[at + 1], distance[up], distance[up + 1]];
  const [c0, c1, d0, d1] = [distance[on], distance[on + 1], distance[both], distance[both + 1]];
  const [a, b, c, d] = [a0 + (a1 - a0) * tx, b0 + (b1 - b0) * tx, c0 + (c1 - c0) * tx, d0 + (d1 - d0) * tx];
  const near = a + (b - a) * ty;
  const far = c + (d - c) * ty;
  if (out) {
    const gx = ((a1 - a0) * (1 - ty) + (b1 - b0) * ty) * (1 - tz) + ((c1 - c0) * (1 - ty) + (d1 - d0) * ty) * tz;
    const gy = (b - a) * (1 - tz) + (d - c) * tz;
    const gz = far - near;
    const length = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
    out[0] = gx / length;
    out[1] = gy / length;
    out[2] = gz / length;
  }
  return near + (far - near) * tz;
};
