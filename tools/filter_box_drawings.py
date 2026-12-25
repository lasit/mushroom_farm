"""Draw docs/drawings/filter_box_and_exhaust.pdf: four A3 sheets for the sheet-metal supplier.

1  Filter box, 2D views (1:5)      2  Filter box, 3D
3  Intake run on the shed side     4  Exhaust through the brick wall

All dimensions are in mm. Change the constants below, then run:
    python tools/filter_box_drawings.py [--png FOLDER]
    python tools/filter_box_drawings.py --check     (only compare positions with the 3D model and wall diagram)
Fan size: Fantech JETLINE-150ECO catalogue. Filters: Camfil datasheets.
"""
import sys
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
from matplotlib.patches import Circle, Polygon, Rectangle

OUT = Path(__file__).resolve().parent.parent / 'docs' / 'drawings' / 'filter_box_and_exhaust.pdf'
REV = 'Draft C, 25 Dec 2026'

# ---- filter box, inside sizes ----
W, H = 310, 615                      # inside width and height
CLEAR_IN, FRAME, GAP, CLEAR_OUT = 50, 50, 150, 550
G4_X = CLEAR_IN                      # upstream face of the G4 frame
BAG_X = G4_X + FRAME + GAP           # upstream face of the bag frame
BAG_BACK = BAG_X + FRAME
L = BAG_BACK + CLEAR_OUT             # box length
FRAME_W, FRAME_H = 305, 610          # Camfil Universal Holding Frame, outside
FILT_W, FILT_H = 287, 592            # half-size filter face
SEAT = 25                            # bag header sits about this far inside its frame
F7_DEEP, F9_DEEP = 380, 520
P2_LEN = 330                         # opening of the long access panel (320 minimum)
P2_X = BAG_BACK + 10
SPIGOT, SPIGOT_LEN = 150, 75
TAP_1, TAP_2 = 25, L - 25
# ---- duct parts ----
FAN_L, FAN_D = 323, 244              # Jetline 150 EcoWatt
FLAP_L = 211                         # Fantech SJK150: 161 body + 50 collar (catalogue), the longest it can be
ELBOW_R = 150                        # centreline radius, smooth elbow
ELBOW_LEG = 165                      # centreline to the end of the elbow, retail 150 mm elbow, to be measured
JOINT = 10                           # gap left at each clamped joint, indicative
FAN_LEAD = 60                        # straight piece between the upper elbow and the fan: evens out the air
BOX_Z = 450                          # height of the box centre above the floor
WALL_GAP = 70                        # between the box and the cold room wall: leaves the wall tube long enough to clamp
STICK_OUT = 50                       # the fixed tube in P4 stands this proud of the wall on both sides, for its clamp
WALL_CLEAR = 400                     # depth off the wall we ask the trades to keep free
HOLE_Z, HOLE_D = 1200, 160           # wall hole P4: centre above the floor, diameter
HOLE_BACK = 980                      # wall hole P4: centre from the inside face of the back wall
SPLIT_Z = 1560                       # underside of the split's indoor unit
OUTLET_GRILLE = 25                   # grille on top of the inside elbow
SPLIT_CLEAR = 150                    # least free height between that grille and the split
OVER_BOX = 200                       # least free height between the box and the fan body, for hands
PAST_CORNER = 75                     # box past the front corner of the cold room
ROOM_DEEP, PANEL = 1400, 100         # cold room, outside, front to back; its wall thickness
DUCT, SLEEVE = 150, 125
REDUCER_L = 100                      # indicative
BRICK = 150                          # from the owner's 2022 plan, as in the 3D model: to be measured on site
KEEP_OFF = 100                       # least distance from a hole's edge to a wall corner or panel joint
GAP_P1 = (100, 150)                  # open gap between the P1 tube and the recirculation intake: least, most
LOUVRE = 200                         # face size, to be confirmed by the supplier

BLUE, GREEN, GREY, RED, INK = '#1f6fb2', '#3a9a4b', '#8a8f96', '#c0392b', '#1b1f24'
LBLUE, LGREEN, LGREY = '#d3e5f5', '#d5efd9', '#e4e6e9'
F9C = '#b7791f'
plt.rcParams.update({'font.family': 'DejaVu Sans', 'pdf.fonttype': 42})


# ---------------------------------------------------------------- page helpers
def sheet(n, title, sub):
    fig = plt.figure(figsize=(420 / 25.4, 297 / 25.4))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, 420); ax.set_ylim(0, 297); ax.axis('off')
    ax.add_patch(Rectangle((8, 8), 404, 281, fill=False, ec=INK, lw=1))
    ax.plot([8, 412], [26, 26], color=INK, lw=.8)
    text(ax, 13, 19.5, title, 13, weight='bold')
    text(ax, 13, 12.5, sub, 8)
    text(ax, 407, 19.5, f'Sheet {n} of 4   |   {REV}', 9, ha='right', weight='bold')
    text(ax, 407, 12.5, 'All sizes in mm. FOR PRICING AND COMMENT, NOT FOR MANUFACTURE.', 8, ha='right', color=RED)
    return fig, ax


def text(ax, x, y, s, size=7.5, ha='left', va='center', color=INK, **k):
    ax.text(x, y, s, fontsize=size, ha=ha, va=va, color=color, **k)


def heading(ax, x, y, s, note=''):
    text(ax, x, y, s, 10, weight='bold')
    if note:
        text(ax, x, y - 4.6, note, 7.2, color='#555')


def dim(ax, a, b, y, label, vertical=False, ext=None, size=7.5, off=2.1):
    """Dimension line from a to b at offset y (or x when vertical)."""
    p, q = ((y, a), (y, b)) if vertical else ((a, y), (b, y))
    ax.annotate('', q, p, arrowprops=dict(arrowstyle='<|-|>', lw=.6, color=INK, shrinkA=0, shrinkB=0, mutation_scale=6))
    if ext is not None:
        for v in (a, b):
            e = ((ext, y), (v, v)) if vertical else ((v, v), (ext, y))
            ax.plot(*e, color=INK, lw=.35)
    m = (a + b) / 2
    if vertical:
        text(ax, y - off, m, label, size, ha='center', rotation=90)
    else:
        text(ax, m, y + off, label, size, ha='center')


def leader(ax, tip, at, s, color=INK, ha='left', size=7.5):
    ax.annotate(s, tip, at, fontsize=size, ha=ha, va='center', color=color,
                arrowprops=dict(arrowstyle='-|>', lw=.6, color=color, shrinkA=1, shrinkB=0, mutation_scale=6))


def rect(ax, x, y, w, h, fc='none', ec=INK, lw=.9, **k):
    ax.add_patch(Rectangle((x, y), w, h, fc=fc, ec=ec, lw=lw, **k))


def flow(ax, x, y, n=22, s='AIR'):
    ax.annotate('', (x + n, y), (x, y), arrowprops=dict(arrowstyle='-|>', lw=2.4, color='#2a9d8f', mutation_scale=15))
    text(ax, x + n / 2 - 2, y + 4, s, 8, ha='center', color='#2a9d8f', weight='bold')


def key(ax, x, y, step=62):
    for i, (c, f, s) in enumerate([(BLUE, LBLUE, 'Please price'), (GREEN, LGREEN, 'Camfil filters and frames'), (GREY, LGREY, 'Supplied by us')]):
        rect(ax, x + i * step, y - 2, 6, 4, f, c, 1.2)
        text(ax, x + i * step + 8, y, s, 8)


