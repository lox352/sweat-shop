import { describe, expect, it, vi } from "vitest";
import type { PieceOffered } from "../../reading/pieces";
import { listed, pieceNote } from "./pieceNotes";

const piece = (index: number, name: string, begun = false): PieceOffered => ({
  index,
  name,
  at: 0,
  first: 1,
  last: 10,
  begun,
  finished: false,
  ready: true,
});
const [body, left, right] = [piece(0, "Body", true), piece(1, "Left sleeve"), piece(2, "Right sleeve")];

describe("names in a list", () => {
  it("are said as a sentence says them", () => {
    expect(listed([])).toBe("");
    expect(listed(["a"])).toBe("a");
    expect(listed(["a", "b"])).toBe("a and b");
    expect(listed(["a", "b", "c"])).toBe("a, b and c");
    expect(listed(["a", "b", "c"], true)).toBe("a, b or c");
  });
});

describe("a note on the pieces", () => {
  const actions = () => ({ onKnit: vi.fn(), onChoose: vi.fn(), onDismiss: vi.fn() });

  it("at the start, says any piece can be begun with, and offers the one other by name", () => {
    const two = pieceNote({ kind: "start", hand: left, others: [right, body] }, actions());
    expect([two.heading, two.text, two.action?.label]).toEqual([
      "Begin with any piece",
      "The pattern begins with the left sleeve. The right sleeve or the body can come first instead: each piece keeps its own place.",
      "Choose a piece",
    ]);
    const given = actions();
    const one = pieceNote({ kind: "start", hand: left, others: [right] }, given);
    expect(one.action?.label).toBe("Right sleeve first");
    one.action?.onClick();
    expect(given.onKnit).toHaveBeenCalledWith(2);
  });

  it("once others can be begun, says so, and the way to them", () => {
    const given = actions();
    const note = pieceNote({ kind: "opened", hand: body, others: [left, right] }, given);
    expect([note.kind, note.heading, note.text, note.action?.label]).toEqual([
      "pieces",
      "The pieces, in any order",
      "The left sleeve and the right sleeve can be begun now too. Carry on with the body, as the pattern goes, or begin another whenever you like: each piece keeps its own place.",
      "Choose a piece",
    ]);
    note.action?.onClick();
    note.onDismiss();
    expect([given.onChoose, given.onDismiss].map((one) => one.mock.calls.length)).toEqual([1, 1]);
    const one = pieceNote({ kind: "opened", hand: body, others: [left] }, actions());
    expect([one.text, one.action?.label]).toEqual([
      "The left sleeve can be begun now too. Carry on with the body, as the pattern goes, or begin it whenever you like: each piece keeps its own place.",
      "Begin the left sleeve",
    ]);
  });

  it("says a piece is finished and what is next, where it was left, with the other there is", () => {
    const next = pieceNote({ kind: "finished", finished: body, hand: left, others: [right] }, actions());
    expect([next.kind, next.heading, next.text, next.action?.label]).toEqual(["finished", "The body is finished", "The left sleeve is next, as the pattern goes.", "Right sleeve first"]);
    const back = pieceNote({ kind: "finished", finished: left, hand: body, others: [] }, actions());
    expect([back.heading, back.text, back.action]).toEqual(["The left sleeve is finished", "The body is next, as the pattern goes, where you left it.", undefined]);
  });
});
