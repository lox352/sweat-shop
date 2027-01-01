# How the designs are made

## Hamefarin

A top-down, circular-yoke Fair Isle jumper, knitted in one piece from the neck
down in Shetland 2ply jumper weight. Its file is
`src/compiler/designs/hamefarin.ts`.

### Construction

1. **Neck.** Cast on, join, and work twelve rounds of corrugated rib - knit
   two in a contrast, purl two in the body colour - on 2.75mm needles.
2. **Back neck.** Change to 3.25mm needles, and raise the back of the neck
   with German short rows in the body colour, centred on the beginning of the
   round: knit a sixth of the neck past it, turn, make a double stitch, and
   purl back as far past it the other way; then two more pairs, each turning
   a twentieth of the neck beyond the last, and knit on to the end of the
   round. Six rows at the middle of the back raise it about two centimetres,
   as a back neck needs - without them the front of the neck rides up to
   meet the throat.
3. **Yoke.** A first increase round, which works the last two double
   stitches as one each as it reaches them, then five bands, each preceded by
   a plain increase round:

   | band | rounds | repeat |
   | --- | --- | --- |
   | Peerie | 5 | 6 |
   | Border | 9 | 12 |
   | Peerie seeds | 3 | 4 |
   | OXO | 17 | 24 |
   | Lozenges | 7 | 12 |

   then plain rounds to the depth of the yoke.
4. **Divide.** From the middle of the back: knit half the back, put the right
   sleeve's stitches on hold and cast on the underarm, knit the front, put the
   left sleeve's on hold and cast on the other underarm, knit the rest of the
   back. Knitted top down and turned the right way up, the rounds run left to
   right as you look at them, which is why the first sleeve reached is the
   wearer's right.
5. **Body.** Plain, then the peerie seeds again above twenty rounds of
   corrugated rib, and bind off.
6. **Sleeves.** Each in turn: put the held stitches back on the needles, and
   with new yarn, from the middle of the underarm, pick up half the underarm,
   knit the held stitches, pick up the other half. Decrease either side of the
   underarm - k2tog leaning right, ssk leaning left - down to the cuff, work
   the seeds and the rib, and bind off.

### The bands

Every band is the same upside down as the right way up. A top-down chart is
knitted from the neck, so whatever it draws comes out turned through half a
circle on the finished yoke; a motif that is its own reflection looks the same
either way, and nobody has to knit a chart upside down.

They are drawn in the design file as rows of characters, `x` for the pattern
colour and `.` for the ground, one string per round, top row first, each row
naming its own ground and pattern slots:

```ts
const peerie = band("peerie", "Peerie", [
  ["...x..", "A", "E"],
  ["..x.x.", "A", "E"],
  [".x.x.x", "A", "F"],
  ["..x.x.", "A", "E"],
  ["...x..", "A", "E"],
]);
```

The OXO is built the way the old ones are: two diagonals cross at every X and
run on to the next, framing each O between them - the strong diagonals that
are the point of an OXO. Each O holds a smaller lozenge and a seed; each X has
a lozenge round its crossing and one in the space above and below it.

### Colour

Eight slots. A is the body and the darkest ground; B, C and D shade the
grounds from dark to light towards the middle of a band; E, F, G and H are the
pattern colours, shading the other way, so that every row keeps its contrast.
No round uses more than two.

Three colourways, each from one spinner's 2ply jumper weight in the yarn
library: **Simmer Dim** (Jamieson's Spindrift: navy, teals and gold, the
midsummer twilight), **Hairst** (Jamieson & Smith: harvest browns, rust,
mustard and greens) and **Moorit** (Uradale's undyed naturals).

### Changing it

Edit the strings and the slots, and the dev server shows the result at once.
A change of colour is only a change of colour: it never changes how many
stitches anything has, so it never needs the sweater's shape settling again.
A change to a band's size or the number of rounds does.

## Grading

`scripts/grade.mjs` turns each size's target measurements - standard body
measurements with about ten centimetres of ease at the chest - into the
numbers its pattern prints:

- the neck's cast-on, a multiple of four for the rib;
- the back neck's short rows: three pairs, the first turning a sixth of the
  neck past the middle of the back and each pair after it a twentieth
  further;
- the count after each increase round, a multiple of the next band's repeat.
  A yoke is a cone over the shoulders and a band round the chest and arms
  below them, so its circumference grows with depth for the first part of the
  way and then stops: here, linearly from the neck to its full count at six
  tenths of the depth, read where each band begins;
- how the yoke divides: an underarm of about four per cent of the body, the
  sleeve's top near its target, and the yoke a whole number of the last
  band's repeats;
- plain rounds to make up the yoke's depth, the body's length and the
  sleeve's;
- the sleeve's decreases, as evenly as whole rounds allow: so many every n
  rounds, then the rest every n - 1.

Its output is reviewed and pasted into the design file as a table, and the
table - not the script - is the pattern. The tests knit every size through and
hold it to every number in its table, to the measurements it was graded to
(within a centimetre), and to the rules of Fair Isle.

## What it learned from

The vocabulary is the tradition's own: peerie patterns, borders, OXOs, shaded
grounds, two colours a round. The construction is the one that modern top-down
yokes share, and these are the designs that were looked at for it. None of
their charts is copied here.

- **Kirsten-Michele** - Breiwick, Caitria, Iora, Concinnity: Fair Isle yokes
  worked top down, and the 1960s habit of keeping the colourwork to the yoke.
- **Jennifer Steingass** - Silverlining, Engi, Treysta, The Storyteller: top
  down, seamless, with neckline shaping before the colourwork.
- **Ysolda Teague** - Threipmuir: a top-down round yoke.
- **Boreal** - a top-down circular yoke in J&S 2ply jumper weight at 28
  stitches and 32 rounds to 10cm on 3.25mm, with 2.75mm ribbing: the gauge and
  needles used here.
- **Gudrun Johnston** - Burrafirth, Heritage Yoke: Shetland yokes knitted from
  the top.
- **Ella Gordon** - the Crofthoose and Hap yokes: short rows at the neck for
  the fit, which is the next thing this design will grow.
- **Edinburgh** - four or five increase rounds, depending on size.
- **Anoushka** - short rows worked after the neck rib.
- **Elizabeth Zimmermann's percentage system** - neck about 40 per cent of the
  body's stitches, sleeves 33, underarm 8, and a yoke of about 134 per cent
  after three increases of a half each: the proportions the grading starts
  from, with a smaller underarm, as modern top-down yokes have.

## The Paul Klee Sweater

Midori Hirose's pattern, bought and transcribed into
`src/compiler/designs/paul-klee.ts` for its owner's own knitting. Its licence
is for personal use, and nothing of it here is to be shared.

It was as much a test of the engine as a second design: it asks for
everything Hamefarin does and a good deal more.

- **Every size the pattern gives**: four for children, by age, and twelve
  for adults, from 2XS to 6XL, each its own knitting. The pattern groups the
  sizes by how many bands of colour their yokes have room for, from seven to
  twelve, and so does the file.
- **Its counts, to the letter.** Every stitch count the pattern states is a
  check the knitting must leave: the neck, the set-up, the short rows, each
  band, the raglan, the body, and each sleeve's top and cuff.
  `paul-klee.test.ts` holds the knitting to the rest of what the pattern
  says: how many rounds the yoke takes, how many colours each size knits,
  how far the short rows reach, how many rounds each sleeve has, the bust and
  upper arm it comes out at, and how the divide is worked.
- **Its bands, drawn.** The pattern writes the colourwork in words, block by
  block. Here each band is a chart of blocks four stitches wide and five
  rounds deep, in the band's own two colours, with its last round's
  increases - a block worked k1, kfb, k2 - where the pattern puts them. The
  next band starts its blocks afresh from the beginning of the round, as the
  pattern does.
- **Its methods**, which the engine learned for it:
  - a cable cast-on, with one stitch more than the round keeps passed over
    at the join;
  - short rows with increases in them;
  - a third size of needles, for the colourwork;
  - a raglan: a KBF before each marker and a KFB after it;
  - a divide worked the pattern's way:
    - a wrap at each corner before a sleeve goes on hold;
    - the underarm cable cast on, one more than stays, with the last of it
      passed over the stitch after;
    - a new beginning of the round half way along the right underarm, and
      the quarter round knitted on to it from the old one;
  - sleeves that pick up more than their underarm has;
  - ribs worked k1, p1 a run at a time - "(K1, p1) x 48" - and bound off
    in pattern.
- **Its markers**, placed and taken off where the pattern says: one band's,
  which the bands after it increase between; the raglan's four; and the new
  beginning of the round. Each is a step in the order of work, and a line up
  the chart between two columns. A marker changes how the rounds are
  counted, never the knitting, so the knitting keeps two sets of rounds:
  - the rounds from each piece's seam, which the physics stands on and which
    no marker changes;
  - the rounds as the knitter counts them, from the beginning of the round
    in force, which the chart and the knitting panel show. Once the divide
    places the new beginning, the whole chart is cut at it from the neck
    down, and turned so that it is the chart's right-hand edge.

  A project saved before the markers were added moves on past each one
  before its stitch, the first time it is opened.
- **Its wool.** The metres are the pattern's own, size by size, for the main
  colour and each band's colours, and the wool list shows them in place of
  an estimate. Its three colourways are the three its charts are drawn in,
  each colour read off the pattern and matched to the nearest Jamieson's
  Spindrift shade.

## The Wool Week samplers

Every Shetland Wool Week hat from 2014 to 2026 in one top-down jumper, made
four ways and offered as one, the Wool Week Sampler: its yoke round or shaped
to the body, and its sleeves their own or the body's (see
`src/compiler/designs/families.ts`). Each way is one file,
`src/compiler/designs/wool-week-strips-*.ts`, a call to `stripSampler` with a
name, a story and a layout; all they share is in
`src/compiler/designs/wool-week/strips/`, and the hats' charts are in
`src/compiler/designs/wool-week/` (see `WOOL-WEEK.md` for where they came
from).

