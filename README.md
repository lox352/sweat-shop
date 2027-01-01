# Sweat Shop

A companion for knitting a Fair Isle jumper, from the top down or from the
bottom up. Pick a design, a size and your wool, and watch the sweater come up
stitch by stitch as you knit it.

## What it does

- **A chart that knows where you are**: the whole sweater on one chart, the
  yoke and above it the body and both sleeves side by side, with every stitch
  of every round, the one you are on marked and the chart following you -
  past the sleeves as you go round the body, and up a sleeve a row at a time.
  As on the hat site, every stitch stands over the stitch it was knitted
  into, so a column of the chart is a column of the knitting, and the chart
  turns over with the work when a short row is purled back from the wrong
  side, every stitch shown as it looks from there: knits as purls, purls as
  knits, a k2tog as a p2tog. Picking up a sleeve at the underarm, the
  sleeve's chart has the body under the cast-on, turned over as it is with
  the sleeve held up, so the stitches you pick up out of are on it.
- **Casting on, explained where it happens**: at the neck, and at each
  underarm, part way round with only the yarn at the needle and the work
  turned, step by step, in whichever cast-on the design asks for.
- **Either way up.** Every size of every design can be knitted from the top
  down, as it was designed, or from the bottom up: each sleeve from its cuff
  and the body from its hem, joined at the underarms for the yoke, which ends
  at the neck. See "Knitted from the bottom up", below.
- **The pieces in any order.** Once the sleeves are on hold - or from the
  bottom up, from the start - the body and each sleeve can be knitted in any
  order, each keeping its own place. See "The pieces in any order", below.
- **The sweater in three dimensions**, with the wool filling in as you work.
- **Colourways as costumes.** A design is drawn once in yarn slots, and a
  colourway says which real shade goes in each - so any yarn can be swapped
  for any of 998 Shetland shades from the five spinners, or any colour at all,
  and the chart and the sweater follow at once.
- **A knitting mode** built for someone holding needles: the piece, the round,
  the stitch within it, and how many of this colour before you change. The
  things that are not stitches - joining the round, changing needles, turning
  at the end of a short row, putting the sleeves on hold, taking them up
  again - are steps of their own, worked and undone like stitches.
- **Beads**, where a design has them: a dot on the chart for each, a stitch
  with one a run of its own in the knitting mode, which says which bead goes on
  it and how, and how many of each to buy listed under the wool. The dozen
  there are, three sizes in four colours, are in `src/pattern/beads.ts`.
- **How much wool**: the pattern's own metres for the size you choose, where
  it gives them, and otherwise worked out from that size's stitches; and
  **how long it has taken and has left**, from your own taps.

## Where it came from

