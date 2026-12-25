# The wearers

The people the sweaters are worn by: sixteen, one a chest, from a child of
two or three to a chest of 146cm. `wearers.py` makes each and writes it to
`public/bodies/`, and lists them in `src/library/bodies/bodies.json` with a
hash of each. Both are committed, so nothing here is run to build the site or
to settle a sweater.

They are made with [Anny](https://github.com/naver/anny), NAVER Labs'
parametric body model: its code is Apache 2.0, and the shapes it is made from
are MakeHuman's, CC0. Each is asked for by chest and stature, stood with the
arms a little out from the sides and the elbows a little bent, moved to the
frame a sweater is in - the notch of the breastbone at nought, the neck on the
upright axis, the front towards +z - and cut off at the knee. They are plain
mannequins, and the site draws them in trousers.

```sh
python3 -m venv env
env/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
env/bin/pip install anny scipy
env/bin/python wearers.py ../../public/bodies ../../src/library/bodies/bodies.json      # all of them
env/bin/python wearers.py ../../public/bodies ../../src/library/bodies/bodies.json 96   # or one
```

Written with anny 0.6.2 and torch 2.16.0. The same versions write the same
bytes.

To add somebody, give them a line in `WEARERS`. A size is worn by whoever is
nearest its chest, so some sizes may change hands, and those want settling
again: `npm run settle -- --changed`.
