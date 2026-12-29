/**
 * Settles the sweaters, each size on the person it is worn by, and keeps the
 * shape each comes to: see shapes.mjs.
 *
 *   npm run settle                          every size of every sweater
 *   npm run settle -- --changed             only those whose knitting, body or physics changed
 *   npm run settle -- hamefarin --size m    one sweater, or one size
 *   npm run settle -- --jobs 2              so many at once: as many as there are processors, if it does not say
 *
 * A size takes a minute or a few, on one processor, so they are settled side
 * by side, each in a process of its own.
 */
import { fork } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { goneFrom, shapesPlan } from "./plan-shapes.mjs";
import { bodyPath, pruneShapes, readShapes, shapePath, shapesDir, sizeKey, writeShapes } from "./shapes.mjs";
import { withSite } from "./site.mjs";

/**
 * How long a size is given to come to rest, in simulated seconds. A big one
 * takes longer than the solver allows by itself; and it is no part of what a
 * shape is named by, since one that rests is the same however long it had.
 */
const mostSeconds = 8;

/** One of the processes: settles whatever size it is sent, writes its shape, and says how it went. */
const settleWhatIsSent = () =>
  withSite(async (load) => {
    const { sweaterById } = await load("/src/compiler/designs/index.ts");
    const { buildSweater } = await load("/src/compiler/engine/engine.ts");
    const { readBody } = await load("/src/body/body.ts");
    const { settle } = await load("/src/physics/solver.ts");
    const { surfacesOf } = await load("/src/worn/surfaces.ts");
    const { balanced } = await load("/src/worn/balance.ts");
    const { writeWorn } = await load("/src/worn/worn.ts");
    process.on("message", ({ id, size, chest, shape }) => {
      const sweater = sweaterById(id);
      const about = sweater.sizes.find((one) => one.id === size);
      const { knitting } = buildSweater(sweater, size);
      const started = Date.now();
      const body = readBody(Uint8Array.from(readFileSync(bodyPath(chest))).buffer);
      const { positions, rested, seconds, speed, clearOf } = settle(knitting, about, body, { mostSeconds });
      if (rested) writeFileSync(shapePath(shape), writeWorn(balanced(surfacesOf(knitting, about, positions, clearOf))));
      process.send({ rested, simulated: seconds, speed, took: (Date.now() - started) / 1000 });
    });
    process.send({ ready: true });
    await new Promise((resolve) => process.on("disconnect", resolve));
  });

/*
 * Progress goes to settle.log as well as the terminal: Node holds back output
 * that is not going to a terminal, so a run piped to a file looks silent
 * until it ends.
 */
const logPath = "settle.log";
const say = (line) => {
  process.stdout.write(`${line}\n`);
  appendFileSync(logPath, `${new Date().toISOString()} ${line}\n`);
};

const main = async () => {
  writeFileSync(logPath, "");
  const args = process.argv.slice(2);
  const valueOf = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
  const onlySize = valueOf("--size");
  const jobs = Number(valueOf("--jobs") ?? availableParallelism());
  const requested = args.filter((arg, index) => !arg.startsWith("--") && !["--size", "--jobs"].includes(args[index - 1]));

  const plan = await withSite(shapesPlan);
  const unknown = requested.filter((id) => !plan.some((target) => target.id === id));
  if (unknown.length) throw new Error(`No sweater called ${unknown.join(", ")}`);
  const targets = plan.filter(
    (target) => (!onlySize || target.size === onlySize) && (!requested.length || requested.includes(target.id)) && (!args.includes("--changed") || target.needed),
  );
  mkdirSync(shapesDir, { recursive: true });
  const shapes = readShapes();
  const gone = goneFrom(shapes, plan);
  for (const key of gone) {
    delete shapes[key];
    say(`${key}: no design has this size any longer; forgotten`);
  }
  if (gone.length) writeShapes(shapes);
  if (!targets.length) say("Every sweater's sizes are settled and current.");
  // Every size that has the shape: designs of the same knitting, as the Earth's jumpers and the sky's are, share theirs.
  const record = ({ shape }) => {
    for (const one of targets) if (one.shape === shape) shapes[sizeKey(one.id, one.size)] = shape;
    writeShapes(shapes);
  };
  // Its shape is there already - an interrupted run's - and only wants recording.
  if (args.includes("--changed")) targets.filter((target) => target.settled).forEach(record);
  // Each shape once, and the biggest first, so that none is left settling alone at the end.
  const queue = [...new Map(targets.map((target) => [target.shape, target])).values()].filter((target) => !(target.settled && args.includes("--changed"))).sort((a, b) => b.stitches - a.stitches);
  let done = 0;
  const total = queue.length;
  const failed = [];
  await Promise.all(
    Array.from({ length: Math.min(jobs, total) }, () =>
      new Promise((resolve) => {
        const child = fork(process.argv[1], ["--sent"]);
        let target;
        const next = () => {
          target = queue.shift();
          if (target) child.send(target);
          else child.disconnect();
        };
        child.on("message", ({ ready, rested, simulated, speed, took }) => {
          if (ready) return next();
          const label = `${++done}/${total} ${target.id}/${target.size}`;
          if (rested) {
            record(target);
            say(`${label}: settled on a chest of ${target.chest}cm in ${took.toFixed(0)}s, as shape ${target.shape}`);
          } else {
            failed.push(target);
            say(`${label}: still moving at ${speed.toFixed(2)}cm a second after ${simulated.toFixed(1)} seconds (${took.toFixed(0)}s); not written`);
          }
          target = undefined;
          next();
        });
        child.on("exit", (code) => {
          if (target) {
            failed.push(target);
            say(`${target.id}/${target.size}: its process stopped (${code})`);
          }
          resolve();
        });
      }),
    ),
  );
  if (failed.length) {
    process.exitCode = 1;
    return;
  }
  for (const file of pruneShapes(shapes)) say(`${file}: no size has this shape any longer; removed`);
};

await (process.argv.includes("--sent") ? settleWhatIsSent() : main());
