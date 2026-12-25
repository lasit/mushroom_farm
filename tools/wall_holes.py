"""Draw docs/drawings/wall_holes.svg: every hole the builder cuts, wall by wall.

Positions match docs/wall_holes_for_builder.md and the penetration schedule on
drawing sheet 2. Units: mm. Each wall is drawn as seen by the person cutting it.
Run: python3 tools/wall_holes.py
"""
from pathlib import Path

S = 0.16          # px per mm
GAP = 150
OUT = Path(__file__).resolve().parent.parent / 'docs' / 'drawings' / 'wall_holes.svg'

# wall: (title, subtitle, width, height, left label, right label, items)
# item: (kind, id, u, h, size, note)  kind: hole | rect | ghost
WALLS = [
    ('A. Pre-con front wall', 'seen from the car bay', 2000, 2000, 'fruiting room side', 'far end', [
        ('ghost', 'door 600 x 1700', 600, 0, (600, 1700), ''),
        ('ghost', 'Controller box', 1400, 1200, (400, 500), ''),
        ('ghost', 'Sub-board', 170, 1250, (300, 400), ''),
        ('hole', 'P8a', 1550, 1400, 25, 'control', (-60, -40, 'end')),
        ('hole', 'P8b', 1700, 1400, 25, '240 V', (40, 50, 'start')),
        ('hole', 'P10', 200, 1900, 20, 'air line (AKIMist only)', (30, -30, 'start')),
    ]),
    ('B. Shared wall', '= existing fruiting room wall, seen from inside the pre-con room', 1200, 2000, 'front', 'back', [
        ('hole', 'P1', 850, 1750, 160, 'supply outlet', (-60, 70, 'end')),
        ('hole', 'P2', 900, 950, 25, 'fog line (HP, or AKIMist air + water)'),
        ('hole', 'P3a', 500, 1900, 25, 'control', (-100, 32, 'end')),
        ('hole', 'P3b', 350, 1900, 25, '240 V', (-70, -8, 'end')),
    ]),
    ('C. Pre-con far end wall', 'seen from inside the pre-con room', 1200, 2000, 'back', 'front', [
        ('ghost', 'split indoor unit (centred)', 200, 1560, (800, 320), ''),
        ('ghost', 'filter box (shed side)', 525, 142, (675, 616), ''),
        ('ghost', 'fan + flap (shed side)', 261, 1078, (544, 244), '', 'below'),
        ('hole', 'P4', 980, 1200, 160, 'air in (cut last)', (62, 6, 'start')),
        ('hole', 'P5', 150, 1500, 70, 'split (installer marks)'),
        ('hole', 'P9', 1050, 100, 25, 'tray drain', (42, -8, 'start')),
    ]),
    ('D. Pre-con back wall', 'seen from inside the pre-con room', 2000, 2000, 'shared wall', 'far end', [
        ('hole', 'P7', 300, 100, 25, 'mains water'),
    ]),
    ('E. Fruiting room right wall (front part)', 'seen from the shed', 1800, 2000, 'front corner', 'pre-con room', [
        ('hole', 'F1', 350, 1750, 160, 'exhaust duct'),
    ]),
]


