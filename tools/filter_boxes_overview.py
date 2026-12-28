"""Four A3 sheets for the filter suppliers: air path, intake filter box, exhaust filter idea.
Run: python tools/filter_boxes_overview.py [folder for PNG previews]
Positions come from tools/model/layout.json, box sizes and helpers from tools/filter_box_drawings.py."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools')); sys.dont_write_bytecode = True
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
from matplotlib.patches import Circle, Rectangle
import filter_box_drawings as F
from filter_box_drawings import (BLUE, GREEN, GREY, INK, LBLUE, LGREEN, LGREY, RED, W, H, L, View, dim, heading, leader, rect, text)

OUT = ROOT / 'docs/drawings/filter_boxes_overview.pdf'
REV = '29 Dec 2026'
MAX_L, MAX_H, MAX_W = 1000, 700, 350     # rough outside maximum for the intake box, not a size to match
WARM, COLD, STALE = '#d9822b', '#2a7fc1', '#7b5ea7'
P1C, P2C = '#e3f0fb', '#eaf5ea'

def sheet(n, title, sub):
    fig = plt.figure(figsize=(420 / 25.4, 297 / 25.4)); ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, 420); ax.set_ylim(0, 297); ax.axis('off')
    rect(ax, 8, 8, 404, 281, lw=1); ax.plot([8, 412], [26, 26], color=INK, lw=.8)
    text(ax, 13, 19.5, title, 13, weight='bold'); text(ax, 13, 12.5, sub, 8)
    text(ax, 407, 19.5, f'Sheet {n} of 4   |   {REV}', 9, ha='right', weight='bold')
    text(ax, 407, 12.5, 'All sizes in mm. FOR PRICING AND COMMENT, NOT FOR MANUFACTURE.', 8, ha='right', color=RED)
    return fig, ax

def key(ax, x, y, step=62):
    for i, (c, f, s) in enumerate([(BLUE, LBLUE, 'Please price'), (GREY, LGREY, 'Supplied by us')]):
        rect(ax, x + i * step, y - 2, 6, 4, f, c, 1.2); text(ax, x + i * step + 8, y, s, 8)

lay = json.loads((ROOT / 'tools/model/layout.json').read_text(encoding='utf8'))
C = {i['id']: i for i in lay['components']}; LN = {i['id']: i for i in lay['lines']}
m = lambda p: tuple(round(v * 1000) for v in p)
RACKS = [(m(r['center']), m(r['size'])) for r in C['racks']['racks']]
FR, PC, T, BRICK_Z = m(lay['structure']['fruiting_room']['interior']['max']), lay['structure']['precon_room']['interior'], 100, 4600
PX0, PX1, PD, PH = (round(v * 1000) for v in (PC['min'][0], PC['max'][0], PC['max'][2], PC['max'][1]))
box, fan, flap = m(C['intake_filter']['center']), m(C['supply_fan']['center']), m(C['fresh_air_damper']['center'])
efan, split = m(C['exhaust_fan']['center']), (m(C['evaporator']['center']), m(C['evaporator']['size']))
intake, supply, exh = ([m(p) for p in LN[k]['points']] for k in ('intake_duct', 'supply_duct', 'exhaust_duct'))

# Exhaust filter: a first idea, not in layout.json yet, see docs/exhaust_filter.md. Low on the shed side of the growing room's right wall.
EX, EY, EZ0, EZ1, EW, EH, ERISE = 3290, 450, 2350, 3250, 300, 600, 3470   # centre x, centre height, back and front ends, width, height, riser z
EIN = 2500                                                              # hole in the wall, straight into the side of the box

def sheet1(pdf):
    fig, ax = sheet(1, 'How the air moves', 'Where the two filter boxes sit in the system. Positions are to be confirmed on site.')
    # ---- plan 1:30
    k = 1 / 30; ox, oy = 22, 262
    X, Y = lambda x: ox + (x + T) * k, lambda z: oy - (z + T) * k
    r = lambda x0, x1, z0, z1, fc, ec, lw=.9, **q: rect(ax, X(x0), Y(z1), (x1 - x0) * k, (z1 - z0) * k, fc, ec, lw, **q)
    heading(ax, 14, 283, 'A. Plan', 'Seen from above. 1:30 when printed on A3.')
    r(-T, FR[0] + T, -T, FR[2] + T, '#cfd3d8', GREY); r(0, FR[0], 0, FR[2], P2C, GREY)
    r(PX0 - T, PX1 + T, -T, PD + T, '#cfd3d8', GREY); r(PX0, PX1, 0, PD, P1C, GREY)
    for c, s in RACKS: r(c[0] - s[0] / 2, c[0] + s[0] / 2, c[2] - s[2] / 2, c[2] + s[2] / 2, 'none', '#a9b3a9', .6)
    text(ax, X(1500), Y(1550), 'GROWING ROOM\n3 x 3 m, 1.95 m high\n17.6 m³', 8, ha='center', weight='bold')
    text(ax, X(1500), Y(2280), 'slightly\nNEGATIVE', 9, ha='center', weight='bold', color=STALE)
    c, s = split; r(c[0] - s[0] / 2, c[0] + s[0] / 2, c[2] - s[2] / 2, c[2] + s[2] / 2, '#fbf1dc', '#b7791f', .7)
    text(ax, X(c[0]), Y(c[2]), 'split unit', 6, ha='center', rotation=90)
    text(ax, X(3950), Y(830), 'COOLING ROOM\n12-14 °C\nslightly POSITIVE', 8, ha='center', weight='bold', color=COLD)
    # intake, outside the end wall: the fan sits above the box
    r(box[0] - W / 2, box[0] + W / 2, box[2] - L / 2, box[2] + L / 2, LBLUE, BLUE, 1.6)
    leader(ax, (X(box[0] - W / 2), Y(box[2] + 380)), (150, 196), 'INTAKE FILTER BOX\n(please price)\nThe supply fan is\nabove it, see C', BLUE, size=8)
    arrow = lambda a, b, c, lw=2.6: ax.annotate('', (X(b[0]), Y(b[1])), (X(a[0]), Y(a[1])), arrowprops=dict(arrowstyle='-|>', lw=lw, color=c, mutation_scale=15, shrinkA=0, shrinkB=0), zorder=5)
    arrow((box[0], 2050), (box[0], box[2] + L / 2 + 20), WARM)
    text(ax, X(box[0]), Y(2180), '1. shed air', 8, ha='center', color=WARM, weight='bold')
    arrow((box[0], intake[3][2]), (intake[4][0] - 10, intake[4][2]), WARM)
    arrow((3560, supply[0][2]), (2560, supply[0][2]), COLD)
    text(ax, X(3950), Y(supply[0][2]), '3', 9, ha='center', color=COLD, weight='bold')
    text(ax, X(5720), Y(intake[3][2]), '2', 9, ha='center', color=WARM, weight='bold', zorder=6)
    r(EX - 75, EX + 75, EZ1, BRICK_Z, LGREY, GREY)
    r(EX - EW / 2, EX + EW / 2, EZ0, EZ1, LBLUE, BLUE, 1.6)
    arrow((2700, EIN), (EX, EIN), STALE)
    text(ax, X(2560), Y(EIN), '4', 9, ha='center', color=STALE, weight='bold')
    leader(ax, (X(EX + EW / 2), Y(2900)), (150, 158), 'EXHAUST FILTER BOX\n(rough price)\nfirst idea, see sheet 4', BLUE, size=8)
    r(efan[0] - 122, efan[0] + 122, efan[2] - 160, efan[2] + 160, '#b9bec5', '#4a4f56')
    text(ax, X(efan[0] + 200), Y(efan[2]), 'exhaust fan, same model,\nhigh up in the shed', 7.5)
    r(2300, 4300, BRICK_Z, BRICK_Z + 150, '#e9c9b8', '#8d4b32', .8, hatch='//')
    text(ax, X(2250), Y(BRICK_Z + 75), 'outside brick wall', 7, ha='right', color='#8d4b32')
    arrow((exh[2][0], BRICK_Z), (exh[2][0], BRICK_Z + 620), STALE)
    text(ax, X(exh[2][0] + 130), Y(BRICK_Z + 480), '5. outside', 8, color=STALE, weight='bold')
    text(ax, X(700), Y(3800), 'SHED\n30-38 °C, humid, dusty', 8, ha='center', color='#666', weight='bold')

    # ---- 3D, model x stays x, model z runs towards the viewer
    heading(ax, 214, 283, 'B. 3D view', 'Seen from the front right. Room walls drawn see-through. Not to scale.')
    v = View(ax, 262, 184, .0235, theta=-38, phi=24)
    g = lambda p: (p[0], -p[2], p[1])
    dark = '#4a4f56'
    def quad(pts, fc, ec=GREY, lw=.8): v.face([g(p) for p in pts], fc, ec, lw)
    def solid(c, s, fc, ec):
        (x0, y0, z0), (x1, y1, z1) = [c[i] - s[i] / 2 for i in range(3)], [c[i] + s[i] / 2 for i in range(3)]
        q = np.array(plt.matplotlib.colors.to_rgb(fc)); f = lambda n: tuple(np.clip(q * n, 0, 1))
        quad([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], f(1.04), ec)
        quad([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], f(.97), ec)
        quad([(x1, y0, z0), (x1, y0, z1), (x1, y1, z1), (x1, y1, z0)], f(.86), ec)
    def tube(pts, rad=75, fc='#d5d8dc'): v.tube([g(p) for p in pts], [rad] * len(pts), fc, dark, n=28)
    def path(pts, rad=75, fc='#d5d8dc'):          # straight pieces, joints covered by the next one
        for a, b in zip(pts, pts[1:]): tube([a, b], rad, fc)
    def room(x0, x1, d, h, floor, tint, ec):
        quad([(x0, 0, 0), (x1, 0, 0), (x1, 0, d), (x0, 0, d)], floor, ec)
        quad([(x0, 0, 0), (x1, 0, 0), (x1, h, 0), (x0, h, 0)], floor, ec)
        quad([(x0, 0, 0), (x0, 0, d), (x0, h, d), (x0, h, 0)], floor, ec)
        return lambda: [quad([(x1, 0, 0), (x1, 0, d), (x1, h, d), (x1, h, 0)], tint, ec, 1), quad([(x0, 0, d), (x1, 0, d), (x1, h, d), (x0, h, d)], tint, ec, 1),
                        v.line(*[g(p) for p in [(x0, h, 0), (x1, h, 0), (x1, h, d), (x0, h, d), (x0, h, 0)]], color=ec, lw=1)]
    close = room(0, FR[0], FR[2], FR[1], P2C, (.6, .7, .6, .13), '#7c8a7c')
    for c, s in RACKS: solid(c, s, '#dfe5dc', '#a9b3a9')
    close()
    close = room(PX0, PX1, PD, PH, P1C, (.2, .5, .8, .13), BLUE)
    tube([(3400, *supply[0][1:]), supply[1]]); solid(*split, '#fbf1dc', '#b7791f')
    path([intake[4], intake[5]]); close()
    # outside, back to front
    path([intake[0], intake[1], intake[2]]); path([intake[2], (fan[0], fan[1], fan[2] - 160)])
    fz = [(fan[0], fan[1], fan[2] - 161 + a) for a, _ in F.FAN_PROFILE]
    v.tube([g(p) for p in fz], [b for _, b in F.FAN_PROFILE], '#b9bec5', dark, n=28)
    path([(fan[0], fan[1], fan[2] + 160), intake[3], (5205, *intake[4][1:])])
    solid(box, (W, H, L), LBLUE, BLUE)
    x0, z1 = box[0] - W / 2, box[2] + L / 2
    quad([(x0 + 25, box[1] - H / 2 + 25, z1), (x0 + W - 25, box[1] - H / 2 + 25, z1), (x0 + W - 25, box[1] + H / 2 - 25, z1), (x0 + 25, box[1] + H / 2 - 25, z1)], '#f7f7f7', BLUE)
    solid((EX, EY, (EZ0 + EZ1) / 2), (EW, EH, EZ1 - EZ0), LBLUE, BLUE)
    path([(EX, EY, EZ1), (EX, EY, ERISE), (EX, exh[-1][1], ERISE), exh[-1]])
    fz = [(efan[0], efan[1], efan[2] - 161 + a) for a, _ in F.FAN_PROFILE]
    v.tube([g(p) for p in fz], [b for _, b in F.FAN_PROFILE], '#b9bec5', dark, n=28)
    quad([(2850, 1500, BRICK_Z), (3750, 1500, BRICK_Z), (3750, 2600, BRICK_Z), (2850, 2600, BRICK_Z)], (.91, .79, .72, .75), '#8d4b32')
    def a3(a, b, c):
        ax.annotate('', v.p(*g(b)), v.p(*g(a)), arrowprops=dict(arrowstyle='-|>', lw=2.8, color=c, mutation_scale=16, shrinkA=0, shrinkB=0), zorder=6)
    a3((box[0], box[1], z1 + 800), (box[0], box[1], z1 + 40), WARM)
    a3((3500, 1750, 350), (2350, 1750, 350), COLD)
    a3((3300, 2100, BRICK_Z), (3300, 2100, BRICK_Z + 750), STALE)
    lab = lambda pt, at, s, c=INK, **q: v.label(g(pt), at, s, c, **q)
    lab((box[0] + W / 2, 600, 1000), (374, 176), 'INTAKE\nFILTER BOX\n(please price)', BLUE, size=9)
    lab((EX + EW / 2, 500, 2700), (318, 128), 'EXHAUST FILTER BOX\n(rough price)', BLUE, size=9)
    lab((fan[0], fan[1] + 110, fan[2]), (382, 252), 'supply fan', size=8)
    lab((4100, PH, 500), (340, 266), 'cooling room', COLD, size=8.5)
    lab((1300, FR[1], 700), (240, 262), 'growing room', '#4c6b4c', size=8.5)
    lab((efan[0], efan[1] + 120, efan[2]), (222, 136), 'exhaust fan', size=8)
    p = v.p(*g((box[0], box[1], z1 + 900))); text(ax, p[0] + 1, p[1] - 4, 'shed air in', 8, color=WARM, weight='bold', ha='center')
    p = v.p(*g((3300, 2100, BRICK_Z + 800))); text(ax, p[0] - 1, p[1], 'out', 8, color=STALE, weight='bold', ha='right')

    # ---- the steps
    rect(ax, 214, 34, 192, 82, '#fbfbfc', '#99a', .8)
    text(ax, 218, 110, 'The air path', 10, weight='bold')
    y = 102
    for n, c, s in [('1', WARM, 'Warm shed air is pulled through the intake filter box, then through our supply fan (Jetline 150).'),
                    ('2', WARM, 'The fan pushes it into the cooling room. That room is slightly positive.'),
                    ('3', COLD, 'It goes through one opening, high in the shared wall, into the growing room.'),
                    ('4', STALE, 'Stale air leaves near the floor and goes through the exhaust filter box.'),
                    ('5', STALE, 'The exhaust fan sends it outside. It takes out a bit more than comes in,\nso the growing room is slightly negative.')]:
        text(ax, 218, y, n, 9, weight='bold', color=c, va='top'); text(ax, 224, y, s, 7.8, va='top'); y -= 7 + 4 * s.count('\n')
    y -= 3
    text(ax, 218, y, 'Airflow through each filter: usually 30 to 60 m³/h, 250 m³/h maximum. Please size them for 250.', 8, weight='bold', va='top')
    text(ax, 218, y - 7, 'The fans follow the CO2 and the temperature, not a fixed number of air changes.\nThe growing room also has its own air circulation fan, not drawn.', 7.8, va='top', color='#555')
    pdf.savefig(fig); return fig

def sheet2(pdf):
    """Sheet 3 of the filter box set, with the supplier key, notes and view letters changed."""
    old = F.sheet, F.key, F.text, F.heading, F.dim, F.leader
    F.dim = lambda ax, a, b, y, label, *x, **q: None if label == '75' else dim(ax, a, b, y, {'850': 'box, about 850'}.get(label, label), *x, **q)
    F.leader = lambda ax, tip, at, s, *x, **q: leader(ax, tip, at, s.replace(' (160 hole)', ''), *x, **q)
    F.sheet = lambda n, t, s: sheet(2, 'Intake: the filter box, the fan and the duct', 'Only the filter box is for you to price. The position is still to be checked on site.')
    F.key = key
    def t2(ax, x, y, s, *a, **q):
        if s.startswith('Changes since Draft A'):
            s = ('Air is pulled through the box by our fan, so the box is under suction and has to be sealed.\n\n'
                 'Access is only from the RIGHT when you face the mesh. The left side is close to the wall.\n'
                 '\n'
                 'The box is drawn as an example. Its sizes and its panels are up to you, see sheet 3 for the space.\n\n'
                 'All sizes here are approximate. We fit the duct to your box, not the other way round.')
        s = {'450': 'about 450', '75 past\nthe corner': 'a bit past\nthe corner', 'underside of the split, inside (1560)': 'underside of the split unit, inside'}.get(s, s)
        text(ax, x, y, s, *a, **q)
    F.text = t2
    F.heading = lambda ax, x, y, s, note='': heading(ax, x, y, {'A': 'C', 'B': 'D'}[s[0]] + s[1:], note)
    try: return F.sheet3(pdf)
    finally: F.sheet, F.key, F.text, F.heading, F.dim, F.leader = old

def sheet3(pdf):
    fig, ax = sheet(3, 'Intake: space for the filter box', 'Not to scale. The sizes are a rough outside maximum, not a size to match. Smaller is fine.')
    k = 1 / 5; sx, sy = 95, 146; w, h, l = W * k, H * k, L * k; cy = sy + h / 2
    g4, mf = 50, 250                                  # G4 slot and start of the main filter zone
    X = lambda q: sx + q * k
    mid = '#1f6b2d'
    heading(ax, sx, 283, 'F. Side view, from the access side')
    rect(ax, sx, sy, l, h, '#fbfdff', BLUE, 2)
    rect(ax, X(g4), sy + .8, 50 * k, h - 1.6, LGREEN, GREEN, 1.2)
    ax.plot([X(g4 + 5 + 40 * (i % 2)) for i in range(41)], np.linspace(sy + 2, sy + h - 2, 41), color=GREEN, lw=.6)
    rect(ax, X(mf), sy + .8, 550 * k, h - 1.6, '#eef8ef', GREEN, 1.2, ls=(0, (5, 3)))
    text(ax, X(mf + 275), cy + 14, 'MAIN FILTER', 10, ha='center', weight='bold', color=mid)
    text(ax, X(mf + 275), cy - 3, 'F7 now, F9 later\nyour usual frame,\nor what you suggest', 8.5, ha='center', color=mid)
    text(ax, X(g4 + 25), cy, 'G4 panel', 7.5, ha='center', rotation=90, color=mid, bbox=dict(fc='white', ec='none', pad=1))
    ax.plot([sx, sx], [sy, sy + h], color='white', lw=3); ax.plot([sx, sx], [sy, sy + h], color=BLUE, lw=1.8, ls=(0, (1.2, 1.2)))
    rect(ax, X(L), cy - 15, 15, 30, LBLUE, BLUE, 1.5)
    for t, s, a in ((F.TAP_1, 'Test point 1', 'left'), (F.TAP_2, 'Test point 2', 'right')):
        ax.plot([X(t)] * 2, [sy + h, sy + h + 4], color=RED, lw=2.5); text(ax, X(t) + (2.5 if a == 'left' else -2.5), sy + h + 2.8, s, 7, color=RED, ha=a)
    F.flow(ax, X(L) + 1, cy + 20, 16)
    dim(ax, X(0), X(L), sy - 7, f'up to about {MAX_L}', ext=sy - .8, size=9)
    ix = 19
    heading(ax, ix - 5, 283, 'E. Inlet end')
    rect(ax, ix + 0, sy, w, h, '#fafafa', BLUE, 2)
    for q in np.arange(0, w, 3): ax.plot([ix + q] * 2, [sy, sy + h], color='#99a', lw=.3)
    for q in np.arange(0, h, 3): ax.plot([ix, ix + w], [sy + q] * 2, color='#99a', lw=.3)
    text(ax, ix + w / 2, cy, 'INSECT MESH\nthat lifts off', 8, ha='center', weight='bold', color=BLUE, bbox=dict(fc='white', ec='none', pad=2))
    dim(ax, ix, ix + w, sy - 7, f'up to about {MAX_W}', ext=sy - .8, size=9); dim(ax, sy, sy + h, ix - 5, f'up to about {MAX_H}', True, ext=ix - .8, size=9)
    # plan
    py = 50
    heading(ax, 14, py + w - 4, 'G. Plan view', 'seen from above')
    rect(ax, sx, py, l, w, '#fbfdff', BLUE, 2)
    rect(ax, X(g4), py + .8, 50 * k, w - 1.6, LGREEN, GREEN, 1.2); rect(ax, X(mf), py + .8, 550 * k, w - 1.6, '#eef8ef', GREEN, 1.2, ls=(0, (5, 3)))
    text(ax, X(mf + 275), py + w / 2, 'main filter', 9, ha='center', color=mid)
    ax.plot([sx, sx], [py, py + w], color='white', lw=3); ax.plot([sx, sx], [py, py + w], color=BLUE, lw=1.8, ls=(0, (1.2, 1.2)))
    rect(ax, X(L), py + w / 2 - 15, 15, 30, LBLUE, BLUE, 1.5)
    rect(ax, sx - 4, py + w + 14, l + 24, 4, '#e6e2d8', '#999', .6, hatch='//')
    text(ax, X(L / 2), py + w + 10, 'cold room wall, close to the box', 7.5, ha='center', color='#666')
    ax.annotate('', (X(425), py - 13), (X(425), py - 1), arrowprops=dict(arrowstyle='-|>', lw=2, color=BLUE, mutation_scale=12))
    text(ax, X(445), py - 7.5, 'ACCESS SIDE, filters come out here', 8.5, color=BLUE, weight='bold')
    F.flow(ax, sx - 26, py + w / 2 - 12, 22)
    # 3D
    heading(ax, 292, 283, 'H. 3D view', 'An example. The panels are up to you.')
    v = View(ax, 306, 184, .1); F.closed_box(v)
    v.label((F.TAP_1, 45, H + 30), (300, 264), 'Test point 1', RED); v.label((F.TAP_2, 45, H + 30), (356, 270), 'Test point 2', RED)
    v.label((L + 60, W / 2 - 60, H / 2 + 20), (383, 200), 'Ø150 outlet,\nto our fan', BLUE)
    v.label((450, 0, 80), (352, 168), 'access side', BLUE)
    rect(ax, 292, 32, 115, 124, '#fbfbfc', '#99a', .8); text(ax, 296, 150, 'What we need', 10, weight='bold')
    y = 141
    for i, s in enumerate(['A box that stands upright, with the air going through\nit horizontally.',
                           'Insect mesh, then a G4 panel, then the main filter:\nF7 now, F9 later.',
                           'Test points before the G4 and after the main filter,\nfor 6 mm inside diameter tube.',
                           '150 mm round outlet on the end.',
                           'Sealed: the outlet side is under suction, so any leak\nlets unfiltered air in.',
                           'Good for a humid shed, 30 to 38 °C.',
                           'HEPA is only a maybe, later. Tell us if the same box\ncould take it.',
                           'If you have a standard box that goes in this space,\nthat is fine. Please send us its sizes.'], 1):
        text(ax, 296, y, f'{i}.', 7.8, va='top'); text(ax, 301, y, s, 7.8, va='top'); y -= 4.3 * (s.count('\n') + 1) + 3.4
    for x, c, f, t in ((16, BLUE, LBLUE, 'Please price'), (56, GREEN, LGREEN, 'Filters: please price too')):
        rect(ax, x, 32, 6, 4, f, c, 1.2); text(ax, x + 8, 34, t, 8)
    pdf.savefig(fig); return fig

def sheet4(pdf):
    fig, ax = sheet(4, 'Exhaust: a filter for the spores', 'A first idea, open to changes. The space is not measured yet. Not to scale.')
    # side view from the shed, looking at the growing room's right wall: the front is on the left
    k = 1 / 13; ox, oy = 44, 66
    X, Y = lambda z: ox + (4750 - z) * k, lambda y: oy + y * k
    r = lambda z0, z1, y0, y1, fc, ec, lw=.9, **q: rect(ax, X(z1), Y(y0), (z1 - z0) * k, (y1 - y0) * k, fc, ec, lw, **q)
    top, D = exh[-1][1], 75
    heading(ax, 14, 283, 'I. Side view, seen from the shed')
    r(2050, FR[2] + T, 0, FR[1] + T, '#eef3ec', '#7c8a7c'); text(ax, X(2580), Y(1650), 'growing room wall\n(behind)', 7.5, ha='center', color='#4c6b4c')
    r(BRICK_Z, BRICK_Z + 150, 0, 2500, '#e9c9b8', '#8d4b32', .8, hatch='//'); text(ax, X(4675), Y(2590), 'outside brick wall', 7, ha='center', color='#8d4b32')
    ax.plot([X(4800), X(2000)], [Y(0)] * 2, color=INK, lw=2)
    for z in (EZ0 + 120, EZ1 - 170): r(z, z + 50, 0, EY - EH / 2, '#d9dde1', GREY)
    r(EZ1, ERISE + D, EY - D, EY + D, LGREY, GREY); r(ERISE - D, ERISE + D, EY - D, top + D, LGREY, GREY); r(ERISE - D, BRICK_Z + 150, top - D, top + D, LGREY, GREY)
    r(efan[2] - 160, efan[2] + 160, top - 122, top + 122, '#b9bec5', dark := '#4a4f56'); text(ax, X(efan[2]), Y(top), 'FAN', 8.5, ha='center', weight='bold')
    fz = C['exhaust_damper']['center'][2] * 1000
    r(fz - 70, fz + 70, top - 80, top + 80, '#c3c8ce', dark); text(ax, X(fz), Y(top), 'flap', 6.5, ha='center')
    r(EZ0, EZ1, EY - EH / 2, EY + EH / 2, LBLUE, BLUE, 2)
    g0, f0 = EZ0 + 320, EZ0 + 440
    r(g0, g0 + 50, EY - EH / 2 + 10, EY + EH / 2 - 10, LGREEN, GREEN, 1.2); r(f0, f0 + 300, EY - EH / 2 + 10, EY + EH / 2 - 10, '#eef8ef', GREEN, 1.2, ls=(0, (5, 3)))
    text(ax, X(g0 + 25), Y(EY), 'washable G4', 7, ha='center', rotation=90, color='#1f6b2d'); text(ax, X(f0 + 150), Y(EY), 'F7', 11, ha='center', weight='bold', color='#1f6b2d')
    ax.add_patch(Circle((X(EIN), Y(EY)), D * k, fc='#f4f0fa', ec=STALE, lw=1.4, ls='--'))
    leader(ax, (X(EIN), Y(EY - D)), (X(2900), Y(-170)), 'air comes in here, through the wall,\nfrom near the floor of the growing room', STALE, size=8)
    for z in (EZ0 + 60, EZ1 - 60): ax.plot([X(z)] * 2, [Y(EY + EH / 2), Y(EY + EH / 2) + 4], color=RED, lw=2.5)
    text(ax, X(2800), Y(EY + EH / 2) + 3, 'test points', 7, ha='center', color=RED)
    arr = lambda a, b: ax.annotate('', (X(b[0]), Y(b[1])), (X(a[0]), Y(a[1])), arrowprops=dict(arrowstyle='-|>', lw=2.4, color=STALE, mutation_scale=14, shrinkA=0, shrinkB=0), zorder=6)
    arr((ERISE, 900), (ERISE, 1500)); arr((4700, top), (5000, top)); text(ax, X(4900), Y(top - 150), 'out', 8, ha='center', color=STALE, weight='bold')
    text(ax, X(4300), Y(1100), 'our duct,\n150 mm round', 7.5, ha='center', color='#555')
    text(ax, 14, 36, 'FRONT', 8, weight='bold'); text(ax, X(2050), 36, 'BACK', 8, weight='bold', ha='right'); key(ax, 60, 36)
    # words
    def block(y, h, title, items):
        rect(ax, 268, y, 138, h, '#fbfbfc', '#99a', .8); text(ax, 272, y + h - 7, title, 10, weight='bold'); q = y + h - 16
        for i, t in enumerate(items, 1):
            text(ax, 272, q, f'{i}.', 7.8, va='top'); text(ax, 277, q, t, 7.8, va='top'); q -= 4.3 * (t.count('\n') + 1) + 3.4
    block(180, 96, 'What we have in mind', [
        'It keeps the mushroom spores away from the outdoor area\nnear the exhaust outlet.',
        'It sits in the shed, not in the growing room, because the\nwarm shed should dry the air a little before the filter.',
        'The fan is after the box, so the box is under suction.\nA leak pulls shed air in and does not let spores out.',
        'Air: about 20 °C and 90 % humidity, sometimes a bit of fog.\n30 to 60 m³/h usually, 250 m³/h maximum.',
        'A light spore load most of the time, more if a harvest is late.',
        'Material that does not rust. Water may collect in the box.',
        'The filters come out on the shed side.'])
    block(86, 86, 'What we would like your opinion on', [
        'Is this the right way to do it, or would you do it differently?',
        'Would the G4 and the F7 cope with this humidity, and how\noften would you change them?',
        'Does the box need a drain, insulation or a droplet catcher?',
        'Is F7 the right grade for spores, or is something simpler enough?',
        'Could it be the same box and the same filters as the intake,\nso we keep one set of spares?',
        'What is the smallest box you would use at 250 m³/h?'])
    pdf.savefig(fig); return fig

if __name__ == '__main__':
    F.check_positions()
    with PdfPages(OUT, metadata={'Title': 'Growing room and filter boxes', 'Author': '', 'Creator': '', 'CreationDate': None}) as pdf:
        for f in (sheet1, sheet2, sheet3, sheet4): plt.close(f(pdf))
    print('wrote', OUT.name, OUT.stat().st_size // 1024, 'KB')
    if len(sys.argv) > 1:
        import fitz
        for i, p in enumerate(fitz.open(OUT), 1): p.get_pixmap(dpi=120).save(f'{sys.argv[1]}/filter_boxes_{i}.png')
