"""Draw docs/drawings/filter_box_and_exhaust.pdf: four A3 sheets for the sheet-metal supplier.

1  Filter box, 2D views (1:5)      2  Filter box, 3D
3  Intake run on the shed side     4  Exhaust through the brick wall

All dimensions are in mm. Change the constants below, then run:
    python tools/filter_box_drawings.py [--png FOLDER]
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
REV = 'Draft A, 22 Dec 2026'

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
FLAP_L = 100                         # indicative
DUCT, SLEEVE = 150, 125
REDUCER_L = 100                      # indicative
BRICK = 230                          # drawn only: to be measured on site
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
        path = np.array(path, float)
        tan = np.gradient(path, axis=0) if len(path) > 2 else np.array([path[1] - path[0]] * 2)
        tan /= np.linalg.norm(tan, axis=1)[:, None]
        a = np.linspace(0, 2 * np.pi, n + 1)
        rings, norms = [], []
        for q, t, r in zip(path, tan, radii):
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
        v.tube([(x + t, y + 45, z + H), (x + t + .01, y + 45, z + H + 1)], [9, 9], RED, RED)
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
        'Both access panels on the same side, full height,\nwith gasket and clamps. Left or right to be confirmed.',
        f'Panel 2 opening: 320 minimum ({P2_LEN} drawn), for a rigid\nHEPA later, 610 x 305 x 292. HEPA mounting frame\nsize still to be confirmed.',
        'Test points: barbs for 6 mm inside diameter tube.\nPosition on the top is a suggestion.',
        'Airflow 28 to 250 m³/h.',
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
    x = L + SPIGOT_LEN
    fan0 = L + 150; fan1 = fan0 + FAN_L
    fl0 = fan1 + 50; fl1 = fl0 + FLAP_L
    return x, fan0, fan1, fl0, fl1, fl1 + 150      # last: centre of the wall hole


def elbow(x0, yc, z, r=150, n=14):
    a = np.linspace(0, np.pi / 2, n)
    return [(x0 + r * np.sin(q), yc + r * (1 - np.cos(q)), z) for q in a]


def fan3d(v, x0, y, z, r_d=DUCT / 2):
    R = FAN_D / 2
    xs = [0, 55, 85, 238, 268, FAN_L]
    v.tube([(x0 + q, y, z) for q in xs[::1]], [r_d, r_d, R, R, r_d, r_d], '#b9bec5', '#4a4f56')
    v.box(x0 + 110, y - 55, z + R - 12, 105, 110, 55, '#9da3ab', '#4a4f56')


def sheet3(pdf):
    fig, ax = sheet(3, 'Fresh-air intake: the whole run', 'Where the box fits in the system. Only the box is for you to price. The position on the wall is still to be confirmed.')
    s0, fan0, fan1, fl0, fl1, hole = run_positions()
    yc, wall = W / 2, W + 20
    heading(ax, 14, 283, 'A. 3D view, seen from the shed')
    v = View(ax, 70, 137, .13, theta=24, phi=20)
    zf, zc, z0 = 0, 450, 450 - H / 2
    v.face([(-150, wall, 0), (1800, wall, 0), (1800, wall, 850), (-150, wall, 850)], '#f1efe9', '#aaa')
    v.face([(-150, wall, 0), (1800, wall, 0), (1800, -220, 0), (-150, -220, 0)], '#e3e1da', '#aaa')
    path = elbow(fl1, yc, zc) + [(hole, wall, zc)]
    a = np.linspace(0, 2 * np.pi, 50)
    v.face([(hole + 95 * np.cos(q), wall, zc + 95 * np.sin(q)) for q in a], '#cfd3d8', '#4a4f56')
    v.tube(path, [DUCT / 2] * len(path), '#d5d8dc', '#4a4f56')
    v.tube([(fl0, yc, zc), (fl1, yc, zc)], [DUCT / 2 + 5] * 2, '#c2c7cd', '#4a4f56')
    v.tube([(fan1, yc, zc), (fl0, yc, zc)], [DUCT / 2] * 2, '#d5d8dc', '#4a4f56')
    fan3d(v, fan0, yc, zc)
    v.tube([(s0, yc, zc), (fan0, yc, zc)], [DUCT / 2] * 2, '#d5d8dc', '#4a4f56')
    for xx in (120, 640):                       # simple stand, by others
        v.box(xx, 20, 0, 40, W - 40, z0, '#b9bec5', '#777')
    closed_box(v, 0, 0, z0)
    v.label((400, 60, z0 + H), (78, 266), 'Filter box (please price)', BLUE, size=9)
    v.label((fan0 + 160, yc, zc + 170), (142, 266), 'Our fan: Jetline 150 EcoWatt', INK, size=9)
    v.label((fl0 + 50, yc, zc + 80), (208, 268), 'Backdraft flap', INK, size=9)
    v.label((hole, wall - 40, zc + 85), (278, 250), 'Through the cold room wall\n(160 hole, centre 450 above floor)', INK, size=9)
    v.label((140, 20, 60), (26, 124), 'Stand or brackets (ours)', INK, size=8)
    a0, b0 = v.p(-330, yc, zc), v.p(-60, yc, zc)
    ax.annotate('', b0, a0, arrowprops=dict(arrowstyle='-|>', lw=3, color='#2a9d8f', mutation_scale=16))
    text(ax, a0[0] - 1, a0[1] + 10, 'Warm\nshed air', 8.5, color='#2a9d8f', weight='bold', ha='left')

    heading(ax, 14, 113, 'B. Plan view, seen from above', 'Scale 1:8 when printed on A3')
    k = 1 / 8; ox, oy = 62, 50
    X = lambda q: ox + q * k
    Y = lambda q: oy + q * k
    rect(ax, X(-60), Y(wall), 2000 * k, 100 * k, '#efece4', '#999', .8, hatch='///')
    text(ax, X(620), Y(wall + 50), 'Cold room wall, 100 thick', 8, ha='center', bbox=dict(fc='white', ec='none', pad=1.5))
    rect(ax, X(hole - 80), Y(wall), 160 * k, 100 * k, 'white', '#777', .8)
    rect(ax, X(0), Y(0), L * k, W * k, LBLUE, BLUE, 1.8)
    text(ax, X(L / 2), Y(yc), 'FILTER BOX', 10, ha='center', weight='bold', color=BLUE)
    r = DUCT / 2
    rect(ax, X(L), Y(yc - r), (fan0 - L) * k, DUCT * k, LGREY, GREY, 1)
    rect(ax, X(L), Y(yc - r), SPIGOT_LEN * k, DUCT * k, LBLUE, BLUE, 1.4)
    R = FAN_D / 2
    ax.add_patch(Polygon([(X(fan0 + a), Y(yc + b)) for a, b in ((0, -r), (55, -r), (85, -R), (238, -R), (268, -r), (FAN_L, -r), (FAN_L, r), (268, r), (238, R), (85, R), (55, r), (0, r))], closed=True, fc='#cfd3d8', ec='#4a4f56', lw=1))
    text(ax, X(fan0 + FAN_L / 2), Y(yc), 'FAN', 8.5, ha='center', weight='bold')
    rect(ax, X(fan1), Y(yc - r), 50 * k, DUCT * k, LGREY, GREY, 1)
    rect(ax, X(fl0), Y(yc - r - 5), FLAP_L * k, (DUCT + 10) * k, '#c2c7cd', '#4a4f56', 1)
    ax.plot([X(fl0 + 20), X(fl0 + 80)], [Y(yc - r + 10), Y(yc + r - 10)], color=INK, lw=1)
    a = np.linspace(0, np.pi / 2, 20); c = (fl1, yc + 150)
    outer = [(X(c[0] + (150 + r) * np.sin(q)), Y(c[1] - (150 + r) * np.cos(q))) for q in a]
    inner = [(X(c[0] + (150 - r) * np.sin(q)), Y(c[1] - (150 - r) * np.cos(q))) for q in a[::-1]]
    ax.add_patch(Polygon(outer + [(X(hole + r), Y(wall + 100)), (X(hole - r), Y(wall + 100))] + inner, closed=True, fc=LGREY, ec=GREY, lw=1))
    ax.annotate('', (X(hole), Y(wall + 190)), (X(hole), Y(wall + 60)), arrowprops=dict(arrowstyle='-|>', lw=2.4, color='#2a9d8f', mutation_scale=14))
    text(ax, X(hole) + 4, Y(wall + 160), 'to the cold room', 8, color='#2a9d8f', weight='bold')
    ax.annotate('', (X(-20), Y(yc)), (X(-230), Y(yc)), arrowprops=dict(arrowstyle='-|>', lw=2.4, color='#2a9d8f', mutation_scale=14))
    yy = oy - 6
    for p, q, s in ((0, L, f'{L}'), (L, fan0, f'{fan0 - L}'), (fan0, fan1, f'{FAN_L}'), (fan1, fl0, '50'), (fl0, fl1, f'{FLAP_L}'), (fl1, hole, '150')):
        dim(ax, X(p), X(q), yy, s, ext=oy - .8)
    dim(ax, X(0), X(hole), yy - 7.5, f'about {hole} from the inlet to the centre of the wall hole', ext=yy, size=9)
    rect(ax, 312, 34, 95, 72, '#fbfbfc', '#99a', .8)
    text(ax, 316, 100, 'Notes', 10, weight='bold')
    text(ax, 316, 95, 'Air is pulled through the box by our fan, so the\nbox is under suction after the filters.\n\nDuct, flap and elbow lengths are indicative.\nThe fan is 323 long, 244 across the body.\n\nThe straight run may change to suit the wall.\nThe box itself stays the same.\n\nThe access panels are drawn on the shed side,\naway from the wall. To be confirmed on site.', 7.6, va='top', linespacing=1.35)
    key(ax, 220, 118, 62)
    pdf.savefig(fig); return fig


# ---------------------------------------------------------------- sheet 4
def sheet4(pdf):
    fig, ax = sheet(4, 'Exhaust: through the front brick wall', 'A separate duct, not connected to the filter box. Only the wall louvre is for you to price.')
    # section, 1:5. x = 0 is the outside face of the brick; inside is negative
    heading(ax, 14, 283, 'A. Section through the wall', 'Scale 1:5 when printed on A3. Brick thickness is drawn as 230, to be measured on site.')
    k = 1 / 5; ox, cy = 236, 226
    X = lambda q: ox + q * k
    Y = lambda q: cy + q * k
    red1 = -BRICK - 30; red0 = red1 - REDUCER_L
    fl1 = red0; fl0 = fl1 - FLAP_L; fan1 = fl0 - 50; fan0 = fan1 - FAN_L; st = fan0 - 180
    r, rs, R = DUCT / 2, SLEEVE / 2, FAN_D / 2
    for a, b in ((-215, -rs - 4), (rs + 4, 215)):
        rect(ax, X(-BRICK), Y(a), BRICK * k, (b - a) * k, '#e9c9b8', '#8d4b32', .9, hatch='//')
    rect(ax, X(st), Y(-r - 25), (fan0 - st) * k, (DUCT + 50) * k, '#fff4d6', '#b7a566', .6)
    rect(ax, X(st), Y(-r), (fan0 - st) * k, DUCT * k, LGREY, GREY, 1)
    ax.add_patch(Polygon([(X(fan0 + a), Y(b)) for a, b in ((0, -r), (55, -r), (85, -R), (238, -R), (268, -r), (FAN_L, -r), (FAN_L, r), (268, r), (238, R), (85, R), (55, r), (0, r))], closed=True, fc='#cfd3d8', ec='#4a4f56', lw=1))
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
    rect(ax, A(0), B(0), 1000 * k2, 2300 * k2, '#f3f8f4', '#999', .8)
    rect(ax, A(1000), B(0), 100 * k2, 2300 * k2, '#efece4', '#999', .8, hatch='///')
    text(ax, A(330), B(2440), 'FRUITING ROOM', 7.5, ha='center', weight='bold', color='#555')
    text(ax, A(1950), B(900), 'SHED', 9, ha='center', weight='bold', color='#555')
    d = DUCT * k2
    def duct(p, w=DUCT, c=GREY, fc=LGREY):
        p = np.array([(A(a), B(b)) for a, b in p])
        ax.plot(p[:, 0], p[:, 1], color=c, lw=w * k2 * 72 / 25.4 + 1.6, solid_capstyle='butt', solid_joinstyle='round')
        ax.plot(p[:, 0], p[:, 1], color=fc, lw=w * k2 * 72 / 25.4, solid_capstyle='butt', solid_joinstyle='round')
    duct([(800, 200), (800, 1750), (1300, 1750), (1300, 2200), (2560, 2200)])
    rect(ax, A(700), B(130), 200 * k2, 150 * k2, 'white', INK, .8, hatch='|||', zorder=3)
    rect(ax, A(1750), B(2200 - R), FAN_L * k2, FAN_D * k2, '#cfd3d8', '#4a4f56', 1, zorder=3)
    text(ax, A(1910), B(2440), 'fan', 8, ha='center')
    rect(ax, A(2250), B(2200 - r - 10), 100 * k2, (DUCT + 20) * k2, '#c2c7cd', '#4a4f56', 1, zorder=3)
    text(ax, A(2300), B(2440), 'flap', 8, ha='center')
    rect(ax, A(2700), B(0), BRICK * k2, 2700 * k2, '#e9c9b8', '#8d4b32', .9, hatch='//')
    rect(ax, A(2550), B(2200 - rs), 380 * k2, SLEEVE * k2, 'white', '#4a4f56', 1, zorder=3)
    rect(ax, A(2930), B(2200 - f), 45 * k2, LOUVRE * k2, BLUE, BLUE, 1)
    leader(ax, (A(2990), B(2200)), (A(3220), B(2480)), 'louvre', BLUE, size=8.5)
    leader(ax, (A(900), B(200)), (A(1200), B(320)), 'grille near the floor', size=7.5)
    dim(ax, B(0), B(2200), A(3260), '2200 to centre', True, ext=A(2990))
    dim(ax, B(0), B(1750), A(1480), '1750', True, ext=A(1340))

    # 3D, seen from outside: x runs INTO the building
    heading(ax, 190, 167, 'D. 3D view from outside', 'Near half of the brick cut away to show the sleeve.')
    v = View(ax, 238, 90, .19, theta=40, phi=18)
    x_r0, x_r1 = -red1, -red0
    x_fl1 = -fl0; x_f0 = -fan1; x_f1 = -fan0
    g = '#4a4f56'
    v.tube([(x_f1, 0, 0), (x_f1 + 150, 0, 0)], [r + 25] * 2, '#fff0c9', '#b7a566')
    R3 = [r, r, R, R, r, r]; xs = [0, 55, 85, 238, 268, FAN_L]
    v.tube([(x_f0 + q, 0, 0) for q in xs], R3, '#b9bec5', g)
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
    v.label((x_f0 + 160, 0, R + 43), (330, 154), 'Our exhaust fan', size=8.5)
    v.label((x_f1 + 100, -60, -60), (352, 86), '150 duct, insulated,\nfrom the growing room', size=8.5)
    key(ax, 226, 34, 60)
    pdf.savefig(fig); return fig


if __name__ == '__main__':
    assert L == 850, L
    assert BAG_X + SEAT + F9_DEEP < L - SEAT, 'F9 bag too close to the outlet wall'
    png = Path(sys.argv[sys.argv.index('--png') + 1]) if '--png' in sys.argv else None
    with PdfPages(OUT, metadata={'Title': 'Filter box and exhaust', 'Author': '', 'Creator': ''}) as pdf:
        for i, fn in enumerate((sheet1, sheet2, sheet3, sheet4), 1):
            fig = fn(pdf)
            plt.close(fig)
    if png:
        import fitz
        for i, page in enumerate(fitz.open(OUT), 1):
            page.get_pixmap(dpi=110).save(png / f'fb_{i}.png')
    print('wrote', OUT, OUT.stat().st_size // 1024, 'KB')
