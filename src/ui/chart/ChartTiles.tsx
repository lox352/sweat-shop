import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, type ReactNode } from "react";
import { TileView, type TileContent } from "./tile-view";

/** What the chart asks of the tiles, where the columns and rows may not be where the layout put them. */
export interface TilesHandle {
  /** Where a stitch's cell is on the sheet, as the chart is drawn now. */
  place(id: number): { x: number; y: number } | undefined;
  /** And on what floats over the tiles, moving with them: see TileView.afloat. */
  placeAfloat(id: number): { x: number; y: number } | undefined;
  /** How far what floats over the tiles is put along the sheet now. */
  afloatShift(): { x: number; y: number };
  /** The stitch at a point on screen. */
  stitchAt(clientX: number, clientY: number): number | undefined;
  /** Glide a stitch into place in the box, or put it there at once: see TileView.glideTo. */
  glideTo(id: number, inBox: { x: number; y: number }, smooth: boolean): void;
  /** Stop such a glide where the box is. */
  stopGlide(): void;
  /** Paint ahead the tiles the box will show with a stitch brought into it: see TileView.warm. */
  warm(id: number, inBox: { x: number; y: number }): void;
  /** After a zoom, where the point zoomed about has got to on the sheet; see TileView.zoomedTo. */
  zoomedTo(x: number, y: number, screenX: number, screenY: number): { x: number; y: number } | undefined;
}

interface ChartTilesProps extends TileContent {
  /** Told whenever the columns or rows move, for anything placed over them. */
  onMove?: (now?: boolean) => void;
  /** Told which way the stitch being followed is, left out of sight, and when it is not: see TileView.onAway. */
  onAway?: (towards: number | undefined) => void;
  /** What floats over the tiles, placed by placeAfloat, and carried with them as they slide. */
  children?: ReactNode;
}

/**
 * The chart on canvas tiles: see TileView, which also outlines the stitch to
 * be worked next and, when asked, closes up the columns no row in view has a
 * stitch in and the rows no column on screen has.
 */
const ChartTiles = forwardRef<TilesHandle, ChartTilesProps>(({ onMove, onAway, children, ...content }, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const afloatRef = useRef<HTMLDivElement>(null);
  const rulerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<TileView>();

  /*
   * The sheet and the box it scrolls in are found from the tiles' own place
   * in the page: a parent's refs are attached only after its children's
   * effects have run, so on the first render they are not there yet.
   */
  useLayoutEffect(() => {
    const container = containerRef.current;
    const sheet = container?.parentElement;
    const scroller = container?.closest<HTMLElement>(".chart-scroll");
    if (!container || !scroller || !sheet) return;
    const view = new TileView(container, scroller, sheet);
    view.afloat = afloatRef.current ?? undefined;
    view.ruler = rulerRef.current ?? undefined;
    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = undefined;
    };
  }, []);

  // Every render: the view works out for itself what, if anything, has to be repainted.
  useLayoutEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.onMove = onMove;
    view.onAway = onAway;
    view.show(content);
  });

  useImperativeHandle(ref, () => ({
    place: (id) => viewRef.current?.place(id),
    placeAfloat: (id) => viewRef.current?.placeAfloat(id),
    afloatShift: () => viewRef.current?.afloatShift() ?? { x: 0, y: 0 },
    stitchAt: (x, y) => viewRef.current?.stitchAt(x, y),
    glideTo: (id, inBox, smooth) => viewRef.current?.glideTo(id, inBox, smooth),
    stopGlide: () => viewRef.current?.stopGlide(),
    warm: (id, inBox) => viewRef.current?.warm(id, inBox),
    zoomedTo: (x, y, screenX, screenY) => viewRef.current?.zoomedTo(x, y, screenX, screenY),
  }), []);

  return (
    <>
      <div ref={containerRef} className="chart-tiles" style={{ left: -content.margin, right: 0 }} aria-hidden="true" />
      {/* The round numbers, down the right-hand edge of the box wherever it is along the chart: see TileView.ruler. */}
      <div className="chart-ruler-track" aria-hidden="true">
        <div className="chart-ruler">
          <div ref={rulerRef} className="chart-ruler-rows" />
        </div>
      </div>
      {/* Clipped to the sheet, as the tiles are: see .chart-afloat-clip. */}
      <div className="chart-afloat-clip">
        <div ref={afloatRef} className="chart-afloat">
          {children}
        </div>
      </div>
    </>
  );
});
ChartTiles.displayName = "ChartTiles";

export default ChartTiles;
