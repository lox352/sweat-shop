# The children's Earths

The other ways of laying the Earth on a jumper (`public/maps`), and how each
size hangs for the published one (`src/globe/hangs.json`), are worked out by
jumpers.whichlooklike.earth from its own jumpers, settled on a body
(`experiments/settle` there). It has no children's sizes. `children.patch`
gives a checkout of it the four Sweat Shop has, and nothing else about it
changes:

- the four sizes, with the measurements they have here;
- the fitted yoke's bodies made as much smaller as a child's chest is, as they
  are here (`bodyFor` in `src/compiler/designs/wool-week/strips/body.ts`);
- somebody to settle them on: the four children who wear these sizes here, by
  the chest, stature, sex and age in `scripts/wearers`, but with their arms by
  their sides, as that site's settling has them. A child's head is as big as a
  grown-up's beside the rest of her, so it is taken off by its bones.

They do not all settle the same on both sides: the top of one sleeve came to
rest as much as 3cm below the other's. So how each hangs, and each map, is
evened with itself seen in a mirror, as the shapes on the stage are
(`src/worn/balance.ts`): the first in the patch, the maps in `scripts/maps.mjs`.

Everything was run once, and what came of it is committed here, so nothing in
this folder is needed to build the site or to settle a sweater. To run it again,
in a checkout of that site at `d718cb4`, with Anny in a Python environment as
`scripts/wearers/README.md` has it:

```sh
git apply ../sweat-shop/scripts/maps-children/children.patch
npm ci
export PY=<the environment>/bin/python SIZES="k1 k2 k3 k4"
mkdir -p experiments/settle/out
NECK=rib experiments/settle/settle-sizes.sh     # each a quarter of an hour or so
NECK=plain experiments/settle/settle-sizes.sh
npx vitest run --config experiments/settle/vitest.config.ts hang.run   # its src/earth/hangs.json: the children's go in src/globe/hangs.json
npx vitest run --config experiments/settle/vitest.config.ts worn.run   # its public/worn, which the maps are made from
```

and then, here, `npm run maps -- ../jumpers-which-look-like-earth`. The
grown-ups' maps come out as they were.