It is [Wool Week Toories](https://github.com/lox352/wool-week)' machinery,
taken on to sweaters. The hat site replays published hat patterns; everything
downstream of the replay only ever wanted a list of stitches and the rounds
they fall in, and that carries straight over - the chart, the knitting panel,
the yarn library, the projects, the knitting time.

What does not carry over is the knitting itself. A hat is one tube, and its
Knitter only ever knew "the round below". A top-down sweater divides at the
underarms: the sleeves' stitches go on hold, new stitches are cast on in their
place, the body is knitted on its own, and each sleeve later takes its held
stitches back up and picks up more out of that cast-on. So the engine here
models what a knitter actually has - the stitches on the needles, and the
stitches on hold - and knits pieces:

```
a design, size by size  ->  Needles  ->  Stitch[] + rounds, by piece
                                            |
            the chart, the sweater, the row counter, the knitting panel
```

See `src/compiler/engine/needles.ts` and `src/compiler/engine/engine.ts`.

## The sweater in three dimensions

The sweater on screen is being worn. Each size of each design has been put
on somebody of the chest it is made to fit - a child of two or three, a woman
of 76cm, a man of 146 - and let hang: it lies on their shoulders, falls from
there, goes slack in the small of the back, and stops where it stops on them.

Three things make that picture, and each is a layer that knows nothing of the
others' business:

- **A body** (`src/body/`): somebody's skin, which of it is what, and where
  their arms run, in centimetres. There are sixteen, in `public/bodies/`,
  made once by `scripts/wearers`, and a size is worn by whoever is nearest its
  chest (`src/library/bodies`). The physics and the stage read the one file.
- **The settling** (`src/physics/`): a small position-based solver in plain
  TypeScript, which dresses the body (`dress.ts`) in the sweater as it was
  knitted (`pose.ts`) and lets go. The yarn between two stitches can go slack
  or bunch but not stretch; a rib draws in; the fabric is thick, and holds
  itself off a hollow rather than sink into it, and springs back from a fold
  and from a column that leans (`ties.ts`); and wool on skin hardly slides
  (`touch.ts`). It takes minutes a size and is never loaded by the
  site to settle anything: only `npm run settle` does that.
- **What it came to** (`src/worn/`): not where each stitch is, but the
  surfaces the pieces hang in, a grid of points down and round each
  (`worn.ts`). Wool grips, and one cuff may catch where the other slips on, so
  it is kept as even as its wearer is (`balance.ts`). Any knitting of the
  size can then be laid on them, in a fraction of a second, on a phone
  (`lay.ts`). The surfaces' rounds are level; the knitting's are turns of a
  spiral, each ending level with the next one's beginning, and are laid as one
  (`spiral.ts`), so a picture that a pattern has meet across the join meets.

That last is why there is one **shape** a size, in `public/shapes/`, and not
one for every knitting of it. An edition a size has moved on from, a sweater
from the bottom up, the rest worked out again for its knitter: each is laid
on the size's shape as it is opened, and nothing is settled on the knitter's
own device. A knitting at another tension is a bigger sweater or a smaller
one, and is laid as one: longer down the body and the arms, and standing
further out from them - beside the arms, not through them - or in as far as
the skin.

`src/library/shapes/shapes.json` says which shape is each size's. A shape is
named by a hash of all it follows from: the fabric, the body and the physics.

```sh
npm run settle                 # every size of every sweater
npm run settle -- --changed    # only those whose knitting, body or physics changed
npm run bench -- hamefarin m   # settle one, and measure it: tension, frill, where it hangs to
```

A size is settled again when one of those changes, and only then.
Recolouring it never re-settles it, and nor does a step gained or lost: see
`scripts/shapes.mjs`. On `main`, `settle-missing.yml` does that by itself and
commits the answer; until it has, the size's new knitting is laid on the
shape it had. A size with no shape yet - a new design - is drawn laid out
as the settling starts (`src/physics/pose.ts`), with nobody in it, and so is any size with `?settled=0` in
the address.

The physics stands on the rounds as they are worked from each piece's seam,
the middle of the back or of an underarm, whatever marker a pattern counts
its rounds from: see `src/pattern/knitting.ts`.

The stage (`src/ui/model/`) draws in centimetres, so two sweaters side by
side are their true sizes. Everything on it is seen by one light, fixed to
the camera (`light.ts`), which only ever takes from the wool's own colour: a
stitch that faces it is exactly the shade that was measured.

There is one stage for as long as a page shows a sweater, and it always has
one on it: given another - the other way up, another yoke, another tension -
it shows the one it has until every stitch of the other is in place, out of
sight. The camera stays where the knitter left it, so that what changes is
the sweater, and is placed afresh only for somebody else: another size.

Hamefarin's medium is seventy-six thousand stitches and its largest a
hundred and twenty-five thousand, which the hat site's sixty-four-triangle stitches could
never draw on a phone. Here each stitch is a single quad, one instance of
one mesh, with the stitch painted on by its shader: a chevron whose point
dips into the stitch it was worked into, so each column of stitches nests
together like knitting. See `src/ui/model/stitch-quad.ts`. three.js and all of
this load only when the sweater is on screen, and the instructions work
without them. A bead is a little ball on the outside of its stitch, which goes
on as the stitch is worked (`src/ui/model/Beads.tsx`).

## The designs

- **Hamefarin**, an original circular yoke in the Fair Isle tradition,
  graded in eight sizes from 86 to 156cm finished chest.
- **The Paul Klee Sweater**, by Midori Hirose: a pattern bought and
  transcribed for its owner's own knitting, which is all its licence allows -
  it is not to be shared. A yoke of colour blocks in as many as twenty-four
  colours, turning into a raglan below them, in sixteen sizes from a child's
  of two to a 6XL, every count the pattern states checked against the
  knitting.
- **The Nasca Felines**, two jumpers after a Nasca tunic in the Metropolitan
  Museum of Art: its two great red felines, one on the front and one on the
  back, traced vertex by vertex from a photograph and drawn as stitches as
  large as each size has room for, midway between a deep neck band of the hem
  creatures' squared spiral tails and the tunic's hem band of small gold
  creatures at the waist; the same band round each cuff, and above it the
  small red felines of the tunic's sleeves.
  Made with a raglan or a round yoke, in twelve sizes: four children's, from
  three years to eleven, and eight from 86 to 156cm finished chest.
- **The Wool Week Sampler**: every Shetland Wool Week hat from 2014 to 2026
  on one jumper, oldest at the neck, in twelve sizes, four of them children's
  from three years to eleven. Made four ways: its
  yoke round, or fitted - shaped to the body, fewer new stitches down the
  middle of the back and more over the shoulders; and its sleeves their
  own, each hat once and the last five down the sleeves (*Each Year Once*),
  or the body's, every hat a strip of about the same height down the yoke
  and the body and the same strips again down each sleeve (*Thirteen
  Strips*). It opens in *Muhu stockings*.

- **The Whole Earth**, from
  [jumpers.whichlooklike.earth](https://jumpers.whichlooklike.earth): the
  Earth in four yarns, wrapped once round a jumper - the North Pole at the
  neck, the equator level with the underarms, Antarctica round the hem and
  each cuff - with Africa and Europe at the front. Made with a raglan, a
  fitted or a round yoke, and a ribbed neck or a plain one, in twelve sizes:
  four children's, from three years to eleven, and eight from 86 to 156cm
  finished chest. Its picture is of the whole jumper and not of a round, so it
  is laid on once the jumper is knitted: see "A globe on a jumper".
- **The Night Sky**, from
  [jumpers.whichlooklike.space](https://jumpers.whichlooklike.space): the same
  jumper with the sky on it in place of the Earth, Orion at the front as he
  stands in the sky. The Milky Way is knitted in a second yarn, and every
  star to the fifth magnitude that falls on the jumper is a bead, sized by how
  bright it is and in the star's own colour: about fifteen hundred of them. Made every way the Whole
  Earth is, in the same twelve sizes.

A jumper made more than one way is a **family** of designs
(`src/compiler/designs/families.ts`): one card on Home, and on its page a
choice of each of its options, each choice another of its designs - at an
address of its own, and keeping the size, the way up, the colours and the
tension chosen. Each is a design like any other, with its own editions, and
a project knits the one it was started on.

See [DESIGN.md](DESIGN.md) for how each was made, and how Hamefarin's sizes
were graded.

Adding a design is one file, one line and one command:

1. Write `src/compiler/designs/<id>.ts`: its charts (drawn as rows of
   characters), its colourways, and each size's script.
2. Add it to the list in `src/compiler/designs/index.ts`.
3. `npm run editions`, and commit what it writes: see Editions.

A design that is another way of making one already here is also a line in
that one's family in `src/compiler/designs/families.ts`, with its choice of
each option. A family has a design for every way its options can be chosen,
the same sizes and colourways in each, and opens as its first
(`families.test.ts`).

The tests then knit every size of it through and check that it states its
counts truthfully and keeps the rules of Fair Isle: two colours a round and
no float longer than seven stitches. A design's own test file holds it to
whatever else it promises - its measurements, or what its pattern says.

## A globe on a jumper

Most designs here are charts, and a chart says which yarn each stitch is in as
it is worked. The Whole Earth can't be: where a stitch is on the globe depends
on the whole jumper round it. So it is made in two parts. The design's script
is only the knitting - counts, increases, needles - and once that is worked
through, the design's `lay` says which yarn every stitch of it is in
(`src/compiler/designs/types.ts`). What comes out is an edition like any
other: a sequence of stitches, each with its yarn.

`src/globe/` does the laying, and knows nothing of patterns:

- **Which way each stitch looks** (`fabric.ts`, `latitudes.ts`, `foot.ts`):
  its longitude from where its column begins at the neck, its latitude from
  how far down the jumper it is, by a map that keeps shapes true as the jumper
  hangs, or one that keeps sizes true. This depends on the knitting alone, and
  has each place on the jumper once, but for a strip by each underarm.
- **Or by another map** (`maps.ts`, `mapped.ts`): shapes or sizes kept
  true from the body on down the sleeves beside it, so that what is by the arms
  is on both, or simply what is seen from the middle of the chest. These are worked out on a jumper as it hangs, a
  place for every stitch at once, which no page could wait for; so they are
  worked out beforehand by jumpers.whichlooklike.earth, whose maps they are,
  and kept as small tables of which way each piece looks (`npm run maps`, and
  `public/maps/`). That site has no children's sizes, so theirs were worked
  out by a copy of it that does (`scripts/maps-children`). A table is within a
  stitch of what was worked out, or a few at the back of the neck, and one does
  for every tension and both ways up. A map that can't be fetched leaves
  each place on the jumper once, and the page says so.
- **How the globe is turned** inside the jumper (`turn.ts`): the place at the
  middle of the front, and how far north leans.
- **What is there** (`earth.ts`), and so the yarn (`dye.ts`): the cell of the
  Earth under each stitch, each rib in one yarn, and a round kept to two yarns
  where that is asked for.

A knitter's own Earth is laid on the knitting there is: the published
edition's, or one worked out for their tension (`relaid.ts`, `laid.ts`). It is the same
stitches in the same order, in other yarns and with their floats caught again.
From the bottom up it is laid on the jumper from the neck down, and each
stitch takes its twin's yarn. What comes of it is an edition of the project's
own, and how it was made is kept with it as everything else is: a step that
says how the globe is turned, how it is laid and what is on it. It is laid
before the cast-on, and the pattern's updates are not joined to it: they have
the design's Earth and not the knitter's.

The map is 17KB and how each size hangs another 16, which only a globe wants.
So which Earth a jumper has - its turn, its map and what is on it (`which.ts`) -
is all the site's pages know of one, and the rest is fetched when there is one
to lay. What the pages say of a globe, and how one is kept, is asked of its kind
(`kinds.ts`), an Earth or a sky.

Turning the Earth is only the last two of those, a few milliseconds' work. Every
device comes to the same jumper stitch for stitch, since a jumper is named by
its knitting: directions are kept to a millionth, and an edge between two
cells belongs to one of them by a hair.

### The sky

The Night Sky is laid by the same maps on the same knitting, stitch for
stitch, so it hangs as the Earth's jumpers do and shares their shapes. Only
what is on the globe is its own (`src/globe/sky/`):

- **The sky** (`catalogue.ts`): 2,851 stars and the Milky Way, from Olaf
  Frohn's [d3-celestial](https://github.com/ofrohn/d3-celestial), whose licence
  goes out with the site (`public/licences/`). It is seen from the Earth, which
  is inside it, so its longitudes run the other way about from a globe's: then
  Orion is on a jumper as he is in the sky, and all the rest is as it is for
  the Earth. A knitter can have it as on a globe of the stars instead
  (`outside`), with everything the other way about.
- **What goes on each stitch** (`lay.ts`): the Milky Way is looked up under a
  stitch as land is. A star is a point, and goes the other way about: onto the
  stitch that looks nearest to it, the brighter having it where two would
  share one. Only a stitch that is a plain knit whichever way up the jumper is
  knitted can have one (`plain`, in `fabric.ts`).

A knitter's own sky is kept and made again as an Earth is (`sky/which.ts`,
`sky/laid.ts`), each star with the stitch it is on, and is fetched apart from
the Earth: a page has one or the other.

**A sky can be the one over somewhere, at some time**: the night somebody was
born, say. A town is found by name among some sixty-seven thousand
(`sky/towns.ts`), each with its time zone; the zone's rules, as the browser
knows them, make a moment of what the clocks said there (`sky/clock.ts`, which
says where they are not to be relied on: before 1970, here and there); and the
moment, the town and the way somebody faced, or lay, make a turn
(`sky/over.ts`). The turn is all a jumper keeps of it. The towns are a file of
their own, `public/places/`, fetched when a knitter first goes to look for one
and searched in the browser, so what they look for is not sent anywhere. `npm
run places -- <a checkout of jumpers-which-look-like-space>` writes it, from
that site's list, which is from [Wikidata](https://www.wikidata.org) (CC0), and
the time zones of [geo-tz](https://github.com/evansiroky/node-geo-tz), whose
boundaries are © [OpenStreetMap](https://www.openstreetmap.org/copyright)
contributors, under the ODbL. The page says so, and so does
`public/licences/towns.txt`.

**The constellations are embroidered** (`sky/embroider.ts`), unless a knitter
would rather not: their stick figures, d3-celestial's too, a line of chain stitch
from each star to the next. It is done once the jumper is knitted, so none of
it is in the pattern. The project keeps only that it is wanted (`embroidered`),
which can be changed at any time, and the lines are worked out from its sky:
followed over the knitting a fraction of a stitch at a time, and broken off
where they come to a rib or run out of jumper. The jumper in three dimensions
has them (`SewnLines.tsx`), on the design's page, and on its own over its wool
and once every stitch is knitted; then so has the chart (`reading/sewing.ts`),
over the stitches they cross. They are in the white, the yarn of the stars that
are knitted, which the list of wool has as many more metres of.

## Editions: a project knits what it was started on

A project's progress is the id of the last stitch it worked, so it only means
anything against the knitting it was counted in. A design's knitting changes
now and then - a chart corrected, a better way to shape a yoke - and a project
part way through should not have its knitting change under it.

So each knitting a size has had is kept, as an **edition**, named by a hash of
it. `src/library/editions/manifest.json` says which edition of each size
is current; `public/editions/` holds a
frozen copy of each, the built sweater itself, so it decodes to the same
stitches whatever the code that built it has since become.

- A project records the edition it was started on. One that records none knits
  the size's edition now.
- The site knits every size from its frozen copy - a file of some 15KB over
  the wire, kept by the service worker from then on - and has no other way
  to a pattern: nothing a browser loads can work one out. That is the
  slowest thing there is to do, the answer is the same for everyone, and it
  is done once, by `npm run editions`. So a size already opened is there
  offline, and one never opened needs a connection.
- A project on an edition its size has moved on from knits that edition's
  copy. Where a copy cannot be fetched, the page says so and offers to try
  again; it never shows some other knitting.
- The project's pages then say the pattern has been updated. Nothing is ever
  done to what is knitted, so what the update is to a knitter depends only on
  where it falls from their needles (`src/library/editions/difference.ts`):
  - **all behind them**, the rest the same stitches: they are told what was
    put right, once, and knit on what they have;
  - **all ahead**: *Update from here* moves them to the published edition,
    their place where it was;
  - **round them**: the two are compared a round at a time, and from the
    first round at or after theirs that is the same in both, their rounds
    are joined to the update's - *Update from the end of round N*;
  - **on other counts for good**: nothing to join. A design that can works
    the rest out afresh on the device (see "Fitting a sweater part way
    through"); otherwise they knit on.

  With the pieces knitted in any order (`src/reading/places.ts`), behind and
  ahead mean behind and ahead of every piece. Taking the update carries each
  piece to it where it was, and a piece not begun to wherever the update has
  it. It isn't offered where a piece begun can't be carried, because its
  stitches are elsewhere in the update; nor joined from a round with rounds
  before it not knitted, which would be kept as they were and what the
  update changes of them lost. The rest is recalculated, and a recalculation
  gone back from, only in the pattern's order.
- Knitting joined to an update, or fitted, is the project's own: an edition
  named by its knitting like any other, kept on the device and in backups.
  How it was made is kept with it (`made`), and is what makes it again where
  it was not kept: see "Keeping a jumper".
  So is an older edition a project stays on, which then need not stay
  published. The project records the published edition it is up to date
  with (`upTo`), and is offered the next update when the size moves on.
- The sweater in three dimensions is each edition's own knitting, laid on the
  one shape its size is worn in: see above.
- From the bottom up, a size is an edition of its own, frozen beside its top
  down's and named the same way, and in the manifest as that size's `up`. See
  "Knitted from the bottom up", below.

A page reads no design's own file. What it shows of a design - its name, its
sizes and their measurements, its colourways - it reads from the
**catalogue** (`src/library/catalogue/`): every design without its
knitting, written from the designs' files. The designs' files and the engine
that knits them are no part of the site.

Developing, the server writes the catalogue and each size's edition afresh
from the designs as they are in hand, and loads the page again when a design
or the engine changes (`scripts/live-patterns.mjs`), so `npm run dev` shows
work in progress with nothing run first. The unit tests knit the designs
directly (`src/test-setup.ts`).

**When a change alters any size's knitting, or anything a design says of
itself**, the tests fail until its editions are named and frozen and the
catalogue written again:

```sh
npm run editions              # name every size; freeze any new edition; update the manifest and the catalogue
npm run editions -- --check   # fail if anything is out of date, and write nothing
```

It also writes each size's pattern as a printed pattern would word it, a round
or an instruction a line, to `docs/written/` - "Shaping round in A: k2, m1,
[k4, m1] x 59, k2, to 300 sts." - so a change to a size's knitting reads in
review as the lines that changed, and not only as a new edition's name.

Commit what it writes. The manifest's diff is the list of sizes whose knitting
changed, which is worth reading: a size that changed and was not meant to is a
bug. Frozen copies are never rewritten once superseded, and never deleted -
projects out in the world knit from them.

What a frozen copy holds, and what the chart, the knitting panel and the
sweater in three dimensions all read, is one thing: a size knitted, its
stitches and steps in the order they are worked and the rounds they fall in
(`src/pattern/knitted.ts`). The engine makes one from a design; an edition is
one frozen. Nothing that shows a sweater knows how its pattern was written or
worked out.

A change to what rounds are called in the chart's margin, or to how wide a
stitch is drawn, is not a change to the knitting and makes no new edition.

## Knitted from the bottom up

Every size can be knitted either way up, chosen on the design's page under
its sizes (*Construction*) and kept by the project (`bottomUp`). It is the
same sweater: not designed again but the top down's knitting turned over
(`src/compiler/engine/bottom-up.ts`), stitch for stitch, each in its colour.

- **The pieces in the order they are knitted**: the left sleeve from its
  cuff, then the right, then the body from its hem, each in the round. A
  sleeve's round begins in the middle of its underarm, so once it is knitted
  the underarm goes on hold in halves, the round's first stitches and its
  last, with the rest of the sleeve on hold between them; the body knits on
  to where the yoke's rounds begin, and the joining round puts
  the body's underarms on hold and knits across the sleeves' tops. The yoke
  then closes to the neck, and the underarms are grafted, a pair a step.
- **Shaping turned over.** Where the top down increases the bottom up
  decreases, and where it decreases the bottom up makes one, leaning left or
  right (`m1`, `m1r`); where two would fall on one stitch, a centred double
  decrease takes both. Short rows are worked the other way, a marker is
  placed where the top down takes it off and taken off where it placed it,
  and each round's name says the same rounds of the same charts, rows
  counted from the other end.
- **Charted as it is knitted**: the pieces under the yoke, a view for each as
  its stitches are live, and one for each underarm's graft (`layOutUp`, and
  `changesUp` in `src/reading/views.ts`). Its steps are said in words of
  their own (`src/ui/components/stepsUp.ts`).
- **Its own edition**, frozen by `npm run editions` beside the top down's.
  The file names the top down edition it was turned from (`twins.from`), and
  which of that one's stitches each of its own is (`twins.fabric`, `over`).
  The sweater on the stage is that edition, as it is worn, each stitch
  worked as its twin is (`src/reading/twins.ts`).
  So its sleeves come up from the cuffs, then the body, and the yoke last.
  Each stitch is drawn turned over, its V pointing down to the cuff or the
  hem, back to the stitch it was worked into, as a knitter's does
  (`src/ui/model/stitch-frame.ts`).
- **Fitted only from the cast-on.** The design's planner plans from the neck
  down, as ever, and the worker turns what it plans over, keeping both: the
  one to knit, and the one it is drawn as. Part way through there is nothing
  to plan: the yoke a planner begins with is the last of it to be knitted.
  A joined update would be no sweater's, so an update is taken only where
  everything knitted is the same in it.

## The pieces in any order

Once a sweater is in pieces - from the top down, the sleeves on hold at the
divide; from the bottom up, from the cast-on - they can be knitted in any
order, each keeping its own place. That is read off the knitting alone, for
any design either way up (`src/reading/segments.ts`): a piece begins where
the needles are empty and the next instruction is of another part of the
pattern, and waits only for the stitches it is knitted from.

- **Where each piece is** (`src/reading/places.ts`): the last of its
  stitches worked. The piece in hand is the one being knitted, and progress
  is its place, so the panel reads it as it always has. A project knitted
  in the pattern's order keeps progress alone, as every project did before.
- **Choosing one.** Where another piece can be knitted now, the piece's name
  in the panel opens the pieces (`PiecesSheet`): each with how far it has
  got, and the way to knit it, or what it waits for. Looking about the
  chart, the tab of another piece says how it stands in the bar under the
  chart, and offers to knit it there. And the jumper's page lists the pieces
  begun and those that can be, each where it is, for as long as there is
  another to choose. Finishing a piece goes on to the first the pattern has
  that isn't.
- **Waiting.** A piece that can't go on until another is knitted further -
  from the bottom up, the round that joins a sleeve before the sleeve is
  finished - says which, and how far that has to go, and takes the knitter
  to it (`src/reading/pieces.ts`).
- **Saying so.** A note in the panel says so at the moments it matters
  (`momentOf` in `src/reading/pieces.ts`, worded by `pieceNotes`). To a
  knitter keeping to the pattern's order: at the start, where another
  piece could be begun first, as from the bottom up; and through the round
  after the one that lets other pieces be begun, as the divide does from
  the top down. To any knitter, when a piece is finished: which is next as
  the pattern goes, with the way to another instead. A note can be put
  away.
- **Undo, a piece at a time.** Each piece's moves are its own, and Undo
  undoes the piece in hand's. Taking another piece in hand is no move:
  taking the first back undoes it. A move that finished a piece is undone
  from the piece it went on to, back to the one it finished.
- **Pattern updates** carry each piece's place to the update: see "Editions".

## How the site is laid out

Three places, and one chart.

| Address | What it is |
|---|---|
| `/` | Your jumpers, then the designs. |
| `/sweater/:design` | A design: choose a size, which way up, colours and a tension, and start. With `?knit=up`, from the bottom up. A family's choices go from one of its designs to another's address, in place of this one. |
| `/project/:id` | Your jumper: how far along, its wool, its fit. |
| `/project/:id/chart` | The chart, full screen. With `?knitting=1` the knitting panel is open; without it you are looking around, and the panel is folded to a bar; `?stats=1` lays your time over it. These replace one another as tabs do, so back leaves the chart. |

The rules every screen keeps, so that none has to be learnt twice:

- **One title block** (`ui/TitleBlock.tsx`). A small spaced line over the
  title in crimson, and the settings at the right. On an inner page the small
  line begins with "Sweat Shop", which goes home. There are no back arrows:
  the browser's own goes back, and every place and every view has an address
  for it to go back to.
- **The jumper on a stage** (`ui/StageLayout.tsx`). A design and a jumper are
  the same screen: the sweater in three dimensions, tabs under it, and what
  the tab shows. The sweater is one size and stays where it is while what it
  depends on is changed; a badge in its corner says which size and colourway
  it is. A tab is in the address (`?tab=`) and replaces rather than adds to
  the history, so back leaves the page - and it is written there after the
  tab has changed, never before, so a tab tapped is there at once.
- **A design is one row of pages** (`ui/Pages.tsx`). Each page is the size of
  the room under the stage, all of them side by side, swiped along and coming
  to rest on one: *About*, the design's own story, which it opens on; a
  size's three (choose it, how it is made - of a family, each of its
  options - which way up and at what tension it is to be knitted, see it
  laid flat, and read its measurements); where it is a globe, how that is
  turned; a page for each group of colourways; and at the end *Start*, which says what
  was chosen and begins the knitting. The tabs mark where each kind begins, and
  a tab tapped goes to its first page; each page has its title over it and
  dots under it for the pages of its tab, where that has more than one. What is done to the colourway
  chosen - its trim, its wools - is no one page's, so it is a bar at the foot
  of the colours' tab (a tab's `foot`): up while that tab is shown, still
  while its pages are swiped under it, and down when the tab is left. Nothing is found by scrolling down
  past the rest, and there is no bar at the foot: the way forward is the last
  tab. A jumper's own page is the same row: *Progress* (where the knitting
  is and the way back to it, the time it has taken, and the jumper as a thing
  kept - renamed, deleted), *Wool* (what to buy, then the design's
  colourways to start again from) and *Fit* (its tension, and its size laid
  flat and measured). Progress is its way forward, and the tab it opens on.
- **A view over a page is closed from the top right**: the chart, by its
  cross, which has an address of its own and so is closed by back too.
- **What comes up from the foot is a card** (`ui/Sheet.tsx`): a crimson rule
  along the top, the top corners rounded, closed by a cross at its top right.
  The key; a colourway's trim; a colourway's wools to change; and on a phone
  every dialog. Over a stage's pages a card leaves the jumper where it is,
  adds nothing to the history, and opens at once.
- **Colours are chosen where they can be seen** (`Customise.tsx`): on the
  jumper, on its stage, over a card with its wools and the shades to change
  one to. A wool is picked where it is knitted: tapped, or found stitch by
  stitch with the glass that lies at the foot of the stage, which is dragged
  over the jumper (`Glass.tsx`; dragging anywhere else turns it). Or it is
  picked from the strip of them all, or from the chart, which takes the stage
  with the jumper small in its corner. It pulses once, in stitches and in
  embroidery, the rest left as they are to be matched to. A shade tapped is in the jumper at once, and can be
  taken back. They are laid out by colour, near enough to tap, with their
  numbers, and pinched out to every one at once or in to their names
  (`ShadeCard.tsx`); another yarn's are behind the line that says which this
  is, and open at the nearest to the wool (`YarnList.tsx`). A colourway's trim
  and its wools are reached from a row under every page of colourways, since
  they are the chosen colourway's.
- **A globe is turned by a globe** (`ui/globe/`). A design that is one has a
  tab of its own between its size and its colours, *Earth*, opening on what is
  at the front. The control is the Earth itself, in the jumper's own wool,
  with a dot where the middle of the front will be: dragged along its equator
  it spins about its poles, dragged to or from a pole it tips, never both at
  once, and two fingers twist it. Whichever way it leans it goes with the
  finger (`globe/turning.ts`). Beside it is a dial for each of those three,
  which says where it has got to and steps a degree at a time, for the last
  few and for anybody who would rather not drag; its arrows, and the arrow
  keys, move the Earth the way they point. And under it, the places most
  knitters would start from. A button at its edge, as a map has, puts where
  you are at the front: the browser is asked at the tap and not before, and
  told no, the button goes. The place is kept to the nearest degree, and goes
  nowhere but into the jumper and its link. The jumper on the stage turns with
  it as it is dragged, since only its yarns change; its chart, its wool and
  its pictures follow once the globe has been let go, and left a moment
  (`useTurning.ts`). Dragging the jumper itself still turns the jumper. The
  tab's second page is how it is laid, each map said by what it keeps and what
  it costs, with whether the places by the arms are on it once or twice asked
  only of the two it is a question for. Its third is what is on it: the sea ice
  and New Zealand, on or off, and whether a round has all the yarns the map
  does or Fair Isle's two, with how many of this jumper's rounds that is about.
  The Night Sky's tab is *Sky*, and the same but for what is in it
  (`ui/globe/sky/`): the globe has the Milky Way and the brighter stars, its
  dials read as an atlas of the stars does, in hours and in degrees, and it is
  started from a constellation, or from the Milky Way laid round the jumper or
  over its shoulders. Turned anywhere else, its front is called after the
  constellation nearest. How it is laid also asks which side of the stars it is
  seen from. Its second page turns the sky to what was over a town at a time,
  and how it is laid is its third. Then come the stars: beads or stitches of
  white yarn, how many of them, and in how many rounds white is a third yarn;
  the Milky Way, solid to one of five outlines or faded out through them all.
  And its last is the constellations, which are embroidered over it unless they
  are asked to be left off.
- **One scale of type and one corner**, named in `src/index.css`
  (`--text-xs` to `--text-display`, `--radius`). A size or a radius that is
  not one of them is a mistake.
- **A thumb, not a pointer.** Anything tapped is at least 44px on a touch
  screen, and the one way forward is a button the width of its page, or
  under the chart the bar at its foot.

## How the code is laid out

One rule: **the compiler writes files, and the site reads them.** Nothing a
page loads can work a pattern out.

One exception, and a deliberate one: a knitter whose tension is not the
pattern's can ask for the rest of their sweater to be worked out again from
where they are. That is done once in a sweater, for one knitter alone, so it
runs on their device: `src/library/fit.ts` starts a worker
(`src/compiler/fit.worker.ts`) that is fetched when they ask and not before,
and what comes back is an edition of the project's own, kept on the device
(`src/library/editions/own.ts`). See "Fitting a sweater part way through".

| Folder | What it is | May import |
|---|---|---|
| `src/pattern/` | The words everything shares: a stitch, a knitted sweater, a design as the site shows it, the wools, the beads. | nothing else |
| `src/compiler/` | The designs as they are written (`designs/`) and the engine that knits them (`engine/`). Run by the scripts and the tests, and by the site only in the fitting worker. | anything |
| `src/body/` | Somebody to wear a sweater: their skin and their arms, read from a file. | nothing else |
| `src/physics/` | Posing a sweater, and settling it on a body. | `pattern`, `body` |
| `src/worn/` | The shape a settled sweater hangs in, and any knitting of the size laid on it. | `pattern` |
| `src/globe/` | A globe laid on a knitted sweater: which way each stitch looks, and the yarn of what is there. | `pattern` |
| `src/library/` | What was published, fetched and decoded: the catalogue, editions, shapes, bodies, a globe's maps. The only place that knows an address. | `pattern`, `body`, `worn`, `globe` |
| `src/reading/` | What is read off a knitted sweater: the chart's layout, the rounds as counted, the views, the pieces that can be knitted in any order and where each one is, yardage, colours. | `pattern` |
| `src/projects/` | What the knitter owns: projects, their links and backups, settings, knitting time. | the above |
| `src/ui/` | The pages, the chart, the sweater in three dimensions. | all but `compiler` |
| `scripts/` | The command line over the compiler and the physics: `editions`, `settle`, the dev server's live patterns. | |

`eslint.config.js` holds each layer to its row. What is published is static
and named by what it holds or follows from: an edition by its knitting, a
shape by its fabric, the body it was settled on and the physics.

## Fitting a sweater part way through

A pattern comes out at its measurements only at its tension, so that is what
**Your tension**, on a jumper's own page, says first, as a pattern does: a
knitter whose knitting matches has nothing to do there. One whose doesn't
gives theirs - which is then a line, with the way to change it, and no
longer a form - and is shown what the pattern comes out at knitted on as
written, and, for a design that can, offered the rest recalculated. What that
comes to is shown as what the knitter is choosing between: the sweater there
will be if the knitting carries on as written, in the knitter's own
stitches, beside the one there will be if the rest is recalculated from
where they are.

Under them, one table has all three: the pattern's measurements, the pattern
knitted as written at the knitter's tension, and the recalculated one's. The
way on - recalculating, how far it has got, taking it - stays at the foot of
the page while that is read.

The rest recalculated keeps to these:

- **What is knitted is a fact.** Every round to the one the rest is planned
  from is kept as it is, stitch for stitch. Nothing re-derives it.
- **The rest is the design's own planner's**, given the stitches on the
  needles, the knitter's tension and the size's measurements (a design's
  `fitting`, in `src/compiler/designs/types.ts`). The engine only learns to
  carry on from knitting already made (`Needles.resume`). A published
  edition is the same planner starting from nothing.
- **A pattern is laid out afresh only between bands**: `cutAfter` says which
  round, at or after the knitter's, that can be from. A design that can
  finish a band it has begun plans on from the knitter's own round
  (`startAfter`): the strip samplers keep the rounds of the year in hand as
  the pattern has them, read off its own stitches (`strips/kept.ts`), and
  knit them on the count the yoke now wants - its new stitches in that year's own
  rounds of one yarn, never in the dividing round. The band's length changes
  only where it must: it stops at the end of a part of its pattern where
  going on would leave the yoke too deep, and a year stopped with little of
  it knitted is laid out again with the years to come.
- **A yoke short of its count is made up before it divides**, in the rounds
  it has left, or in one round more where it has none. **Stitches the
  knitting has over what the tension wants are never decreased away
  quietly**: they are shared out and the knitter is told what the sweater
  then measures.
- **Recalculations don't build on each other.** Asked again with none of the
  recalculated rest knitted, the rest is worked out from the pattern that
  rest left, and takes its place (`Refit`, `fitTaken`): so a rest planned
  from further on than the knitter is can be planned from where they are.
- **The project owns the result**: an edition named by its knitting, kept on
  the device and carried in backups, with the tension, the measurements and
  the round it was fitted from on the project (`fit`).
- **It is seen as it will be worn, before it is taken**: the sweater as it
  would be if they kept knitting and each way the rest can be laid out, side
  by side on the stage, each its true size on the same person. They are
  turned, moved and zoomed as one: a single surface over them takes the
  fingers, and every sweater's camera listens to it, so a drag across the
  gap, or a pinch with a finger on each, is one gesture.

**From the cast-on too.** A plan may start from nothing knitted, and there
nothing is set beside anything: a size is chosen with the tension it is to
be knitted at. The first of a size's pages has the sizes and, under them,
the pattern's own tension filled in (`TensionChoice`); a knitter whose swatch
measures otherwise changes it, is told in a line what the pattern would then
come out at as written, and has it recalculated. From then on the design's
page is that pattern's - the jumper on the stage (its badge says the tension
it is for), the size laid flat and its measurements, the colours and
the wool they take, and what *Start knitting* starts - until the pattern's
tension is put back. The project then begins on knitting of its own.