# ---------------------------------------------------------------- 3D helpers
class View:
    """Orthographic view from the front-left, above. x: airflow, y: away from the viewer, z: up."""
    def __init__(self, ax, ox, oy, scale, theta=33, phi=20):
        t, p = np.radians(theta), np.radians(phi)
        self.ax, self.o, self.s = ax, np.array([ox, oy]), scale
        self.right = np.array([np.cos(t), -np.sin(t), 0])
        self.up = np.array([np.sin(t) * np.sin(p), np.cos(t) * np.sin(p), np.cos(p)])
        self.cam = np.array([-np.sin(t) * np.cos(p), -np.cos(t) * np.cos(p), np.sin(p)])
        self.light = np.array([-.35, -.6, .75]) / np.linalg.norm([-.35, -.6, .75])

    def p(self, *pt):
        pt = np.array(pt, float)
        return self.o + self.s * np.array([pt @ self.right, pt @ self.up])

    def face(self, pts, fc, ec=INK, lw=.7, **k):
        self.ax.add_patch(Polygon([self.p(*q) for q in pts], closed=True, fc=fc, ec=ec, lw=lw, joinstyle='round', **k))

    def line(self, *pts, **k):
        a = np.array([self.p(*q) for q in pts])
        self.ax.plot(a[:, 0], a[:, 1], **{'color': INK, 'lw': .7, 'zorder': 1, **k})

    def box(self, x, y, z, dx, dy, dz, fc, ec=INK, **k):
        """Three visible faces: top, front (y), inlet end (x)."""
        c = matplotlib.colors.to_rgb(fc)
        sh = lambda f: tuple(min(1, v * f) for v in c)
        X, Y, Z = x + dx, y + dy, z + dz
        self.face([(x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)], sh(1.05), ec, **k)
        self.face([(x, y, z), (X, y, z), (X, y, Z), (x, y, Z)], sh(.97), ec, **k)
        self.face([(x, y, z), (x, Y, z), (x, Y, Z), (x, y, Z)], sh(.86), ec, **k)

    def tube(self, path, radii, fc, ec=INK, n=48, cap=None):
        """Shaded tube along a list of points, nearest facets last, with outline rings at the ends."""
        path, radii = np.array(path, float), np.array(radii, float)
        keep = np.r_[True, np.linalg.norm(np.diff(path, axis=0), axis=1) > 1e-6]     # drop repeated points
        path, radii = path[keep], radii[keep]
        if len(path) < 2: return
        tan = np.gradient(path, axis=0) if len(path) > 2 else np.array([path[1] - path[0]] * 2)
        tan /= np.linalg.norm(tan, axis=1)[:, None]
        a = np.linspace(0, 2 * np.pi, n + 1)
        rings, norms = [], []
        rises = np.abs(tan[:, 2]).max() > 1e-6      # path leaves the horizontal: use its own plane's normal
        side = np.cross(tan[0], tan[-1]); side = side / np.linalg.norm(side) if np.linalg.norm(side) > 1e-6 else np.array([0, 1., 0])
        for q, t, r in zip(path, tan, radii):
            if rises:
                v = side - (side @ t) * t; v /= np.linalg.norm(v); u = np.cross(v, t)
            else:
                u = np.array([0, 0, 1.])
                v = np.cross(t, u); v /= np.linalg.norm(v)
            d = np.outer(np.cos(a), v) + np.outer(np.sin(a), u)
            rings.append(q + r * d); norms.append(d)
        c = np.array(matplotlib.colors.to_rgb(fc)); todo = []
        for i in range(len(path) - 1):
            for j in range(n):
                nn = norms[i][j] + norms[i][j + 1]; nn /= np.linalg.norm(nn)
                if nn @ self.cam > -.02:
                    f = [rings[i][j], rings[i][j + 1], rings[i + 1][j + 1], rings[i + 1][j]]
                    todo.append((np.mean(f, axis=0) @ self.cam, f, np.clip(c * (.72 + .36 * max(0, nn @ self.light)), 0, 1)))
        for _, f, col in sorted(todo, key=lambda q: q[0]):
            self.face(f, col, col, .3)
        for k in (0, -1):
            facing = (tan[k] if k else -tan[k]) @ self.cam > 0
            if facing:
                self.face(rings[k], cap or tuple(np.clip(c * .8, 0, 1)), ec, .8)
            else:
                vis = [q for q, d in zip(rings[k], norms[k]) if d @ self.cam > -.02]
                if vis:
                    # keep the visible half in order around the ring
                    m = [d @ self.cam > -.02 for d in norms[k][:-1]]
                    s = next((i for i in range(n) if m[i] and not m[i - 1]), 0)
                    self.line(*[rings[k][(s + i) % n] for i in range(sum(m))], color=ec, lw=.8)

    def label(self, pt, at, s, color=INK, ha='left', size=8):
        leader(self.ax, self.p(*pt), at, s, color, ha, size)


def ring3d(v, x, w, h, inner_w, inner_h, depth, fc, ec):
    """A holding frame: a flat ring facing the inlet, with thickness."""
    y0, z0 = (W - w) / 2, (H - h) / 2
    v.box(x, y0, z0, depth, w, h, fc, ec)
    a, b = (W - inner_w) / 2, (H - inner_h) / 2
    v.face([(x, a, b), (x, a + inner_w, b), (x, a + inner_w, b + inner_h), (x, a, b + inner_h)], '#c9ccd0', ec)


def closed_box(v, x=0, y=0, z=0, labels=False):
    v.tube([(x + L, y + W / 2, z + H / 2), (x + L + SPIGOT_LEN, y + W / 2, z + H / 2)], [SPIGOT / 2] * 2, LBLUE, BLUE)
    v.box(x, y, z, L, W, H, LBLUE, BLUE)
    for a, b in ((G4_X + FRAME, GAP), (P2_X, P2_LEN)):
        v.face([(x + a, y, z + 12), (x + a + b, y, z + 12), (x + a + b, y, z + H - 12), (x + a, y, z + H - 12)], '#eef6fd', BLUE, 1.2)
        for zz in (.2, .5, .8):
            for xx in (a + 9, a + b - 9):
                v.ax.add_patch(Circle(v.p(x + xx, y, z + H * zz), .7, fc=BLUE, ec='none'))
    mesh3d(v, x, y, z)
    for t in (TAP_1, TAP_2):
        v.tube([(x + t, y + 45, z + H), (x + t, y + 45, z + H + 1)], [9, 9], RED, RED)
        v.line((x + t, y + 45, z + H), (x + t, y + 45, z + H + 32), color=RED, lw=2.4)


def mesh3d(v, x=0, y=0, z=0, alpha=1):
    v.face([(x, y + 12, z + 12), (x, y + W - 12, z + 12), (x, y + W - 12, z + H - 12), (x, y + 12, z + H - 12)], '#f7f7f7', BLUE, 1, alpha=alpha)
    for q in np.arange(30, W - 15, 20):
        v.line((x, y + q, z + 12), (x, y + q, z + H - 12), lw=.25, color='#667')
    for q in np.arange(30, H - 15, 20):
        v.line((x, y + 12, z + q), (x, y + W - 12, z + q), lw=.25, color='#667')