| File | Layout |
| --- | --- |
| `wool-week-strips-once-oldest.ts` | **Each Year Once.** 2014 to 2016 round the yoke, 2017 to 2021 down the body, 2022 to 2026 down both sleeves, each year as full as its piece has room for (`refit.ts`) |
| `wool-week-strips-once-oldest-shaped.ts` | **Each Year Once, shaped.** Each Year Once round for round, with every round's increases on the yoke put where bodies of the size have room for them and not evenly round (`body.ts`, below) |
| `wool-week-strips-lined-oldest.ts` | **Thirteen Strips.** All thirteen years from the neck to the hem, each in a strip of about the same height; the sleeves knit the body's strips round for round, with 2026 cut fuller to reach the cuff (`lined.ts`) |
| `wool-week-strips-lined-oldest-shaped.ts` | **Thirteen Strips, shaped.** Thirteen Strips round for round, its yoke's increases put where bodies of the size have room for them, as Each Year Once, shaped's are |

- **A yoke shaped to the body** (`body.ts`; `shaped` in a sampler's file).
  A round yoke that increases evenly has too many stitches down the middle
  of the back and too few over the shoulders. A shaped
  sampler makes the same number of stitches in the same rounds, and puts
  them where bodies have the room: for each size, three men and a woman as
  big round the chest as the size is to fit (bodies of Anny, an open body
  model; `scripts/bodies` makes the table of them, `bodies.json`, and says
  what was measured to decide each thing).
  - Each round's increases go to the parts of the round shortest of
    stitches for their room, spaced evenly in each, and the same either side
    of the line from the middle of the back to the middle of the front: a
    shaping round reads the same from either end. Each band's own doubled
    columns stay as they are, the same in every repeat.
  - No round leans its stitches far (`LEAN`): up to any place round it, a
    round has no more than four new stitches more, nor fewer, than it would
    have made evenly, so no column of the pattern is carried further than
    that to one side in a round. What a place is still short of is left to
    the rounds below. Uncapped, a round could make ten stitches in the
    thirty across the middle of the front; the cap costs about a hundredth
    of unevenness and nothing is pulled sideways off what it was worked into.
  - Where they go is decided by the stitches above them alone - which were
    made, round by round - with the tension and the size. So the rest of a
    yoke planned from part of it knitted places its increases as that yoke
    planned whole would.
  - **Planned on from anywhere along a plan, the plan is itself**
    (`Fitting.consistent`, `compiler/fit.ts`). The rest of a shaped sampler
    part knitted is the rest of the earliest plan that explains what is
    knitted: the whole sweater's from the cast-on at the tension asked for,
    where the knitting is the beginning of that, or else the plan from the
    earliest year's end whose rounds since are the knitting's - or from a
    round part way down a year that the jumper says an earlier plan of it
    began after. A plan followed to any later round, at the end of one of
    its instructions or part way down a chart, and planned again at its
    tension is the same plan; a tension changed, and changed back before
    anything more is knitted, leaves the pattern as it was.
- **Planned on from part way down a year** (`strips/fit.ts`, `kept.ts`). A
  knitter whose tension is not the pattern's has the rest worked out from
  the round they are in, not from the end of the year they are in. Laid out
  afresh only from a year's end, a yoke could be as deep as it was to be
  with rounds of its last year still charted and stitches still to make: a
  size L knitted at 27 stitches and 27 rounds to 10cm came to a 105cm chest
  for 116cm, the forty stitches it lacked shared out at the divide.
  - **The year in hand is finished as it was begun.** Its rounds still to
    come are read off the pattern in hand, stitch by stitch - whatever
    edition or earlier plan that is - and kept in order: a round of one
    yarn, or a run of patterned rounds with one repeat of each, the
    smallest they all share. Nothing is laid out again from the hat, so a
    motif half knitted goes on as the half above it.
  - **It is knitted on the count the yoke now wants.** A round of one yarn
    takes any change of count. A run goes on a whole number of its own
    repeat - any number, where it begins after a round of one yarn; the
    number it has, where it was begun in a round already knitted, its own
    doubled columns with it. A count changes through a run's first round
    only where the band has no round of one yarn to change it in.
  - **Its length is left alone unless it must change.** Where going on to
    its end would leave the yoke more than its reach too deep (about two
    centimetres), the band stops where the yoke is nearest its depth: at
    the end of a run or in the rounds of one yarn after it, never part way
    through a run. What was to follow in it is left out, and said.
  - **A year barely begun is not lost.** One that must stop so with under a
    third of its patterned rounds knitted stops as soon as it can and is
    laid out afresh with the years to come: it is the first of them, just
    under where it stopped. That year is on the jumper twice, a little of
    it and then all of it; every other, once. A year with as little knitted
    is laid out afresh too where going on to its end as it was planned
    would leave the yoke more than its reach too shallow, with too little
    left for another year: laid out again it has the yoke's depth to fill.
    (A year further on than that goes on as it was begun, and the yoke is
    as much shallower as the knitter is told: the body is as much longer.)
  - **The yoke reaches its count before it divides.** In the rounds it has;
    and where it has none - it is done at a year's end, or its last rounds
    are all pattern - in one round more, of the yarn the body begins in.
    The dividing round never makes a stitch: it has the underarms to cast
    on. Only stitches that can't be made are shared out and said: a run in
    hand that doubles its own columns past the count, a yoke with more
    than the tension wants.
  - **Recalculations don't build on each other** (`Refit.tsx`). The rest of
    a year in hand is the pattern in hand's, so a second recalculation
    would read the first's. Asked again with none of the first's rest
    knitted, it is worked out from the pattern the first left, and takes
    its place.
- **Turned, so every picture stands up.** Knitted from the neck down, a
  hat's chart is read from its top row: the sheep, houses, boat and ram stand
  the right way up on the jumper as worn, and the lettering reads.
- **The cuts** (`cuts.ts`). Each hat cut into building blocks: a motif, and
  the symmetrical additions it can take, and, where a chart mirrors about a
  row, cropped evenly about it.
- **Thirteen Strips' plan** (`lined.ts`). Its strips are Each Year Once's
  pieces, a year each: a strip is one year laid out by the rules below, cut
  down its ladder to the rounds it is given, its quanta framed alike, and
  begun with a plain round, which carries any shaping. So the two samplers
  cut and frame a year one way, and what is fixed there is fixed in both.
  What is its own:
  - Every strip within five per cent of its piece's average, give or take
    the round it is rounded to; where the years will not go so - at a
    looser tension, or in a child's size, a year has no cut that short -
    within the least more that they will.
  - The divide falls between two strips, as near the yoke's depth as the
    strips' heights let it. A pattern framed alike fits only some heights,
    so the heights are found together, a small search for the cheapest; the
    divide may move a round or two, and a piece may be a round or more
    shorter, where nothing else will do.
  - The sleeves knit the body's strips round for round, then 2026 again as
    tall as takes the sleeve to the cuff: the same hat, cut fuller. The
    sleeve may be a round or two longer or shorter for it.
  - The same function lays out a whole size and the rest of one part
    knitted (`linedUp`), as Each Year Once's does (`laidOut`), and the
    samplers' one `fitting` plans with either: see the README's "Fitting a
    sweater part way through".
- **Each Year Once's plan** (`refit.ts`), by these rules:
  - A plain round outside a pattern carries on the background of the
    quantum beside it: the commonest yarn among the background stitches
    (as `quanta.ts` reads them) of the three rows nearest that edge, never
    a colour from elsewhere. A round between two strips is the stronger
    neighbour's, or, where one neighbour's edge row is already plain, the
    other's.
  - A pattern's own plain first or last row is its increase round, so no
    round goes beside it. Where neither neighbour has one, one plain round
    goes between them. A piece begins with one plain round, and the body
    and sleeves end with one: the band's own plain row, or a round beside
    it where it has none, never both. The body's first is the dividing
    round itself, and a sleeve's the round its stitches are taken up in,
    so the first band below the divide has one round above it as it has
    one below. (Where that band wants another count of stitches, its first
    patterned round takes the change: there is no plain round before it.)
  - A cut's plain edge rows are kept or dropped in pairs, so a band is
    framed alike top and bottom: the houses, 2018's dancers, 2020's stars.
  - Where two quanta meet that don't go together, a plain round goes
    between them, the stronger one's, so they don't run into each other:
    2014's peeries and stars, its two stars where a cut parts them, 2019's
    boat and sheep, 2023's peeries and flowers. Each run of rows that go
    together is then laid out as a quantum of its own.
  - Every quantum begins and ends with a plain round of its own, one where
    it can be and not more: a round between two bands that is its
    neighbour's does not count, so 2019's boat has a round of its own sky
    under 2018's last plain row, and 2023's peeries one of theirs beside
    2022's and 2024's. More than one comes only of rounds no cut of the
    piece's years can take, and the planner leaves as few as it can: in the
    published sizes, none.
  - Every quantum is framed alike: as many plain rounds above it as below -
    its own plain edge rows, the round between it and a neighbour where
    that is its own, and its padding - each in the background beside it. In
    L 2014's two stars each have a round of their own background above and
    below; 2015's sheep have the sky's yarn above them and the field's
    below; 2026's lattice a ground round each side.
  - And the quanta either side of a core are framed alike: 2014's peeries
    round its star in XS to M, its two stars round a peerie in 4XL, 2023's
    peeries round its flowers. In M each peerie has a round of its own
    background above and below, the sheep giving up a row of sky and of
    field to make room.
  - Rounds left over go to quanta a pair at a time, one above and one
    below, up to two pairs each, the quanta either side of a core together:
    where that makes the fewest gaps deeper than two rounds - the last
    quantum of a piece, above its rib, before one between two others - then
    patterned quanta, the least framed. An odd one over is left out, the
    piece a round shorter. A piece too tight for all this frames each
    quantum alone, and then lets the one round between two quanta of a
    year frame both. A cut that
    would open a piece itself, with no plain round above for its first
    shaping, is passed over.
  - Each year's cuts are a ladder from fullest down, each step down it
    ranked by how readily it is taken, and a piece takes its years' steps
    in that order until it fits: on the yoke 2014's one star between its
    peeries for its two, 2016's seed borders, then the sheep's sky and
    field, two rows to one; on the body 2017's three bands for four, 2018's
    third band, its dancers between two rows of plusses for its dancers and
    plusses, 2020's outer peeries, then 2017's two bands for three. Then, of
    every way of cutting its years no deeper than that - or than each
    year's last step that cuts into nothing - it takes the one that leaves
    the fewest rounds over, and of those the least missed: rounds go into
    pattern before they go between patterns, and one year steps down for
    another to step up where that fills the piece. Bands come out less
    alike in height for it. The yoke divides, within its reach, where its
    pieces then have the fewest plain rounds. Below the cuts chosen
    for the published sizes a year's ladder goes on through every other cut
    it has, for a piece with fewer rounds: a knitter's bigger stitches, or
    more years to it.
  - Where a pair of trimmings will not go, one does, below the core: a
    peerie under 2020's stars or 2023's flowers, a seed border under 2016's
    houses, a border under 2022's anchors or 2024's rams. It is ranked just
    after the cut without either. 2025's dotted strip is the exception: on
    both sides of its motif or neither, while anything else whole will do.
  - No cut has two plain rows at an edge, which would want two at its
    other: the sheep's sky comes off to a plain row of the hat's own each
    time.
  - A pattern is not cut into while its year has a shorter cut that keeps
    it whole. 2017's zigzags go a band at a time, never a row off each
    side: where three will not go there are two, which turn about each
    other still (XS's and S's bodies). 2018's dancers and plusses give way
    to its dancers between two rows of plusses, or alone. 2019 gives up
    its boat and keeps its sheep, never the boat without them. 2026's
    lattice gives up its bands of blobs, four rounds each and whole, one at
    a time and readily; 2021 its borders, last of the steps that cut into
    nothing.
    Only 2023's flowers have nothing shorter than themselves, and are
    cropped evenly about their centre, after every step that keeps the
    patterns whole.
- **Quanta** (`quanta.ts`). Each hat's pattern is cut into quanta, the
  pieces that go together and whose foreground is never altered, only
  spaced: a band of stars, a row of sheep, a peerie. A *free* quantum can
  be put in or left out alone; a *core* may have *frames*, borders in pairs
  either side, both or neither, nesting outwards. Most frames drift, each a
  quantum of its own; 2014's star borders, 2021's lattice borders and
  2026's bands stay aligned with their core, one quantum with it. Every
  stitch is foreground or background: by yarn, as `roles.json` reads each
  hat; 2014's bands row by row, the stars' light yarns their motif; 2025's by its diamonds, the light yarns the
  ground inside them and the dark outside. Two quanta knitted one against
  the other, neither edge a round of one yarn, need a plain round between
  them (`plainBetween`) - save a core and its aligned frames, and the
  quanta the knitter settled go together: 2017's zigzags, 2019's peerie
  bands and the waves the boat sails on.
- **Shaping by quanta** (`shaping.ts`). A piece's rounds are units: a
  quantum as far as the piece has it, or a round of one yarn. Each unit is
  laid out on its own count, a whole number of its repeat with some columns
  doubled, the same in every repeat. Between units the count changes freely,
  in a round of one yarn or spread through a unit's first round. Inside one,
  a column may be doubled, with a make-one beside it in its yarn, only where
  no foreground is in its chain of descendants: the column below it, to the end
  of its quantum. In a mirror image it goes with its mirror partner. Columns
  doubled are never within two of each other, and increase rounds are kept
  apart where the target allows. The counts come from a search over each
  size's rounds that keeps them near the target; decreases are the same
  search on a piece's rounds reversed, the rule then reading a column's
  ancestors.
- **The knitting** (`knit.ts`). The yoke grows by its quanta, from the neck
  to the divide, within about 4 to 8% of its target where it once fell a
  fifth behind; the 2014 stars, which the site once fanned out by doubling
  columns that ran into the stars below, now grow only near their foot. The
  body keeps every repeat whole, and changes count in plain or one-colour
  rounds, or spread through a round of the pattern where the repeat
  changes.
- **The sleeves** (`knit.ts`, `shaping.ts`, `regions.ts`). Seamless where a
  band can be, seamed on the inner arm where it can't: every round within 10%
  of a straight taper from the upper arm to the cuff. Where that would seam a
  band, the taper reaches the cuff's count half way down the last year's
  band, or where it begins, and goes straight on from there, so that band
  can go round on fewer counts. A seamless band is on whole repeats, narrowing between bands
  or where a doubled background column ends - one whose ancestors, from the
  top of the band down, are all background. A band runs on round its
  quantum's repeat, 2025's upper core, peerie and lower core one band,
  changing its layout only in its first pass, so they line up and its
  decreases are all in its upper half.
  - **Narrowed and padded bands** (`regions.ts`). A band's foreground is
    split into regions, stitches that touch, corners included. A seam is a
    path down the band through its background, a stitch a round, that never
    cuts a region; taken out, a seam and its mirror image bring the motifs a
    stitch nearer each other unaltered, until regions would meet - 2024's
    rams 20 to 18, their heads a stitch nearer the little diamonds between
    them. Put in, it moves them apart - 2023's flowers 34 to 36, 38, 40 or
    42, the most four stitches or a quarter of a repeat. A band may leave out
    stitches to be narrowed (`trims.ts`): 2023's birch-branch stems, three
    stitches at each corner, so its flowers come to 32. 2026's lattice is
    padded by making its diamond of sixteen balls bigger, p stitches either
    side in every round and p rounds at each tip, the lattice's lines parted
    round the new tips in their pairs, the I at its crossing left whole;
    padded by four or more, its columns of balls spread a stitch apart. A
    band cropped inside its diamond's tips, as 2026's is on L's sleeve, is
    a diamond as long as it narrows towards both its ends.
    Padding costs the search more than narrowing, and more the wider it is,
    so it is used only where a band would otherwise be seamed, and no more
    than it needs. A padded band may step down to less padding part-way, as
    the taper narrows, where the narrower round is the wider with copies of
    background columns left out, each a k2tog of two background stitches
    under background: 2026's lattice in Each Year Once's L, 36 stitches to
    34, and XL, 38 to 36, so those sleeves taper all the way to the cuff.
    Both samplers' sleeves are seamless in every size.
  - **Seamed bands**, where nothing else will do. A band
    that can't stay within the tolerance so is seamed: centred on the arm, its
    repeats meeting part-way at a seam stitch on the inner arm (chosen to break
    the floats either side of it), two decreases at a time either side. The
    middle of its repeat sits on the top of the arm, so the pattern is square
    on the outside and meets itself at the seam the same on both sides; of the
    offsets within a stitch of that, the one under which the band is most
    nearly a mirror image about the seam stitch. Seamed rounds cost the search far more
    than any departure within the tolerance, so it seams as few as it can, and
    a sleeve never widens. On their hats' repeats alone, seamless sleeves are
    impossible in most sizes: with whole repeats and a falling count, the
    bands' repeats compound from the cuff up - 2026's 32-stitch lattice,
    2025's 18, the ram's 20, the flower's 34 - past the stitches the sleeve
    starts with. Narrowing and padding make the room.
- **The colourways** (`colours.ts`, from `colourways.json`, which
  `scripts/strip-colourways.mjs` works out). Each yarn of each hat is its own
  slot, "14A" or "26DA" (see `slots.ts`), so a colourway is a yarn for every
  slot, and a ball of wool can do many. A colourway is a palette, all dark or
  all light:
  - **Fifteen palettes**, each a few Spindrift yarns after a knitting
    tradition, grouped in the picker by where it is from: Shetland and Fair
    Isle (Shetland naturals; Indigo, madder and white; Fawn and grey, 1920s;
    Vintage allover, 1930s, the Aal Ower Toorie's own yarns); North Atlantic
    and Scandinavia (Icelandic greys; Black and white, after Selbu, Setesdal
    and the Faroes; Marius; Bohus blues); the Baltic (Muhu brights; Latvian
    white ground); further afield (Cochineal and indigo; Sanquhar peat and
    gold); from the hats (Buggiflooer brights; Sea anemone); and the samplers'
    first colours (Aa ae colour, classic). Each is two families, lights and
    darks, the first of each the ground, with perhaps some middle shades and
    an accent. Bohus's close heathered shades keep 17 L* apart where the
    rest keep 20.
  - **Thirteen of many colours**, tens of Spindrift yarns each, from the colour
    research: lightness carries the pattern, colours change their
    neighbours, brights go in small doses, and one organising idea holds tens
    of colours together. Colour journey (a step round the colour circle each
    year), Night journey (the same on dark grounds), each also in step (its
    hue set by how far down the jumper a band sits, as Each Year Once in M
    has it, so a body band and the sleeve band level with it share a hue;
    on a jumper recalculated for its knitter the underarm stays where the
    pattern has it in that journey, the yoke's years sharing the way to it
    and the body's and sleeves' the way from it, however deep the yoke has
    come out beside the body)
    and in step on half the circle, gentler; Shetland landscape (each
    year a place, in soft heathers), Undyed grounds with dyed figures,
    Shaded Fair Isle, the hats' own hues, Bohus heathers, Muhu stockings (the
    bold one, brights over the hats' tenth on purpose) and Shetland seasons.
    Each hat's yarns go on by what they draw, 2014's by its own light and
    dark, nearest a target within lightness bands for ground and figure,
    every two that meet in a round 20 L* apart (Bohus 17), the sheep Natural
    White with Black faces. Each is one colourway, its grounds light or dark
    as its idea has them; the sheep years and the Buggiflooer turn over in
    the light ones. Muhu stockings is the samplers'
    default, which they open in, so the many colours come first in the
    picker, ahead of the palettes.
  - **Shaded bands.** Shaded Fair Isle gives every band's rounds their own
    shades, as Fair Isle does: the ground steps through four shades of one
    family and the pattern four of another, edge to centre and back, and the
    centre round of a band seven or more deep takes a bright. The knitting
    marks each chart row with its place in its band (knit's `banded`), and a
    row's slots carry it: "14D/f2" is 2014's yarn D as a round's main figure
    at step 2 of 3 (`bandSlotsOfRow`). Every other colourway knits those
    slots in the slot's own yarn, so the knitting is the same in all of them;
    the colour keys and wool list show each yarn once. 2025's allover, which
    shades itself, keeps its own eight yarns.
  - **Ground and figure.** Each hat's yarns are read by what its charts
    depict (`roles.json`): the ground behind, the figure drawn on it, and,
    in the Shwook Hat, a middle that stands between the two. All light puts
    the ground on the palette's lights and the figure on its darks; all dark
    the other way round. Then each hat's yarns go onto the palette's the
    cheapest way that keeps every two yarns that meet in a round apart - 20
    L* between ground and figure, 8 between two grounds or two figures, as
    Fair Isle shades a ground - and keeps the hat's order of contrast, gives
    its rarest touches the accent, and shares the palette out over the
    years. Going by roles rather than the commonest yarn matters where a hat
    has several grounds (2016, 2019, 2021, 2022, 2025, 2026) and where the
    figure is the commonest yarn - the Roadside Beanie's sheep.
  - **Pictures pin colours.** Sheep are white: the Baa-ble Hat's bodies and
    the Roadside Beanie's sheep the palette's lightest yarn, the Baa-ble
    Hat's faces its darkest, whatever the grounds.
  - **The trim.** The ribbing is no hat's, and has slots of its own, named
    for the years beside it (`trim/14`, `trim/21+26`): the neck's beside the
    yoke's first year, and the waist's and wrists' beside the body's and
    sleeves' last, one yarn for both. A
    colourway gives each the darkest yarn its years knit in it: in Night
    journey, in step, gentler, 2014's Dark Navy at the neck, and the Black
    of 2021 and 2026 below. A knitter may instead choose one yarn for all of
    it among the palette's (`Colourway.trims`, `SweaterPattern.trim`); the
    project keeps the choice, and starting from another colourway resets it.
    The back neck's German short rows are not the trim's: they are knitted
    in the background of the yoke's first band - the yarn of the plain round
    that opens it - and run on into it unseen, so the ribbing alone stands
    out at the neck.
- **Measurements.** Hamefarin's, but the yoke a centimetre and a half deeper
  and the body three and a half longer: thirteen hats make a long jumper.
  Knitted at 32 stitches and 38 rounds to 10cm.
- **Children's sizes** (`children` in `strips/design.ts`). Four, from three
  to eleven years: measurements by age, with a grown-up's ease, and a neck to
  go over a head nearly as big as a grown-up's. A child has fewer rounds, not
  smaller stitches, so the same planners cut every year further down its
  ladder: a year of Each Year Once keeps its star, its sheep and its flowers
  whole and loses their borders. Thirteen Strips decides how small a size can
  be: at their shortest the thirteen years are 128 rounds, and Kids 1 has 131.
  There its strips are as uneven as they come, from four rounds of 2026 to
  fifteen of 2014, which has no cut shorter. The shaped yokes' bodies are the
  XS's made smaller all over; no child's was measured.
- **A tension can rule out a size.** Fewer rounds to 10cm is fewer rounds in
  a sweater as long, and the smallest sizes run out first: at 30 rounds
  Thirteen Strips can't be made in Kids 1 or 2, and can in every other. The
  planner says so size by size, and the page rules out those choices alone
  (`cannot` in `Sweater.tsx`); a tension is never refused for a size that
  can't be made at it.
- **What it asks of a knitter.** The charts are knitted as their designers
  drew them, so some floats are long, and are caught behind the work; one
  round of the Shwook Hat is in three colours.

## The Nasca Felines

Two jumpers after a tunic with felines, Nasca, 1st to 3rd century, in the
Metropolitan Museum of Art, offered as one with a raglan yoke or a round one
(see `src/compiler/designs/families.ts`):
`src/compiler/designs/feline-raglan.ts` and `feline-yoke.ts`, each a call to
`felineSweater` with a construction; all they share is in
`src/compiler/designs/felines/`.

- **The felines are a vector model** (`model.json`), each traced from a close
  photograph of its own (`feline-left.svg` and `feline-right.svg`, each in its
  photograph's pixels) and put into one frame at one scale. The red yarn is
  separated from the ground by colour, a straight line fitted to each edge of
  its outline, and each corner put where two edges' lines meet; every part
  was then checked against the photograph enlarged. Each feline's body is one
  polygon, its face a hole and its tail's spiral part of the same outline;
  its ears' whites polygons, its eyes rings, its mouth and nose hexagons, its
  teeth a zigzag; its whiskers lines run on into the head, and its claws
  lines down the middle of each stripe. The right-hand feline's left foot is
  turned away at the cloth's edge in its photograph, and is drawn out again
  to its other foot's width.
- **Drawn as stitches at any size** (`raster.ts`). A feline drawn `w`
  stitches wide is as many rows tall as its picture is at the gauge - a
  stitch is wider than a row is tall. Each stitch takes the colour covering
  most of it, and the cream where it covers a third, so a thin eye ring stays
  whole. The lines are drawn on the stitch grid itself, a stitch wide: the
  whiskers; the teeth, a zigzag a row deep; a hand's claws, its outermost
  chevron as placed and the rest the same shape, at least three stitches
  apart, as many of its four as the hand has room for; a foot's five, each the
  outermost moved in, its steep arms two stitches and its level run two rows a
  claw, so they nest a stitch of cream and one of red. Every claw stitch has
  red round it, as on the cloth.
- **Tidied as pixel art** (`tidy.ts`). Sampled, a face comes out uneven - an
  eye a stitch wider than the other, a nose off the middle - and the claws
  as the grid happens to fall; so at every size each feline is drawn again
  where its model puts things. Its face (`face.ts`) the same either side of
  a middle stitch: the hole in the head mirrored, the eyes two alike rings,
  as many stitches wide as the model's and as many rows taller than wide as
  its eyes are at the tension - the front one's two stitches thick round a
  little of the ground (three from nine stitches wide), the back one's as
  thick as its model's, round red pupils, and a stitch of ring kept all
  round where an eye many rows taller than wide would bring its middle's
  ends to its edge - the nose an hourglass, the mouth a band, wider along
  its top on the front one, and the teeth an even zigzag across it, a row
  from peak to trough. The front one's head is turned 3 degrees in the
  model, about (226, 69), so its face is level. The back one's whiskers
  (`whiskers.ts`) a stitch wide, stepping out a stitch every two rows,
  alike, evenly spaced and the same either side, from cheeks made the same
  either side too; on the right its ear's outer edge runs straight on into
  its top whisker, as on the cloth - one line, a stitch every two rows, from
  the ear's lower rows down to the whisker's tip, whichever of ear and
  whisker is further in moved out onto the other's - or, where the whisker
  won't stand clear of the head out there, the ear's lower rows taken in
  onto the whisker's, a stitch at most: further in, the band under them and
  the ear above would stand out past it, and the whiskers are left as
  traced. The ear's line is measured on the ear itself, so that a band under
  it reaching further - as it does at some sizes and tensions - doesn't hide
  it. The claws (`claws.ts`): the front one's hands' a hooked claw measured
  off the model's, repeated a whole number of stitches apart, four to a hand
  where they fit; each foot's five nested, alike but for their points, sharp
  and blunt by turns, a row of red between each and the next - fewer where a
  foot hasn't the rows for five: no jumper's at the patterns' tension, but a
  small size's at a knitter's coarser one, or one whose rows are tall for
  their width; the back one's hands' as traced. Over a hand's or a foot's
  claws its red is the claws' ends' and no more. Where the back one's
  whiskers are too short to stand clear of its head - under about 60
  stitches wide, and at a few widths up to 92 - they are left as traced and
  the rest tidied all the same: no jumper's felines are that small at the
  patterns' tension, though at a knitter's own a small size can be (the
  round yoke's 3XL at 18/24 is). A feline too small for its eyes' rings
  round their middles - the front one under 48 stitches wide, the back one,
  for its red pupils, under 66, whatever the tension - is drawn as its model
  draws it: no jumper's felines are, at the patterns' tension or the others
  tried (the smallest, the round yoke's XL at 20/28, are 66).
- **The small motifs** (`motifs.ts`), drawn stitch by stitch. The hem band's
  creature, 36 stitches by 23 rows, from a trace measured off a close
  photograph of the band (`hem-creature.svg`): its front feet with three
  cream claws each, its hind feet with three tipped toes, its tail curled in
  under its rump. On the tunic its face and the insides of its ears are a
  grey-brown; here it is gold all through, its eyes and mouth cream, so that
  no round of the band wants a fourth yarn. The band is 35 rows: the
  creatures on its red, and under them the tunic's two gold lines - four
  rounds of gold, two of red, two of gold - then a round of red before the
  rib. The band at the tunic's sleeve ends is the same band turned half
  round, and its creature the same creature, traced there too
  (`cuff-creature.svg`) and found the hem's part for part: the one drawing
  is knitted in both, turned for the cuffs. The cuff band is 37 rows: the
  creature on the red, then the lines as they are at the sleeve's end -
  four rounds of gold, three of red, four of gold - and the red rib for the
  fringe. The sleeves' feline, 36 stitches by 44 rows, is the small red
  feline embroidered on the tunic's sleeve beside its band, from a trace of
  the same photograph (`sleeve-feline.svg`): the large felines in little,
  with a striped lobe either side of its head where they have whiskers,
  three claws to a hand and two stripes to a foot. It is drawn lying
  across the sleeve, as it does on the tunic's, where the sleeve lies level
  and it stands.
- **Laid out** (`knit.ts`), at 32 stitches and 38 rounds to 10cm on the strip
  samplers' measurements, which leave the felines room. The left-hand feline
  goes on the front and the right-hand one on the back, centred, each as wide
  as fits: within the front less two stitches each side, and midway between
  the neck's band and the waist's - as many plain rows above it as below, a
  row either way, and eight at least, to stand clear of them - which takes
  it up into the yoke, as far as the yoke has room for it there. The hem band goes round the waist where that still
  leaves the felines at least 72% of the width they would have without it -
  in every grown-up's size and most of the children's - its creatures nose to tail as on the tunic,
  two stitches of red or more between each and the next, one under the middle
  of the front, a stitch ahead of it: where the creatures are an even number,
  one of them is over the beginning of the round, and a stitch ahead the
  round begins at the back of its upper front foot, so that the step from
  round to round runs down between the foot and the red behind it, not a
  stitch into the foot. A picture is knitted top first from the
  neck down, and each round runs left to right as the jumper is seen from the
  outside, from the middle of the back: so the back's left half ends each
  round and its right half begins it. A round is a turn of a helix, each
  stitch a little lower than the one before, so the last stitch of a round
  sits level with the first of the next: the back's right half is jogged
  down a round, each of its rows knitted a round after the left half's,
  and the two halves meet level. Drawn in the same round, the right half
  stood a round higher than the left, a step down the middle of the back.
  The divide is a round of the picture
  too: the engine knits a stretch of a dividing round each stitch in its own
  yarn where the pattern gives them.
- **The neck's band**, under the neck's rib and short rows, as deep as the
  hem's band, 35 rounds: three rounds of red and four of gold nearest the
  neck, then squared spirals in gold on red - the hem creature's
  tail, alone (`squareSpiral` draws one at any size) - three stitches apart,
  alternate ones mirrored, so that no increase ever comes in one. The back
  neck's German short rows, between the rib and the band, are knitted in the
  band's red: they run on into its first rounds, and the back of the neck
  rises in that red, not in a wedge of the ground.
  - *On the raglan*, seen from above, the band is a square frame round the
    neck: its sides the four panels, its corners the lines. It holds two rows
    of spirals, each 11 stitches by 11 rows and turned a quarter clockwise,
    with the same 2-stitch gap everywhere: under the gold stripe, between
    spirals, between the rows, and after them. Through the spirals the
    lines increase every round, so each line runs out at forty-five degrees
    in stitches and rows, and each corner of the frame is a square as deep
    as both rows and the red between, the line its diagonal. The rounds
    above the spirals grow each panel to exactly whole spirals with 2
    stitches of red between them and at either end: four on the front and
    back and two on each sleeve, in every size. Those are the frame's
    sides. Each corner holds a spiral wherever a row of them meets a row:
    three in all. The line cuts the one on its diagonal, the panel before
    the line knitting the half below and the panel after it the half above,
    turned. The other two each sit wholly on one side of the line and face
    as that side's own spirals do. Below the band the lines carry on, each
    panel as often as it still needs.
  - *The line is two stitches.* Knitted, each round runs straight through a
    line where, from above, it turns its corner: the square folds shut along
    its diagonal, and each ring of the corner's spiral becomes a chevron
    meeting itself at the line. That only reads if the diagonal is the
    stitches that climb the line. Each round two do, side by side: the KBF's
    new stitch before the marker and the KFB after it, each worked into the
    one a round up. So both carry the diagonal - one stitch of the picture
    knitted as two - and each panel gives one at either end: it is two
    stitches wider than its spirals and gaps, an even number as a raglan
    panel always is. The raglan first had a plain line stitch between its
    increases; that and the KFB climbed together, the chart gave the
    diagonal to the line stitch alone, and every ring met the line a stitch
    out of step on its far side.
  - *On the round yoke*, a circle that grows all the way round, its two rows
    of spirals go round in rays: 9 by 9 near the neck and 13 by 13 below,
    turned a quarter clockwise, as many in each row, so that they line up
    out from the neck as a round yoke's stitches fan out. Each row goes
    round exactly that many spirals and their 2-stitch gaps, one centred on
    the front - an even number, the one that keeps each row nearest what the
    yoke would have half way down it if it grew evenly (22 in a medium, at
    242 and 330 stitches). The yoke's increases come in the red rounds above
    and between the rows, never in one.
- **Raglan.** The neck shared a third each to the front and back and a sixth
  to each sleeve, a marker between each two - placed in the neck's first
  round and taken off at the divide, as Paul Klee's are; an increase either
  side of each marker, the front and back as often as they need to reach the chest and
  the sleeves the upper arm, each spread evenly down the yoke. The front
  reaches its width only at the divide, so a feline rises into the yoke only
  as far as each of its rows fits the front there. Each panel grows out of
  its own stitches either side of a marker, as Paul Klee's does: a KBF in its
  last stitch before the marker and a KFB in its first after it, the new
  stitches leaning away from it.
- **A level waist.** The raglans settled with the waist dipping under each
  arm - on one side of the arm, the back before the right sleeve and the
  front before the left. The settle holds every stitch within the length of
  yarn up its column from the neck, and it took a KFB's or KBF's second loop
  up through the stitch before it, a stitch's width aside, rather than the
  stitch it was worked into. At the near side of a raglan line each increase
  is worked into the last one's second loop, so that yarn turned aside at
  every increase all the way down the line - fifty-odd stitches' widths
  longer than any column - and the waist below it was free to hang lower.
  The settle now takes a second loop up through the stitch it was worked
  into, as it does the first; the felines' raglan waist hangs level to a
  stitch or two, as the round yoke's does, and every design was settled
  again.
- **Round yoke**, as the Wool Week samplers have: increase rounds in the red
  above and between the neck band's rows of spirals, and below it every few rounds,
  each growing the yoke by the same factor - at most a tenth where there are
  rounds enough - its make-ones spread evenly all the way round, to its full
  count half way down; then straight on to the divide, the felines rising into that
  straight half. A round yoke grows all the way round, so it can have no
  increase where a feline is: increases kept clear of the felines would keep
  the fabric over each at its width while the yoke grew round it, a cone
  with two flat panels in it.
- **Sleeves.** Decreasing at the underarm to the cuff band: two of the
  band's creatures, as it happens, with from two to fourteen stitches of red
  between them, at about a quarter more than the cuff; then a round of red
  gathers it in to the cuff's rib. The right sleeve's band is as on the
  tunic's sleeve - the creatures run down the front of the arm, towards the
  underarm, their tails' curls towards the sleeve - and the left sleeve's is
  its mirror image, so they go round the two cuffs opposite ways.
- **The sleeves' felines.** Three plain rounds above each cuff band, two of
  the small felines: one on the front of the arm and one on the back, lying
  across it, and one following the other round it as the band's creatures
  do. The one on the front is as on the tunic's sleeve, its head to the top
  of the arm and its tail to the underarm; the one on the back comes after
  it, its tail to the top of the arm and its head to the underarm. Each is
  in the middle of its half of the round where they end. The left sleeve's
  are the right sleeve's in a mirror, so they go round the two sleeves
  opposite ways, as the bands' creatures do, and each sleeve has a chart of
  its own for them. With the arms held out the one on the front stands, as
  on the tunic, and the one on the back is on its head. The sleeve goes on
  tapering through their 44 rounds: a decrease round there is worked in the
  felines' own yarns, a chart row with a k2tog and an ssk beside the
  underarm, between one feline's tail and the other's head. Only a size whose
  band is 76 - two felines and four stitches: XS and the children's - can have
  a decrease that would leave them no room there, and works it in the plain
  rounds after them.
- **Children's sizes**, the strip samplers' four, from three years to eleven.
  The small motifs are pictures of a set number of stitches, and a stitch is
  as big on a child, so they are the same size and there is room for less:
  - The large felines are drawn as large as the smaller front takes, as in
    any size, the smallest 68 stitches wide.
  - The neck's band has **one row of spirals**, 22 rounds, where two will not
    go (`laidOut`): on the raglan in Kids 1 to 3, whose sleeves' panels have not
    the stitches to run out along a frame as deep as two rows. The round
    yoke, with no corners to turn, has two in every size.
  - The waist's band is left out where it would crowd the felines, by the
    rule above: in Kids 1, and on Kids 2's round yoke.
  - The sleeves keep both their felines and the cuff's band. In Kids 1 they
    fill the sleeve, from three rounds below the underarm to the cuff, the
    sleeve straight all the way and gathered in at the rib.

  A looser tension leaves fewer stitches still, and the smallest sizes run
  out of them first: a sleeve must go round two of the band's creatures. The
  page rules out those sizes at that tension, and no other.
- **Ribs** in the red, k1 p1: nine rounds at the neck, fourteen at the hem and
  cuffs.
- **Colours.** A the ground, B red, C cream, D gold, in three colourways of
  Spindrift: the tunic's own, each the nearest shade to the photograph's
  (Yellow Ochre, Poppy, Natural White, Scotch Broom); an undyed ground; and
  night, on Prussian blue.
- **On a card**, the front and not a strip of the yoke (`frontPicture` in
  `bodyPicture.ts`): from the neck band's first round to a few plain rounds
  under the feline, the middle of the front in the middle of the card. A card
  is the same shape whatever is on it, so it shows the top two thirds or so:
  the band and the feline's head, arms and shoulders, at a whole number of
  screen pixels a stitch, its foot cut off. Any design whose yoke's pattern
  runs on into the body is shown so. It is as worn: knitted top down and
  turned the right way up, a round runs left to right, so the picture does.
- **Every yoke by one rule** (`placeYoke`). A round that grows all the way
  round, a round yoke's, is closed up stitch beside stitch at its own count,
  as a strip paints it. Rounds that grow along lines, a raglan's, keep each
  panel whole and are closed up a band at a time: every round of a band is
  drawn at the width the band has at its last round, so nothing in it leans.
  What room that leaves at a line is the corner folded out. Seen from above,
  a line that gains a stitch either side every round is a mitre, and the
  place `k` stitches beyond a panel's end is knitted by the panel round the
  corner, `k` rounds down and `k` stitches in: so the raglan's band of
  spirals is unbroken, every spiral whole and square, the corner ones drawn
  twice, once from each panel's side and a quarter turn apart. Only that
  slope lies flat; where a line is slower the room takes the line's own
  stitch drawn wide, which under the felines' band is ground on ground. A
  band runs to its last round of two colours, the rounds at the yoke's foot
  that have grown to fill the chart included. A
  motif not drawn to turn the corner would show a turned copy of its
  neighbour for a few stitches at each line. Closed up a round at a time, as
  a strip is, the raglan's spirals were sheared along every line; left where
  the chart has them, they were cut apart by wedges of ground.
- **The colourway tiles** show the yoke by the same rule (`yokePicture`),
  its patterned rounds about the middle of the front, at a strip's own
  scale: for the raglan because a strip sheared it, and for the round yoke
  because a strip begins at the middle of the back, with half a feline at
  each end. Where they are taller than the tile it shows them from the top,
  the neck's band whole and the foot cut off. Every other design's yoke is
  still a strip, on its card and its tiles.
- **What it asks of a knitter.** A picture, not a band: the felines' reds run
  across the front a hundred stitches and more, and a claw or an eye puts a
  third colour in a round. The long floats are caught behind the work.

## The Whole Earth

[jumpers.whichlooklike.earth](https://jumpers.whichlooklike.earth)'s jumper,
knitted here. Six designs, `src/compiler/designs/earth-*.ts`, each a call to
`earthJumper` with a yoke and a neck; all they share is in
`src/compiler/designs/earth/`, and the Earth is laid on by `src/globe/`.

- **The knitting is that site's own**, its grading and its three yokes:
  measured against it, a raglan and a round yoke come out the same stitch for
  stitch. Four things are different.
  - A fitted yoke is shaped to the bodies of its own size, as the samplers'
    is, and not to those of the size below.
  - A plain neck has one plain round before its short rows whatever its yoke,
    to place the markers in: short rows are awkward straight off a cast-on.
  - Ribs are drawn a tenth narrower than the rest, as every rib here is.
  - From the bottom up it is the top down turned over, as every design here
    is, and not a script of its own.
- **Longitude is where a column comes from.** Seen from above, the neck is a
  ring round the pole and every column runs out from it, so a stitch looks the
  way its column began: the middle of the front is 0, and it grows left to
  right as the jumper is seen. A stitch made between two pushes its neighbours
  aside over a few centimetres. Left at that, a raglan's new stitches would all
  crowd into its four lines and the map with them, so each round is pulled a
  quarter of the way to even.
- **Latitude keeps shapes true.** The yoke is the northern hemisphere and the
  dividing round the equator. Going up a column the Mercator ordinate grows by
  the distance climbed over the radius of the round there - on a cone, that is
  Lambert's conformal conic. The body and each sleeve are the southern
  hemisphere by the same rule, each round's radius its length over the
  longitudes it covers. The distances are the jumper's as it hangs and not as
  it lies flat: `hangs.json` has how much each part stretches when it is worn.
- **Or sizes.** A knitter can have those kept instead, each place still on it
  once: in the yoke, in the body and in each sleeve, a square centimetre as it
  hangs has as much of the globe as the next, down to where the ice is drawn
  south. There is more of a jumper below its divide than above, so the divide
  is at about 30 degrees north and not the equator. The body and the sleeves
  each go from there to the pole at their own ends, so whichever is longer has
  less to a centimetre: a child's are much the same, and a grown-up's body has
  from a fifth to nearly a half as much again as its sleeves, the most in an XL.
- **Antarctica at every edge.** Mercator never reaches a pole, so the last
  fifteen centimetres above each rib are drawn south, more and more, until the
  last plain round is at 80 degrees, and the rib has the rest.
- **The map is cut under the arms and down the sides.** The sleeves take the
  longitudes over the shoulders, the body the rest. The underarm's stitches
  carry on from the ones beside them, rather than squeeze a sleeve's worth of
  the world into a dozen stitches; so a strip about ten degrees wide by each
  cut is on the body and the sleeve both.
- **Each edge in one yarn.** A rib of stranded colours has no give, so each is
  in the commonest yarn over it. But the neck and the hem go round holes, and
  are the colour of what would be in them: the neck's yarn is the commonest
  inside the Arctic circle, and the hem's counts the Antarctic's cap for half.
  A plain neck's cast-on is an edge too.
- **The Earth** (`earth.txt`) is the hat site's raster, 1080 cells by 540, each
  a third of a degree, in sea, land, ice and desert. Bare ground past 54
  degrees is taken for ice, and specks of ice in the deserts for desert. The
  sea ice is drawn by hand from its usual least extent at the end of summer.
- **What it asks of a knitter.** In the medium raglan 226 of the 480 rounds
  are in three yarns and one is in four. Three
  yarns or more means one can be carried a long way behind short runs of the
  others, where no single run is long enough to be caught: so each is followed
  round, and along the short rows behind the neck, and caught every seven
  stitches or so (`everyYarn` in `src/compiler/engine/rules.ts`). The ocean's
  own long floats are caught as any design's are. The balls to buy count every
  yarn a round has as carried all the way round it.
- **Children's sizes.** The samplers' four, from three years to eleven, which
  the site it comes from hasn't got. It is the same Earth on fewer stitches, so
  its coasts are coarser: 184 stitches round a three-year-old's body, where a
  medium has 296. The ribs and the ice above them are about as deep as on a
  grown-up, and so take more of a small jumper: 27 stitches in a hundred of Kids 1's
  raglan are ice, and 19 of a medium's. No ordinary tension rules a size out.
  How each hangs, and the other maps, were worked out by a copy of that site
  with these sizes added: `scripts/maps-children`.
- **Colours.** A the sea, B land, C ice, D desert, in five colourways of
  Spindrift. *From above* is the site's own: Clyde Blue, Moss, White, Camel.

## The Night Sky

[jumpers.whichlooklike.space](https://jumpers.whichlooklike.space)'s jumper.
Six designs, `src/compiler/designs/sky-*.ts`, each a call to `skyJumper`
(`src/compiler/designs/sky/`) with a yoke and a neck. That site's garment and
the Earth's are one, so here it is the Whole Earth's knitting to the stitch,
its children's sizes too, with the sky laid on it by `src/globe/sky/`.

- **The sky as it is seen.** Orion is at the front with his belt level with
  the underarms, the sky's equator all the way round there, and the Pole Star
  over the neck. Betelgeuse is up to the left as he is looked at and Rigel down
  to the right, as they are in the sky; a globe of the stars has them the
  other way about.
- **A star is a bead**, not a yarn. Fifteen hundred single stitches of white
  would put a third yarn in nearly every round that has the Milky Way in it,
  and a second in many that have not; a bead costs a round nothing.
  Three sizes, by magnitude: 4mm for the twenty or so brighter than 1.5, 6/0
  down to 3 and 8/0 for the rest. Four colours, by the star's own (its B-V):
  blue-white, white, pale gold and copper.
- **Which stitch.** The one that looks nearest to the star, of those that are
  plain knits both from the neck down and from the hem up. A stitch next to a
  made one is a decrease from the bottom up, where a bead would have to go
  through two stitches; a star that would fall there goes to the nearest
  that will do, a stitch or a round away as a rule. Of the 1,608 stars to the fifth magnitude a medium raglan has 1,485:
  the rest are where there is no jumper, in the neck or past an edge, or
  share a stitch with a brighter one.
- **Edges and short rows are night.** The ribs for the reason the Earth's are
  in one yarn. The rows behind the neck are worked back and forth, and a
  wrong-side row would have the second yarn's floats, and any bead, at the
  front of the work.
- **The Milky Way** is all of it, to the widest of the five outlines the
  catalogue has: 208 of the medium raglan's 480 rounds have two yarns, and its
  long floats are caught behind the work as the ocean's are.
- **Or its stars are knitted**, where a knitter would rather: a stitch of white
  each, all alike. White is then a third yarn in many of the rounds that have the
  Milky Way, and the tab says in how many; or they can be left out as it is
  knitted, and Swiss-darned on when it is done.
- **Colours.** A the night, B the Milky Way, C white, for stars that are
  knitted and constellations that are embroidered: no size's knitting as published has
  any, but its constellations do. Five colourways of Spindrift, opening in *Deep space*, Dark Navy and
  Aubretia.

## The chart's views

Every stitch on a chart stands over the stitches it was worked into, so a
column is a column of the knitting. The underarm's cast-on stitches can't be
drawn that way on one chart: the body knits on from them, and the sleeve
picks up out of them on the other side of the same edge. So each design has
four charts, chosen by tabs over the chart, and every one of them is worked
out from the stitches in order, never from what comes after:

- **From the neck**, generated by the cast-on: the yoke, and above it the
  body and the sleeves, everything but the underarms.
- **The body**, generated by what is left on the needles once the round's
  last sleeve is on hold and its underarm cast on: both underarms, the whole
  body and most of the yoke.
- **Each sleeve**, generated as it is taken up again: its held stitches and
  the cast-on ones after them, the other way round, its underarm and the
  whole sleeve. Each stitch picked up out of the underarm stands over the
  stitch it came out of, and any picked up out of a corner stand beside them.
  Under the underarm is the body knitted on from it, turned over.

The body under a sleeve's underarm is there for picking up: the knitter
holding the sleeve, about to pick up out of the cast-on, sees the body below
it, and the chart shows them that. The cast-on stitches are the bottom of
the sleeve and the top of the body at once, so whatever the body knitted on
from them is drawn under them - the cast-on's ancestors, as the sleeve
sees them - and every column of the sleeve goes on down through the stitch
it was picked up out of into the body. Seen from the sleeve the body is
upside down: its first round in the row under the cast-on and each round
after it further down, every stitch under the stitch it was knitted into,
each mark turned about in its cell, and its round going the other way
across. It goes only as far down as the sleeve's own chart goes, to the
neck's row: there it is torn off, as it goes on, so the chart is no bigger
for it and every row keeps its own number. And it is the underarm's
columns alone, split where the sleeve's round begins - half under the first
stitches picked up, at the right-hand edge, and half under the last, at the
left - torn down both sides from the rest of the body, which is left out.
Turned over, the body goes the other way across because the sleeve goes
round the underarm the other way from how it was cast on, as it does in
every design; one that went round the same way would leave the body only
upside down, and the chart leaves it out rather than draw that. An
increase's fork there goes from the stitch it was knitted into, above it
now, down to its two loops where they are drawn; where the split parts the
two, only to its own torn edge, the way the other loop is. The body's
rounds there are its own, not the rows it shares with the yoke: the
margin's numbers are the yoke's, and neither the hatching of the yoke's
short rows nor a change of needles in the body is drawn across it. The
chart's notes for a screen reader name its rounds instead, from the one
after the divide down to the last on the chart. Its sides are torn, but
the notes do not call it torn apart from what is beside it, as they do the
back and the front in the Body view, with a sleeve's stitches between: the
yoke is only drawn beside it, not knitted next to it.

A view is its generating row, everything worked out of that row, and
everything that row was worked out of. The row is what is on the needles
when the needles change: as the knitting begins, as stitches go on hold,
and as held stitches are taken up. While you knit, the chart is the view of
the last such change. Stitches put on hold are no longer live, so they leave
the chart, with the stitches below them that only they were worked out of
and everything to be knitted from them, until they are taken up again.

A piece begun with the needles empty begins on the chart of what it is
knitted from, not of the piece put away before it. Taking a sleeve's
stitches up is on the chart of the knitting they were held from, the
body's, until the first stitch picked up - the second sleeve's as the
first's - and the chart is at the underarm the sleeve's round begins at,
where its first stitch is picked up, wherever the last stitch worked is.
And setting up the needles for a piece cast on from nothing, as from the
bottom up, goes with the cast-on: the knitter about to begin a piece sees
its chart, and the panel names it. That change of needles, made with
nothing on them, is ruled on no chart: nothing of the piece is knitted
below it, and the round before it is another piece's.

So the knitting passes through stages the finished pattern's views don't
show. Between a sweater's two sleeves going on hold, the chart is what is
left on the needles then: the first sleeve gone from the yoke, its underarm
cast on, and the second sleeve still there, with the sleeve to be knitted
from it beside the body. The tabs are the finished pattern's four views,
and the Body tab shows the stage while the knitting is at it.

A tab tapped opens its view at the first of its stitches not worked, in the
order the pattern knits them: the next stitch of a sleeve begun and put
away, the first of one not begun, the next of the yoke under a sleeve while
the yoke is knitted. Never at the body turned over beyond an underarm. The
view the knitting is in opens at the knitting.

A sleeve's stitches may also go on hold a part at a time, with stitches cast
on between the parts, so long as nothing else is worked between them - or
as the round begins and as it ends, for a sleeve that straddles its
beginning. They are one block, taken up whole, and the chart has a stage
after each part. A stitch put on hold carries a bracket over its cell.

Putting stitches on hold is a step for each stitch, linked to the stitch it
holds, as a run of knits is a stitch for each: said and done as one, "put 80
stitches on hold" (see reading/spans). So the step has a place on the chart,
and the first stitch to be held, in the round below, has its bracket painted
crimson while it is. Where the knitting is then, for the chart to go to and
keep in view, is the cell over that bracket: the stitch to be knitted into
the held one when its piece is taken up, in hand twice - held, and later
knitted. Nothing is outlined there, as a stitch to be worked is: the bracket
is the mark.

## The pieces in any order

Once a sweater's sleeves are on hold, the body and each sleeve are knitted
from stitches nothing else will touch, so they can be knitted in any order.
From the bottom up they can be from the cast-on, until the yoke joins them.
Nothing in a design says so: it is read off the knitting, the instructions
in order, for any design either way up (see reading/segments).

A piece begins where the needles are empty and the next instruction is of
another part of the pattern - counted from what each kind of stitch takes
off the needles and puts on, never from a piece's name. It waits only for
what it is knitted from: the stitches it works into, the edge it picks up
out of, and the held stitches it takes up again, each to be knitted first,
in whichever piece they are. So from the top down a sleeve waits for the
dividing round, and from the bottom up the yoke's joining round waits for
each sleeve, and the underarms' grafts for the joining round and their
sleeve. Every frozen edition falls into its pieces this way.

Each piece keeps its own place, the last of its stitches worked, and one is
in hand: progress is its place, so all that read progress read it as they
did (see reading/places). A project knitted in the pattern's order keeps
progress alone, and nothing about it changes. Knitted otherwise it keeps
every piece's place, and whatever shows the knitting - the chart, the
sweater in three dimensions, the counts and the time left - reads them all.

The way to another piece is wherever a knitter would look for it, once
another can be knitted: the jumper's page, which lists the pieces, each with
the way to knit it; the piece's name in the panel, which opens them over the
chart; and a tab of the chart, looked at. The jumper's page listed them only
for a knitter already out of the pattern's order at first, and so kept it
from everyone who didn't know that they could be. A note
says so at the moments it matters, to a knitter who may not know: at the
start, and as other pieces open up, while they keep to the pattern's order;
and as a piece is finished, which comes next. A piece that can't go on says
what it waits for and takes the knitter to it, rather than leaving the
panel with nothing to do. Undo is a piece's own: it steps back through the
piece in hand's moves, never another's, as a knitter putting down one piece
and taking up another would expect - but for the move that finished a piece
and went on to the one in hand, which was both's, and brings the finished
one back.