A tension that some sizes can't be made at is not refused for the rest. Where
the size chosen can't be laid out at it - a child's at a tension of few
rounds, with a picture that wants more - the page says why and shows the
pattern as written; and that size, or that yoke or layout of it, is marked
*Not at your tension* and can't be chosen, while every other can.

Every other choice on the page is another pattern - another size, the other
way up, another of the family's designs - so once the one chosen is shown,
the rest are recalculated for that tension behind it (`src/library/fits.ts`
and `useFits`): one worker, one at a time, those a single choice away first,
and always the one the knitter is looking at next. A choice whose pattern is
not worked out yet turns a ring and can't be made; once it can, making it
goes straight from one recalculated pattern to the other. Another tension
keeps the page's sweater until its own is ready.

Every design can from the cast-on, and three can part way too (a design's
`fitting` has a `cutAfter` only where it can; the catalogue says so as
`partWay`, and a design's page and a project's say which it is). **Each Year
Once** plans from the cast-on, or on
from any round of a year on its yoke: the years not yet knitted shared
between the pieces and each cut as its piece has room for, a pattern kept
whole while it can be, every year or fewer of them fuller - a choice only
part way, where years no longer fit as they were: from the cast-on it has
every year, and nothing to choose. One function
lays out a published size, a sweater for a knitter's tension and the rest
of one part knitted (`laidOut`, in the design's `refit.ts`), so a published
size is that function at the pattern's tension, to the stitch. **Hamefarin**
plans from the cast-on, or on from the last round of a band of its yoke:
the bands still to come graded from the stitches on the needles, one left
out where the yoke has no depth for it.

**Thirteen Strips** is planned by the same machinery, whole or on from any
round of a year on its yoke (`fitting`, in the samplers' `fit.ts`, takes the
layout): a year in hand finished as it was begun, and the years to come lined
up again in the rounds there are - every one a strip of the height the
tension then gives it, from the yoke down the body, and the body's strips
again down each sleeve. Its strips are Each Year Once's pieces, a year each
(`linedUp`, in `lined.ts`, over `refit.ts`'s `pieceOf`), so a year is cut
and framed one way in both. Every year, or fewer of them fuller; at a tension
so loose that thirteen have not the rounds, it says so.

The rest plan whole, and not on from part knitted. **The feline jumpers** are knitted to the tension's counts, each
feline drawn afresh as large as the front then has room for, in stitches as
much wider than tall as the knitter's; their bands are pictures of a set
number of stitches, and at some tensions will not go round a size, which is
said. **The Whole Earth** is one picture too: knitted to the tension's counts,
and the Earth laid on the jumper that makes, a finer coastline in finer
stitches. **Paul Klee** is a bought pattern in sixteen sizes, and none of its
yokes is worked out afresh: the yoke is that of the size whose stitches come
nearest the measurements asked for at the knitter's tension, as the pattern
writes it, with the ribs, body and sleeves as long as the size asked for in
the knitter's rounds, and the difference in the yoke's depth made up in
them. Where no size has the stitches, it says so. For each, the published
size is the plan at the pattern's tension, to the stitch.

**Colours follow the plan.** Some colourways step down the sweater: a year's
yarns depend on where it sits, so that a body band and the sleeve band level
with it share a step. A planner that moves years about says where it put
each one (the fit's `placement`, kept on the project because wool is bought
by it); the colourway carries each year's yarns at forty places down the
jumper (a file a colourway under `public/colourways/`, fetched when wanted);
and `placed` in `src/reading/palette.ts` puts the one on the other. Years
already knitted keep their yarns. The colourways as published are never
worked out again: `node scripts/strip-colourways.mjs --steps` adds only the
tables by place.

`node scripts/fit.mjs <design> <size> <round> <sts> <rounds>` writes a fit out
to read, every way the design offers, in `docs/written/refits/`.

## Keeping a jumper: its address, and the Home Screen

A project is kept in the browser it was started in and nowhere else, and a
browser clears what it keeps: for room, and - Safari - once a week of its use
has gone by without the site being opened. Two things are done about that.

**The site can be put on a Home Screen.** It has a manifest
(`public/manifest.webmanifest`) and icons drawn from its favicon
(`node scripts/icons.mjs`), so a phone adds it as an app of its own, with no
browser round it. There Safari's week does not apply. The browser is also
asked to keep what the site stores (`navigator.storage.persist()`, in
`src/projects/keeping.ts`) when a jumper is on screen; what it answers is its
own business. In Safari the home page says all this once, to a knitter with
a jumper to lose, as their device does it (`safariTab`): a phone and an iPad
are told of the Home Screen, from Share; a Mac of the Dock, from the File
menu - and of the link and a backup first, as nobody says an app in the Dock
is spared Safari's week. An app on the Home Screen keeps its own
storage, apart from Safari's: a jumper begun in one is brought to the other by
its link.

**A jumper's address is the jumper** (`src/projects/link.ts`). A project is
tiny - a design, a size, the wool, how far it has got - and where its knitting
is its own, so is what made it: the published edition it began as, and each
thing done since, in order (`made`, on the project: a recalculation's tension,
round and way; an update's edition and the round it was joined at; an Earth or
a sky of the knitter's own). All of it
is written into the jumper's address (`?jumper=`), a few hundred characters,
and kept there as the jumper changes. So whatever holds the address holds the
jumper as it last was: a tab left open, a bookmark, the browser's history, a
message it was sent in. *Copy link* and *Share link*, on the jumper's own
page, hand it over; Settings opens one pasted in, which is the only way where
there is no address bar.

- **Opened where the jumper is kept**, it is just the jumper's address.
- **Opened where it is not** - the browser cleared it, or it is someone
  else's - the jumper is offered to be made again (`Restore`): *Carry on where
  it was*, which is the jumper itself, its name and its place; or *Start one
  like it*, begun at the cast-on under an address of its own. That is how a
  jumper is shared.
- **Its knitting is made again, not carried** (`src/projects/remake.ts`). A
  published edition is fetched: frozen copies are never deleted. Knitting of
  the project's own is planned again as it was, a step at a time, by the same
  worker that planned it, and what comes of it is named by a hash of itself as
  every edition is. The link says what that name was. So the knitter gets the
  pattern they had, stitch for stitch, or is told it can't be had: never one
  that is nearly it.
- **It can't be had once the planning has changed**: a link to a recalculated
  pattern is good for as long as the planner answers as it did. A test holds
  what it answers now (`src/compiler/fit.test.ts`, "what the planner answers is
  what a link names"), and two more what laying an Earth or a sky does
  (`src/projects/lay.test.ts`, `lay-sky.test.ts`), so a change to either is seen and meant. Where a link's
  pattern can't be made again the knitter is offered the pattern as written, in
  the same wool, with their tension kept to recalculate it by; a backup file
  has the pattern itself, and is the copy that never depends on the planner.
- **Recalculating gives the jumper another address**, as its pattern is
  another pattern. The old one still makes the jumper as it was then.
- **Not in it**: the time spent knitting, which only a backup keeps.

## Running it

```sh
npm install
npm run dev      # http://localhost:5173/sweat-shop/
npm test
npm run lint
npm run build
npm run budgets  # what a phone fetches, gzipped, against its budgets
npm run test:e2e
npm run editions # after a change to any size's knitting: see Editions
```

## Deploying

Pushing to `main` builds, tests and publishes the built site to the
`gh-pages` branch. The workflow can publish the branch but cannot enable
Pages itself, so the first time round that is one manual step: **Settings →
Pages → Source: "Deploy from a branch" → `gh-pages` / `(root)`**.

The site is kept out of search engines, as the hat site is: every page
carries a `noindex, nofollow` robots tag, which `src/search.test.ts` holds it
to. The `robots.txt` beside it says the same, but crawlers read robots.txt
only at the root of a host, so the tags are what count. The repository
itself is public, though, and GitHub's own search and the search engines can
find what is in it.

The site is built with `base: "/sweat-shop/"`, for a project page at
`lox352.github.io/sweat-shop/`. Serving it from a domain of its own means
changing that to `"/"` along with the favicon and font links in `index.html`,
the `src:` urls in `public/fonts/fonts.css`, and the redirect in
`public/404.html`.
