# The bodies the sweaters are worn on: one a chest, from a child of two to a chest of 146cm. Each is fitted from Anny (NAVER Labs' parametric body
# model: code Apache 2.0, shapes from MakeHuman under CC0) to its chest and stature, stood with its arms a little out and its elbows a little
# bent, and written as public/bodies/<chest>.bin: the one file both the physics settles a sweater on and the site draws. See README.md here, and
# src/body/body.ts, which reads what `pack` writes.
#
# usage: python3 wearers.py <public/bodies> <src/library/bodies/bodies.json> [chest ...]
# The second says who there is, and a hash of each: see src/library/bodies.
import sys, os, math, struct, json, hashlib
import numpy as np, torch, anny
from scipy.spatial import ConvexHull, cKDTree

# chest cm, stature cm, Anny's age (0.12 is about two and a half; 0.78 grown) and gender (1 a woman, 0 a man).
WEARERS = [
    (51, 95, 0.125, 0.5), (57, 106, 0.175, 0.5), (62, 118, 0.23, 0.5), (66, 130, 0.28, 0.5),
    (71, 155, 0.72, 1.0), (76, 159, 0.78, 1.0), (82, 164, 0.78, 1.0), (86, 168, 0.78, 0.75), (91, 172, 0.78, 0.5), (96, 175, 0.78, 0.25),
    (106, 178, 0.78, 0.0), (111, 179, 0.78, 0.0), (116, 180, 0.78, 0.0), (126, 181, 0.78, 0.0), (136, 182, 0.78, 0.0), (146, 183, 0.78, 0.0),
]
ARM = 9.0    # degrees from upright an arm hangs at, or as much further out as it must to clear the side
BEND = 12.0  # degrees the elbow bends
CLEAR = 4.9  # cm between arm and side, on a body of 175cm: room for a sleeve and the body beside it
GROWN = 175.5
SLIGHTEST = 0.18  # the slightest build asked of Anny: below it she is gaunt, and a smaller chest is had by making her narrower
VERSION = 1

model = anny.Anny().to(dtype=torch.float32)
labels = list(model.bone_labels)
parents = list(model.bone_parents)
F = model.faces.numpy()
if F.shape[1] == 4: F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])

# Anny: x to the body's left, y to its back, z up, metres. Here: x to the wearer's left, y up, z to the front, centimetres, as the pose has it.
def mine(a):
    a = np.asarray(a, dtype=np.float64) * 100
    return np.stack([a[..., 0], a[..., 2], -a[..., 1]], axis=-1)

def section(V, y):
    d = V[:, 1] - y; tri = d[F]; pts = []
    for a, b in ((0, 1), (1, 2), (2, 0)):
        da, db = tri[:, a], tri[:, b]; c = da * db < 0; t = da[c] / (da[c] - db[c])
        pa, pb = V[F[c, a]], V[F[c, b]]; pts.append(pa + (pb - pa) * t[:, None])
    return np.concatenate(pts)[:, [0, 2]]

def girth(points):
    return float(ConvexHull(points).area) if np.ptp(points[:, 0]) > 1 else 0.0  # in two dimensions, its perimeter

def solve(f, x, target, low=0.02):
    for _ in range(8):
        y = f(x)
        if abs(y - target) < 0.1: break
        d = 0.03 if x + 0.03 <= 0.95 else -0.03
        slope = (f(x + d) - y) / d
        if abs(slope) < 1e-6: break
        nx = float(np.clip(x + (target - y) / slope, low, 0.95))
        if nx == x: break
        x = nx
    return x

def under(i, root):
    while i is not None and i >= 0:
        if labels[i] == root: return True
        i = parents[i]
    return False

idx, wts = model.vertex_bone_indices.numpy(), model.vertex_bone_weights.numpy()
moved_by = lambda bones: (wts * bones[idx]).sum(axis=1)
arm_bone = {s: np.array([under(i, f"upperarm01.{s}") for i in range(model.bone_count)]) for s in "LR"}
arm_weight = {s: moved_by(arm_bone[s]) for s in "LR"}
head_weight = moved_by(np.array([under(i, "head") for i in range(model.bone_count)]))
# Which part each vertex is of: 0 the trunk, 1 the left arm, 2 the right, 3 the head.
part = np.zeros(idx.shape[0], dtype=np.uint8)
part[arm_weight["L"] > 0.5] = 1; part[arm_weight["R"] > 0.5] = 2; part[head_weight > 0.5] = 3

