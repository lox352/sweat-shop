/*
 * The scroll harness's recorder, run in the page before anything else (see
 * page.addInitScript). It asks the chart's tile views to put themselves in
 * `window.__chartViews` (see TileView.probe), and then, while recording,
 * samples every frame once it has been drawn: the view's own account of
 * itself, where on screen a few stitches are, the box's scrollbars, and the
 * long animation frames the browser reports. The samples are read back and
 * measured by metrics.mjs.
 */
(() => {
  window.__chartViews = [];
  const probe = {
    recording: false,
    frames: [],
    loafs: [],
    marks: [],
    anchors: [],
  };
  window.__scrollProbe = probe;

  /*
   * Every scroll the page's own script sets on the chart's box, with where
   * from: a jump is most often one of these, set while the browser was
   * scrolling the box itself, or not matched by the layer.
   */
  probe.writes = [];
  const caller = () => (new Error().stack ?? "").split("\n").slice(3, 6).map((line) => line.trim().replace(/^at /, "")).join(" < ");
  const watched = (element) => probe.recording && element.classList?.contains("chart-scroll");
  // A glide's writes (see TileView.glideTo) are the page's own smooth scroll, a little a frame - or, from afar, the box put a box short at once.
  const note = (element, what, value, by) => {
    probe.writes.push({ t: performance.now(), what, value, by, from: caller(), glide: element.dataset.gliding !== undefined });
  };
  // The browser's own setters, for the fling below, which is the browser's doing and not the page's; and its getters.
  const setters = {};
  const getters = {};
  /*
   * Where the box is scrolled to, read either side of a write to say how
   * far the write moved it at once, across and down: nothing, set going
   * smoothly. A write lays the page out to know how far it can go, so
   * reading here costs nothing more.
   */
  const scrolledTo = (element) => [getters.scrollLeft.call(element), getters.scrollTop.call(element)];
  const movedFrom = (element, was) => {
    const now = scrolledTo(element);
    return [now[0] - was[0], now[1] - was[1]];
  };
  for (const name of ["scrollLeft", "scrollTop"]) {
    const own = Object.getOwnPropertyDescriptor(Element.prototype, name);
    setters[name] = own.set;
    getters[name] = own.get;
    Object.defineProperty(Element.prototype, name, {
      ...own,
      set(value) {
        if (!watched(this)) return own.set.call(this, value);
        const was = scrolledTo(this);
        own.set.call(this, value);
        note(this, name, value, movedFrom(this, was));
      },
    });
  }
  for (const name of ["scrollTo", "scrollBy"]) {
    const own = Element.prototype[name];
    Element.prototype[name] = function (...args) {
      if (!watched(this)) return own.apply(this, args);
      const was = scrolledTo(this);
      own.apply(this, args);
      note(this, name, JSON.stringify(args), movedFrom(this, was));
    };
  }

  const view = () => window.__chartViews[window.__chartViews.length - 1];
  const scroller = () => document.querySelector(".chart-scroll");

  try {
    new PerformanceObserver((list) => {
      if (!probe.recording) return;
      for (const entry of list.getEntries()) {
        probe.loafs.push({
          start: entry.startTime,
          duration: entry.duration,
          blocking: entry.blockingDuration ?? 0,
          scripts: (entry.scripts ?? []).slice(0, 3).map((script) => ({
            invoker: script.invoker,
            duration: script.duration,
            source: script.sourceFunctionName,
          })),
        });
      }
    }).observe({ type: "long-animation-frame", buffered: false });
  } catch {
    // Not every browser reports long animation frames.
  }

  /**
   * The stitches to follow on screen: those under a grid of points across
   * the box, the middle first. A point over a gap between stitches looks a
   * little to either side.
   */
  const pick = () => {
    const v = view();
    const box = scroller();
    if (!v || !box) return [];
    const rect = box.getBoundingClientRect();
    const top = Math.max(rect.top, 0);
    const bottom = Math.min(rect.bottom, innerHeight);
    const found = [];
    for (const [fx, fy] of [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8], [0.5, 0.2], [0.5, 0.8], [0.2, 0.5], [0.8, 0.5]]) {
      const x = rect.left + rect.width * fx;
      const y = top + (bottom - top) * fy;
      let id;
      for (let step = 0; step < 12 && id === undefined; step++) {
        const dx = (step % 2 ? -1 : 1) * Math.ceil(step / 2) * 4;
        id = v.stitchAt(x + dx, y) ?? v.stitchAt(x, y + dx);
      }
      if (id !== undefined && !found.includes(id)) found.push(id);
    }
    return found;
  };

  const round = (n) => Math.round(n * 100) / 100;
  /*
   * How far the tiles' layer is moved, as it is drawn: by its style, or by
   * the animations the view slides it with as the box scrolls (see
   * TileView.slideWithScroll), whichever moves it. Nothing, unmoved.
   */
  const layerShift = (layer) => {
    if (!layer) return "";
    const style = getComputedStyle(layer);
    const across = style.translate === "none" ? 0 : parseFloat(style.translate) || 0;
    const matrix = style.transform === "none" ? null : new DOMMatrixReadOnly(style.transform);
    const [x, y] = [across + (matrix?.m41 ?? 0), matrix?.m42 ?? 0];
    return x || y ? `translate(${x}px, ${y}px)` : "";
  };
  // Each view numbered as it is first seen: a new one is a new chart, the knitting gone on to another view.
  const serials = new WeakMap();
  const serialOf = (v) => {
    if (!serials.has(v)) serials.set(v, ++seen);
    return serials.get(v);
  };
  let seen = 0;

  const sample = (time) => {
    const v = view();
    const box = scroller();
    if (!v || !box) {
      probe.frames.push({ t: time, missing: true });
      return;
    }
    const state = v.probe();
    const sheet = box.querySelector(".chart-sheets").getBoundingClientRect();
    const rect = box.getBoundingClientRect();
    // Where each stitch followed is on screen, if its cell is drawn; one gone from view is let go and another found.
    const anchors = probe.anchors.map((id) => {
      const cell = v.cellOnSheet(id);
      if (!cell) return [id, null];
      return [id, round(sheet.left + cell.x), round(sheet.top + cell.y), round(cell.width)];
    });
    // The outline round the stitch to be worked next, where it is on screen: what the chart follows.
    const nextOutline = box.querySelector(".chart-next");
    const nextRect = nextOutline && !nextOutline.hidden ? nextOutline.getBoundingClientRect() : null;
    const next = nextRect ? [round(nextRect.left), round(nextRect.top), round(nextRect.width)] : null;
    const visible = anchors.filter(([, x, y]) => x !== null && x > rect.left && x < rect.right && y > rect.top && y < rect.bottom);
    if (visible.length < 3 && !state.moving.columns && !state.moving.rows) probe.anchors = pick();
    probe.frames.push({
      t: round(time),
      view: serialOf(v),
      // When the frame was sampled, after it was drawn: a scroll the page set in the frame was set before this.
      ts: round(performance.now()),
      // Sampled after the chart was changed under it: what is read here is of the change, which the frame never drew. See `drawn`.
      ...(drawn.view !== v || drawn.shows !== v.shows || drawn.vw !== innerWidth || drawn.vh !== innerHeight ? { after: true } : {}),
      // A pinch under way stands the sheet in at its new size by scaling it, where cells are not where the view says.
      scaled: !!box.querySelector(".chart-sheets").style.transform,
      s: state,
      box: { left: round(rect.left), top: round(rect.top), width: round(rect.width), height: round(rect.height) },
      sheetRect: { left: round(sheet.left), top: round(sheet.top) },
      transform: layerShift(box.querySelector(".chart-layer")),
      a: anchors,
      next,
      vw: innerWidth,
      vh: innerHeight,
      dpr: devicePixelRatio,
    });
  };

  /*
   * Sampled once the frame has been drawn: a task posted from the frame runs
   * after it. Once a frame: a task late for one frame runs after the next has
   * begun, and samples that. And before the fling below scrolls the box on,
   * in a task of its own after the frame: sampled after, what is read of the
   * box was never on screen - the scroll is drawn in the next frame, once the
   * page has had it.
   */
  const channel = new MessageChannel();
  let pending = 0;
  let sampled = 0;
  /*
   * And what the frame was drawn of, read in the frame itself: which view,
   * how many times it had been given something to show, and the window's
   * size. The sample's task waits its turn behind whatever was already
   * waiting - a pinch ending, the page drawing itself again at the new size
   * - and on a slow machine that runs between the frame and its sample:
   * then the sample is of a chart just laid out afresh and a box just
   * scrolled to keep its place in it, with not a tile painted there yet,
   * none of which the frame showed; the next frame paints it, and is sampled
   * in its turn. A page is never given something to show within a frame's
   * own drawing, nor its window resized there, so these differ only then.
   */
  let drawn = {};
  const sampleFrame = () => {
    if (!probe.recording || sampled === pending) return;
    sampled = pending;
    sample(pending);
  };
  channel.port1.onmessage = sampleFrame;
  const tick = (time) => {
    if (!probe.recording) return;
    pending = time;
    const v = view();
    drawn = { view: v, shows: v?.shows, vw: innerWidth, vh: innerHeight };
    channel.port2.postMessage(0);
    requestAnimationFrame(tick);
  };

  /*
   * A fling's momentum after a finger lifts, as a phone's: the scroll goes on
   * at the speed the finger left it, slowing as iOS's does (by 0.998 a
   * millisecond), set between frames as the browser's own scrolling is, so
   * that the page sees it in the frame it is drawn in. What a phone does with
   * a scroll the page sets meanwhile differs: iOS carries on from where the
   * fling had got to, as if it had not been set; Android stops the fling.
   * Flung into an end, iOS bounces, when `bounce`: it goes on past it,
   * slowing hard, telling the page of scrolls beyond it, and springs back by
   * itself - which this browser can't, so the box's scroll is only read as
   * past the end meanwhile, and nothing on screen moves for it.
   * `vx` and `vy` are in pixels a second, positive scrolling right and down.
   */
  probe.fling = ({ vx = 0, vy = 0, mode = "ios", bounce = false }) =>
    new Promise((done) => {
      const box = scroller();
      if (!box) return done();
      let x = box.scrollLeft;
      let y = box.scrollTop;
      let last = performance.now();
      // How far past each end it has gone, and the scroll as read meanwhile.
      const past = { x: 0, y: 0 };
      const read = {};
      for (const [name, axis] of [["scrollLeft", "x"], ["scrollTop", "y"]]) {
        const own = Object.getOwnPropertyDescriptor(Element.prototype, name);
        read[name] = own;
        Object.defineProperty(box, name, { configurable: true, get: () => own.get.call(box) + past[axis], set: (value) => own.set.call(box, value) });
      }
      const ends = () => {
        const across = Math.max(0, box.scrollWidth - box.clientWidth);
        const fromRight = getComputedStyle(box).direction === "rtl";
        return { x: fromRight ? [-across, 0] : [0, across], y: [0, Math.max(0, box.scrollHeight - box.clientHeight)] };
      };
      const finish = (why) => {
        delete box.scrollLeft;
        delete box.scrollTop;
        box.dispatchEvent(new Event("scroll"));
        done(why);
      };
      // Back from past the ends, by itself, over a little under half a second.
      const springBack = () => {
        const from = { ...past };
        const start = performance.now();
        const frame = () => {
          const s = Math.min(1, (performance.now() - start) / 450);
          past.x = from.x * (1 - s) ** 3;
          past.y = from.y * (1 - s) ** 3;
          box.dispatchEvent(new Event("scroll"));
          if (s < 1) requestAnimationFrame(frame);
          else finish("stopped");
        };
        requestAnimationFrame(frame);
      };
      const step = new MessageChannel();
      step.port1.onmessage = () => {
        const now = performance.now();
        const dt = Math.min(50, now - last);
        last = now;
        if (mode === "android" && (Math.abs(read.scrollLeft.get.call(box) - Math.round(x)) > 1 || Math.abs(read.scrollTop.get.call(box) - Math.round(y)) > 1)) return finish("stopped");
        const decay = 0.998 ** dt;
        vx *= decay;
        vy *= decay;
        x += (vx * dt) / 1000;
        y += (vy * dt) / 1000;
        const { x: [left, right], y: [top, bottom] } = ends();
        const inside = { x: Math.min(right, Math.max(left, x)), y: Math.min(bottom, Math.max(top, y)) };
        if (bounce) {
          // Past an end, a third as far as the momentum would carry it, and slowing hard.
          for (const axis of ["x", "y"]) {
            const beyond = (axis === "x" ? x : y) - inside[axis];
            if (beyond === 0) continue;
            past[axis] = Math.max(-60, Math.min(60, beyond / 3));
            if (axis === "x") vx *= 0.8;
            else vy *= 0.8;
          }
        }
        sampleFrame();
        setters.scrollLeft.call(box, bounce ? inside.x : x);
        setters.scrollTop.call(box, bounce ? inside.y : y);
        // The browser tells of a scroll it makes; the parts past an end it would not otherwise.
        if (past.x || past.y) box.dispatchEvent(new Event("scroll"));
        if (Math.hypot(vx, vy) < 20) return past.x || past.y ? springBack() : finish("stopped");
        requestAnimationFrame(() => step.port2.postMessage(0));
      };
      box.dispatchEvent(new Event("scroll"));
      requestAnimationFrame(() => step.port2.postMessage(0));
    });

  probe.start = () => {
    probe.frames = [];
    probe.loafs = [];
    probe.marks = [];
    probe.writes = [];
    probe.anchors = pick();
    probe.recording = true;
    requestAnimationFrame(tick);
  };
  /** A note in the recording, for what the harness did when: a gesture begun, a button pressed. */
  probe.mark = (what) => probe.marks.push({ t: performance.now(), what });
  probe.stop = () => {
    probe.recording = false;
    return { frames: probe.frames, loafs: probe.loafs, marks: probe.marks, writes: probe.writes };
  };
})();
