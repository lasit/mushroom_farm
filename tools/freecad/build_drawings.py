"""Build the FreeCAD model and the A3 drawing sheets from tools/model/layout.json.

Run with FreeCAD's command-line interpreter (tested with FreeCAD 26.3):
    freecadcmd tools/freecad/build_drawings.py

Outputs (docs/drawings/):
    farm_model.FCStd          3D model, open in FreeCAD
    sheet_*.svg               one SVG per A3 sheet
    drawings.html             all sheets, printed to PDF by make_pdf.js

Layout coordinates: x left->right, y up, z back->front (metres).
FreeCAD coordinates: X = x, Y = -z, Z = y (right-handed, Z up).
Drawing hidden-line projections come from FreeCAD (TechDraw.projectEx);
dimensions, labels and title blocks are drawn by this script.
"""
import json, math, os, sys, datetime
import FreeCAD as App
import Part, TechDraw

HERE = os.path.dirname(os.path.abspath(__file__)) if '__file__' in dir() else os.getcwd()
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
if not os.path.exists(os.path.join(ROOT, 'tools', 'model', 'layout.json')):
    ROOT = os.getcwd()
L = json.load(open(os.path.join(ROOT, 'tools', 'model', 'layout.json'), encoding='utf-8'))
S = L['structure']
OUT = os.path.join(ROOT, 'docs', 'drawings')
os.makedirs(OUT, exist_ok=True)

V = App.Vector
def fc(p): return V(p[0], -p[2], p[1])

# ---------------------------------------------------------------- geometry
def box(mn, mx):
    dx, dy, dz = mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]
    return Part.makeBox(max(dx, 1e-3), max(dz, 1e-3), max(dy, 1e-3), V(mn[0], -mx[2], mn[1]))
def cbox(c, s):
    return box([c[0] - s[0] / 2, c[1] - s[1] / 2, c[2] - s[2] / 2], [c[0] + s[0] / 2, c[1] + s[1] / 2, c[2] + s[2] / 2])
def cyl(a, b, d):
    A, B = fc(a), fc(b)
    if (B - A).Length < 1e-4: return None
    return Part.makeCylinder(d / 2, (B - A).Length, A, B - A)
def poly(pts, d):
    out = []
    for i in range(len(pts) - 1):
        c = cyl(pts[i], pts[i + 1], d)
        if c: out.append(c)
        if 0 < i: out.append(Part.makeSphere(d / 2, fc(pts[i])))
    return out

# item = dict(id, label, shapes, kind, assumed, bbox(layout min/max))
items = []
def add(id, label, shapes, kind, assumed=False, **kw):
    shapes = [s for s in shapes if s is not None]
    if not shapes: return
    comp = Part.makeCompound(shapes)
    bb = comp.BoundBox
    items.append(dict(id=id, label=label, shape=comp, kind=kind, assumed=assumed,
                      mn=[bb.XMin, bb.ZMin, -bb.YMax], mx=[bb.XMax, bb.ZMax, -bb.YMin], **kw))

# room panels (same construction as the 3D model)
t = 0.1
fr = S['fruiting_room']['interior']; H = fr['max'][1] + t
fd = S['doors']['fruiting_door']
FRUIT = [([-t, 0, -t], [0, H, 3 + t]), ([0, 0, -t], [3, H, 0]), ([3, 0, -t], [3 + t, H, 3 + t]),
         ([-t, fr['max'][1], -t], [3 + t, H, 3 + t]),
         ([-t, 0, 3], [fd['min'][0], H, 3 + t]), ([fd['max'][0], 0, 3], [3 + t, H, 3 + t]),
         ([fd['min'][0], fd['max'][1], 3], [fd['max'][0], fr['max'][1], 3 + t])]
pr = S['precon_room']['interior']; PH = pr['max'][1] + t; D = pr['max'][2]
pd = S['doors']['precon_door']
PRE = [([pr['min'][0], 0, -t], [pr['max'][0] + t, PH, 0]), ([pr['max'][0], 0, -t], [pr['max'][0] + t, PH, D + t]),
       ([pr['min'][0], pr['max'][1], -t], [pr['max'][0] + t, PH, D + t]),
       ([pr['min'][0], 0, D], [pd['min'][0], PH, D + t]), ([pd['max'][0], 0, D], [pr['max'][0] + t, PH, D + t]),
       ([pd['min'][0], pd['max'][1], D], [pd['max'][0], pr['max'][1], D + t])]
for i, (a, b) in enumerate(FRUIT): add(f'fruit_wall_{i}', 'Fruiting room panel', [box(a, b)], 'panel', room='fruit', wmin=a, wmax=b)
for i, (a, b) in enumerate(PRE): add(f'pre_wall_{i}', 'Pre-con room panel', [box(a, b)], 'panel', room='pre', wmin=a, wmax=b)
for w in S['walls']:
    add(w['id'], w['label'], [box(w['min'], w['max'])], 'brick' if w['material'] == 'brick' else 'plaster', w.get('assumed', False), wmin=w['min'], wmax=w['max'])
# door leaves (closed) for elevations
for k, d in S['doors'].items():
    zf = d['min'][2]
    zz = {'fruiting_door': 3.0, 'precon_door': D}.get(k, zf - .02)
    add(k, k.replace('_', ' '), [box([d['min'][0] + .01, 0, zz + .02], [d['max'][0] - .01, d['max'][1] - .01, zz + .08])], 'door', d.get('assumed', False))
for f in S['fixtures']: add(f['id'], f['label'], [box(f['min'], f['max'])], 'fixture', f.get('assumed', False))
st = S['stairs']; n = 12; run = (st['max'][0] - st['min'][0]) / n; rise = st['max'][1] / n
add('stairs', 'Stairs', [box([st['min'][0] + i * run, (i + 1) * rise - .04, st['min'][2] + .05], [st['min'][0] + (i + 1) * run + .05, (i + 1) * rise, st['max'][2] - .05]) for i in range(n)], 'stairs', True)
pa = S['pasteurisation']; add('pasteurisation', 'Pasteurisation', [box(pa['min'], pa['max'])], 'fixture', True)
sp = S['steel_prop']; add('steel_prop', 'Steel prop', [cyl([sp['center'][0], 0, sp['center'][2]], [sp['center'][0], 2.3, sp['center'][2]], .06)], 'equip', True)
for f in S['fences']:
    a, b = f['from'], f['to']
    add(f['id'], f['label'], [box([min(a[0], b[0]) - .02, 0, min(a[1], b[1]) - .02], [max(a[0], b[0]) + .02, f['height'], max(a[1], b[1]) + .02])], 'fence', True)

def rack(c, s):
    cx, _, cz = c; w, h, d = s; out = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            x, z = cx + sx * (w / 2 - .015), cz + sz * (d / 2 - .015)
            out.append(box([x - .015, .05, z - .015], [x + .015, h + .05, z + .015]))
    for y in (.12, .52, .92, 1.32): out.append(box([cx - w / 2, y + .05, cz - d / 2], [cx + w / 2, y + .07, cz + d / 2]))
    return out
