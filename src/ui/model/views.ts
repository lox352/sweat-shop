/** Where a sweater can be looked at from, at a touch: how far round it, in degrees, from its front towards the wearer's left. */
export const views = [
  // A little to one side, so that it reads as round.
  { id: "front", label: "Front", turn: -16 },
  { id: "side", label: "Side", turn: 90 },
  { id: "back", label: "Back", turn: 164 },
] as const;

/** A view asked for. Asked for again it is another asking, and the camera goes back to it. */
export interface View {
  turn: number;
}

export const front: View = views[0];
