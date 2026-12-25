import { describe, expect, it } from "vitest";
import { balanced } from "./balance";
import { type Surface, type Worn, numbers } from "./worn";

/** A tube about an upright line, its rounds beginning at its back, pushed over to one side and with one side of it dropped. */
const tube = (middle: number, pushed: number, dropped: number, around = 60): Surface => {
  const [rows, cols] = [5, 12];
  const points = new Float32Array(rows * cols * numbers);
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const turn = (2 * Math.PI * col) / cols;
      const x = 10 * Math.sin(turn);
      points.set([middle + pushed + x, -row * 5 - (x > 0 ? dropped : 0), -8 * Math.cos(turn), 1], (row * cols + col) * numbers);
    }
  }
  return { rows, cols, points, around: Array.from({ length: rows }, () => around), length: 20 };
};
const mirrored = ({ cols, points }: Surface, row: number, col: number) => {
  const at = (row * cols + ((cols - col) % cols)) * numbers;
  return [-points[at], points[at + 1], points[at + 2]];
};

describe("a worn sweater balanced", () => {
  const worn: Worn = { body: tube(0, 1, 2), "sleeve-left": tube(30, 0, 4), "sleeve-right": tube(-30, 0, 0) };

  it("is its own mirror image, a sleeve the other's", () => {
    const even = balanced(worn);
    for (const [one, other] of [["body", "body"], ["sleeve-left", "sleeve-right"]]) {
      const { rows, cols, points } = even[one];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const at = (row * cols + col) * numbers;
          mirrored(even[other], row, col).forEach((value, axis) => expect(points[at + axis]).toBeCloseTo(value, 4));
        }
      }
    }
  });

  it("is half way between what it was and its mirror image, and one that was even is as it was", () => {
    const even = balanced(worn);
    const mean = ({ points }: Surface, axis: number) => points.reduce((sum, value, index) => (index % numbers === axis ? sum + value : sum), 0) / (points.length / numbers);
    expect(mean(even.body, 0)).toBeCloseTo(0, 4);
    expect(mean(even["sleeve-left"], 1)).toBeCloseTo((mean(worn["sleeve-left"], 1) + mean(worn["sleeve-right"], 1)) / 2, 4);
    balanced(even).body.points.forEach((value, index) => expect(value).toBeCloseTo(even.body.points[index], 4));
  });

  it("is left as it came to rest where its sleeves are not the same", () => {
    const odd = { ...worn, "sleeve-left": tube(30, 0, 4, 80) };
    expect(balanced(odd)).toBe(odd);
  });
});