# ---------------------------------------------------------------- sheet 1
def sheet1(pdf):
    fig, ax = sheet(1, 'Fresh-air filter box: 2D views', 'Scale 1:5 when printed on A3. Box sizes are INSIDE sizes. Material 0.8 mm galvanised sheet.')
    k = 1 / 5
    sx, sy = 98, 150                            # side view origin
    X = lambda v: sx + v * k
    w, h, l = W * k, H * k, L * k

    # side view
    heading(ax, sx, 284, 'A. Side view, seen from the access side', 'Drawn as if the side was clear. Dashed blue: the two access panels.')
    rect(ax, sx, sy, l, h, '#fbfdff', BLUE, 2)
    e = (H - FRAME_H) / 2 * k; ef = (H - FILT_H) / 2 * k
    for x in (G4_X, BAG_X):
        rect(ax, X(x), sy + e, FRAME * k, FRAME_H * k, LGREEN, GREEN, 1.3)
    rect(ax, X(BAG_X + SEAT), sy + ef, F9_DEEP * k, FILT_H * k, 'none', F9C, .9, ls=(0, (4, 2)))
    rect(ax, X(BAG_X + SEAT), sy + ef, F7_DEEP * k, FILT_H * k, '#eaf7ec', GREEN, 1.2)
    zz = np.linspace(sy + ef, sy + ef + FILT_H * k, 41)
    ax.plot([X(G4_X + 4 + 40 * (i % 2)) for i in range(41)], zz, color=GREEN, lw=.6)
    ax.plot([sx, sx], [sy, sy + h], color='white', lw=3)
    ax.plot([sx, sx], [sy, sy + h], color=BLUE, lw=1.8, ls=(0, (1.2, 1.2)))
    for a, b in ((G4_X + FRAME, GAP), (P2_X, P2_LEN)):
        rect(ax, X(a), sy + 1.2, b * k, h - 2.4, 'none', BLUE, 1.2, ls=(0, (5, 2.5)))
    cy = sy + h / 2
    rect(ax, X(L), cy - SPIGOT * k / 2, SPIGOT_LEN * k, SPIGOT * k, LBLUE, BLUE, 1.5)
    for t in (TAP_1, TAP_2):
        ax.plot([X(t)] * 2, [sy + h, sy + h + 4], color=RED, lw=2.5)
    text(ax, X(TAP_1) + 2.5, sy + h + 2.8, 'Test point 1', 7, color=RED)
    text(ax, X(TAP_2) - 2.5, sy + h + 2.8, 'Test point 2', 7, color=RED, ha='right')
    bx = dict(fc='white', ec='none', pad=1, alpha=.85)
    text(ax, X(G4_X + FRAME / 2), cy, 'G4 panel in frame 1', 7.5, ha='center', rotation=90, color='#1f6b2d', bbox=bx)
    text(ax, X(G4_X + FRAME + GAP / 2), cy, 'ACCESS PANEL 1', 7.5, ha='center', rotation=90, color=BLUE, weight='bold')
    text(ax, X(BAG_X + 12), cy, 'Frame 2', 7, ha='center', rotation=90, color='#1f6b2d')
    text(ax, X(485), cy + 26, 'F7 bag, 380 deep', 8.5, ha='center', color='#1f6b2d', weight='bold')
    text(ax, X(485), cy + 20, '(fitted now)', 7.5, ha='center', color='#1f6b2d')
    text(ax, X(485), cy - 6, 'ACCESS PANEL 2', 8, ha='center', color=BLUE, weight='bold')
    text(ax, X(485), cy - 12, f'opening {P2_LEN} long,\nfull height', 7.5, ha='center', va='top', color=BLUE)
    text(ax, X(727), cy - 30, 'F9 bag later,\n520 deep\n(dashed)', 7.5, ha='center', color=F9C)
    flow(ax, X(L) + 2, cy + 22, 16)
    # chain dimensions
    pts = [0, G4_X, G4_X + FRAME, BAG_X, BAG_BACK, L]
    for a, b in zip(pts, pts[1:]):
        dim(ax, X(a), X(b), sy - 6, f'{b - a}', ext=sy - .8)
    dim(ax, X(0), X(L), sy - 13, f'{L} box length', ext=sy - 6, size=9)

    # inlet end
    ix = 22
    heading(ax, ix - 6, 284, 'B. Inlet end')
    rect(ax, ix, sy, w, h, '#fafafa', BLUE, 2)
    for q in np.arange(0, w, 3):
        ax.plot([ix + q] * 2, [sy, sy + h], color='#99a', lw=.3)
    for q in np.arange(0, h, 3):
        ax.plot([ix, ix + w], [sy + q] * 2, color='#99a', lw=.3)
    text(ax, ix + w / 2, cy, 'INSECT MESH\nin a frame that\nlifts off:\nthe G4 comes\nout this way', 8, ha='center', weight='bold', color=BLUE, bbox=dict(fc='white', ec='none', pad=2))
    dim(ax, ix, ix + w, sy - 6, f'{W}', ext=sy - .8, size=9)
    dim(ax, sy, sy + h, ix - 5, f'{H}', True, ext=ix - .8, size=9)

    # outlet end
    ox = 316
    heading(ax, ox - 4, 284, 'C. Outlet end')
    rect(ax, ox, sy, w, h, LBLUE, BLUE, 2)
    ax.add_patch(Circle((ox + w / 2, cy), SPIGOT * k / 2, fc='white', ec=BLUE, lw=1.8))
    ax.plot([ox + w / 2] * 2, [cy - 20, cy + 20], color=INK, lw=.4, ls='-.')
    ax.plot([ox + w / 2 - 20, ox + w / 2 + 20], [cy] * 2, color=INK, lw=.4, ls='-.')
    text(ax, ox + w / 2, cy + 24, f'Ø{SPIGOT} spigot, centred', 8, ha='center')
    dim(ax, ox, ox + w, sy - 6, f'{W}', ext=sy - .8, size=9)
    dim(ax, sy, cy, ox + w + 8, f'{H / 2:g}', True, ext=ox + w + .8)

    # plan
    py = 58
    heading(ax, 18, py + w + 1, 'D. Plan view,', 'seen from above, top removed')
    text(ax, 18, py + w - 9, 'The bag pockets stand\nvertical when the box\nis upright.', 7.5, va='top')
    rect(ax, sx, py, l, w, '#fbfdff', BLUE, 2)
    e = (W - FRAME_W) / 2 * k; ef = (W - FILT_W) / 2 * k
    for x in (G4_X, BAG_X):
        rect(ax, X(x), py + e, FRAME * k, FRAME_W * k, LGREEN, GREEN, 1.3)
    pw = FILT_W / 3 * k
    for d, c, f, s in ((F9_DEEP, F9C, 'none', (0, (4, 2))), (F7_DEEP, GREEN, '#eaf7ec', '-')):
        for i in range(3):
            y = py + ef + i * pw
            ax.add_patch(Polygon([(X(BAG_X + SEAT), y), (X(BAG_X + SEAT + d), y + pw / 2 - .6), (X(BAG_X + SEAT + d), y + pw / 2 + .6), (X(BAG_X + SEAT), y + pw)], closed=True, fc=f, ec=c, lw=1, ls=s))
    ax.plot([sx, sx], [py, py + w], color='white', lw=3)
    ax.plot([sx, sx], [py, py + w], color=BLUE, lw=1.8, ls=(0, (1.2, 1.2)))
    rect(ax, X(L), py + w / 2 - SPIGOT * k / 2, SPIGOT_LEN * k, SPIGOT * k, LBLUE, BLUE, 1.5)
    for i, (a, b) in enumerate(((G4_X + FRAME, GAP), (P2_X, P2_LEN))):
        rect(ax, X(a), py - 2.6, b * k, 2, BLUE, BLUE, 1)
        dim(ax, X(a), X(a + b), py - 9, f'panel {i + 1}: {b}', ext=py - 3)
    flow(ax, sx - 27, py + w / 2 - 12, 22)

    # notes
    nx, ny = 296, 131
    rect(ax, nx, 32, 111, 103, '#fbfbfc', '#99a', .8)
    text(ax, nx + 4, ny - 1, 'Notes', 10, weight='bold')
    notes = [
        'One G4 panel and one half-size F7 bag (592 x 287).',
        'Frames: 2 x Camfil holding frame, 610 x 305 x 50\noutside. Sealed to the box all round.',
        'All seams sealed: the outlet side is under suction.',
        'Both access panels on the same side, full height,\nwith gasket and clamps. On the RIGHT when facing the mesh.',
        f'Panel 2 opening: 320 minimum ({P2_LEN} drawn), for a rigid\nHEPA later, 610 x 305 x 292. HEPA mounting frame\nsize still to be confirmed.',
        'Test points: barbs for 6 mm inside diameter tube.\nPosition on the top is a suggestion.',
        'Airflow: about 25 to 250 m³/h.',
    ]
    y = ny - 8
    for i, s in enumerate(notes, 1):
        text(ax, nx + 4, y, f'{i}.', 7.5, va='top')
        text(ax, nx + 9, y, s, 7.5, va='top')
        y -= 4.1 * (s.count('\n') + 1) + 2.4
    key(ax, 18, 35, 58)
    pdf.savefig(fig); return fig


