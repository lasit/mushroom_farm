"""Draw docs/drawings/precon_room_quote.pdf: two A3 sheets to ask a cool room builder for a price.

1  Plan, front, end view and where the room goes      2  3D views
All sizes are in mm. Change the constants below, then run:
    python tools/precon_room_drawings.py [--png FOLDER]
Helpers come from filter_box_drawings.py. Room, tank and split match tools/model/layout.json. The door does not:
this asks suppliers for about 700 x 1850, the plans keep 600 x 1700 until one of them answers.
"""
import sys
from pathlib import Path

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
from matplotlib.patches import Arc, Rectangle

from filter_box_drawings import BLUE, GREY, INK, LBLUE, LGREY, RED, View, dim, heading, leader, rect, text

OUT = Path(__file__).resolve().parent.parent / 'docs' / 'drawings' / 'precon_room_quote.pdf'
REV = 'Draft A, 25 Dec 2026'

LEN, DEEP, HIGH = 2000, 1200, 2000   # new room, inside
T = 100                              # new panels (75 also to be priced)
DOOR_X, DOOR_W, DOOR_H = 600, 700, 1850   # clear opening; X from the fruiting room wall
FRAME = 60                           # door frame, drawn only
FT, FIN, FH = 150, 3000, 1950        # fruiting room: wall thickness (to be measured), inside plan, inside height
FTOP = FH + FT
FFRONT = DEEP - FIN - FT             # y of the fruiting room's outside front face (0 = inside front of new room)
BACK_GAP, JOIST_GAP = 300, 200
SPLIT_W, SPLIT_H, SPLIT_D, SPLIT_Z = 800, 320, 280, 1560
STAND_W, STAND_D = 850, 600          # tank stand, back corner by the shared wall
OX, OY, OZ = LEN + T, DEEP + 2 * T, HIGH + T
NEW, OLD, GEAR = '#1f6fb2', '#8a8f96', '#b7791f'
LGEAR = '#fbf1dc'


def sheet(n, title, sub):
    fig = plt.figure(figsize=(420 / 25.4, 297 / 25.4))
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, 420); ax.set_ylim(0, 297); ax.axis('off')
    rect(ax, 8, 8, 404, 281, lw=1)
    ax.plot([8, 412], [26, 26], color=INK, lw=.8)
    text(ax, 13, 19.5, title, 13, weight='bold')
    text(ax, 13, 12.5, sub, 8)
    text(ax, 407, 19.5, f'Sheet {n} of 2   |   {REV}', 9, ha='right', weight='bold')
    text(ax, 407, 12.5, 'All sizes in mm. FOR PRICING. Site measure before manufacture.', 8, ha='right', color=RED)
    return fig, ax


def key(ax, x, y):
    for i, (c, f, s) in enumerate([(NEW, LBLUE, 'New: please price'), (OLD, LGREY, 'Existing fruiting room'), (GEAR, LGEAR, 'Our gear, fitted later by others')]):
        rect(ax, x, y - i * 7 - 2, 6, 4, f, c, 1.2)
        text(ax, x + 9, y - i * 7, s, 8)