def wearer(chest, stature, age, gender):
    tall = stature / GROWN
    def body(height, weight, pose=None):
        return model(phenotype_kwargs=dict(gender=gender, age=age, muscle=weight, weight=weight, height=height, proportions=0.5), pose_parameters=pose)
    def measures(height, weight):
        o = body(height, weight)
        V = mine(o["rest_vertices"][0].numpy()); heads = mine(o["rest_bone_heads"][0].numpy())
        notch = heads[labels.index("clavicle.L")][1]; best = 0
        for dy in np.arange(13.0, 21.1, 1.0):  # the trunk alone, where it is biggest round between armpit and ribs' end
            pts = section(V, notch - dy * tall)
            xs = np.sort(np.abs(pts[:, 0])); jump = np.diff(xs) > 1.5 * tall
            if np.any(jump): best = max(best, girth(pts[np.abs(pts[:, 0]) <= xs[np.argmax(jump)] + 1e-6]))
        return dict(stature=V[:, 1].max() - V[:, 1].min(), chest=best)
    height, weight = 0.4, 0.5
    for _ in range(4):
        height = solve(lambda h: measures(h, weight)["stature"], height, stature)
        weight = solve(lambda w: measures(height, w)["chest"], weight, chest, SLIGHTEST)
    m = measures(height, weight)
    WIDEN = chest / m["chest"]

    def heads_of(o): return mine(o["bone_poses"][0][:, :3, 3].numpy())
    def arm_angle(o):
        hs = heads_of(o); a, b = hs[labels.index("upperarm01.L")], hs[labels.index("lowerarm01.L")]
        return math.degrees(math.atan2(abs(b[0] - a[0]), a[1] - b[1]))
    def posed(turn, bend=0.0):
        P = torch.eye(4)[None, None].repeat(1, model.bone_count, 1, 1); b = math.radians(bend)
        for side, sign in (("L", 1.0), ("R", -1.0)):
            th = math.radians(turn) * sign
            P[0, labels.index(f"upperarm01.{side}"), :3, :3] = torch.tensor([[math.cos(th), 0, math.sin(th)], [0, 1, 0], [-math.sin(th), 0, math.cos(th)]])
            P[0, labels.index(f"lowerarm01.{side}"), :3, :3] = torch.tensor([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]])
        return body(height, weight, P)
    def elbow(o):
        hs = heads_of(o); a, b, c = (hs[labels.index(n)] for n in ("upperarm01.L", "lowerarm01.L", "wrist.L"))
        u, v = b - a, c - b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        angle = math.degrees(math.acos(np.clip(np.dot(u, v) / lu / lv, -1, 1)))
        return angle if c[2] > b[2] + u[2] / lu * lv else -angle  # forward is positive
    start = arm_angle(posed(0.0)); sgn = 1 if arm_angle(posed(10.0)) < start else -1
    bends = np.arange(-80, 81, 2.0)
    bend = float(bends[int(np.argmin([abs(elbow(posed(sgn * (start - ARM), b)) - BEND) for b in bends]))])

    # Where Anny cannot be made the chest asked, the nearest she can be is made wider and deeper to it, not taller: all of her from the armpits
    # down, none of her at the neck. Made wider, her arms are carried out with her shoulders and not made bigger: a bigger chest has no bigger
    # wrists, and a cuff knitted for one would not go over a forearm made a third bigger.
    def scaled(P, about, mid_z):
        t = np.clip((about - P[:, 1]) / (12.0 * tall), 0.0, 1.0); f = 1 + (WIDEN - 1) * (t * t * (3 - 2 * t))
        Q = P.copy(); Q[:, 0] *= f; Q[:, 2] = mid_z + (P[:, 2] - mid_z) * f
        return Q
    def widened(P, about, mid_z, joints, arm_of):
        if abs(WIDEN - 1) <= 0.004: return P
        Q = scaled(P, about, mid_z)
        if WIDEN < 1: return Q
        for side in "LR":
            joint = joints[labels.index(f"upperarm01.{side}")][None]; carry = scaled(joint, about, mid_z)[0] - joint[0]
            w = arm_of[side][:, None]; Q = Q * (1 - w) + (P + carry) * w
        return Q
    def made(arm):
        o = posed(sgn * (start - arm), bend); V, hs = mine(o["vertices"][0].numpy()), heads_of(o)
        about = hs[labels.index("clavicle.L")][1] + 6.5 * tall
        band = V[(part == 0) & (np.abs(V[:, 1] - (about - 25 * tall)) < 3) & (np.abs(V[:, 0]) < 10)]
        mid_z = float((band[:, 2].max() + band[:, 2].min()) / 2)
        return widened(V, about, mid_z, hs, arm_weight), widened(hs, about, mid_z, hs, {s: arm_bone[s].astype(float) for s in "LR"})
    # A bigger body's arms rest against its sides: they are let out a degree at a time until each clears the side below the armpit.
    def clearance(V, hs):
        top = hs[labels.index("upperarm01.L")][1]; trunk = cKDTree(V[(part == 0) & (V[:, 1] > top - 75 * tall)])
        return min(float(trunk.query(V[(part == k) & (V[:, 1] > top - 40 * tall) & (V[:, 1] < top - 25 * tall)])[0].min()) for k in (1, 2))
    arm = ARM; V, hs = made(arm)
    while clearance(V, hs) < CLEAR * tall and arm < ARM + 20: arm += 1.0; V, hs = made(arm)

    # The notch at the top of the breastbone at y = 0, and the neck's middle on the upright axis.
    joint = hs[labels.index("clavicle.L")][1]
    def front_at(y):
        p = section(V, y); p = p[np.abs(p[:, 0]) < 1.0]
        return p[:, 1].max() if len(p) else np.nan
    ys = np.arange(joint - 2 * tall, joint + 9 * tall, 0.1); notch = float(ys[np.nanargmin([front_at(y) for y in ys])])
    ring = section(V, notch + 6.0 * tall); ring = ring[np.abs(ring[:, 0]) < 9]
    off = np.array([ring[:, 0].mean(), notch, (ring[:, 1].max() + ring[:, 1].min()) / 2]); V = V - off; hs = hs - off
    at = lambda name: hs[labels.index(name)]
    hip = at("upperleg01.L")[1]
    waist = hip + 0.1 * stature
    print(f"{chest}: stature {m['stature']:.1f}, chest {m['chest']:.1f} widened by {WIDEN:.3f}, arms {arm:.0f} degrees out, "
          f"clear by {clearance(V, hs):.1f}, shoulders at {at('upperarm01.L').round(1)}, hip {hip:.1f}, height {height:.2f} build {weight:.2f}", flush=True)
    landmarks = [at(f"{joint}.{side}") for side in "LR" for joint in ("upperarm01", "lowerarm01", "wrist")] + [np.array([0.0, waist, 0.0])]
    return V, np.array(landmarks), hip - 0.2 * stature

def pack(V, landmarks, lowest):
    # Down to the knee and no further: nothing worn here hangs lower.
    kept = F[(V[F][:, :, 1] > lowest).all(axis=1)]
    order, tris = np.unique(kept, return_inverse=True); tris = tris.reshape(kept.shape)
    mm = lambda a: np.round(a * 10).astype("<i2").tobytes()
    pad = lambda b: b + b"\0" * (-len(b) % 4)
    return struct.pack("<3I", VERSION, len(order), len(tris)) + pad(mm(landmarks)) + pad(mm(V[order])) + pad(part[order].tobytes()) + tris.astype("<u2").tobytes()

out, listed = sys.argv[1:3]; wanted = set(map(int, sys.argv[3:])); os.makedirs(out, exist_ok=True)
for chest, *rest in WEARERS:
    if wanted and chest not in wanted: continue
    with open(f"{out}/{chest}.bin", "wb") as f: f.write(pack(*wearer(chest, *rest)))

hashes = {str(chest): hashlib.sha256(open(f"{out}/{chest}.bin", "rb").read()).hexdigest()[:12] for chest, *_ in WEARERS}
with open(listed, "w") as f: f.write(json.dumps(hashes, indent=1) + "\n")