# ---------------------------------------------------------------- sheet 2
def sheet2(pdf):
    fig, ax = sheet(2, 'Fresh-air filter box: 3D views', 'Not to scale. Same sizes as sheet 1.')
    heading(ax, 14, 283, 'A. Cutaway: top and access side removed')
    v = View(ax, 106, 62, .216)
    # far parts first
    v.tube([(L, W / 2, H / 2), (L + SPIGOT_LEN + 60, W / 2, H / 2)], [SPIGOT / 2] * 2, LBLUE, BLUE)
    v.face([(0, W, 0), (L, W, 0), (L, W, H), (0, W, H)], '#e6f0f9', BLUE, 1.2)
    v.face([(0, 0, 0), (L, 0, 0), (L, W, 0), (0, W, 0)], '#c3d9ec', BLUE, 1.2)
    v.face([(L, 0, 0), (L, W, 0), (L, W, H), (L, 0, H)], '#d9e8f5', BLUE, 1.2)
    a = np.linspace(0, 2 * np.pi, 60)
    v.face([(L, W / 2 + SPIGOT / 2 * np.cos(q), H / 2 + SPIGOT / 2 * np.sin(q)) for q in a], '#8fa6b8', BLUE, 1)
    # later F9 outline
    xb, m = BAG_X + SEAT, (W - FILT_W) / 2
    zb, zt = (H - FILT_H) / 2, (H + FILT_H) / 2
    d9 = xb + F9_DEEP
    for ln in ([(xb + F7_DEEP, m, zb), (d9, m, zb), (d9, m, zt), (xb + F7_DEEP, m, zt)], [(d9, m, zt), (d9, W - m, zt), (xb + F7_DEEP, W - m, zt)]):
        v.line(*ln, color=F9C, lw=1.2, ls=(0, (4, 2)))
    # F7 pockets, far one first
    pw = FILT_W / 3; tip = xb + F7_DEEP
    for i in (2, 1, 0):
        y0, y1, ym = m + i * pw, m + (i + 1) * pw, m + (i + .5) * pw
        v.face([(xb, y0, zt), (tip, ym - 4, zt), (tip, ym + 4, zt), (xb, y1, zt)], '#c4e6ca', GREEN)
        v.face([(xb, y0, zb), (tip, ym - 4, zb), (tip, ym - 4, zt), (xb, y0, zt)], '#a9d8b1', GREEN)
    ring3d(v, BAG_X, FRAME_W, FRAME_H, 262, 567, FRAME, '#8cc79a', '#22652f')
    pw2 = 262 / 3
    for i in range(3):          # pocket mouths
        a0 = (W - 262) / 2 + i * pw2
        v.face([(BAG_X, a0 + 5, 30), (BAG_X, a0 + pw2 - 5, 30), (BAG_X, a0 + pw2 - 5, H - 30), (BAG_X, a0 + 5, H - 30)], '#5f8a69', '#22652f', .5)
    ring3d(v, G4_X, FRAME_W, FRAME_H, 262, 567, FRAME, '#8cc79a', '#22652f')
    for q in np.linspace(30, W - 30, 22):
        v.line((G4_X, q, 26), (G4_X, q, H - 26), color='white', lw=1)
    # box edges nearest the viewer
    v.line((0, W, 0), (0, 0, 0), (0, 0, H), (0, W, H), (0, W, 0), color=BLUE, lw=1.6)
    v.line((0, 0, 0), (L, 0, 0), (L, 0, H), color=BLUE, lw=1.6)
    v.line((0, 0, H), (L, 0, H), color=BLUE, lw=1, ls=(0, (5, 3)))
    # mesh, pulled off towards the viewer
    mx = -190
    for yy, zz in ((0, 0), (W, 0), (0, H), (W, H)):
        v.line((0, yy, zz), (mx, yy, zz), color=GREY, lw=.5, ls=':')
    mesh3d(v, mx)
    v.label((mx, W * .6, H - 12), (30, 238), 'Insect mesh, lifts off', BLUE)
    v.label((G4_X + 25, W * .5, FRAME_H), (66, 258), 'G4 panel in Camfil frame 1\n(changed from the mesh end)', '#1f6b2d')
    v.label((178, W, H - 45), (132, 270), f'{GAP} gap: room to get the bag out', INK)
    v.label((BAG_X + 25, W * .3, FRAME_H), (188, 256), 'Camfil frame 2, sealed to\nthe box all round', '#1f6b2d')
    v.label((480, 90, zt), (240, 268), 'F7 bag, 592 x 287 x 380,\npockets vertical', '#1f6b2d')
    v.label((d9, W * .4, zt), (300, 256), 'Dashed: F9 bag later,\n520 deep', F9C)
    v.label((L + 110, W / 2 - 20, H / 2 + 70), (322, 214), 'Ø150 spigot,\nto our fan', BLUE)
    a0, b0 = v.p(mx - 140, W / 2, 60), v.p(mx - 20, W / 2, 60)
    ax.annotate('', b0, a0, arrowprops=dict(arrowstyle='-|>', lw=3, color='#2a9d8f', mutation_scale=18))
    text(ax, a0[0] - 1, a0[1] - 6, 'AIR IN', 9, color='#2a9d8f', weight='bold')
    # length dims under the front edge
    def d3(a, b, off, s, size=8):
        p, q = v.p(a, 0, -off), v.p(b, 0, -off)
        ax.annotate('', q, p, arrowprops=dict(arrowstyle='<|-|>', lw=.6, color=INK, shrinkA=0, shrinkB=0, mutation_scale=6))
        ang = np.degrees(np.arctan2(*(q - p)[::-1]))
        c = (p + q) / 2
        text(ax, c[0] + .5, c[1] - 3, s, size, ha='center', rotation=ang)
    pts = [0, G4_X, G4_X + FRAME, BAG_X, BAG_BACK, L]
    for a, b in zip(pts, pts[1:]):
        d3(a, b, 30, f'{b - a}', 7.5)
    d3(0, L, 75, f'{L}', 10)

    heading(ax, 288, 146, 'B. Closed, as it stands')
    v2 = View(ax, 298, 50, .105)
    closed_box(v2)
    text(ax, 288, 137, 'Panel 1 and panel 2 on the same side.', 7.5)
    v2.label((TAP_1, 45, H + 30), (296, 129), 'Test point 1', RED)
    v2.label((TAP_2, 45, H + 30), (372, 141), 'Test point 2', RED)
    v2.label((G4_X + FRAME + 75, 0, 130), (300, 40), 'Panel 1', BLUE)
    v2.label((P2_X + 160, 0, 130), (345, 45), 'Panel 2', BLUE)
    key(ax, 18, 34, 62)
    pdf.savefig(fig); return fig


# ---------------------------------------------------------------- sheet 3
def run_positions():
    """Where each part of the level run starts and ends: x from the inlet end of the box, towards the back."""
    back_in = PAST_CORNER + ROOM_DEEP - PANEL            # inside face of the back wall
    hole = back_in - HOLE_BACK
    fl0 = hole + ELBOW_LEG + JOINT; fl1 = fl0 + FLAP_L    # the air comes from the right: fl1, then fl0
    fan0 = fl1 + JOINT; fan1 = fan0 + FAN_L
    lead1 = fan1 + JOINT + FAN_LEAD
    riser = lead1 + JOINT + ELBOW_LEG
    assert riser + DUCT / 2 <= PAST_CORNER + ROOM_DEEP, 'the riser sticks out past the back of the cold room'
    assert riser - ELBOW_LEG >= L + SPIGOT_LEN, 'no room for the elbow between the box and the riser'
    assert HOLE_Z - BOX_Z >= 2 * ELBOW_LEG, 'the riser is too short for its two elbows'
    assert HOLE_Z - FAN_D / 2 - (BOX_Z + H / 2) >= OVER_BOX, 'no room for hands between the box and the fan'
    assert HOLE_Z + ELBOW_LEG + OUTLET_GRILLE + SPLIT_CLEAR <= SPLIT_Z, 'the inside outlet is too close to the split'
    assert WALL_GAP + W / 2 >= STICK_OUT + JOINT + ELBOW_LEG, 'no straight end of the wall tube left for its clamp'
    assert WALL_GAP + W <= WALL_CLEAR, 'the box stands further off the wall than the trades were told'
    assert HOLE_BACK + HOLE_D / 2 <= back_in - (PAST_CORNER + PANEL) - KEEP_OFF, 'P4 is too close to the front wall'
    return dict(back_in=back_in, hole=hole, fl0=fl0, fl1=fl1, fan0=fan0, fan1=fan1, lead1=lead1, riser=riser)