def wall_svg(x0, y0, w):
    title, sub, W, H, lft, rgt, items = w
    pw, ph = W * S, H * S
    o = [f'<text x="{x0}" y="{y0 - 26}" class="t">{title}</text>',
         f'<text x="{x0}" y="{y0 - 10}" class="s">{sub}</text>',
         f'<rect x="{x0}" y="{y0}" width="{pw:.1f}" height="{ph:.1f}" class="wall"/>',
         f'<line x1="{x0 - 8}" y1="{y0 + ph:.1f}" x2="{x0 + pw + 8:.1f}" y2="{y0 + ph:.1f}" class="floor"/>',
         f'<text x="{x0}" y="{y0 + ph + 16:.1f}" class="s">&#8592; {lft}</text>',
         f'<text x="{x0 + pw:.1f}" y="{y0 + ph + 16:.1f}" class="s" text-anchor="end">{rgt} &#8594;</text>',
         f'<text x="{x0 + pw / 2:.1f}" y="{y0 + ph + 32:.1f}" class="s" text-anchor="middle">{W} wide, heights from the floor</text>']
    for it in items:
        kind, name, u, h, size, note = it[:6]
        off = it[6] if len(it) > 6 else None      # hole: (dx, dy, anchor) of its label; ghost: 'below' puts the label under it
        if kind == 'ghost':
            ww, hh = size
            o.append(f'<rect x="{x0 + u * S:.1f}" y="{y0 + (H - h - hh) * S:.1f}" width="{ww * S:.1f}" height="{hh * S:.1f}" class="ghost"/>')
            ty = y0 + (H - h) * S + 11 if off == 'below' else y0 + (H - h - hh) * S - 4
            o.append(f'<text x="{x0 + (u + ww / 2) * S:.1f}" y="{ty:.1f}" class="g" text-anchor="middle">{name}</text>')
            continue
        cx, cy = x0 + u * S, y0 + (H - h) * S
        if kind == 'rect':
            ww, hh = size
            o.append(f'<rect x="{cx - ww * S / 2:.1f}" y="{cy - hh * S / 2:.1f}" width="{ww * S:.1f}" height="{hh * S:.1f}" class="hole"/>')
            rr = ww * S / 2
        else:
            rr = max(size * S / 2, 3.5)
            dash = ' stroke-dasharray="3 2"' if name in ('P4', 'P5') else ''
            o.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{rr:.1f}" class="hole"{dash}/>')
        if off:
            tx, ty0, anc = cx + off[0], cy + off[1], off[2]
            o.append(f'<line x1="{cx:.1f}" y1="{cy:.1f}" x2="{tx:.1f}" y2="{ty0 + 3:.1f}" class="lead"/>')
            cy = ty0
        else:
            right = u < W * 0.55
            tx = cx + (rr + 5 if right else -rr - 5)
            anc = 'start' if right else 'end'
        sz = f'{size[0]}x{size[1]}' if kind == 'rect' else f'&#216;{size}'
        o.append(f'<text x="{tx:.1f}" y="{cy - 1:.1f}" class="id" text-anchor="{anc}">{name} {sz}</text>')
        o.append(f'<text x="{tx:.1f}" y="{cy + 11:.1f}" class="n" text-anchor="{anc}">{note}, {u} / {h}</text>')
    return '\n'.join(o)


def main():
    x1 = 40 + 2000 * S + GAP + 40
    x2 = x1 + 1200 * S + GAP + 40
    y2 = 60 + 2000 * S + 120
    pos = [(40, 60), (x1, 60), (x2, 60), (40, y2), (x1, y2)]
    W = int(x2 + 1200 * S + 160)
    Hh = int(60 + 2 * 2000 * S + 120 + 90)
    parts = [wall_svg(x, y, w) for (x, y), w in zip(pos, WALLS)]
    note = ['Numbers next to each hole: distance from the left edge of the wall as drawn / height of the hole centre above the floor, in mm.',
            'Measured on the inside face (outside face for A and E). Dashed: for reference only, or marked on site (P5 by the split installer, P4 from the real fan and elbows).']
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {Hh}" width="{W}" height="{Hh}" font-family="system-ui,Segoe UI,sans-serif">
<style>
.wall{{fill:#f4f1ea;stroke:#333;stroke-width:1.4}} .floor{{stroke:#333;stroke-width:3}}
.hole{{fill:#fff;stroke:#c0392b;stroke-width:1.6}} .ghost{{fill:none;stroke:#888;stroke-width:1;stroke-dasharray:4 3}}
.t{{font-size:14px;font-weight:600;fill:#222}} .s{{font-size:11px;fill:#555}} .g{{font-size:10px;fill:#888}}

.lead{{stroke:#c0392b;stroke-width:.8}} .id{{font-size:12px;font-weight:700;fill:#c0392b}} .n{{font-size:10px;fill:#333}}
</style>
<rect width="100%" height="100%" fill="#fff"/>
{chr(10).join(parts)}
<text x="40" y="{Hh - 36}" class="s">{note[0]}</text>
<text x="40" y="{Hh - 20}" class="s">{note[1]}</text>
</svg>
'''
    OUT.write_text(svg)
    print('wrote', OUT)


if __name__ == '__main__':
    main()