def sheet1(pdf):
    fig, ax = sheet(1, 'Pre-conditioning room: plan and views', 'Views A, B and C are 1:20 when printed on A3. D is 1:50. Outside sizes are for 100 mm panels.')
    k = 1 / 20
    # ---- A plan
    px, py = 50, 194
    X, Y = lambda v: px + v * k, lambda v: py + v * k
    heading(ax, 14, 283, 'A. Plan', 'Seen from above. Three new walls and a ceiling against the existing fruiting room wall.')
    rect(ax, X(-FT), Y(-T - 260), FT * k, (OY + 260) * k, LGREY, OLD, 1)
    text(ax, X(-FT / 2), Y(DEEP / 2), 'existing wall', 6.5, ha='center', rotation=90)
    rect(ax, X(0), Y(DEEP), OX * k, T * k, LBLUE, NEW, 1.2)
    rect(ax, X(LEN), Y(-T), T * k, OY * k, LBLUE, NEW, 1.2)
    rect(ax, X(0), Y(-T), DOOR_X * k, T * k, LBLUE, NEW, 1.2)
    rect(ax, X(DOOR_X + DOOR_W), Y(-T), (OX - DOOR_X - DOOR_W) * k, T * k, LBLUE, NEW, 1.2)
    rect(ax, X(40), Y(DEEP - STAND_D - 30), STAND_W * k, STAND_D * k, LGEAR, GEAR, .8)
    text(ax, X(40 + STAND_W / 2), Y(DEEP - STAND_D / 2 - 30), 'water tank\non a stand', 7, ha='center')
    rect(ax, X(LEN - SPLIT_D), Y((DEEP - SPLIT_W) / 2), SPLIT_D * k, SPLIT_W * k, LGEAR, GEAR, .8)
    text(ax, X(LEN - SPLIT_D / 2), Y(DEEP / 2), 'split unit, high', 6.5, ha='center', rotation=90)
    ax.plot([X(DOOR_X)] * 2, [Y(-T), Y(-T - DOOR_W)], color=NEW, lw=2.2)
    ax.add_patch(Arc((X(DOOR_X), Y(-T)), 2 * DOOR_W * k, 2 * DOOR_W * k, theta1=270, theta2=360, color=NEW, lw=.7, ls='--'))
    text(ax, X(DOOR_X + 330), Y(-T - 300), 'opens out', 7, ha='center', color=NEW)
    dim(ax, X(0), X(LEN), Y(DEEP + T) + 6, f'{LEN} inside', ext=Y(DEEP))
    dim(ax, X(0), X(OX), Y(DEEP + T) + 13, f'{OX} outside', ext=Y(DEEP + T))
    dim(ax, Y(0), Y(DEEP), X(OX) + 7, f'{DEEP} inside', vertical=True, ext=X(LEN))
    dim(ax, Y(-T), Y(DEEP + T), X(OX) + 15, f'{OY} outside', vertical=True, ext=X(OX))
    dim(ax, X(0), X(DOOR_X), Y(-T) - 8, f'{DOOR_X}*', ext=Y(-T))
    dim(ax, X(DOOR_X + DOOR_W), X(OX), Y(-T) - 8, f'about {OX - DOOR_X - DOOR_W}', ext=Y(-T))
    text(ax, X(DOOR_X + DOOR_W) + 5, Y(-T) - 16, 'FRONT (car bay side)', 7.5, weight='bold')

    # ---- B front
    fx, fy = 50, 34
    X, Z = lambda v: fx + v * k, lambda v: fy + v * k
    heading(ax, 14, 160, 'B. Front view', 'Seen from the car bay.')
    ax.plot([X(-FT) - 14, X(OX) + 10], [Z(0)] * 2, color=INK, lw=1.4)
    rect(ax, X(-FT) - 12, Z(0), FT * k + 12, FTOP * k, LGREY, OLD, 1)
    text(ax, X(-FT) - 3, Z(1000), 'existing fruiting room', 6.5, ha='center', rotation=90)
    rect(ax, X(0), Z(0), OX * k, OZ * k, LBLUE, NEW, 1.4)
    ax.plot([X(0), X(OX)], [Z(HIGH)] * 2, color=NEW, lw=.7, ls='--')
    rect(ax, X(DOOR_X - FRAME), Z(0), (DOOR_W + 2 * FRAME) * k, (DOOR_H + FRAME) * k, '#ffffff', NEW, 1)
    rect(ax, X(DOOR_X), Z(0), DOOR_W * k, DOOR_H * k, '#eef6fd', NEW, 1.4)
    rect(ax, X(DOOR_X + DOOR_W - 110), Z(950), 80 * k, 130 * k, INK, INK)
    for z in (300, 1550):
        rect(ax, X(DOOR_X - 30), Z(z), 60 * k, 110 * k, GREY, INK, .5)
    text(ax, X(DOOR_X + DOOR_W / 2), Z(1300), f'DOOR\nabout {DOOR_W} x {DOOR_H}\nclear, or closest\nstandard size', 7.5, ha='center')
    ax.plot([X(-FT) - 14, X(OX) + 10], [Z(FTOP + JOIST_GAP)] * 2, color=INK, lw=1, ls=(0, (6, 3)))
    text(ax, X(OX) + 11, Z(FTOP + JOIST_GAP), f'underside of the mezzanine\nsteel joists, about {JOIST_GAP} above\nthe existing room*', 6.5)
    dim(ax, Z(0), Z(HIGH), X(OX) + 7, f'{HIGH} inside*', vertical=True, ext=X(OX))
    dim(ax, X(DOOR_X), X(DOOR_X + DOOR_W), Z(0) - 5, f'about {DOOR_W} clear', ext=Z(0))

    # ---- C far end
    ex, ey = 218, 34
    X = lambda v: ex + (v + T) * k
    Z = lambda v: ey + v * k
    heading(ax, 208, 160, 'C. Far end wall', 'Seen from outside, facing the fruiting room.')
    ax.plot([X(-T) - 8, X(DEEP + T) + 14], [Z(0)] * 2, color=INK, lw=1.4)
    rect(ax, X(-T), Z(0), OY * k, OZ * k, LBLUE, NEW, 1.4)
    rect(ax, X((DEEP - SPLIT_W) / 2), Z(SPLIT_Z), SPLIT_W * k, SPLIT_H * k, LGEAR, GEAR, .8, ls='--')
    text(ax, X(DEEP / 2), Z(SPLIT_Z + SPLIT_H / 2), 'split indoor unit,\ninside, on this wall', 6.5, ha='center')
    dim(ax, X(-T), X(DEEP + T), Z(OZ) + 5, f'{OY} outside', ext=Z(OZ))
    dim(ax, Z(0), Z(OZ), X(DEEP + T) + 8, f'{OZ} outside*', vertical=True, ext=X(DEEP + T))
    text(ax, X(-T), Z(0) - 4, 'front', 7, weight='bold'); text(ax, X(DEEP + T), Z(0) - 4, 'back', 7, weight='bold', ha='right')

    # ---- D where it goes
    s = 1 / 50
    dx, dy = 208 + (FIN + 2 * FT) * s, 206
    X, Y = lambda v: dx + v * s, lambda v: dy + v * s
    heading(ax, 208, 283, 'D. Where it goes', 'Inside a shed, under a mezzanine. 1:50.')
    yb = Y(DEEP + FT + BACK_GAP)
    ax.plot([X(-FIN - 2 * FT), X(OX) + 3], [yb] * 2, color=INK, lw=2)
    text(ax, X(-FIN - 2 * FT), yb + 3, f'back wall, about {BACK_GAP} gap: no access behind the rooms', 6.5)
    rect(ax, X(-FIN - 2 * FT), Y(FFRONT), (FIN + 2 * FT) * s, (FIN + 2 * FT) * s, LGREY, OLD, 1)
    rect(ax, X(-FIN - FT), Y(FFRONT + FT), FIN * s, FIN * s, '#ffffff', OLD, .8)
    text(ax, X(-FIN / 2 - FT), Y(-300), f'Existing fruiting room\n{FIN} x {FIN} inside\npanels about {FT}*', 7, ha='center')
    rect(ax, X(0), Y(-T), OX * s, OY * s, LBLUE, NEW, 1.4)
    text(ax, X(OX / 2), Y(DEEP / 2), 'NEW ROOM', 8, ha='center', weight='bold', color=NEW)
    text(ax, X(OX / 2) + 2, Y(-1000), 'car bay', 7.5, ha='center')
    ax.plot([X(100)], [Y(-800)], 'o', color=RED, ms=4)
    leader(ax, (X(100), Y(-800)), (X(350), Y(-1650)), 'steel prop, stays*', RED, size=6.5)

    # ---- notes
    nx, y = 326, 283
    heading(ax, nx, y, 'Please price'); y -= 8
    for t in ['1. Three walls and a ceiling, about 13 m².',
              '    Panels: 100 mm, and 75 mm as a second',
              '    price if you make it. Tell us the core',
              '    (PIR or EPS) and the R-value.',
              '2. One hinged cool room door, opens out,',
              f'    about {DOOR_W} x {DOOR_H} clear. Your closest',
              '    standard door is fine. Full seal, latch',
              '    that opens from inside.',
              '3. Sealing to the existing room wall and',
              '    to the floor. Flashings and trims.',
              '4. Delivery and installation.',
              '5. Option: cutting and sleeving about',
              '    11 holes (3 of 160 mm, 8 of 20-25 mm).']:
        text(ax, nx, y, t, 7.8); y -= 5.4
    y -= 5
    heading(ax, nx, y, 'Good to know'); y -= 8
    for t in ['Runs at 12-14 °C all day, every day.',
              'The shed gets to about 33 °C.',
              'Joints must be vapour tight.',
              'The new room has no wall of its own on the',
              'fruiting room side: it uses that wall.',
              'Existing concrete floor stays. No floor panel,',
              'no floor drain.',
              'The far end wall carries a split indoor unit,',
              'about 15 kg. Tell us if it needs backing.',
              'Cooling, power and plumbing are by others.']:
        text(ax, nx, y, t, 7.8); y -= 5.4
    y -= 3
    text(ax, nx, y, '* to be confirmed at the site measure', 7.8, color=RED); y -= 12
    key(ax, nx, y)
    pdf.savefig(fig); return fig