FAN_PROFILE = ((0, DUCT / 2), (55, DUCT / 2), (85, FAN_D / 2), (238, FAN_D / 2), (268, DUCT / 2), (FAN_L, DUCT / 2))


def check_positions():
    """The 3D model and the wall diagram hold their own copy of these positions: stop if they drift apart."""
    import json
    import wall_holes
    layout = json.loads((OUT.parents[2] / 'tools' / 'model' / 'layout.json').read_text(encoding='utf8'))
    c = {i['id']: i for i in layout['components']}
    lines = {i['id']: i for i in layout['lines']}
    duct = lines['intake_duct']['points']
    q = run_positions()
    room = layout['structure']['precon_room']['interior']
    wall = {i[1]: i for w in wall_holes.WALLS if w[0].startswith('C.') for i in w[6]}
    mm = lambda v: round(v * 1000)
    at = lambda i: [mm(v) for v in c[i]['center']]
    end = mm(room['max'][0]); rel = end - STICK_OUT - JOINT - ELBOW_LEG      # end wall, inside; centre of the inside elbow
    off = end + PANEL + WALL_GAP + W / 2   # centre line of the box, fan and flap, off the end wall
    z = lambda x: round(q['back_in'] - x)                 # the model measures from the inside of the back wall
    inside = duct[-1]
    shared = {i[1]: i for w in wall_holes.WALLS if w[0].startswith('B.') for i in w[6]}
    wide = {w[0][0]: w[2] for w in wall_holes.WALLS}
    front, split = mm(room['max'][2]), c['evaporator']
    def at_wall(name):                                    # where a pipe crosses the middle of the end wall
        x = (end + PANEL / 2) / 1000
        for a, b in zip(lines[name]['points'], lines[name]['points'][1:]):
            if min(a[0], b[0]) <= x <= max(a[0], b[0]) and a[0] != b[0]:
                f = (x - a[0]) / (b[0] - a[0])
                return [mm(a[i] + f * (b[i] - a[i])) for i in (2, 1)]
        return 'does not cross the end wall'
    near = lambda a, b, tol=30: a if isinstance(a, str) else all(abs(p - q) <= tol for p, q in zip(a, b))   # pipes fall a little
    bi, bo = (layout['structure']['building'][k] for k in ('inside', 'outside')); bw = {w['id']: w for w in layout['structure']['walls']}
    pairs = {'building size against its walls': (
                 [bw['end_wall']['max'][0], bw['cooling_wall_a']['min'][0], bw['lab_back_wall']['max'][2], bw['front_wall_b']['min'][2],
                  bw['end_wall']['min'][0], bw['cooling_wall_a']['max'][0], bw['lab_back_wall']['min'][2], bw['front_wall_b']['max'][2]],
                 [bi['min'][0], bi['max'][0], bi['min'][2], bi['max'][2], bo['min'][0], bo['max'][0], bo['min'][2], bo['max'][2]]),
             'depth of the cold room': (front, ROOM_DEEP - 2 * PANEL),
             'width of the end and shared walls on the diagram': ([wide['C'], wide['B']], [front, front]),
             'insect mesh': (at('intake_grille'), [off, BOX_Z, z(0) + 10]),
             'duct diameter': ([mm(lines[i]['diameter']) for i in ('intake_duct', 'supply_duct')], [DUCT, DUCT]),
             'supply fan cable, at the fan': (mm(lines['supply_fan_cable']['points'][-1][2]), at('supply_fan')[2]),
             'inside elbow is under the split': (abs(rel - at('evaporator')[0]) <= mm(split['size'][0] / 2)
                                                 and abs(HOLE_BACK - at('evaporator')[2]) <= mm(split['size'][2] / 2), True),
             'P5 on the wall diagram': (near(at_wall('condensate'), wall['P5'][2:4]), True),
             'copper pipes through P5': (near(at_wall('copper_pipes'), wall['P5'][2:4]), True),
             'P9 on the wall diagram': (near(at_wall('tray_drain'), wall['P9'][2:4]), True),
             'P1 on the wall diagram': ([front - shared['P1'][2], shared['P1'][3]], [mm(lines['supply_duct']['points'][0][2]), mm(lines['supply_duct']['points'][0][1])]),
             'box size': ([mm(v) for v in c['intake_filter']['size']], [W, H, L]),
             'box': (at('intake_filter'), [off, BOX_Z, z(L / 2)]),
             'fan': (at('supply_fan'), [off, HOLE_Z, z((q['fan0'] + q['fan1']) / 2)]),
             'flap': (at('fresh_air_damper'), [off, HOLE_Z, z((q['fl0'] + q['fl1']) / 2)]),
             'fan and flap axis': ([c[i].get('axis') for i in ('supply_fan', 'fresh_air_damper')], ['z', 'z']),
             'duct on the shed side': ([[mm(v) for v in p] for p in duct[:5]],
                                       [[off, BOX_Z, z(L)], [off, BOX_Z, z(q['riser'])], [off, HOLE_Z, z(q['riser'])],
                                        [off, HOLE_Z, HOLE_BACK], [rel, HOLE_Z, HOLE_BACK]]),
             'inside elbow': ([mm(v) for v in inside], [rel, HOLE_Z + ELBOW_LEG, HOLE_BACK]),
             'inside grille': (at('intake_outlet'), [rel, HOLE_Z + ELBOW_LEG + OUTLET_GRILLE, HOLE_BACK]),
             'underside of the split': (mm(c['evaporator']['center'][1] - c['evaporator']['size'][1] / 2), SPLIT_Z),
             'split on the wall diagram': (wall['split indoor unit (centred)'][3], SPLIT_Z),
             'P4 on the wall diagram': (list(wall['P4'][2:5]), [HOLE_BACK, HOLE_Z, HOLE_D]),
             'box on the wall diagram': (wall['filter box (shed side)'][2:5], (z(L), int(BOX_Z - H / 2), (z(PAST_CORNER + PANEL) - z(L), H + 1))),
             'fan and flap on the wall diagram': (wall['fan + flap (shed side)'][2:5],
                                                  (z(q['fan1']), int(HOLE_Z - FAN_D / 2), (round(q['fan1'] - q['fl0']), FAN_D)))}
    # P1, seen from above: flap and grille on the pre-con side, fixed tube, open gap, intake, fan, all on one line
    p1, hole_p1 = lines['supply_duct']['points'], [mm(v) for v in lines['supply_duct']['points'][0][1:]]
    shared_in, shared_out = mm(room['min'][0]), mm(layout['structure']['fruiting_room']['interior']['max'][0])
    mouth = c['recirc_intake']['from']
    pairs.update({
        'P1 tube, proud on both sides': ([mm(p1[0][0]) - shared_in, shared_out - mm(p1[-1][0])], [STICK_OUT, STICK_OUT]),
        'open gap at P1': (GAP_P1[0] <= mm(p1[-1][0]) - mm(mouth[0]) <= GAP_P1[1], True),
        'everything on the P1 line': ([[mm(v) for v in p1[-1][1:]], [mm(v) for v in mouth[1:]], [mm(v) for v in c['recirc_intake']['to'][1:]],
                                       at('recirc_fan')[1:], at('supply_damper')[1:], at('supply_inlet')[1:]], [hole_p1] * 6),
        'nothing stands under the P1 line': ([r['center'][:1] for r in c['racks']['racks'] if r['center'][0] + r['size'][0] / 2 > 1.5
                                              and r['center'][2] - r['size'][2] / 2 < mouth[2] + c['recirc_intake']['diameter'] / 2], []),
        'P1 hole size on the wall diagram': (shared['P1'][4], HOLE_D),
        'front brick wall thickness': (mm(bw['front_wall_b']['max'][2]) - mm(bw['front_wall_b']['min'][2]), BRICK)})
    bad = [f'{n}: {a} there, {b} here' for n, (a, b) in pairs.items() if a != b]
    if bad: raise SystemExit('Positions disagree with this drawing (there = 3D model or wall diagram, here = this script):\n  ' + '\n  '.join(bad))