for c in L['components']:
    T = c['type']; sh = []
    if T in ('box', 'flow_hood'): sh = [cbox(c['center'], c['size'])]
    elif T == 'grille': sh = [cbox(c['center'], c['size'])]
    elif T == 'cylinder':
        x, y, z = c['center']; sh = [cyl([x, y - c['height'] / 2, z], [x, y + c['height'] / 2, z], c['diameter'])]
    elif T in ('fan', 'damper'):
        x, y, z = c['center']; ax = c.get('axis', 'x'); h = .12 if T == 'fan' else .03
        dx, dy, dz = [h / 2 if ax == q else 0 for q in 'xyz']; a = [x - dx, y - dy, z - dz]; b = [x + dx, y + dy, z + dz]
        sh = [cyl(a, b, c.get('body_diameter', c['diameter'] + .04))]
    elif T == 'sensor': sh = [cbox(c['center'], [.1, .14, .06])]
    elif T == 'tube': sh = [cyl(c['from'], c['to'], c['diameter'])]
    elif T == 'rack_set': sh = sum((rack(r['center'], r['size']) for r in c['racks']), [])
    elif T == 'nozzle_set': sh = [cyl([p[0], p[1] - .05, p[2]], p, .03) for p in c['points']]
    elif T == 'table':
        cx, _, cz = c['center']; w, h, d = c['size']
        sh = [box([cx - w / 2, h - .04, cz - d / 2], [cx + w / 2, h, cz + d / 2])] + \
             [box([cx + sx * (w / 2 - .04) - .025, 0, cz + sz * (d / 2 - .04) - .025], [cx + sx * (w / 2 - .04) + .025, h - .04, cz + sz * (d / 2 - .04) + .025]) for sx in (-1, 1) for sz in (-1, 1)]
    add(c['id'], c['label'], sh, 'equip', bool(c.get('assumed') or c.get('arrangement_assumed')), comp=c)
DIA = {'refrigerant': .022, 'water_drain': .02, 'water': .016, 'water_hp': .012, 'cable': .05}
for l in L['lines']:
    d = l.get('diameter') or DIA.get(l['kind'], .03)
    sh = poly(l['points'], d)
    for br in l.get('branches', []): sh += poly(br, d)
    add(l['id'], l['id'], sh, 'line', False, line=l)
ITEM = {it['id']: it for it in items}

# ---------------------------------------------------------------- FreeCAD document
doc = App.newDocument('MushroomFarm')
groups = {}
for it in items:
    g = groups.get(it['kind'])
    if g is None:
        g = groups[it['kind']] = doc.addObject('App::DocumentObjectGroup', {'panel': 'Room_panels', 'brick': 'Brick_walls', 'plaster': 'Internal_walls', 'door': 'Doors', 'fixture': 'Fixtures', 'stairs': 'Stairs', 'fence': 'Fences', 'equip': 'Equipment', 'line': 'Ducts_pipes_cables'}[it['kind']])
    o = doc.addObject('Part::Feature', it['id']); o.Shape = it['shape']; o.Label = it['id']
    g.addObject(o)
doc.recompute()
doc.saveAs(os.path.join(OUT, 'farm_model.FCStd'))

# ---------------------------------------------------------------- projection
def view_matrix(name):
    # rows: right, up, toward-viewer (FreeCAD coordinates)
    return {'top': ((1, 0, 0), (0, 1, 0), (0, 0, 1)),
            'front': ((1, 0, 0), (0, 0, 1), (0, -1, 0)),       # viewer in front (+z layout) looking back
            'back': ((-1, 0, 0), (0, 0, 1), (0, 1, 0)),
            'right': ((0, 1, 0), (0, 0, 1), (1, 0, 0)),         # viewer at +x looking -x; back is to the right
            'left': ((0, -1, 0), (0, 0, 1), (-1, 0, 0))}[name]
def to_view(shape, name):
    r, u, d = view_matrix(name)
    m = App.Matrix(r[0], r[1], r[2], 0, u[0], u[1], u[2], 0, d[0], d[1], d[2], 0, 0, 0, 0, 1)
    s = shape.copy(); s.transformShape(m)
    return s
def uv(p, name):
    """layout point -> view (u, v) in metres"""
    P = fc(p); r, u, _ = view_matrix(name)
    return (r[0] * P.x + r[1] * P.y + r[2] * P.z, u[0] * P.x + u[1] * P.y + u[2] * P.z)

def edges_to_paths(compound):
    out = []
    if compound is None or compound.isNull(): return out
    for e in compound.Edges:
        try: pts = e.discretize(Deflection=0.002) if e.Curve.TypeId != 'Part::GeomLine' else [e.Vertexes[0].Point, e.Vertexes[-1].Point]
        except Exception: pts = [v.Point for v in e.Vertexes]
        if len(pts) >= 2: out.append([(p.x, p.y) for p in pts])
    return out
def project(shapes, name):
    comp = Part.makeCompound([to_view(s, name) for s in shapes])
    r = TechDraw.projectEx(comp, V(0, 0, 1))
    vis = sum((edges_to_paths(r[i]) for i in (0, 1, 3)), [])
    hid = sum((edges_to_paths(r[i]) for i in (5, 8)), [])
    return vis, hid

def section(shapes, name, keep_min, keep_max):
    """Keep only the part of each shape inside the layout box keep_min..keep_max (for sections)."""
    k = box(keep_min, keep_max); out = []
    for s in shapes:
        # cut each solid on its own: a compound of overlapping tubes and spheres can lose pieces in one boolean
        for p in (s.Solids if len(s.Solids) > 1 else [s]):
            try:
                c = p.common(k)
                if not c.isNull() and c.Edges: out.append(c)
            except Exception: pass
    return out

# ---------------------------------------------------------------- SVG sheet helpers
class Sheet:
    W, H = 420, 297
    def __init__(self, num, title, scale_note):
        self.num, self.title, self.scale_note = num, title, scale_note
        self.g = []
    def add(self, s): self.g.append(s)
    def text(self, x, y, s, size=2.6, anchor='start', weight='normal', fill='#111', rot=0, italic=False):
        s = str(s).replace('&', '&amp;').replace('<', '&lt;')
        tr = f' transform="rotate({rot} {x:.2f} {y:.2f})"' if rot else ''
        st = ' font-style="italic"' if italic else ''
        self.add(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" fill="{fill}"{st}{tr}>{s}</text>')
    def svg(self, total):
        tb = self.title_block(total)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.W}mm" height="{self.H}mm" viewBox="0 0 {self.W} {self.H}" '
                f'font-family="DejaVu Sans, Liberation Sans, Arial, sans-serif">'
                f'<rect width="{self.W}" height="{self.H}" fill="#fff"/>'
                f'<rect x="10" y="10" width="{self.W - 20}" height="{self.H - 20}" fill="none" stroke="#111" stroke-width=".5"/>'
                + ''.join(self.g) + tb + '</svg>')
    def title_block(self, total):
        x, y, w, h = self.W - 10 - 175, self.H - 10 - 34, 175, 34
        today = datetime.date.today().isoformat()
        rows = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#fff" stroke="#111" stroke-width=".5"/>',
                f'<line x1="{x}" y1="{y + 12}" x2="{x + w}" y2="{y + 12}" stroke="#111" stroke-width=".3"/>',
                f'<line x1="{x}" y1="{y + 24}" x2="{x + w}" y2="{y + 24}" stroke="#111" stroke-width=".3"/>',
                f'<line x1="{x + 120}" y1="{y + 12}" x2="{x + 120}" y2="{y + h}" stroke="#111" stroke-width=".3"/>']
        t = []
        def tx(xx, yy, s, size=2.5, weight='normal'): t.append(f'<text x="{xx}" y="{yy}" font-size="{size}" font-weight="{weight}">{s}</text>')
        tx(x + 3, y + 5, 'Mushroom farm, Darwin: climate rooms', 2.4)
        tx(x + 3, y + 10.2, self.title, 4, 'bold')
        tx(x + 3, y + 17, f'Scale {self.scale_note} at A3 · dimensions in mm', 2.5)
        tx(x + 3, y + 21.5, f'Drawn from layout.json v{L["version"]} · {today}', 2.3)
        tx(x + 3, y + 29, '* = position assumed, check on site before building', 2.5)
        tx(x + 123, y + 17, 'Sheet', 2.3); tx(x + 123, y + 22, f'{self.num} of {total}', 4, 'bold')
        tx(x + 123, y + 29, 'Not for structural use', 2.2)
        return ''.join(rows + t)