def block(v, a, b, fc, ec=INK, alpha=1, lw=.8):
    """Box from corner a to corner b seen from the front right: top, front and right faces."""
    (x, y, z), (X, Y, Z) = a, b
    c = np.array(plt.matplotlib.colors.to_rgb(fc))
    for pts, f in (([(x, y, Z), (X, y, Z), (X, Y, Z), (x, Y, Z)], 1.05), ([(x, y, z), (X, y, z), (X, y, Z), (x, y, Z)], .96), ([(X, y, z), (X, Y, z), (X, Y, Z), (X, y, Z)], .86)):
        v.face(pts, tuple(np.clip(c * f, 0, 1)) + (alpha,), ec, lw)


def ghost_room(v, cut=1500):
    block(v, (-cut, FFRONT, 0), (0, DEEP + FT, FTOP), LGREY, OLD)


def sheet2(pdf):
    fig, ax = sheet(2, 'Pre-conditioning room: 3D views', 'Not to scale. The fruiting room is cut short on the left.')
    view = lambda ox, oy, s: View(ax, ox, oy, s, theta=-38, phi=24)

    heading(ax, 14, 283, 'E. The new room against the fruiting room', 'Seen from the car bay. Door closed.')
    v = view(108, 118, .038)
    ghost_room(v)
    block(v, (0, -T, 0), (OX, DEEP + T, OZ), LBLUE, NEW, lw=1.2)
    f = lambda x0, x1, z0, z1, fc, ec=NEW, lw=1: v.face([(x0, -T, z0), (x1, -T, z0), (x1, -T, z1), (x0, -T, z1)], fc, ec, lw)
    f(DOOR_X - FRAME, DOOR_X + DOOR_W + FRAME, 0, DOOR_H + FRAME, '#ffffff')
    f(DOOR_X, DOOR_X + DOOR_W, 0, DOOR_H, '#eef6fd', lw=1.4)
    f(DOOR_X + DOOR_W - 110, DOOR_X + DOOR_W - 30, 950, 1080, INK, INK)
    for z in (300, 1550):
        f(DOOR_X - 30, DOOR_X + 30, z, z + 110, GREY, INK, .5)
    v.label((-800, FFRONT, 1300), (20, 58), 'existing fruiting room', OLD)
    v.label((DOOR_X + 350, -T, 500), (112, 62), f'door, about {DOOR_W} x {DOOR_H} clear,\nor closest standard size', NEW)
    v.label((1200, 700, OZ), (150, 240), 'new ceiling', NEW)
    v.label((OX, 700, 1000), (166, 74), 'new far end wall', NEW)

    heading(ax, 214, 283, 'F. Inside', 'Ceiling lifted off, front and end walls see-through, door open. Our gear in yellow.')
    v = view(308, 118, .038)
    ghost_room(v)
    v.face([(0, 0, 0), (LEN, 0, 0), (LEN, DEEP, 0), (0, DEEP, 0)], '#e9e6df', INK, .5)
    v.face([(0, 0, 0), (0, DEEP, 0), (0, DEEP, HIGH), (0, 0, HIGH)], '#dfe2e6', OLD, .8)
    v.face([(0, DEEP, 0), (LEN, DEEP, 0), (LEN, DEEP, HIGH), (0, DEEP, HIGH)], '#e6f0fa', NEW, .8)
    v.face([(0, DEEP, HIGH), (OX, DEEP, HIGH), (OX, DEEP + T, HIGH), (0, DEEP + T, HIGH)], LBLUE, NEW, .8)
    block(v, (40, DEEP - STAND_D - 30, 0), (40 + STAND_W, DEEP - 30, 200), LGEAR, GEAR)
    v.tube([(280, 900, 240), (280, 900, 940)], [225, 225], '#f3dca8', GEAR, cap='#f8ebcb')
    block(v, (LEN - SPLIT_D, (DEEP - SPLIT_W) / 2, SPLIT_Z), (LEN, (DEEP + SPLIT_W) / 2, SPLIT_Z + SPLIT_H), LGEAR, GEAR)
    # end and front walls, see-through
    v.face([(OX, -T, 0), (OX, DEEP + T, 0), (OX, DEEP + T, HIGH), (OX, -T, HIGH)], (.12, .44, .70, .10), NEW, 1)
    v.face([(LEN, 0, HIGH), (OX, -T, HIGH), (OX, DEEP + T, HIGH), (LEN, DEEP, HIGH)], LBLUE, NEW, .8)
    a, b = DOOR_X, DOOR_X + DOOR_W
    v.face([(0, -T, 0), (a, -T, 0), (a, -T, DOOR_H), (b, -T, DOOR_H), (b, -T, 0), (OX, -T, 0), (OX, -T, HIGH), (0, -T, HIGH)], (.12, .44, .70, .10), NEW, 1)
    v.face([(0, -T, HIGH), (OX, -T, HIGH), (LEN, 0, HIGH), (0, 0, HIGH)], LBLUE, NEW, .8)
    block(v, (a - 80, -T - DOOR_W, 10), (a, -T, DOOR_H), '#d3e5f5', NEW, .92, 1.1)
    v.label((300, 900, 940), (232, 246), 'water tank on a stand', GEAR)
    v.label((LEN - 60, 500, SPLIT_Z + SPLIT_H), (362, 240), 'split indoor unit', GEAR)
    v.label((a, -T - 500, 300), (272, 60), 'door opens out, hinged on\nthe fruiting room side*', NEW)
    v.label((LEN - 500, DEEP / 2 - 200, 0), (368, 72), 'existing floor', INK)

    text(ax, 14, 37, f'Inside: {LEN} long x {DEEP} deep x {HIGH} high (height to be confirmed on site).', 9, weight='bold')
    text(ax, 14, 31, f'Outside with 100 mm panels: {OX} x {OY} x {OZ}.   * to be confirmed at the site measure', 8)
    key(ax, 326, 45)
    pdf.savefig(fig); return fig


if __name__ == '__main__':
    png = Path(sys.argv[sys.argv.index('--png') + 1]) if '--png' in sys.argv else None
    with PdfPages(OUT, metadata={'Title': 'Pre-conditioning room, drawings for a quote', 'Author': '', 'Creator': '', 'CreationDate': None}) as pdf:
        figs = [sheet1(pdf), sheet2(pdf)]
    if png:
        for i, f in enumerate(figs, 1):
            f.savefig(png / f'pc_{i}.png', dpi=110)
    print('wrote', OUT.name)