def sheet3(pdf):
    fig, ax = sheet(3, 'Fresh-air intake: the whole run', 'Where the box fits in the system. Only the box is for you to price. The position is still to be checked on site.')
    p = run_positions(); xh, xr = p['hole'], p['riser']
    yc, wall, zc, z0, r = W / 2, W + WALL_GAP, BOX_Z, BOX_Z - H / 2, DUCT / 2
    back, top = PAST_CORNER + ROOM_DEEP, SPLIT_Z + 90    # the wall is drawn cut off above the split's underside
    grey, dark = '#d5d8dc', '#4a4f56'
    q = np.linspace(0, np.pi / 2, 14); g = ELBOW_R
    heading(ax, 14, 283, 'A. 3D view, seen from the shed')
    v = View(ax, 40, 112, .083, theta=24, phi=20)
    v.face([(PAST_CORNER, wall, 0), (back, wall, 0), (back, wall, top), (PAST_CORNER, wall, top)], '#f1efe9', '#aaa')
    v.face([(-250, wall, 0), (back, wall, 0), (back, -250, 0), (-250, -250, 0)], '#e3e1da', '#aaa')
    a = np.linspace(0, 2 * np.pi, 50)
    v.face([(xh + 95 * np.cos(t), wall, HOLE_Z + 95 * np.sin(t)) for t in a], '#cfd3d8', dark)
    tube = lambda pts, c=grey, w=r: v.tube(pts, [w] * len(pts), c, dark)
    tube([(L + SPIGOT_LEN, yc, zc)] + [(xr - g + g * np.sin(t), yc, zc + g * (1 - np.cos(t))) for t in q] + [(xr, yc, HOLE_Z - g)])
    tube([(xr - g + g * np.cos(t), yc, HOLE_Z - g + g * np.sin(t)) for t in q] + [(p['fan1'], yc, HOLE_Z)])
    for xx in (120, 640):                       # simple stand, by others
        v.box(xx, 20, 0, 40, W - 40, z0, '#b9bec5', '#777')
    closed_box(v, 0, 0, z0)
    v.tube([(p['fan1'] - h, yc, HOLE_Z) for h, _ in FAN_PROFILE], [w for _, w in FAN_PROFILE], '#b9bec5', dark)
    tube([(p['fan0'], yc, HOLE_Z), (p['fl1'], yc, HOLE_Z)])
    tube([(p['fl1'], yc, HOLE_Z), (p['fl0'], yc, HOLE_Z)], '#c2c7cd', r + 5)
    e = min(g, wall - yc)
    tube([(p['fl0'], yc, HOLE_Z)] + [(xh + e * (1 - np.sin(t)), yc + e * (1 - np.cos(t)), HOLE_Z) for t in q] + [(xh, wall, HOLE_Z)])
    v.label((300, 60, z0 + H), (14, 200), 'Filter box\n(please\nprice)', BLUE, size=9)
    v.label(((p['fan0'] + p['fan1']) / 2, yc, HOLE_Z + FAN_D / 2), (144, 262), 'Our fan, level: Jetline\n150 EcoWatt', INK, size=9)
    v.label((p['fl0'] + 100, yc, HOLE_Z + r + 5), (62, 262), 'Backdraft flap, level', INK, size=9)
    v.label((140, 20, 60), (62, 98), 'Stand or brackets (ours)', INK, size=8)
    v.label((0, W / 2, z0 + 60), (18, 98), 'Insect mesh', INK, size=8)
    a0, b0 = v.p(-300, yc, zc), v.p(-60, yc, zc)
    ax.annotate('', b0, a0, arrowprops=dict(arrowstyle='-|>', lw=3, color='#2a9d8f', mutation_scale=16))
    text(ax, a0[0] - 1, a0[1] + 10, 'Warm\nshed air', 8.5, color='#2a9d8f', weight='bold', ha='left')

    heading(ax, 216, 283, 'B. Side view, seen from the shed', 'Scale 1:10 when printed on A3')
    k = 1 / 10; X = lambda n: 250 + n * k; Y = lambda n: 92 + n * k
    rect(ax, X(PAST_CORNER), Y(0), (back - PAST_CORNER) * k, top * k, '#f3f1eb', '#999', .8)
    text(ax, X(PAST_CORNER), Y(top) + 4, 'Cold room wall (behind). It goes on up: cut off here', 8, color='#666')
    ax.plot([X(PAST_CORNER + PANEL + 200), X(p['back_in'] - 200)], [Y(SPLIT_Z)] * 2, color='#666', lw=.9, ls=(0, (5, 3)))
    text(ax, X(p['back_in'] - 200), Y(SPLIT_Z) + 3.4, f'underside of the split, inside ({SPLIT_Z})', 7.2, ha='right', color='#666')
    ax.plot([X(-160), X(back)], [Y(0)] * 2, color=INK, lw=2)
    for xx in (120, 640): rect(ax, X(xx), Y(0), 40 * k, z0 * k, '#dcdfe3', '#777', .8)
    o, i = g + r, g - r
    bend = lambda cx, cz, sz: ax.add_patch(Polygon([(X(cx + o * np.sin(t)), Y(cz - sz * o * np.cos(t))) for t in q] + [(X(cx + i * np.sin(t)), Y(cz - sz * i * np.cos(t))) for t in q[::-1]], closed=True, fc=LGREY, ec=GREY, lw=1))
    rect(ax, X(L + SPIGOT_LEN), Y(zc - r), (xr - g - L - SPIGOT_LEN) * k, DUCT * k, LGREY, GREY, 1)
    bend(xr - g, zc + g, 1); bend(xr - g, HOLE_Z - g, -1)
    rect(ax, X(xr - r), Y(zc + g), DUCT * k, (HOLE_Z - zc - 2 * g) * k, LGREY, GREY, 1)
    rect(ax, X(p['fan1']), Y(HOLE_Z - r), (xr - g - p['fan1']) * k, DUCT * k, LGREY, GREY, 1)
    ax.add_patch(Polygon([(X(p['fan1'] - h), Y(HOLE_Z - w)) for h, w in FAN_PROFILE] + [(X(p['fan1'] - h), Y(HOLE_Z + w)) for h, w in FAN_PROFILE[::-1]], closed=True, fc='#cfd3d8', ec=dark, lw=1))
    text(ax, X((p['fan0'] + p['fan1']) / 2), Y(HOLE_Z), 'FAN', 8.5, ha='center', weight='bold')
    rect(ax, X(p['fl0']), Y(HOLE_Z - r - 5), FLAP_L * k, (DUCT + 10) * k, '#c2c7cd', dark, 1)
    text(ax, X((p['fl0'] + p['fl1']) / 2), Y(HOLE_Z), 'flap', 7.5, ha='center')
    rect(ax, X(xh), Y(HOLE_Z - r), (p['fl0'] - xh) * k, DUCT * k, LGREY, GREY, 1)
    ax.add_patch(Circle((X(xh), Y(HOLE_Z)), r * k, fc=LGREY, ec=GREY, lw=1))
    ax.add_patch(Circle((X(xh), Y(HOLE_Z)), HOLE_D / 2 * k, fc='none', ec=INK, lw=1.2, ls='--'))
    leader(ax, (X(xh) - 6, Y(HOLE_Z) - 6), (X(110), Y(960)), 'Through the cold\nroom wall (160 hole)', INK, size=8)
    rect(ax, X(L), Y(zc - r), SPIGOT_LEN * k, DUCT * k, LBLUE, BLUE, 1.4)
    rect(ax, X(0), Y(z0), L * k, H * k, LBLUE, BLUE, 1.8)
    for n, w, t in ((G4_X + FRAME, GAP, 'panel 1'), (P2_X, P2_LEN, 'panel 2')):
        rect(ax, X(n), Y(z0 + 12), w * k, (H - 24) * k, '#eef6fd', BLUE, 1.2)
        text(ax, X(n + w / 2), Y(zc), t, 8.5, ha='center', color=BLUE, weight='bold', rotation=90 if w < 200 else 0)
    ax.annotate('', (X(-15), Y(zc)), (X(-150), Y(zc)), arrowprops=dict(arrowstyle='-|>', lw=2.4, color='#2a9d8f', mutation_scale=14))
    text(ax, X(-150), Y(zc) + 6, 'air in', 8, color='#2a9d8f', weight='bold')
    yy = Y(0) - 7
    for m, n, t in ((0, L, f'{L}'), (L, L + SPIGOT_LEN, f'{SPIGOT_LEN}'), (L + SPIGOT_LEN, xr, f'about {round((xr - L - SPIGOT_LEN) / 10) * 10}')):
        dim(ax, X(m), X(n), yy, t, ext=Y(0) - 1)
    dim(ax, X(xh), X(p['back_in']), Y(HOLE_Z) + 20, f'about {HOLE_BACK} to the inside of the back wall', ext=Y(HOLE_Z) + 10)
    dx = X(back) + 11                           # heights above the floor, to the right of the wall
    for n, t, x0, x1 in ((HOLE_Z, f'about {HOLE_Z}', dx, xr), (BOX_Z, f'{BOX_Z}', dx - 6, xr + r)):
        ax.plot([X(x1), x0 + 1.5], [Y(n)] * 2, color=INK, lw=.4)
        ax.annotate('', (x0, Y(n)), (x0, Y(0)), arrowprops=dict(arrowstyle='<|-|>', lw=.7, color=INK, shrinkA=0, shrinkB=0))
        text(ax, x0 - 2, Y(n / 2 if n == BOX_Z else 800), t, 7.5, ha='center', rotation=90)
    dim(ax, X(0), X(PAST_CORNER), Y(z0 + H) + 8, '', ext=Y(z0 + H) + 1)
    text(ax, X(0) - 2, Y(z0 + H) + 8, f'{PAST_CORNER} past\nthe corner', 7.5, ha='right')
    text(ax, X(-160), Y(0) - 15, 'FRONT (car bay side)', 7.5, weight='bold')
    text(ax, X(back), Y(0) - 15, 'BACK', 7.5, ha='right', weight='bold')

    rect(ax, 14, 34, 190, 58, '#fbfbfc', '#99a', .8)
    text(ax, 18, 87, 'Notes', 10, weight='bold')
    text(ax, 18, 81, 'Changes since Draft A: the fan and flap now sit level above the box, so each comes out by its two clamps.\nThe access side is chosen. The box stands ' f'{WALL_GAP} off the wall. The box sizes have not changed.\n\n'
         'Access panels go on the RIGHT when you face the mesh, away from the wall, as drawn on sheet 1.\n\n'
         'Air is pulled through the box by our fan, so the box is under suction.\n\n'
         'Duct and elbow lengths are indicative. The fan is ' f'{FAN_L} long, {FAN_D} across the body.', 7.6, va='top', linespacing=1.3)
    key(ax, 220, 40, 62)
    pdf.savefig(fig); return fig