class View:
    """A projected view placed on a sheet. (u,v) metres -> sheet mm."""
    def __init__(self, sheet, name, scale, ox, oy):
        self.s, self.name, self.k, self.ox, self.oy = sheet, name, 1000 / scale, ox, oy
    def P(self, u, v): return (self.ox + u * self.k, self.oy - v * self.k)
    def L(self, p): return self.P(*uv(p, self.name))
    def paths(self, paths, stroke='#111', width=.25, dash=None, opacity=1):
        da = f' stroke-dasharray="{dash}"' if dash else ''
        d = ''.join('M' + 'L'.join(f'{self.P(u, v)[0]:.2f},{self.P(u, v)[1]:.2f}' for u, v in pts) for pts in paths)
        if d: self.s.add(f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{width}"{da} stroke-linecap="round" stroke-linejoin="round" opacity="{opacity}"/>')
    def draw(self, ids, hidden=False, width=.25, stroke='#111', dash=None, sect=None):
        shapes = [ITEM[i]['shape'] for i in ids if i in ITEM]
        if sect: shapes = section(shapes, self.name, *sect)
        if not shapes: return
        vis, hid = project(shapes, self.name)
        self.paths(vis, stroke, width, dash)
        if hidden: self.paths(hid, '#666', .15, '1.2 .8')
    def rect(self, mn, mx, fill='#ddd', stroke='#111', width=.35, hatch=None):
        """filled rectangle from a layout box, projected (for cut walls)"""
        corners = [uv([a, b, c], self.name) for a in (mn[0], mx[0]) for b in (mn[1], mx[1]) for c in (mn[2], mx[2])]
        us = [c[0] for c in corners]; vs = [c[1] for c in corners]
        x0, y0 = self.P(min(us), max(vs)); x1, y1 = self.P(max(us), min(vs))
        f = f'url(#{hatch})' if hatch else fill
        self.s.add(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{x1 - x0:.2f}" height="{y1 - y0:.2f}" fill="{f}" stroke="{stroke}" stroke-width="{width}"/>')
    def label(self, p, s, dx=0, dy=0, size=2.4, anchor='middle', leader=False, fill='#111'):
        x, y = self.L(p)
        if leader:
            self.s.add(f'<path d="M{x:.2f},{y:.2f}L{x + dx:.2f},{y + dy:.2f}" stroke="#444" stroke-width=".18" fill="none"/><circle cx="{x:.2f}" cy="{y:.2f}" r=".45" fill="#444"/>')
            self.s.text(x + dx + (1 if anchor == 'start' else -1 if anchor == 'end' else 0), y + dy + .9, s, size, anchor, fill=fill)
        else:
            self.s.text(x + dx, y + dy, s, size, anchor, fill=fill)
    def dim(self, a, b, off, text=None, axis=None, size=2.4):
        """linear dimension between layout points a and b, offset (mm on sheet) perpendicular"""
        (x1, y1), (x2, y2) = self.L(a), self.L(b)
        if axis is None: axis = 'h' if abs(x2 - x1) >= abs(y2 - y1) else 'v'
        if axis == 'h':
            y = min(y1, y2) - off if off > 0 else max(y1, y2) - off
            ext = [(x1, y1, x1, y), (x2, y2, x2, y)]; line = (x1, y, x2, y)
            mm = abs(uv(b, self.name)[0] - uv(a, self.name)[0]) * 1000
            tx, ty, rot = (x1 + x2) / 2, y - 1, 0
        else:
            x = max(x1, x2) + off if off > 0 else min(x1, x2) + off
            ext = [(x1, y1, x, y1), (x2, y2, x, y2)]; line = (x, y1, x, y2)
            mm = abs(uv(b, self.name)[1] - uv(a, self.name)[1]) * 1000
            tx, ty, rot = x - 1, (y1 + y2) / 2, -90
        g = []
        for (ax, ay, bx, by) in ext:
            # extension line with a small gap at the object
            L_ = math.hypot(bx - ax, by - ay) or 1
            gx, gy = (bx - ax) / L_, (by - ay) / L_
            g.append(f'M{ax + gx:.2f},{ay + gy:.2f}L{bx + gx * 1.5:.2f},{by + gy * 1.5:.2f}')
        lx1, ly1, lx2, ly2 = line
        g.append(f'M{lx1:.2f},{ly1:.2f}L{lx2:.2f},{ly2:.2f}')
        for (px, py) in ((lx1, ly1), (lx2, ly2)):
            g.append(f'M{px - 1:.2f},{py + 1:.2f}L{px + 1:.2f},{py - 1:.2f}')   # architectural tick
        self.s.add(f'<path d="{"".join(g)}" stroke="#1d4f91" stroke-width=".18" fill="none"/>')
        self.s.text(tx, ty, text or f'{mm:.0f}', size, 'middle', fill='#1d4f91', rot=rot)
    def title(self, p_uv, s, sub=None):
        x, y = self.P(*p_uv)
        self.s.text(x, y, s, 3.6, 'start', 'bold')
        self.s.add(f'<line x1="{x}" y1="{y + 1}" x2="{x + len(s) * 2.2}" y2="{y + 1}" stroke="#111" stroke-width=".4"/>')
        if sub: self.s.text(x, y + 4.6, sub, 2.4, fill='#444')
    def arc(self, hinge, r, a0, a1):
        """door swing in plan: hinge layout point, radius m, angles in degrees (sheet space, 0=+x, 90=down)"""
        hx, hy = self.L(hinge); R = r * self.k
        p0 = (hx + R * math.cos(math.radians(a0)), hy + R * math.sin(math.radians(a0)))
        p1 = (hx + R * math.cos(math.radians(a1)), hy + R * math.sin(math.radians(a1)))
        sweep = 1 if a1 > a0 else 0
        self.s.add(f'<path d="M{p0[0]:.2f},{p0[1]:.2f}A{R:.2f},{R:.2f} 0 0 {sweep} {p1[0]:.2f},{p1[1]:.2f}" fill="none" stroke="#555" stroke-width=".18" stroke-dasharray="1 .8"/>'
                   f'<path d="M{hx:.2f},{hy:.2f}L{p1[0]:.2f},{p1[1]:.2f}" stroke="#111" stroke-width=".35"/>')

HATCH = ('<defs><pattern id="brick" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
         '<rect width="2" height="2" fill="#f2d9cf"/><line x1="0" y1="0" x2="0" y2="2" stroke="#a8553a" stroke-width=".35"/></pattern>'
         '<pattern id="panel" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><rect width="1.6" height="1.6" fill="#e8edf2"/>'
         '<circle cx=".8" cy=".8" r=".22" fill="#8c97a3"/></pattern></defs>')

def ids(pred): return [it['id'] for it in items if pred(it)]
PANELS = ids(lambda i: i['kind'] == 'panel')
EQUIP = ids(lambda i: i['kind'] == 'equip')
LINES = ids(lambda i: i['kind'] == 'line')
def star(it_id): return '*' if ITEM.get(it_id, {}).get('assumed') else ''

sheets = []
CUT = 1.2   # plan cut height (m)

# ================================================================ SHEET 1: site plan 1:50
s1 = Sheet(1, 'Site plan', '1:50'); s1.add(HATCH); sheets.append(s1)
BI, BO = S['building']['inside'], S['building']['outside']      # the building, inner and outer faces
(XI0, _, ZI0), (XI1, _, ZI1) = BI['min'], BI['max']
(XO0, _, ZO0), (XO1, _, ZO1) = BO['min'], BO['max']
WALL_BY = {w['id']: w for w in S['walls']}
RD0, RD1 = (WALL_BY['front_roller_lintel'][k][0] for k in ('min', 'max'))      # front roller door
FENCE_Z = S['yard']['max'][2]
mm = lambda a, b: f'{round((b - a) * 1000)}*'
v = View(s1, 'top', 50, 20 + -XO0 * 20 + 6, 20 + 0.5 * 20 + 14)
# cut walls (filled)
for it in items:
    if it['kind'] in ('brick', 'plaster', 'panel') and it['mn'][1] < CUT and it['mx'][1] > CUT:
        v.rect(it['wmin'], it['wmax'], hatch='brick' if it['kind'] == 'brick' else 'panel' if it['kind'] == 'panel' else None, fill='#ece8e0')
below = [i for i in EQUIP + ids(lambda i: i['kind'] in ('fixture', 'stairs')) if ITEM[i]['mn'][1] < CUT]
above = [i for i in EQUIP + LINES if ITEM[i]['mn'][1] >= CUT and i not in ('cable_tray',)]
v.draw(below, width=.22)
v.draw(above, width=.16, stroke='#555', dash='2 1 .5 1')
v.draw(['steel_prop'], width=.25)
for f in S['fences']:
    a, b = f['from'], f['to']
    x1, y1 = v.L([a[0], 0, a[1]]); x2, y2 = v.L([b[0], 0, b[1]])
    s1.add(f'<path d="M{x1:.2f},{y1:.2f}L{x2:.2f},{y2:.2f}" stroke="#2f5d46" stroke-width=".6" stroke-dasharray="4 1.2 .6 1.2"/>')
# door swings
v.arc([2.0, 0, 3.1], .8, 180, 90)       # fruiting door, hinge right, opens out (+z = down)
v.arc([3.7, 0, D + t], .6, 0, 90)         # pre-con door, hinge left
v.arc([-0.7, 0, 3.1], .8, 180, 270)     # lab door (into the room, assumed)
v.arc([-3.6, 0, 4.0], .7, 180, 90)      # bathroom door (assumed)
# roller door openings
for (a, b) in ([[RD0, 0, ZI1 + .1], [RD1, 0, ZI1 + .1]],):
    x1, y1 = v.L(a); x2, _ = v.L(b)
    s1.add(f'<path d="M{x1:.2f},{y1:.2f}L{x2:.2f},{y1:.2f}" stroke="#111" stroke-width=".2" stroke-dasharray="3 1.5"/>')
rz = S['ac_brick_wall_roller_door_z']
x1, y1 = v.L([XI1 + .1, 0, rz[0]]); _, y2 = v.L([XI1 + .1, 0, rz[1]])
s1.add(f'<path d="M{x1:.2f},{y1:.2f}L{x1:.2f},{y2:.2f}" stroke="#111" stroke-width=".2" stroke-dasharray="3 1.5"/>')
# room labels
for p, s, sz in [([1.5, 0, 2.4], 'FRUITING ROOM', 3.2), ([1.5, 0, 2.4], '3000 x 3000 inside, built', 2.2),
                 ([4.15, 0, .65], 'PRE-CON ROOM', 2.6), ([-3.6, 0, 1.7], 'LAB*', 3), ([-1.6, 0, 1.7], 'INCUBATION*', 2.6),
                 ([-3.0, 0, 4.8], 'BATHROOM*', 2.6), ([1.5, 0, 3.85], 'CORRIDOR', 2.6), ([6.2, 0, 2.6], 'CAR BAY', 3),
                 ([1.9, 0, 6.8], 'YARD (outside)*', 3), ([4.8, 0, 4.3], 'STAIRS UP*', 2.2)]:
    dy = 4 if '3000' in s else 0
    v.label(p, s, dy=dy, size=sz)
v.label([1.0, 0, ZI1 + .1], 'Roller door', dy=-3, size=2.2)
v.label([XI1, 0, (rz[0] + rz[1]) / 2], 'Car roller door*', dx=-3, size=2.2, anchor='end')
v.label([8.87, 0, .1], 'Cooling unit (2 m up)', dx=5, dy=-4, size=2.2, anchor='start', leader=True)
v.label([-3.55, 0, .1], 'Flow hood*', dx=0, dy=6, size=2.0, leader=True)
v.label([6.85, 0, .32], 'Bench*', dx=0, dy=7, size=2.0, leader=True)
v.label([-3.65, 0, 6.5], 'Pasteurisation*', dy=7, size=2.0)
v.label([3.2, 0, 2.0], 'prop', dx=4, dy=1, size=1.9, anchor='start')
v.label([1.0, 0, -0.45], 'Boundary fence (neighbour)*', dy=-1.5, size=2.2)
v.label([1.9, 0, FENCE_Z], 'Front boundary fence*', dy=4, size=2.2)
v.label([3.3, 0, 3.9], 'Exhaust duct, high (B1). Pillar may be here:', dx=6, dy=26, size=2.0, anchor='start', leader=True)
v.label([3.3, 0, 3.9], 'measure before coring*', dx=6, dy=29, size=2.0, anchor='start')
v.draw(['compressed_air'], width=.2, stroke='#b8860b', dash='1.2 .8')
v.label([2.65, 0, 5.12], 'Fog compressor in vented box (AKIMist option)*', dx=-4, dy=9, size=2.0, anchor='end', leader=True)
v.label([5.6, 0, 4.5], 'Existing board (under stairs)*', dx=8, dy=-6, size=1.9, anchor='start', leader=True)
v.label([3.42, 0, 1.38], 'Farm sub-board*', dx=-6, dy=10, size=1.9, anchor='end', leader=True)
v.label([3.18, 0, 3.6], 'Air line, high (AKIMist)*', dx=-3, dy=-1, size=1.9, anchor='end', leader=True)
# dimensions
v.dim([XI0, 0, ZI0], [XI1, 0, ZI0], 9, axis='h', text=mm(XI0, XI1) + ' inside (2022 plan)')
v.dim([-0.1, 0, -0.1], [3.1, 0, -0.1], 4, axis='h')
v.dim([3.1, 0, -0.1], [5.2, 0, -0.1], 4, axis='h')
v.dim([XI1, 0, ZI0], [XI1, 0, ZI1], 22, axis='v', text=mm(ZI0, ZI1) + ' inside (2022 plan)')
v.dim([0.95, 0, 0], [0.95, 0, 3.0], 0.01, axis='v', text='3000')
v.dim([2.9, 0, 3.1], [2.9, 0, ZI1], 0.01, axis='v', text=mm(3.1, ZI1))
v.dim([-0.8, 0, 3.1], [-0.8, 0, 4.0], 0.01, axis='v', text='900*')
v.dim([-2.0, 0, 4.1], [-2.0, 0, 5.4], 0.01, axis='v', text='1300*')
v.dim([XI0, 0, 5.4], [-1.5, 0, 5.4], 3, axis='h', text=mm(XI0, -1.5))
v.dim([XO1, 0, rz[0]], [XO1, 0, rz[1]], 30, axis='v', text=mm(*rz))
v.dim([XO0, 0, ZO1], [XO0, 0, FENCE_Z], -8, axis='v', text='~' + mm(ZO1, FENCE_Z))
v.dim([RD0, 0, ZO1], [RD1, 0, ZO1], -5, axis='h', text=mm(RD0, RD1))
# notes
nx, ny = 326, 158
notes = ['Plan cut at 1.2 m. Solid: below the cut.', 'Chain-dotted: overhead (sock, ducts, pipes,', '  evaporator, cooling unit).',
         'Hatched red: brick. Dotted grey: insulated', '  panel rooms. Plain: internal walls.', '',
         'Confirmed on site: fruiting room 3.0 x 3.0 m', '  inside, 1.95 m high; pre-con room 2.0 x', '  1.2 x 2.0 m (to build); 20 cm to the',
         '  mezzanine joists; 30 cm gap to the', '  neighbour; cooling unit 2 m up.', '',
         'Everything marked * is from the owner\'s', '  description or 2022 plan. Measure:', '  - fruiting room front to roller door',
         '  - back wall to neighbour fence', '  - building inside length and width', '  - both roller door widths', '  - the wall at the bathroom', '',
         'Mezzanine steel joists and the stair', 'opening are not drawn.']
for i, n_ in enumerate(notes): s1.text(nx, ny + i * 4.2, n_, 2.5)
v.title((XI0, 1.2), 'SITE PLAN', 'Garage, lab, rooms and yard')

# ================================================================ SHEET 2: pre-con room 1:20
s2 = Sheet(2, 'Pre-con room: plan, elevations, section', '1:20'); s2.add(HATCH); sheets.append(s2)
PRE_IDS = [i['id'] for i in items if i['kind'] == 'equip' and 3.0 <= (i['mn'][0] + i['mx'][0]) / 2 <= 5.5 and i['mn'][2] < 1.5 and i['id'] not in ('outdoor_unit',)]
PRE_LINES = ['supply_duct', 'mains_water', 'fog_supply', 'condensate', 'copper_pipes', 'tray_drain']
# --- plan
vp = View(s2, 'top', 20, -110, 50)
vp.rect([3.0, 0, -0.1], [3.1, 2, D + t], hatch='panel')
for i in ('pre_wall_0', 'pre_wall_1', 'pre_wall_3', 'pre_wall_4'): vp.rect(ITEM[i]['wmin'], ITEM[i]['wmax'], hatch='panel')
vp.rect([2.9, 0, -0.1], [3.0, 2, D + t], hatch='panel')   # fruiting side of the shared wall (context)
vp.draw([i for i in PRE_IDS if ITEM[i]['mn'][1] < CUT] + ['intake_duct'], width=.25)
vp.draw([i for i in PRE_IDS if ITEM[i]['mn'][1] >= CUT] + ['supply_duct', 'recirc_intake'], width=.18, stroke='#555', dash='2 1 .5 1')
vp.arc([3.7, 0, D + t], .6, 0, 90)
vp.dim([3.1, 0, -.1], [5.1, 0, -.1], 6, axis='h'); vp.dim([3.0, 0, -.1], [5.2, 0, -.1], 12, axis='h', text='2200 outside')
vp.dim([5.55, 0, 0], [5.55, 0, D], 5.5, axis='v'); vp.dim([3.1, 0, D + t], [3.7, 0, D + t], -14, axis='h'); vp.dim([3.7, 0, D + t], [4.3, 0, D + t], -14, axis='h')
vp.label([4.95, 0, .6], 'Split indoor unit above', dx=-23, dy=8, size=2.1, leader=True)
vp.label([3.38, 0, .3], 'Tank, auto-fill (P7)*', dx=6, dy=-3, size=2.1, leader=True, anchor='start')
vp.label([5.425, 0, .95], 'Shed side: filter box', dx=-6, dy=28, size=2.0, leader=True, anchor='start')
vp.label([5.425, 0, .95], 'low, fan + flap above*', dx=-6, dy=31, size=2.0, anchor='start')
vp.label([4.5, 0, .05], 'Probe + CoolBot sensor*', dx=-2, dy=17, size=2.0, leader=True, anchor='end')
vp.label([3.82, 0, .1], 'Filter + UV on back wall*', dx=10, dy=3, size=2.0, leader=True, anchor='start')
vp.label([4.7, 0, 1.375], 'Controller outside', dx=10, dy=9, size=2.1, leader=True, anchor='start')
vp.label([2.95, 0, .5], 'Fruiting room', dx=-4, dy=0, size=2.1, anchor='end')
vp.title((2.9, 0.55), 'PLAN', 'cut at 1.2 m')
# --- front elevation (from the car bay side)
ve = View(s2, 'front', 20, 25, 135)
ve.draw(['pre_wall_3', 'pre_wall_4', 'pre_wall_5', 'pre_wall_2', 'pre_wall_1', 'precon_door', 'controller', 'beacon', 'farm_subboard', 'intake_grille', 'intake_filter', 'supply_fan', 'fresh_air_damper', 'intake_duct'], width=.25)
ve.draw(['copper_pipes', 'condensate'], sect=([5.0, 0, -0.5], [5.45, 2.4, 1.5]), width=.2)
ve.draw(['fruit_wall_2'], width=.15, stroke='#777')
ve.dim([3.1, 0, D + t], [5.2, 0, D + t], -8, axis='h', text='2100'); ve.dim([5.2, 0, D + t], [5.2, 2.1, D + t], 21.5, axis='v')
ve.dim([3.7, 0, D + t], [3.7, 1.7, D + t], -6, axis='v'); ve.dim([3.7, 1.7, D + t], [4.3, 1.7, D + t], 5, axis='h')
ve.dim([4.9, 0, D + t], [4.9, 1.2, D + t], 8, axis='v', text='1200 to controller base*')
ve.label([4.7, 1.4, 1.375], 'Arduino Opta (IP66)*', dx=0, dy=16, size=2.1, leader=True)
ve.label([4.7, 1.75, 1.375], 'Alarm relay / Wi-Fi input*', dx=0, dy=-8, size=2.0, leader=True)
ve.label([4.0, .9, 1.375], 'Door*', size=2.2)
ve.label([3.42, 1.45, 1.38], 'Farm sub-board*', dx=-10, dy=-16, size=2.1, leader=True, anchor='end')
ve.label([5.425, .45, 1.385], 'Air in at this end*', dx=0, dy=19, size=2.0, leader=True)
ve.title((3.0, 2.4), 'FRONT ELEVATION', 'from the car bay')
# --- section A-A along the length, through the middle, looking back
vs = View(s2, 'front', 20, -85, 262)
sect = ([2.3, -0.01, -0.2], [5.6, 2.3, 1.1])     # deep enough to keep P4 and the inside elbow (z 0.98)
for i in ('pre_wall_2',): vs.rect([3.1, 2.0, -0.1], [5.2, 2.1, 0.6], hatch='panel')
vs.rect([5.1, 0, -0.1], [5.2, 2.1, .6], hatch='panel'); vs.rect([3.0, 0, -0.1], [3.1, 2.05, .6], hatch='panel')
vs.rect([2.3, 1.95, -0.1], [3.0, 2.05, .6], hatch='panel')
vs.draw(PRE_IDS + ['recirc_intake', 'recirc_fan', 'pre_wall_0'], sect=sect, width=.25)
vs.draw(['intake_duct', 'supply_duct', 'recirc_to_sock', 'mains_water', 'fog_supply', 'akimist_water', 'copper_pipes', 'condensate', 'tray_drain'], sect=sect, width=.18, stroke='#1d4f91')
vs.draw(['compressed_air', 'akimist_feed'], sect=sect, width=.16, stroke='#b8860b', dash='1.2 .8')
vs.dim([3.1, 0, .5], [3.1, 2.0, .5], 49, axis='v')
vs.dim([5.1, 1.56, .5], [5.1, 1.88, .5], 10, axis='v', text='320*')
for p, s_, dx, dy in [([4.95, 1.72, .6], 'Split indoor unit + CoolBot (fan on high)*', -2, -10.5), ([3.27, 1.75, .35], 'Backdraft flap + inlet grille (P1)', -8, -18),
                      ([2.89, 1.75, .35], 'Open gap 125, then recirc. intake', -6, 10), ([3.38, .6, .3], '100 L tank, float valve auto-fill*', 6, 8), ([3.2, .22, .3], 'Drip tray on 200 stand; drains to P9*', 4, 14),
                      ([3.25, 1.1, .3], 'Water feed pump, fog valve above*', 10, -6), ([5.1, 1.2, .98], 'Fresh air in (P4); fan + filter outside*', -8, -14), ([4.875, 1.39, .98], 'Upturned elbow, insulated, under split*', -4, 4),
                      ([5.425, 1.2, .422], 'Fan + flap, level*', 6, 6), ([5.08, 1.55, .15], 'Copper + condensate out (P5)*', 12, 8)]:
    vs.label(p, s_, dx=dx, dy=dy, size=2.0, leader=True, anchor='start' if dx >= 0 else 'end')
x0, y0 = vs.L([3.1, 1.75, .5]); s2.text(x0 - 8, y0 + 14, 'Duct through shared wall: 150 mm, at 1750', 2.0, 'end', fill='#1d4f91')
vs.title((2.3, 2.38), 'SECTION A-A', 'along the length, looking back')
# --- end elevation (far end, from the cooling-unit side)
vr = View(s2, 'right', 20, 378, 135)
vr.draw(['pre_wall_1', 'pre_wall_0', 'pre_wall_3', 'pre_wall_2', 'intake_grille', 'intake_filter', 'supply_fan', 'fresh_air_damper', 'intake_duct', 'copper_pipes', 'condensate'], sect=([5.05, -0.1, -0.25], [6.0, 2.3, 1.5]), width=.25)
vr.dim([5.2, 0, -0.1], [5.2, 0, D + t], -8, axis='h', text='1400 outside')
vr.dim([5.2, 0, .95], [5.2, 1.2, .95], 14, axis='v', text='1200*')
vr.label([5.425, 1.2, .422], 'Fan + flap, level*', dx=-4, dy=-12, size=2.0, leader=True, anchor='end')
vr.title((-1.15, 2.4), 'END ELEVATION', 'far end, from the bench side')
# --- penetration schedule
# sizes and positions of the panel holes come from tools/wall_holes.py; * = assumed, to be marked on site
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import wall_holes
WH = {h[1]: (w, h) for w in wall_holes.WALLS for h in w[6] if h[0] == 'hole'}
def hole(no, wall, purpose, size, star='*', approx='', away=None):
    """One schedule row. away: text after the distance, measured from the left edge of the wall as drawn, or from the right edge ('right:...')."""
    w, h = WH[no]
    if away: d, away = (w[2] - h[2], away[6:]) if away.startswith('right:') else (h[2], away)
    return (no, wall, purpose + (f' ({d} {away})' if away else ''), f'{h[4]} {size}', f'{approx}{h[3]}{star}')
F1_IN = WH['F1'][1][2] - round(t * 1000)      # F1 is drawn from the outside corner, the schedule measures inside
rows = [('No.', 'Wall', 'Purpose (horizontal position)', 'Size', 'Height (centre)'),
        hole('P1', 'Shared wall', 'Supply outlet, 150 tube sealed in', 'dia', '', away='right:from back'),
        hole('P2', 'Shared wall', 'Fog line: HP, or AKIMist air + water', 'dia', away='right:from back'),
        hole('P3a', 'Shared wall', 'Control cables, low voltage', 'conduit', away='right:from back'),
        hole('P3b', 'Shared wall', '240 V to fruiting room', 'conduit', away='right:from back'),
        hole('P4', 'Far end', 'Fresh air in from fan', 'dia', away='from back, inside'),
        hole('P5', 'Far end', 'Split pipes, cable, drain (installer marks)', 'dia', approx='~'),
        hole('P7', 'Back wall', 'Mains water to tank', 'dia', away='from shared wall'),
        hole('P8a', 'Front wall', 'Control cables to controller', 'conduit', away='from shared wall'),
        hole('P8b', 'Front wall', '240 V from controller box', 'conduit', away='from shared wall'),
        hole('P9', 'Far end', 'Drip-tray drain + tank overflow', 'dia', away='right:from front'),
        hole('P10', 'Front wall', 'Compressed air in, AKIMist only', 'dia', away='from shared wall'),
        ('F1', 'Fruiting R wall', f'Exhaust duct ({F1_IN} from front, inside)', f"{WH['F1'][1][4]} dia", f"{WH['F1'][1][3]}*"),
        ('B1', 'Front brick', 'Exhaust outlet, 125 sleeve. Position not settled', '130-135 dia', '~2100*'),
        ('B2', 'Brick at unit', 'Split pipes + cable (installer)', '70 dia', '~2200*'),
        ('B3', 'Brick at unit', 'Split condensate drain, trap (installer)', '32 dia', '~1350*'),
        ('B4', 'Front brick', 'Compressed air, AKIMist only (set with B1)', '25 dia', '~2250*')]
tx, ty = 216, 151
s2.text(tx, ty - 4, 'HOLE SCHEDULE (all walls)', 3.2, weight='bold')
cw = [10, 24, 72, 20, 22]
for r_, row in enumerate(rows):
    xx = tx
    for c_, cell in enumerate(row):
        s2.text(xx + 1, ty + 3.4 + r_ * 4.4, cell, 2.1, weight='bold' if r_ == 0 else 'normal'); xx += cw[c_]
    s2.add(f'<line x1="{tx}" y1="{ty + 4.6 + r_ * 4.4:.1f}" x2="{tx + sum(cw)}" y2="{ty + 4.6 + r_ * 4.4:.1f}" stroke="#999" stroke-width=".15"/>')
s2.text(tx, ty + 3.4 + len(rows) * 4.4 + 2, 'Seal every hole airtight (cold room in humid air). Heights from finished floor. Wall diagrams: wall_holes.svg.', 2.2, fill='#444')
ny2 = ty + 3.4 + len(rows) * 4.4 + 7
s2.text(tx, ny2, 'Internal: 2000 L x 1200 D x 2000 H = 4.8 m3. 100 mm PIR (or 150 EPS) panels.', 2.3)
s2.text(tx, ny2 + 4.2, 'Door ~600 x 1700, opens out, hinged left (clears the controller). Switch UI07.', 2.3)
s2.text(tx, ny2 + 8.4, 'No floor drain. Condensate: falls >= 1:50, trap, own brick hole B3.', 2.3)
s2.text(tx, ny2 + 12.6, 'Floor sealed + coved ~100 up the walls, lip at door. Leak float in its own small tray under the split.', 2.3)

# ================================================================ SHEET 3: fruiting room 1:20
s3 = Sheet(3, 'Fruiting room: plan and section', '1:20'); s3.add(HATCH); sheets.append(s3)
FR_IDS = [i['id'] for i in items if i['kind'] == 'equip' and -0.2 <= (i['mn'][0] + i['mx'][0]) / 2 <= 3.05 and (i['mn'][2] + i['mx'][2]) / 2 <= 3.2 and i['id'] not in ('incubation_racks',)]
vf = View(s3, 'top', 20, 35, 50)
for i in ('fruit_wall_0', 'fruit_wall_1', 'fruit_wall_2', 'fruit_wall_4', 'fruit_wall_5'): vf.rect(ITEM[i]['wmin'], ITEM[i]['wmax'], hatch='panel')
vf.draw([i for i in FR_IDS if ITEM[i]['mn'][1] < CUT], width=.25)
vf.draw(['exhaust_duct'], sect=([2.5, -0.1, 2.0], [3.6, 2.4, 3.6]), width=.2, stroke='#555', dash='2 1 .5 1')
vf.draw([i for i in FR_IDS if ITEM[i]['mn'][1] >= CUT] + ['recirc_to_sock', 'akimist_water', 'supply_duct', 'akimist_feed'], width=.16, stroke='#555', dash='2 1 .5 1')
vf.arc([2.0, 0, 3.1], .8, 180, 90)
vf.dim([0, 0, 0], [3, 0, 0], 8, axis='h'); vf.dim([3, 0, 0], [3, 0, 3], 26, axis='v')
vf.dim([0, 0, 3.1], [1.2, 0, 3.1], -22, axis='h'); vf.dim([1.2, 0, 3.1], [2.0, 0, 3.1], -22, axis='h')
vf.dim([0.05, 0, 0.1], [0.05, 0, 1.9], -12, axis='v', text='1800 racks')
vf.dim([0.9, 0, 1.0], [2.1, 0, 1.0], -1, axis='h', text='1200 aisle*')
vf.label([1.5, 0, 2.0], 'Air sock above aisle (dia 200)*', dy=0, size=2.1)
vf.label([2.98, 0, 2.75], 'Exhaust grille, low (riser in corner)*', dx=10, dy=6, size=2.1, leader=True, anchor='start')
vf.label([2.89, 0, .35], 'Open gap, recirc. intake + fan*', dx=10, dy=-8, size=2.1, leader=True, anchor='start')
vf.label([1.3, 0, 1.5], 'Floor drain', dx=-14, dy=10, size=2.1, leader=True, anchor='end')
vf.label([.45, 0, 2.3], '2 racks*', size=2.2); vf.label([2.5, 0, 2.5], '2 racks*', size=2.2)
vf.label([1.85, 0, 1.5], 'Fog unit, 2 nozzles*', dx=-3, dy=8, size=2.0, leader=True, anchor='end')
vf.dim([2.3, 0, 0], [2.3, 0, 0.5], 0.01, axis='v', text='500')
vf.label([1.6, 0, 3.1], 'Door 800*', dy=9, size=2.1)
vf.title((-0.1, 0.55), 'PLAN', 'cut at 1.2 m; chain-dotted = overhead')
# section B-B: cut at x = 2.0, looking at the right wall (towards +x)
vb = View(s3, 'left', 20, 235, 175)
sectB = ([1.95, -0.01, -0.2], [3.2, 2.3, 3.2])
vb.rect([3.0, 0, -0.1], [3.1, 2.05, 3.1], fill='none', stroke='#999', width=.15)
vb.rect([1.95, 1.95, -0.1], [3.1, 2.05, 3.1], hatch='panel'); vb.rect([1.95, 0, -0.1], [3.1, 2.05, 0], hatch='panel'); vb.rect([1.95, 0, 3.0], [3.1, 2.05, 3.1], hatch='panel')
vb.draw([i for i in FR_IDS if i not in ('fruiting_drain',)] + ['fruit_wall_2'], sect=sectB, width=.25)
vb.draw(['exhaust_duct', 'supply_duct', 'recirc_to_sock', 'akimist_water'], sect=sectB, width=.2, stroke='#1d4f91')
vb.draw(['sock'], width=.2, stroke='#777', dash='2 1')
vb.dim([3, 0, 3.0], [3, 1.95, 3.0], 10, axis='v'); vb.dim([3, 0, 0], [3, 0, 3], -10, axis='h')
vb.dim([3, 0, 2.75], [3, .2, 2.75], 22, axis='v', text='200*'); vb.dim([3, 1.6, 0.5], [3, 1.6, 2.3], 6, axis='h', text='1800')
vb.label([2.98, 1.3, .64], 'Fog air + water*', dx=4, dy=5, size=1.9, leader=True, anchor='start')
vb.dim([3, 0, .5], [3, 1.65, .5], -34, axis='v', text='1650 rack*')
vb.label([2.9, 1.0, 2.75], 'Exhaust riser inside the room*', dx=8, dy=-14, size=2.0, leader=True, anchor='start')
vb.label([2.98, .2, 2.75], 'Exhaust grille near floor', dx=-10, dy=-6, size=2.0, leader=True, anchor='end')
vb.label([3.1, 1.75, 2.75], 'Out through the wall at 1750, then up to 2100 and to the front wall', dx=0, dy=-26, size=2.0)
vb.label([2.83, 1.75, .35], 'Cold air in (P1), open gap to recirc. intake', dx=6, dy=-18, size=2.0, leader=True, anchor='start')
vb.title((-0.1, 2.75), 'SECTION B-B', 'looking at the right-hand wall (shared with the pre-con room)')
nts = ['Air: sock at the ceiling blows gently (0.1-0.3 m/s) across the racks;', 'the exhaust takes air from near the floor (CO2 is heavier), so air',
       'moves top to bottom. The recirculation fan draws room air in through the open gap at P1.', 'Fog: one AKIMist unit with 2 nozzles near the middle of the room, spraying to the back and front*.', 'Wiring inside the room: only the room sensor, recirculation fan and lights (via P3a/P3b).',
       'Room sensor (CO2/temp/RH) hung in the aisle at bag height.', 'Racks on wheels. Right pair 500 from the back wall: nothing under the cold-air gap.']
for i, n_ in enumerate(nts): s3.text(232, 222 + i * 4.3, n_, 2.4)

# ================================================================ SHEET 4: services and cooling-unit wall 1:50
s4 = Sheet(4, 'Services routes and cooling-unit wall', '1:50'); s4.add(HATCH); sheets.append(s4)
vw = View(s4, 'right', 50, 152.6, 110)
for i in ('cooling_wall_a', 'cooling_wall_b'): vw.rect(WALL_BY[i]['min'], WALL_BY[i]['max'], hatch='brick')
vw.draw(['outdoor_unit', 'copper_pipes', 'condensate'], sect=([XI1 + .1, -0.1, -0.6], [XO1 + .8, 3, 6]), width=.25)
vw.dim([XO1, 0, ZO0], [XO1, 2.0, ZO0], 14, axis='v', text='2000 to base')
vw.dim([XO1, 0, rz[0]], [XO1, 0, rz[1]], -8, axis='h', text=mm(*rz))
vw.dim([XO1, 0, ZO0], [XO1, 0, ZO1], -16, axis='h', text=mm(ZO0, ZO1))
vw.label([8.87, 2.3, .1], 'Cooling outdoor unit on bracket', dx=14, dy=-12, size=2.2, leader=True, anchor='start')
vw.label([8.77, 1.0, -0.18], 'Condensate out through B3 (trap) to drain*', dx=-6, dy=14, size=2.2, leader=True, anchor='end')
vw.label([XO1, 1.2, sum(rz) / 2], 'Car roller door, about 5 m high*', size=2.6)
vw.title((-ZO1, 3.4), 'COOLING-UNIT WALL', 'outside elevation (from the driveway)')
# long section of services along the back, looking back
vl = View(s4, 'front', 50, 40 + -XO0 * 20, 240)
vl.draw(['fruit_wall_1', 'pre_wall_0', 'lab_back_wall', 'cooling_wall_a', 'copper_pipes', 'condensate', 'outdoor_unit', 'garage_bench', 'evaporator'], width=.22)
x1, y1 = vl.L([XI0, 2.3, 0]); x2, _ = vl.L([S['mezzanine_soffit']['max'][0], 2.3, 0])
s4.add(f'<path d="M{x1:.2f},{y1:.2f}L{x2:.2f},{y1:.2f}" stroke="#555" stroke-width=".25" stroke-dasharray="4 1.5"/>')
s4.text(x1 + 1, y1 - 1.2, 'Underside of mezzanine joists, about 2300*', 2.2, fill='#555')
vl.label([-2.6, 1.2, 0], 'Lab back brick wall', size=2.4)
vl.label([1.5, 1.0, 0], 'Fruiting room', size=2.4)
vl.label([4.15, .6, 0], 'Pre-con', size=2.4)
vl.dim([5.2, 0, 0], [XI1, 0, 0], -8, axis='h', text=mm(5.2, XI1) + ' to the wall')
vl.dim([5.2, 0, 0], [5.2, 2.2, 0], -4, axis='v'); vl.dim([3.1, 2.1, 0], [3.1, 2.3, 0], -10, axis='v', text='200 to joists')
vl.label([6.6, 2.2, -0.18], 'Copper at ~2200; condensate falls from ~1500 to B3', dx=0, dy=-8, size=2.2)
vl.label([6.85, .9, .3], 'Bench*', size=2.2, dy=3)
vl.title((XI0, 3.3), 'BACK ELEVATION, SERVICES', 'looking at the back (neighbour side)')
# run lengths
def run_len(pts): return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
LN = {l['id']: l for l in L['lines']}
tab = [('Run', 'Approx. length', 'Notes'),
       ('Copper pair, evaporator to outdoor unit', f"{run_len(LN['copper_pipes']['points']):.1f} m", 'check unit min/max line length'),
       ('Condensate, evaporator to outside', f"{run_len(LN['condensate']['points']):.1f} m", 'fall >= 1:50, trap, own hole B3'),
       ('Exhaust duct, grille to front wall', f"{run_len(LN['exhaust_duct']['points']):.1f} m", '150 dia, 125 through brick (B1); fan + flap inside'),
       ('Supply duct through shared wall', f"{run_len(LN['supply_duct']['points']):.1f} m", '150 dia insulated'),
       ('Fog water tube, feed pump to unit', f"{run_len(LN['akimist_water']['points']):.1f} m", 'low pressure, through P2'),
       ('Compressed air for the fog', f"{run_len(LN['compressed_air']['points']) + run_len(LN['akimist_feed']['points']):.1f} m", '10 mm, compressor outside, B4, P10, P2'),
       ('Fresh air intake (whole run)', f"{run_len(LN['intake_duct']['points']):.1f} m", 'filter box, riser, fan + flap level, P4, elbow inside')]
tx, ty = 250, 40
s4.text(tx, ty - 4, 'SERVICE RUNS', 3.2, weight='bold')
for r_, row in enumerate(tab):
    for c_, cell in enumerate(row): s4.text(tx + [0, 62, 82][c_], ty + 3.6 + r_ * 5.5, cell, 2.2, weight='bold' if r_ == 0 else 'normal')
    s4.add(f'<line x1="{tx}" y1="{ty + 5.2 + r_ * 5.5:.1f}" x2="{tx + 150}" y2="{ty + 5.2 + r_ * 5.5:.1f}" stroke="#999" stroke-width=".15"/>')

# ---------------------------------------------------------------- write
total = len(sheets)
html = ['<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Farm drawings</title>'
        '<meta name="claude:search" content="Four A3 technical drawing sheets for a small mushroom farm: a dimensioned site plan of the garage, lab, fruiting room, pre-conditioning room and yard; plan, elevations, section and penetration schedule of the pre-con room; plan and section of the fruiting room with racks, air sock and exhaust; and the services routes and cooling-unit wall. Black line drawings with blue dimensions and a title block, like architectural or builder drawings.">'
        '<style>@page{size:420mm 297mm;margin:0}body{margin:0;background:#888}svg{display:block;width:100%;height:auto;max-width:1600px;margin:0 auto 12px;background:#fff;page-break-after:always}@media print{body{background:#fff}svg{width:420mm;height:297mm;margin:0}}</style></head><body>']
for sh in sheets:
    svg = sh.svg(total)
    open(os.path.join(OUT, f'sheet_{sh.num}.svg'), 'w', encoding='utf-8').write(svg)
    html.append(svg)
html.append('</body></html>')
open(os.path.join(OUT, 'drawings.html'), 'w', encoding='utf-8').write(''.join(html))
print('wrote', total, 'sheets and farm_model.FCStd to', OUT)