# ---------------------------------------------------------------- sheet 4
def sheet4(pdf):
    fig, ax = sheet(4, 'Exhaust: through the front brick wall', 'A separate duct, not connected to the filter box. Only the wall louvre is for you to price.')
    # section, 1:5. x = 0 is the outside face of the brick; inside is negative
    heading(ax, 14, 283, 'A. Section through the wall', 'Scale 1:5 when printed on A3. Brick thickness is drawn as ' f'{BRICK}, to be measured on site.')
    k = 1 / 5; ox, cy = 236, 226
    X = lambda q: ox + q * k
    Y = lambda q: cy + q * k
    red1 = -BRICK - 30; red0 = red1 - REDUCER_L
    fl1 = red0; fl0 = fl1 - FLAP_L; fan1 = fl0 - 50; fan0 = fan1 - FAN_L; st = fan0 - 100
    r, rs, R = DUCT / 2, SLEEVE / 2, FAN_D / 2
    for a, b in ((-215, -rs - 4), (rs + 4, 215)):
        rect(ax, X(-BRICK), Y(a), BRICK * k, (b - a) * k, '#e9c9b8', '#8d4b32', .9, hatch='//')
    rect(ax, X(st), Y(-r - 25), (fan0 - st) * k, (DUCT + 50) * k, '#fff4d6', '#b7a566', .6)
    rect(ax, X(st), Y(-r), (fan0 - st) * k, DUCT * k, LGREY, GREY, 1)
    ax.add_patch(Polygon([(X(fan0 + a), Y(b)) for a, b in [(q, -w) for q, w in FAN_PROFILE] + [(q, w) for q, w in FAN_PROFILE[::-1]]], closed=True, fc='#cfd3d8', ec='#4a4f56', lw=1))
    text(ax, X(fan0 + FAN_L / 2), Y(0), 'EXHAUST FAN\nJetline 150', 8, ha='center', weight='bold')
    rect(ax, X(fan1), Y(-r), 50 * k, DUCT * k, LGREY, GREY, 1)
    rect(ax, X(fl0), Y(-r - 5), FLAP_L * k, (DUCT + 10) * k, '#c2c7cd', '#4a4f56', 1)
    ax.plot([X(fl0 + 20), X(fl0 + 80)], [Y(-r + 10), Y(r - 10)], color=INK, lw=1)
    ax.add_patch(Polygon([(X(red0), Y(-r)), (X(red1), Y(-rs)), (X(red1), Y(rs)), (X(red0), Y(r))], closed=True, fc=LGREY, ec=GREY, lw=1))
    rect(ax, X(red1), Y(-rs), -red1 * k, SLEEVE * k, '#f3f4f5', '#4a4f56', 1.2)
    # louvre
    f = LOUVRE / 2
    rect(ax, X(-70), Y(-rs + 5), 70 * k, (SLEEVE - 10) * k, LBLUE, BLUE, 1.4)
    rect(ax, X(0), Y(-f), 40 * k, LOUVRE * k, LBLUE, BLUE, 1.6)
    for q in np.linspace(-f + 25, f - 5, 6):
        ax.plot([X(3), X(38)], [Y(q), Y(q - 22)], color=BLUE, lw=1.6)
    ax.plot([X(2)] * 2, [Y(-rs), Y(rs)], color=INK, lw=1.2, ls=(0, (1, 1)))
    leader(ax, (X(20), Y(f)), (X(110), Y(185)), 'WALL LOUVRE (please price)\n125 neck, blades pointing down', BLUE, size=8.5)
    leader(ax, (X(3), Y(-40)), (X(110), Y(-165)), 'Bird mesh, not fine\ninsect screen (it clogs)', BLUE, size=8)
    leader(ax, (X(fl0 + 50), Y(r + 5)), (X(fl0 - 10), Y(190)), 'Backdraft flap', ha='center')
    leader(ax, (X(red0 + 50), Y(-r + 6)), (X(red0 - 40), Y(-165)), '150 to 125 reducer', ha='center')
    leader(ax, (X(st + 40), Y(r + 15)), (X(st + 60), Y(170)), '150 duct, insulated')
    text(ax, X(-BRICK / 2), Y(228), 'BRICK', 8, ha='center', weight='bold', color='#8d4b32')
    text(ax, X(-BRICK / 2 - 45), Y(0), '125 sleeve', 8, ha='center')
    text(ax, X(-420), Y(-205), 'INSIDE (shed)', 9, ha='center', weight='bold', color='#555')
    text(ax, X(210), Y(-215), 'OUTSIDE', 9, ha='center', weight='bold', color='#555')
    ax.annotate('', (X(170), Y(0)), (X(60), Y(0)), arrowprops=dict(arrowstyle='-|>', lw=2.6, color='#2a9d8f', mutation_scale=15))
    text(ax, X(180), Y(0), 'AIR OUT\nup to 250 m³/h', 8.5, color='#2a9d8f', weight='bold')
    dim(ax, X(-BRICK), X(0), Y(-236), 'wall: to be measured', ext=Y(-216))
    dim(ax, X(fan0), X(fan1), Y(-R - 30), f'{FAN_L}', ext=Y(-R))
    # louvre face
    lx, ly = 350, cy - f * k
    heading(ax, 342, 283, 'B. Louvre face')
    rect(ax, lx, ly, LOUVRE * k, LOUVRE * k, LBLUE, BLUE, 1.8)
    for q in np.linspace(5, 35, 6):
        ax.plot([lx + 3, lx + 37], [ly + q] * 2, color=BLUE, lw=1.6)
    ax.add_patch(Circle((lx + f * k, cy), rs * k, fc='none', ec=INK, lw=.9, ls='--'))
    text(ax, lx + f * k, ly + LOUVRE * k + 8, 'Dashed: 125 neck behind', 7.5, ha='center')
    dim(ax, lx, lx + LOUVRE * k, ly - 6, f'{LOUVRE} square', ext=ly - .8, size=8.5)
    text(ax, lx + f * k, ly - 13, 'or 150, you advise', 8, ha='center', color=BLUE, weight='bold')

    # run elevation
    heading(ax, 14, 167, 'C. The whole exhaust run', 'Side view. Heights to scale 1:25, lengths indicative.')
    k2 = 1 / 25; gx, gy = 26, 42
    A = lambda q: gx + q * k2
    B = lambda q: gy + q * k2
    ax.plot([A(-200), A(3500)], [gy, gy], color=INK, lw=1.4)
    rect(ax, A(0), B(0), 1000 * k2, 2050 * k2, '#f3f8f4', '#999', .8)
    rect(ax, A(1000), B(0), 100 * k2, 2050 * k2, '#efece4', '#999', .8, hatch='///')
    text(ax, A(330), B(1900), 'FRUITING ROOM', 7.5, ha='center', weight='bold', color='#555')
    text(ax, A(1950), B(900), 'SHED', 9, ha='center', weight='bold', color='#555')
    ax.plot([A(-200), A(2700)], [B(2300)] * 2, color='#555', lw=.8, ls=(0, (6, 3)))
    text(ax, A(-180), B(2350), 'underside of joists, about 2300 (to measure)', 6.5, color='#555')
    d = DUCT * k2
    def duct(p, w=DUCT, c=GREY, fc=LGREY):
        p = np.array([(A(a), B(b)) for a, b in p])
        ax.plot(p[:, 0], p[:, 1], color=c, lw=w * k2 * 72 / 25.4 + 1.6, solid_capstyle='butt', solid_joinstyle='round')
        ax.plot(p[:, 0], p[:, 1], color=fc, lw=w * k2 * 72 / 25.4, solid_capstyle='butt', solid_joinstyle='round')
    duct([(800, 200), (800, 1750), (1300, 1750), (1300, 2100), (2560, 2100)])
    rect(ax, A(700), B(130), 200 * k2, 150 * k2, 'white', INK, .8, hatch='|||', zorder=3)
    rect(ax, A(1750), B(2100 - R), FAN_L * k2, FAN_D * k2, '#cfd3d8', '#4a4f56', 1, zorder=3)
    text(ax, A(1910), B(2440), 'fan', 8, ha='center')
    rect(ax, A(2250), B(2100 - r - 10), 100 * k2, (DUCT + 20) * k2, '#c2c7cd', '#4a4f56', 1, zorder=3)
    text(ax, A(2300), B(2440), 'flap', 8, ha='center')
    rect(ax, A(2700), B(0), BRICK * k2, 2700 * k2, '#e9c9b8', '#8d4b32', .9, hatch='//')
    rect(ax, A(2550), B(2100 - rs), 380 * k2, SLEEVE * k2, 'white', '#4a4f56', 1, zorder=3)
    rect(ax, A(2930), B(2100 - f), 45 * k2, LOUVRE * k2, BLUE, BLUE, 1)
    leader(ax, (A(2990), B(2100)), (A(3220), B(2480)), 'louvre', BLUE, size=8.5)
    leader(ax, (A(900), B(200)), (A(1200), B(320)), 'grille near the floor', size=7.5)
    dim(ax, B(0), B(2100), A(3260), '2100 to centre', True, ext=A(2990))
    dim(ax, B(0), B(1750), A(1480), '1750', True, ext=A(1340))

    # 3D, seen from outside: x runs INTO the building
    heading(ax, 190, 167, 'D. 3D view from outside', 'Near half of the brick cut away to show the sleeve.')
    v = View(ax, 238, 90, .178, theta=40, phi=18)
    x_r0, x_r1 = -red1, -red0
    x_fl1 = -fl0; x_f0 = -fan1; x_f1 = -fan0
    g = '#4a4f56'
    v.tube([(x_f1, 0, 0), (x_f1 + 150, 0, 0)], [r + 25] * 2, '#fff0c9', '#b7a566')
    v.tube([(x_f0 + q, 0, 0) for q, _ in FAN_PROFILE], [w for _, w in FAN_PROFILE], '#b9bec5', g)
    v.box(x_f0 + 110, -55, R - 12, 105, 110, 55, '#9da3ab', g)
    v.tube([(x_fl1, 0, 0), (x_f0, 0, 0)], [r] * 2, '#d5d8dc', g)
    v.tube([(x_r1, 0, 0), (x_fl1, 0, 0)], [r + 5] * 2, '#c2c7cd', g)
    v.tube([(x_r0, 0, 0), (x_r1, 0, 0)], [rs, r], '#d5d8dc', g)
    v.box(0, 0, -200, BRICK, 300, 400, '#e3b8a2', '#8d4b32')
    for zz in range(-200 + 86, 200, 86):
        v.line((BRICK, 0, zz), (0, 0, zz), (0, 300, zz), color='#8d4b32', lw=.5)
    v.tube([(0, 0, 0), (x_r0, 0, 0)], [rs] * 2, '#eceef0', g)
    v.box(-40, -f, -f, 40, LOUVRE, LOUVRE, LBLUE, BLUE)
    for q in np.linspace(-f + 14, f - 32, 6):
        v.face([(-40, -f + 10, q), (-40, f - 10, q), (-40, f - 10, q + 17), (-40, -f + 10, q + 17)], '#7fb0dc', BLUE, .8)
    v.label((-40, -20, -f + 8), (196, 45), 'Wall louvre with bird mesh\n(please price)', BLUE, size=8.5)
    v.label((120, -rs, -10), (268, 58), '125 sleeve through the brick', size=8.5)
    v.label((BRICK / 2, 200, 200), (200, 150), 'Brick wall', '#8d4b32', size=8.5)
    v.label(((x_r0 + x_r1) / 2, 0, 70), (262, 150), 'Reducer', size=8.5)
    v.label((x_fl1 - 40, 0, r + 5), (284, 157), 'Backdraft flap', size=8.5)
    v.label((x_f0 + 160, 0, R + 43), (322, 160), 'Our exhaust fan', size=8.5)
    v.label((x_f1 + 100, -60, -60), (352, 86), '150 duct, insulated,\nfrom the growing room', size=8.5)
    key(ax, 226, 34, 60)
    pdf.savefig(fig); return fig


if __name__ == '__main__':
    assert L == 850, L
    assert BAG_X + SEAT + F9_DEEP < L - SEAT, 'F9 bag too close to the outlet wall'
    args = sys.argv[1:]
    if args not in ([], ['--check']) and not (len(args) == 2 and args[0] == '--png'): raise SystemExit(__doc__)
    png = Path(sys.argv[sys.argv.index('--png') + 1]) if '--png' in sys.argv else None
    check_positions()
    if '--check' in sys.argv: raise SystemExit(print('Positions agree with the 3D model and the wall diagram'))
    with PdfPages(OUT, metadata={'Title': 'Filter box and exhaust', 'Author': '', 'Creator': '', 'CreationDate': None}) as pdf:
        for i, fn in enumerate((sheet1, sheet2, sheet3, sheet4), 1):
            fig = fn(pdf)
            plt.close(fig)
    if png:
        import fitz
        for i, page in enumerate(fitz.open(OUT), 1):
            page.get_pixmap(dpi=110).save(png / f'fb_{i}.png')
    print('wrote', OUT, OUT.stat().st_size // 1024, 'KB')
