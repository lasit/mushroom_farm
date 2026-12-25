// 3D model of the pre-con room + fruiting room, built from layout.json and driven by climate_sim.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const $ = id => document.getElementById(id);
const Sim = window.ClimateSim;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const rnd = (a, b) => a + Math.random() * (b - a);
const f1 = x => x.toFixed(1);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let L;
try {
  const r = await fetch('layout.json');
  L = await r.json();
} catch (e) {
  $('loading').textContent = 'Could not load layout.json.';
  throw e;
}

/* ---------- renderer, camera, lights ---------- */
const stage = $('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x1b1f24);
stage.prepend(renderer.domElement);
$('loading').remove();
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x1b1f24, 22, 40);
const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 1.2; controls.maxDistance = 24;
scene.add(new THREE.HemisphereLight(0xffffff, 0x3a3328, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-4, 9, 7); scene.add(sun);
const fill = new THREE.DirectionalLight(0xbfd4ff, 0.5); fill.position.set(8, 4, -6); scene.add(fill);

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
const ro = new ResizeObserver(resize); ro.observe(stage);

/* ---------- materials ---------- */
const P = L.palette;
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .7, metalness: .05, ...o });
const M = {
  panel: () => mat(0xeef0f2, { transparent: true }),
  brick: () => mat(0xa8553a, { transparent: true, roughness: .95 }),
  floor: mat(0xbdbab4, { roughness: .95 }),
  outside: mat(0x8f8a82, { roughness: 1 }),
  duct: mat(P.duct, { transparent: true, opacity: .5, depthWrite: false }), sock: mat(P.sock, { roughness: 1 }),
  metal: mat(0xc9ced6, { metalness: .4, roughness: .45 }),
  dark: mat(0x3a424d), copper: mat(P.copper, { metalness: .6, roughness: .35 }),
  water: mat(0x2f6fb8), drain: mat(0x7a8796), cable: mat(0x222831),
  steel: mat(0x5a6470, { metalness: .5, roughness: .5, transparent: true }),
  rack: mat(0xb9c0c8, { metalness: .5, roughness: .4 }),
  bag: mat(0xe9e4d8, { roughness: .8 }),
  door: () => mat(0xf4f5f6, { transparent: true })
};
const edgeMat = new THREE.LineBasicMaterial({ color: 0x2a3038, transparent: true, opacity: .55 });

/* ---------- registry for picking, labels, fading ---------- */
const pickables = [];   // meshes with userData.info
const labels = [];      // {pos, text, assumed}
const fadeWalls = [];   // {mesh, n, c, base}
const assumedBoxes = [];
function info(obj, data) { obj.traverse(o => { if (o.isMesh) { o.userData.info = data; pickables.push(o); } }); }

function boxMesh(min, max, material) {
  const s = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const m = new THREE.Mesh(new THREE.BoxGeometry(...s), material);
  m.position.set(min[0] + s[0] / 2, min[1] + s[1] / 2, min[2] + s[2] / 2);
  return m;
}
function wall(min, max, n, material, data) {
  const m = boxMesh(min, max, material);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edgeMat); m.add(e);
  scene.add(m);
  fadeWalls.push({ mesh: m, n: new THREE.Vector3(...n), c: m.position.clone(), base: material.opacity ?? 1 });
  if (data) info(m, data);
  return m;
}

/* ---------- ground ---------- */
{
  for (const B of [L.structure.building.inside, L.structure.bathroom]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(B.max[0] - B.min[0], B.max[2] - B.min[2]), M.floor);
    g.rotation.x = -Math.PI / 2; g.position.set((B.min[0] + B.max[0]) / 2, B === L.structure.bathroom ? .002 : 0, (B.min[2] + B.max[2]) / 2); scene.add(g);
  }
  const o = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), M.outside);
  o.rotation.x = -Math.PI / 2; o.position.set(2, -0.005, 2); scene.add(o);
  // yard + boundary fences
  const y = L.structure.yard;
  const yd = boxMesh([y.min[0], -.003, y.min[2]], [y.max[0], .001, y.max[2]], mat(0xa9a49b, { roughness: 1 })); scene.add(yd);
  const fenceM = mat(0x3f5a4a, { transparent: true, opacity: .9, side: THREE.DoubleSide }), postM = mat(0x2b3530);
  for (const f of L.structure.fences) {
    const a = new THREE.Vector3(f.from[0], 0, f.from[1]), b = new THREE.Vector3(f.to[0], 0, f.to[1]), len = a.distanceTo(b), h = f.height;
    const g = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(len, h), fenceM);
    panel.position.copy(a.clone().add(b).multiplyScalar(.5)).setY(h / 2); panel.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); g.add(panel);
    const n = Math.max(1, Math.round(len / 2.4));
    for (let i = 0; i <= n; i++) { const pt = a.clone().lerp(b, i / n); g.add(boxMesh([pt.x - .04, 0, pt.z - .04], [pt.x + .04, h + .05, pt.z + .04], postM)); }
    g.add(boxMesh([Math.min(a.x, b.x) - .02, h, Math.min(a.z, b.z) - .02], [Math.max(a.x, b.x) + .02, h + .04, Math.max(a.z, b.z) + .02], mat(0xffb44c)));
    scene.add(g); info(g, { label: f.label, notes: f.notes || '', assumed: f.assumed });
    fadeWalls.push({ mesh: panel, n: new THREE.Vector3(-(b.z - a.z), 0, b.x - a.x).normalize().multiplyScalar(f.id === 'fence_back' ? -1 : f.id === 'fence_left' ? 1 : 1), c: panel.position.clone(), base: .9 });
    labels.push({ pos: a.clone().lerp(b, .5).setY(h + .3), text: f.label });
  }
}

/* ---------- brick walls (with roller door openings) ---------- */
{
  const S = L.structure;
  for (const w of S.walls) {
    const m = w.material === 'brick' ? M.brick() : mat(0xe6e2da, { transparent: true });
    wall(w.min, w.max, w.normal, m, { label: w.label, notes: w.notes, assumed: w.assumed });
  }
  for (const f of S.fixtures) {
    const m = boxMesh(f.min, f.max, mat(f.id === 'shower' ? 0x9cc3e6 : 0xf7f7f5)); scene.add(m);
    info(m, { label: f.label, notes: f.notes, assumed: f.assumed });
    labels.push({ pos: m.position.clone().add(new THREE.Vector3(0, .35, 0)), text: f.label, assumed: f.assumed });
  }
  { const b = S.bathroom; labels.push({ pos: new THREE.Vector3((b.min[0] + b.max[0]) / 2, 1.3, 5.3), text: 'Bathroom' }); }
  labels.push({ pos: new THREE.Vector3(-1.1, 2.15, 3.05), text: 'Lab door' }, { pos: new THREE.Vector3(1, .1, 3.9), text: 'Corridor' }, { pos: new THREE.Vector3(1, .1, 4.4), text: 'Roller door' }, { pos: new THREE.Vector3(8.3, .1, 2.2), text: 'Car roller door' });
  // lab + incubation outline
  const lab = boxMesh([S.lab.interior.min[0] + .1, 0, -0.18], [-0.6, 2.25, 3.0], new THREE.MeshBasicMaterial({ visible: false }));
  const le = new THREE.LineSegments(new THREE.EdgesGeometry(lab.geometry), new THREE.LineBasicMaterial({ color: 0x8c939c, transparent: true, opacity: .5 }));
  lab.add(le); scene.add(lab);
  const curtain = boxMesh([-2.62, 0, S.lab.interior.min[2]], [-2.58, 2.2, 3.0], mat(0xd8cdb8, { transparent: true, opacity: .35 })); scene.add(curtain);
  info(curtain, { label: 'Curtain between lab and incubation', notes: S.incubation_room.notes });
  labels.push({ pos: new THREE.Vector3(-3.5, 1.9, 2.0), text: 'Lab' }, { pos: new THREE.Vector3(-1.6, 1.9, 2.4), text: 'Incubation' });
  // stairs to the mezzanine
  const st = S.stairs, n = 12, run = (st.max[0] - st.min[0]) / n, rise = st.max[1] / n;
  const stairs = new THREE.Group();
  const timber = mat(0xb07a4a, { roughness: .8 });
  for (let i = 0; i < n; i++) stairs.add(boxMesh([st.min[0] + i * run, (i + 1) * rise - .04, st.min[2] + .05], [st.min[0] + (i + 1) * run + .05, (i + 1) * rise, st.max[2] - .05], timber));
  const sl = Math.hypot(st.max[0] - st.min[0], st.max[1]), ang = Math.atan2(st.max[1], st.max[0] - st.min[0]);
  for (const z of [st.min[2] + .02, st.max[2] - .02]) {
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(sl, .2, .04), timber);
    s2.position.set((st.min[0] + st.max[0]) / 2, st.max[1] / 2, z); s2.rotation.z = ang; stairs.add(s2);
  }
  scene.add(stairs); info(stairs, { label: 'Stairs to the mezzanine', notes: st.notes, assumed: true });
  labels.push({ pos: new THREE.Vector3(4.8, 1.4, 3.7), text: 'Stairs' });
  const pa = S.pasteurisation; const pm = boxMesh(pa.min, pa.max, mat(0x9aa3ad, { metalness: .5 })); scene.add(pm);
  info(pm, { label: 'Pasteurisation', notes: pa.notes, assumed: true });
}

/* ---------- mezzanine beams ---------- */
const beams = new THREE.Group(); scene.add(beams);
{
  const { min: m0, max: m1, stair_opening: so } = L.structure.mezzanine_soffit, y = m0[1];
  for (let x = m0[0] + .2; x < m1[0]; x += 1.2) beams.add(boxMesh([x, y, m0[2]], [x + 0.08, y + 0.2, x + .08 > so.min[0] && x < so.max[0] ? so.min[1] : m1[2]], M.steel));
  beams.add(boxMesh([m0[0], y - 0.05, 1.55], [m1[0], y + 0.2, 1.7], M.steel));
  info(beams, { label: 'Mezzanine steel joists', notes: L.structure.mezzanine_soffit.notes });
  const sp = L.structure.steel_prop;
  const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, y, 10), M.metal);
  prop.position.set(sp.center[0], y / 2, sp.center[2]); scene.add(prop);
  const foot = boxMesh([sp.center[0] - .1, 0, sp.center[2] - .1], [sp.center[0] + .1, .01, sp.center[2] + .1], M.metal); scene.add(foot);
  info(prop, { label: 'Steel prop', notes: sp.notes + ' The pre-con door swings clear of it.', assumed: true });
}

/* ---------- rooms ---------- */
const doors = {};
{
  const S = L.structure, t = 0.1;
  const fr = S.fruiting_room.interior, fi = { label: 'Fruiting room (built)', notes: `${fr.max[0]} × ${fr.max[2]} m inside, ${fr.max[1]} m high, about ${S.fruiting_room.volume_m3} m³. ${S.fruiting_room.notes}` };
  const H = fr.max[1] + t;
  wall([-t, 0, -t], [0, H, 3 + t], [-1, 0, 0], M.panel(), fi);
  wall([0, 0, -t], [3, H, 0], [0, 0, -1], M.panel(), fi);
  wall([3, 0, -t], [3 + t, H, 3 + t], [1, 0, 0], M.panel(), { ...fi, label: 'Fruiting room right wall (shared with the pre-con room at the back)' });
  wall([-t, fr.max[1], -t], [3 + t, H, 3 + t], [0, 1, 0], M.panel(), fi);
  const fd = S.doors.fruiting_door;
  wall([-t, 0, 3], [fd.min[0], H, 3 + t], [0, 0, 1], M.panel(), fi);
  wall([fd.max[0], 0, 3], [3 + t, H, 3 + t], [0, 0, 1], M.panel(), fi);
  wall([fd.min[0], fd.max[1], 3], [fd.max[0], fr.max[1], 3 + t], [0, 0, 1], M.panel(), fi);
  // drain
  const dr = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .01, 16), M.dark); dr.position.set(1.3, .005, 1.5); scene.add(dr);
  info(dr, { label: 'Floor drain', notes: 'Not used for condensate' });

  const pr = S.precon_room.interior, D = pr.max[2];
  const pi = { label: 'Pre-con room (to be built)', notes: `${(pr.max[0] - pr.min[0]).toFixed(1)} × ${D.toFixed(1)} m, ${pr.max[1].toFixed(1)} m high, ${S.precon_room.volume_m3} m³. ${S.precon_room.notes}` };
  const PH = pr.max[1] + t;
  wall([pr.min[0], 0, -t], [pr.max[0] + t, PH, 0], [0, 0, -1], M.panel(), pi);
  wall([pr.max[0], 0, -t], [pr.max[0] + t, PH, D + t], [1, 0, 0], M.panel(), pi);
  wall([pr.min[0], pr.max[1], -t], [pr.max[0] + t, PH, D + t], [0, 1, 0], M.panel(), pi);
  const pd = S.doors.precon_door;
  wall([pr.min[0], 0, D], [pd.min[0], PH, D + t], [0, 0, 1], M.panel(), pi);
  wall([pd.max[0], 0, D], [pr.max[0] + t, PH, D + t], [0, 0, 1], M.panel(), pi);
  wall([pd.min[0], pd.max[1], D], [pd.max[0], pr.max[1], D + t], [0, 0, 1], M.panel(), pi);
  // the fruiting room wall extends to 2.05; top up the shared section to 2.1
  labels.push({ pos: new THREE.Vector3(1.5, 2.15, 1.5), text: 'Fruiting room' }, { pos: new THREE.Vector3(4.1, 2.2, .6), text: 'Pre-con room' });

  // door leaves, hinged
  function leaf(d, hingeX, sign, z, label, data) {
    const w = d.max[0] - d.min[0], h = d.max[1];
    const g = new THREE.Group(); g.position.set(hingeX, 0, z + t);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .08), M.door());
    m.position.set(-sign * w / 2, h / 2, .04); g.add(m);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edgeMat));
    const handle = boxMesh([0, 0, 0], [.04, .14, .05], mat(0x2fae4f)); handle.position.set(-sign * (w - .1), 1.05, .1); g.add(handle);
    scene.add(g); info(g, data);
    return { g, sign, open: 0 };
  }
  doors.fruit = leaf(fd, fd.max[0], 1, 3, 'fruit', { label: 'Fruiting room door', io: 'UI06', notes: 'Swings out to the right. Door switch on UI06; fans drop to 5% while it is open.' });
  doors.pre = leaf(pd, pd.min[0], -1, pd.min[2], 'pre', { label: 'Pre-con room door', io: 'UI07', notes: 'Smaller door, rarely opened. Swings out towards the fruiting room, clear of the controller and the steel prop. Open over 20 minutes: alarm.', assumed: true });
}

/* ---------- component builders ---------- */
const anim = {};  // id -> object refs for animation
function fanObj(d, color = 0x3a424d) {
  const g = new THREE.Group();
  const r = d / 2;
  g.add(new THREE.Mesh(new THREE.TorusGeometry(r, r * .14, 8, 24), M.metal));
  const blades = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(r * .32, r * .85, r * .06), mat(color));
    b.position.y = r * .45; const p = new THREE.Group(); p.rotation.z = i * 2.094; p.add(b); blades.add(p);
  }
  blades.add(new THREE.Mesh(new THREE.CylinderGeometry(r * .2, r * .2, r * .3, 12).rotateX(Math.PI / 2), M.dark));
  g.add(blades);
  return { g, blades };
}
const build = {
  box(c) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(...c.size), mat(c.id === 'evaporator' ? 0xf1f3f5 : c.id === 'outdoor_unit' ? 0xd6dade : c.id === 'controller' ? 0x9aa3ad : c.id === 'intake_filter' ? 0xd9d2a6 : 0xb8bec6));
    const g = new THREE.Group(); g.add(m);
    if (c.id === 'evaporator') {
      const coil = new THREE.Mesh(new THREE.BoxGeometry(.02, c.size[1] * .7, c.size[2] * .85), mat(0x6c7a8a, { emissive: 0x1d63b8, emissiveIntensity: 0 }));
      coil.position.x = -c.size[0] / 2 - .011; g.add(coil); anim.coil = coil;
      const f = fanObj(.16); f.g.rotation.y = Math.PI / 2; f.g.position.set(-c.size[0] / 2 - .02, -.05, 0); g.add(f.g); anim.evapFan = f.blades;
    }
    if (c.id === 'outdoor_unit') {
      const f = fanObj(.4); f.g.rotation.y = Math.PI / 2; f.g.position.x = c.size[0] / 2 + .01; g.add(f.g); anim.odFan = f.blades;
    }
    if (c.id === 'akimist_valve') {
      const led = new THREE.Mesh(new THREE.SphereGeometry(.02, 10, 8), mat(0x7a8796, { emissive: 0x2fae4f, emissiveIntensity: 0 }));
      led.position.set(0, .06, c.size[2] / 2 + .01); g.add(led); anim.pumpLed = led;
    }
    if (c.id === 'controller') {
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(.22, .12), mat(0x14324f, { emissive: 0x1d63b8, emissiveIntensity: .6 }));
      scr.position.set(0, .08, c.size[2] / 2 + .002); g.add(scr); anim.screen = scr;
    }
    return g;
  },
  cylinder(c) {
    const color = c.id === 'fog_tank' ? 0x4f86c6 : c.id === 'fog_uv' ? 0xc9ced6 : 0xe9ecef;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(c.diameter / 2, c.diameter / 2, c.height, 20), mat(color, c.id === 'fog_tank' ? { transparent: true, opacity: .75 } : c.id === 'fog_uv' ? { emissive: 0x8b5cf6, emissiveIntensity: 0 } : {}));
    if (c.id === 'fog_uv') anim.uv = m;
    return m;
  },
  fan(c) {
    const f = fanObj(c.diameter);
    if (c.axis === 'x') f.g.rotation.y = Math.PI / 2;
    const housing = new THREE.Mesh(new THREE.CylinderGeometry((c.body_diameter || c.diameter + .04) / 2, (c.body_diameter || c.diameter + .04) / 2, .12, 20, 1, true), mat(0x9aa3ad, { side: THREE.DoubleSide }));
    housing.rotation.x = Math.PI / 2; f.g.add(housing);
    anim[c.id] = f.blades;
    return f.g;
  },
  // A flap: a short clear housing and one orange plate hinged at the top, so it can't be taken for a fan.
  damper(c) {
    const g = new THREE.Group(), r = c.diameter / 2 + .005, len = .2;
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 24, 1, true).rotateX(Math.PI / 2), mat(0xdfe6ee, { transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })));
    for (const z of [-len / 2, len / 2]) { const e = new THREE.Mesh(new THREE.TorusGeometry(r, .005, 8, 28), M.metal); e.position.z = z; g.add(e); }
    const blade = new THREE.Group(); blade.position.y = r - .01; blade.userData.swing = c.axis === 'z' ? -1 : 1;   // swings the way the air goes
    const plate = new THREE.Mesh(new THREE.CircleGeometry(r - .012, 24), mat(0xe07a1f, { side: THREE.DoubleSide })); plate.position.y = -(r - .01);
    blade.add(plate); g.add(blade); anim[c.id] = blade;
    if (c.axis !== 'z') g.rotation.y = Math.PI / 2;
    return g;
  },
  sensor(c) {
    if (c.id === 'beacon') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), mat(0x7a1f25, { emissive: 0xe4002b, emissiveIntensity: 0 }));
      anim.beacon = m; return m;
    }
    const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .14, .05), mat(0xf4f5f6));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 6), mat(0x1d63b8, { emissive: 0x1d63b8, emissiveIntensity: .8 }));
    dot.position.z = .03; m.add(dot); return m;
  },
  grille(c) {
    return new THREE.Mesh(new THREE.BoxGeometry(...c.size), mat(0x5b6270));
  },
  tube(c) {
    const a = V3(c.from), b = V3(c.to), len = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(c.diameter / 2, c.diameter / 2 * (c.open ? 1.2 : 1), len, 20, 1, !!c.open), c.open ? mat(0xd9dee5, { side: THREE.DoubleSide }) : M.sock);
    m.position.copy(a.clone().add(b).multiplyScalar(.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    const end = new THREE.Mesh(new THREE.SphereGeometry(c.diameter / 2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.sock);
    end.position.copy(b); end.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    const g = new THREE.Group(); g.add(m); if (!c.open) g.add(end); g.userData.world = true;
    return g;
  },
  rack_set(c) {
    const g = new THREE.Group(); g.userData.world = true;
    const shelfY = [.12, .52, .92, 1.32];
    const bagGeo = new THREE.BoxGeometry(.2, .32, .22);
    const nBags = c.racks.length * shelfY.length * 7;
    const bags = new THREE.InstancedMesh(bagGeo, c.colonising ? mat(0xf7f6f2, { roughness: .9 }) : M.bag, nBags);
    const cap = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 10, 6), mat(0xffffff), c.colonising ? 1 : nBags * 2);
    const pink = new THREE.Color(P.pink_oyster), grey = new THREE.Color(P.grey_oyster);
    const o = new THREE.Object3D(); let bi = 0, ci = 0;
    for (const r of c.racks) {
      const [cx, , cz] = r.center, [w, h, d] = r.size;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const post = boxMesh([0, 0, 0], [.025, h, .025], M.rack); post.position.set(cx + sx * (w / 2 - .012), h / 2 + .05, cz + sz * (d / 2 - .012)); g.add(post);
        const wh = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), M.dark); wh.position.set(cx + sx * (w / 2 - .012), .03, cz + sz * (d / 2 - .012)); g.add(wh);
      }
      for (const y of shelfY) {
        const sh = boxMesh([0, 0, 0], [w, .02, d], M.rack); sh.position.set(cx, y + .05, cz); g.add(sh);
        for (let k = 0; k < 7; k++) {
          const z = cz - d / 2 + .14 + k * (d - .28) / 6;
          o.position.set(cx, y + .06 + .16, z); o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); o.updateMatrix(); bags.setMatrixAt(bi++, o.matrix);
          if (c.colonising) continue;
          const face = cx < 1.5 ? 1 : -1;
          for (const dz of [-.05, .05]) {
            o.position.set(cx + face * .11, y + .06 + .14 + dz * 1.2, z + dz * .6); o.scale.set(.5, .55, .9); o.rotation.set(0, 0, face * .5); o.updateMatrix();
            cap.setMatrixAt(ci, o.matrix); cap.setColorAt(ci, (k + ci) % 3 === 0 ? pink : grey); ci++;
          }
        }
      }
    }
    if (c.colonising) cap.count = 0;
    g.add(bags, cap);
    return g;
  },
  table(c) {
    const g = new THREE.Group(); g.userData.world = true;
    const [cx, , cz] = c.center, [w, h, d] = c.size, col = mat(parseInt(c.color.slice(1), 16));
    g.add(boxMesh([cx - w / 2, h - .04, cz - d / 2], [cx + w / 2, h, cz + d / 2], col));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(boxMesh([cx + sx * (w / 2 - .04) - .025, 0, cz + sz * (d / 2 - .04) - .025], [cx + sx * (w / 2 - .04) + .025, h - .04, cz + sz * (d / 2 - .04) + .025], M.metal));
    g.add(boxMesh([cx - w / 2 + .05, .15, cz - d / 2 + .05], [cx + w / 2 - .05, .17, cz + d / 2 - .05], col));
    return g;
  },
  flow_hood(c) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(...c.size), mat(0xe9ecef, { metalness: .3 })));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(c.size[0] * .85, c.size[1] * .75), mat(0xcfd8e3, { emissive: 0x8fb3d9, emissiveIntensity: .25, side: THREE.DoubleSide }));
    f.position.z = c.size[2] / 2 + .002; g.add(f);
    return g;
  },
  nozzle_set(c) {
    const g = new THREE.Group(); g.userData.world = true;
    c.points.forEach((p, i) => { const n = new THREE.Mesh(new THREE.ConeGeometry(.025, .08, 10), M.metal); n.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), V3(c.directions[i])); n.position.set(...p); g.add(n); });
    anim.nozzleDirs = c.directions.map(V3);
    anim.nozzles = c.points.map(V3);
    return g;
  }
};

const compPos = {};
const inStage = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
for (const c of L.components) {
  const fn = build[c.type]; if (!fn) continue;
  const obj = fn(c);
  if (!obj.userData.world && c.center) obj.position.set(...c.center);
  scene.add(obj);
  const data = { label: c.label, notes: c.notes, io: c.io ? c.io.join(', ') : '', assumed: c.assumed || c.arrangement_assumed };
  info(obj, data);
  const anchor = c.center ? V3(c.center) : c.from ? V3(c.from).add(V3(c.to)).multiplyScalar(.5) : c.points ? V3(c.points[0]) : new THREE.Box3().setFromObject(obj).getCenter(new THREE.Vector3());
  compPos[c.id] = anchor;
  labels.push({ pos: anchor.clone().add(new THREE.Vector3(0, .12, 0)), text: c.label.replace(/ \(.*\)$/, ''), assumed: data.assumed, comp: true, stage: c.stage || 0 });
  if (data.assumed) { const bh = new THREE.BoxHelper(obj, 0xffb44c); bh.visible = false; scene.add(bh); assumedBoxes.push(bh); }
}

/* ---------- lines: ducts, pipes, cables ---------- */
const lineMat = { air: M.duct, refrigerant: M.copper, water_drain: M.drain, water: M.water, water_hp: mat(0x173f73), air_compressed: mat(0xd9a400), cable: M.cable };
const lineDia = { refrigerant: .022, water_drain: .02, water: .016, water_hp: .012, air_compressed: .014, cable: .05 };
const linePts = {};
function polyline(pts, d, material, data) {
  const g = new THREE.Group();
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], len = a.distanceTo(b); if (len < 1e-4) continue;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(d / 2, d / 2, len + (i ? d * .5 : 0), 14), material);
    m.position.copy(a.clone().add(b).multiplyScalar(.5));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.add(m);
  }
  scene.add(g); if (data) info(g, data);
  return g;
}
const lineNames = { tray_drain: 'Drip-tray drain and tank overflow to P9', intake_duct: 'Intake duct (shed side): filter → supply fan → flap → P4', supply_fan_cable: 'Supply fan cables (outside the pre-con walls)', supply_duct: 'Supply duct (insulated, through the shared wall)', exhaust_duct: 'Exhaust duct, 150 mm (about 4 m, grille to front wall)', exhaust_wall: 'Exhaust through the brick: 125 mm (B1)', compressed_air: 'Compressed air line for the fog unit (compressor outside → B4 → P10 → valve)', akimist_feed: 'AKIMist air tube, through P2 to the fog unit', akimist_water: 'AKIMist water tube, through P2 to the fog unit', compressor_power: 'Compressor outlet (weatherproof, outside)', submain: 'Sub-main: existing board (under the stairs) → farm sub-board', split_power: 'Split circuit → isolator at the outdoor unit', farm_controls_power: 'Farm controls circuit → controller box (over the door head)', copper_pipes: 'Refrigerant pipes (copper, insulated)', condensate: 'Condensate line (falls at least 1:50, trap, own brick hole B3)', mains_water: 'Mains water to the tank', fog_supply: 'Tank → filter → UV → feed pump', cable_tray: 'Cable tray', recirc_to_sock: 'Recirculation fan to sock', };
for (const l of L.lines) {
  const pts = l.points.map(V3); linePts[l.id] = pts;
  const d = l.diameter || lineDia[l.kind] || .03;
  const material = l.kind === 'cable' ? M.cable : lineMat[l.kind] || M.duct;
  const data = { label: lineNames[l.id] || l.id, notes: l.notes || '' };
  polyline(pts, l.kind === 'cable' ? .04 : d, material, data);
  if (l.branches) for (const br of l.branches) polyline(br.map(V3), d, material, data);
}
// copper pipes are a pair: add the second, thinner line beside the first
polyline(linePts.copper_pipes.map(p => p.clone().add(new THREE.Vector3(0, -.05, 0))), .014, M.copper);

/* ---------- wiring (controller to each I/O point) ---------- */
const S0 = L.structure.doors;
const doorPos = d => new THREE.Vector3((d.min[0] + d.max[0]) / 2, d.max[1] + .05, d.min[2] + .1);
const IO = [
  { k: 'UI01–03', n: 'CO₂, temperature and humidity sensor', dev: 'room_sensor', io: 'in', v: S => `${Math.round(S.C)} ppm · ${f1(S.Tr)} °C · ${Math.round(S.RH)}%`, a: () => 1 },
  { k: 'UI04', n: 'Pre-con temperature probe', dev: 'precon_temp', io: 'in', v: S => f1(S.Tp) + ' °C', a: () => 1 },
  { k: 'UI05', n: 'Intake filter pressure switch (dirty filter)', dev: 'intake_filter', io: 'in', v: S => S.filterClog >= 0.3 ? 'dirty' : 'clean', a: S => S.filterClog >= 0.3 ? 2 : 1 },
  { k: 'UI06', n: 'Fruiting room door switch', pos: doorPos(S0.fruiting_door), io: 'in', v: S => S.door ? 'open' : 'closed', a: S => S.door ? 2 : 1 },
  { k: 'UI07', n: 'Pre-con door switch', pos: doorPos(S0.precon_door), io: 'in', v: S => S.pdoor ? 'open' : 'closed', a: S => S.pdoor ? 2 : 1 },
  { k: 'UI08', n: 'Tank low-water switch', dev: 'fog_tank', io: 'in', v: () => 'water OK', a: () => 1 },
  { k: 'UO01', n: 'Exhaust fan speed (0-10 V)', dev: 'exhaust_fan', io: 'out', v: S => Math.round(S.ex) + '%', a: S => S.ex / 100 },
  { k: 'UO02', n: 'Supply fan speed (0-10 V)', dev: 'supply_fan', io: 'out', v: S => Math.round(S.su) + '%', a: S => S.su / 100 },
  { k: 'UO05', n: 'Fog valve + water feed pump (relay)', dev: 'akimist_valve', io: 'out', v: S => S.fog ? 'on' : 'off', a: S => S.fog ? 1 : 0 },
  { k: 'UO08', n: 'Alarm → Home Assistant (Wi-Fi input)', dev: 'beacon', io: 'out', v: S => Sim.alarms(S).length ? 'ALARM' : 'off', a: S => Sim.alarms(S).length ? 2 : 0 },
  { k: 'UO09', n: 'Recirculation fan speed (0-10 V)', dev: 'recirc_fan', io: 'out', v: S => Math.round(S.rec) + '%', a: S => S.rec / 100 },
  { k: 'UI09', n: 'Supply fan pressure switch (fan failure)', dev: 'supply_fan', io: 'in', v: S => S.supplyFail ? 'FAILED' : 'running', a: S => S.supplyFail ? 2 : 1 },
  { k: 'UI10', n: 'Recirculation fan pressure switch (fan failure)', dev: 'recirc_fan', io: 'in', v: S => S.recircFail ? 'FAILED' : 'running', a: S => S.recircFail ? 2 : 1 },
  { k: 'UI11', n: 'Exhaust fan pressure switch (fan failure)', dev: 'exhaust_fan', io: 'in', v: S => S.exhaustFail ? 'FAILED' : 'running', a: S => S.exhaustFail ? 2 : 1 },
  { k: 'UI12', n: 'Water leak / drain overflow float', dev: 'leak_float', io: 'in', v: () => 'dry', a: () => 1 }
];
const wires = new THREE.Group(); wires.visible = false; scene.add(wires);
{
  const ctl = compPos.controller, trayY = 2.2;
  IO.forEach((s, i) => {
    const d = s.pos || compPos[s.dev]; const o = i * .009;
    const pts = [new THREE.Vector3(ctl.x - .15 + o, ctl.y + .2, ctl.z + .06), new THREE.Vector3(ctl.x - .15 + o, trayY + o * .3, ctl.z + .06),
      new THREE.Vector3(ctl.x - .15 + o, trayY + o * .3, .5 + o), new THREE.Vector3(d.x, trayY + o * .3, .5 + o), new THREE.Vector3(d.x, trayY + o * .3, d.z), d.clone()];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: s.io === 'in' ? 0x6aaee8 : 0xe6e9ee, transparent: true, opacity: .6 }));
    m.renderOrder = 5; wires.add(m); s.line = m; s.pts = pts;
  });
}

/* ---------- particles ---------- */
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
function pointCloud(n, size, opacity = 1) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3).fill(-100), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: dot, vertexColors: true, transparent: true, opacity, depthWrite: false, sizeAttenuation: true }));
  m.frustumCulled = false; m.renderOrder = 10; scene.add(m); return m;
}
const AIR_N = 700, air = pointCloud(AIR_N, .1), mist = pointCloud(220, .16, .45), water = pointCloud(160, .045), sig = pointCloud(IO.length * 3, .06);
const STOPS = [[12, [29, 99, 184]], [20, [140, 147, 156]], [28, [224, 102, 42]], [38, [193, 18, 31]]];
function tcol(T, out) {
  if (T <= STOPS[0][0]) out.setRGB(...STOPS[0][1].map(v => v / 255)); else if (T >= 38) out.setRGB(...STOPS[3][1].map(v => v / 255));
  else for (let i = 0; i < 3; i++) { const [a, ca] = STOPS[i], [b, cb] = STOPS[i + 1]; if (T <= b) { const f = (T - a) / (b - a); out.setRGB(...ca.map((v, j) => (v + (cb[j] - v) * f) / 255)); break; } }
  return out;
}

// paths (from layout)
const C = compPos;
const v = (x, y, z) => new THREE.Vector3(x, y, z);
const COIL_PT = C.evaporator.clone().add(v(-.2, 0, 0));   // where the air turns cold
const FRESH = [C.intake_grille.clone().add(v(0, 0, .45)), C.intake_grille.clone(), C.intake_filter.clone(), ...linePts.intake_duct, C.intake_outlet.clone().add(v(0, .05, 0)), COIL_PT, v(3.7, 1.75, .4), C.supply_inlet.clone(), linePts.supply_duct[1].clone(), C.recirc_intake.clone()];
const COIL_I = FRESH.indexOf(COIL_PT);
const FEED = [C.recirc_fan.clone(), ...linePts.recirc_to_sock];
const SOCK = { a: V3(L.components.find(c => c.id === 'sock').from), b: V3(L.components.find(c => c.id === 'sock').to) };
const GAP = linePts.supply_duct[1].clone().add(v(-.06, -.12, 0));   // room air enters through the open gap at P1
const RETURN = [GAP.clone().add(v(0, -.18, 0)), GAP, C.recirc_intake.clone()];
const EXH = [C.exhaust_grille.clone().add(v(-.08, 0, 0)), ...linePts.exhaust_duct, linePts.exhaust_duct.at(-1).clone().add(v(0, 0, .6))];
const ROOM = { x: [.15, 2.85], y: [.2, 1.7], z: [.15, 2.85] };

let S = Sim.init(); S.paused = reduce;

// The real Opta program (C++ compiled to WebAssembly, tools/live/farm_program.js) as the room's controller.
// Off: the room model's own copy of the rules (identical results, tested on every change).
let useProgram = true;
const attachProgram = () => {
  const target = S;
  if (!window.FarmProgram || !useProgram) { delete S.ctrl; return; }
  window.FarmProgram.climateController({ warm: true }).then(c => { if (useProgram && S === target) { S.ctrl = c; window.farmProgramController = c; } });
};
attachProgram();
const parts = [];
const ppos = air.geometry.attributes.position, pcol = air.geometry.attributes.color, tmpC = new THREE.Color();
function mkPart(kind) { if (parts.length >= AIR_N) return null; const p = { kind, pts: null, i: 0, s: 0, spd: 1, mode: 'path', T: 30, off: v(rnd(-.03, .03), rnd(-.03, .03), rnd(-.03, .03)), pos: v(0, 0, 0) }; parts.push(p); return p; }
function setPath(p, pts, spd, mode, next) { p.pts = pts; p.i = 0; p.s = 0; p.spd = spd; p.mode = mode; p.next = next; p.pos.copy(pts[0]); }
const ductSpd = pct => .45 + 1.6 * Math.min(pct, 100) / 100;
function toSock(p) { p.T0 = undefined; p.coilI = undefined; setPath(p, FEED, ductSpd(S.rec), 'feed', toRoom); }
function toRoom(p) {
  const f = Math.random(); const a = SOCK.a.clone().lerp(SOCK.b, f);
  const side = Math.random() < .5 ? -1 : 1;
  const tgt = v(a.x + side * rnd(.4, 1.3), rnd(ROOM.y[0], 1.5), a.z + rnd(-.25, .25));
  setPath(p, [SOCK.a.clone(), a, tgt], 0.6, 'jet', wander);
}
function wander(p) {
  const tgt = v(rnd(...ROOM.x), rnd(...ROOM.y), rnd(...ROOM.z));
  p.wanders = (p.wanders || 0) + 1;
  setPath(p, [p.pos.clone(), tgt.lerp(p.pos, .3).setY(Math.max(.15, p.pos.y - rnd(.1, .5)))], rnd(.12, .25), 'room', leave);
}
function leave(p) {
  if (p.wanders < 2 && Math.random() < .6) return wander(p);
  const qex = S.door ? 250 : Sim.flow(S.ex), qrec = S.rec * 4, r = Math.random() * (qex + qrec);
  if (r < qex) setPath(p, [p.pos.clone(), ...EXH], ductSpd(S.ex), 'exh', kill);
  else { p.wanders = 0; setPath(p, [p.pos.clone(), ...RETURN], ductSpd(S.rec), 'ret', toSock); }
}
function kill(p) { p.dead = true; }
// prefill the room with recirculating air
for (let i = 0; i < 260; i++) { const p = mkPart('rec'); p.pos.set(rnd(...ROOM.x), rnd(...ROOM.y), rnd(...ROOM.z)); p.wanders = 0; wander(p); }
let spawnAcc = 0;
function stepParts(dt) {
  const rate = S.door ? 2 : Sim.flow(S.ex) / 150 * 34;
  spawnAcc += rate * dt;
  while (spawnAcc >= 1) { spawnAcc--; const p = mkPart('fresh'); if (p) { p.fresh = true; setPath(p, FRESH, ductSpd(S.su), 'fresh', toSock); } }
  const Tout = Sim.shedOf(S).T;
  for (const p of parts) {
    let d = p.spd * dt;
    while (d > 0 && !p.dead) {
      const a = p.pts[p.i], b = p.pts[p.i + 1];
      if (!b) { p.next(p); break; }
      const L2 = a.distanceTo(b), rem = L2 - p.s;
      if (d < rem) { p.s += d; d = 0; } else { d -= rem; p.i++; p.s = 0; }
      const a2 = p.pts[p.i], b2 = p.pts[p.i + 1];
      if (b2) p.pos.copy(a2).lerp(b2, p.s / a2.distanceTo(b2)); else p.pos.copy(a2);
    }
    if (p.mode === 'fresh') p.T = p.i < (p.coilI ?? COIL_I) ? (p.T0 ?? Tout) : S.Tp;
    else if (p.mode === 'feed') p.T += ((S.Tp + S.Tr) / 2 - p.T) * Math.min(1, dt * 2);
    else p.T += (S.Tr - p.T) * Math.min(1, dt * .8);
  }
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].dead) parts.splice(i, 1);
  for (let i = 0; i < AIR_N; i++) {
    const p = parts[i];
    if (p) { ppos.setXYZ(i, p.pos.x + p.off.x * (p.mode === 'room' ? 3 : 1), p.pos.y + p.off.y, p.pos.z + p.off.z); tcol(p.T, tmpC); pcol.setXYZ(i, tmpC.r, tmpC.g, tmpC.b); }
    else ppos.setXYZ(i, 0, -100, 0);
  }
  ppos.needsUpdate = true; pcol.needsUpdate = true;
}

// fog mist + water
const mistP = Array.from({ length: 220 }, () => ({ life: 0, pos: v(0, -100, 0), vel: v(0, 0, 0) }));
const waterP = Array.from({ length: 160 }, (_, i) => ({ line: i < 90 ? 'fog' : 'cond', u: Math.random() }));
const FOGLINE = [C.fog_tank.clone().add(v(0, .35, 0)), ...linePts.fog_supply.slice(1), ...linePts.akimist_water];
const CONDLINE = linePts.condensate;
const lens = pts => { const a = [0]; for (let i = 1; i < pts.length; i++) a.push(a[i - 1] + pts[i].distanceTo(pts[i - 1])); return a; };
const FOGL = lens(FOGLINE), CONDL = lens(CONDLINE);
function along(pts, cum, u, out) { const t = u * cum.at(-1); let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; const f = (t - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return out.copy(pts[i - 1]).lerp(pts[i], Math.min(1, f)); }
function stepWater(dt) {
  const mp = mist.geometry.attributes.position, wp = water.geometry.attributes.position, wc = water.geometry.attributes.color;
  mistP.forEach((m, i) => {
    m.life -= dt;
    if (m.life <= 0) {
      if (S.fog && anim.nozzles) { const k = i % anim.nozzles.length; m.pos.copy(anim.nozzles[k]); m.vel.copy(anim.nozzleDirs[k]).multiplyScalar(rnd(.4, 1)).add(v(rnd(-.15, .15), rnd(-.2, .05), rnd(-.1, .1))); m.life = rnd(1.2, 2.6); }
      else { m.pos.set(0, -100, 0); m.life = rnd(0, .5); }
    } else { m.pos.addScaledVector(m.vel, dt); m.vel.multiplyScalar(1 - dt * .9); }
    mp.setXYZ(i, m.pos.x, m.pos.y, m.pos.z);
  });
  mp.needsUpdate = true;
  const tv = v(0, 0, 0);
  waterP.forEach((w, i) => {
    const on = w.line === 'fog' ? S.fog : S.cond > .05;
    if (!on) { wp.setXYZ(i, 0, -100, 0); return; }
    w.u = (w.u + dt * (w.line === 'fog' ? .12 : .05 + S.cond * .05)) % 1;
    along(w.line === 'fog' ? FOGLINE : CONDLINE, w.line === 'fog' ? FOGL : CONDL, w.u, tv);
    wp.setXYZ(i, tv.x, tv.y + .015, tv.z); wc.setXYZ(i, .24, .55, 1);
  });
  wp.needsUpdate = true; wc.needsUpdate = true;
}
{ const mc = mist.geometry.attributes.color; for (let i = 0; i < 220; i++) mc.setXYZ(i, .85, .92, 1); }

// signal pulses along wires
const sigP = IO.flatMap((s, i) => [0, .33, .66].map(u => ({ i, u })));
const wireLens = IO.map(s => lens(s.pts));
function stepSignals(dt) {
  const sp = sig.geometry.attributes.position, sc = sig.geometry.attributes.color, tv = v(0, 0, 0);
  sigP.forEach((q, j) => {
    const s = IO[q.i], a = s.a(S);
    if (!wires.visible || a < .05) { sp.setXYZ(j, 0, -100, 0); return; }
    q.u = (q.u + dt * (.15 + .3 * Math.min(a, 1))) % 1;
    along(s.pts, wireLens[q.i], s.io === 'in' ? 1 - q.u : q.u, tv);
    sp.setXYZ(j, tv.x, tv.y, tv.z);
    if (a >= 2) sc.setXYZ(j, 1, .3, .3); else if (s.io === 'in') sc.setXYZ(j, .42, .68, .91); else sc.setXYZ(j, .95, .95, .95);
  });
  sp.needsUpdate = true; sc.needsUpdate = true;
}

/* ---------- views ---------- */
const VIEWS = {
  overview: [v(-2.8, 7.4, 9.2), v(1.8, .5, 2.6)],
  fruiting: [v(1.5, 3.4, 6.4), v(1.5, .8, 1.3)],
  precon: [v(6.2, 3.1, 3.9), v(4.1, 1.1, .5)],
  outside: [v(11.8, 3.4, 3.6), v(7.2, 1.6, .6)],
  controller: [v(4.3, 1.9, 3.1), v(4.4, 1.2, 1.05)],
  corridor: [v(5, 3.8, 8.6), v(-1.6, .8, 4)],
  plan: [v(1.8, 20, 5.2), v(1.8, 0, 4.4)]
};
let tween = null;
function go(name, instant) {
  const [p, t] = VIEWS[name];
  if (instant || reduce) { camera.position.copy(p); controls.target.copy(t); controls.update(); return; }
  tween = { p0: camera.position.clone(), t0: controls.target.clone(), p, t, k: 0 };
}
$('views').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  for (const x of $('views').querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
  go(b.dataset.v);
});
go('overview', true);

/* ---------- picking ---------- */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const selBox = new THREE.BoxHelper(new THREE.Object3D(), 0xffffff); selBox.visible = false; scene.add(selBox);
let downAt = null;
renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickables, false).filter(h => {
    const m = h.object.material; return inStage(h.object) && !(m && m.transparent && m.opacity < .3);
  });
  const box = $('info');
  if (!hits.length) { box.style.display = 'none'; selBox.visible = false; return; }
  const o = hits[0].object, d = o.userData.info;
  let top = o; while (top.parent && top.parent !== scene && top.parent.userData.info !== undefined) top = top.parent;
  while (top.parent && top.parent !== scene) top = top.parent;
  selBox.setFromObject(top); selBox.visible = true;
  box.innerHTML = `<b>${esc(d.label)}</b>${d.io ? `<div>Controller point: ${esc(d.io)}</div>` : ''}${d.notes ? `<div>${esc(d.notes)}</div>` : ''}${d.assumed ? '<div class="as">Position assumed: to confirm on site.</div>' : ''}`;
  box.style.display = 'block';
});

/* ---------- labels overlay ---------- */
const labEl = $('labels');
labEl.innerHTML = labels.map(l => `<span class="${l.assumed ? 'as' : ''}">${esc(l.text)}</span>`).join('');
const labSpans = [...labEl.children];
let showLabels = false;
function drawLabels() {
  if (!showLabels) { labEl.style.display = 'none'; return; }
  labEl.style.display = '';
  const w = stage.clientWidth, h = stage.clientHeight, tv = v(0, 0, 0);
  labels.forEach((l, i) => {
    tv.copy(l.pos).project(camera);
    const s = labSpans[i];
    const dist = camera.position.distanceTo(l.pos);
    if (tv.z > 1 || (l.comp && dist > 9)) { s.style.display = 'none'; return; }
    s.style.display = ''; s.style.left = ((tv.x + 1) / 2 * w).toFixed(0) + 'px'; s.style.top = ((1 - tv.y) / 2 * h).toFixed(0) + 'px';
  });
}

/* ---------- per-frame visuals ---------- */
const camDir = v(0, 0, 0);
function fade(dt) {
  for (const w of fadeWalls) {
    camDir.copy(camera.position).sub(w.c);
    const facing = camDir.dot(w.n) > 0;
    const target = facing ? .1 : .96;
    const m = w.mesh.material;
    m.opacity += (target - m.opacity) * Math.min(1, dt * 6);
    m.depthWrite = m.opacity > .5;
  }
  M.steel.opacity = camera.position.y > 2.4 ? .22 : 1; M.steel.depthWrite = camera.position.y <= 2.4;
}
let blink = 0;
function visuals(dt) {
  const spin = (o, pct) => { if (o) o.rotation.z += dt * pct / 100 * 28; };
  spin(anim.exhaust_fan, S.ex); spin(anim.supply_fan, S.su); spin(anim.recirc_fan, S.rec);
  spin(anim.evapFan, S.fault ? 0 : 60); spin(anim.odFan, S.comp * 100);
  for (const [id, pct] of [['fresh_air_damper', S.dmp], ['supply_damper', S.su], ['exhaust_damper', S.ex]])
    if (anim[id]) anim[id].rotation.x = anim[id].userData.swing * Math.min(pct, 100) / 100 * 1.4;
  if (anim.coil) anim.coil.material.emissiveIntensity = .15 + 1.1 * S.comp;
  if (anim.pumpLed) anim.pumpLed.material.emissiveIntensity = S.fog ? 2 : 0;
  if (anim.uv) anim.uv.material.emissiveIntensity = S.fog ? 1.4 : 0;
  blink += dt; const al = Sim.alarms(S).length;
  if (anim.beacon) anim.beacon.material.emissiveIntensity = al && Math.floor(blink * 2) % 2 === 0 ? 3 : 0;
  if (anim.screen) anim.screen.material.emissive.setHex(al ? 0xc1121f : 0x1d63b8);
  for (const [k, on] of [['fruit', S.door], ['pre', S.pdoor]]) {
    const d = doors[k]; d.open += ((on ? 1 : 0) - d.open) * Math.min(1, dt * 4);
    d.g.rotation.y = d.sign * d.open * 1.75;
  }
  IO.forEach((s, i) => {
    const a = s.a(S), m = s.line.material;
    m.color.setHex(a >= 2 ? 0xff5a5f : s.io === 'in' ? 0x6aaee8 : 0xe6e9ee);
    m.opacity = i === hoverIO ? 1 : a >= 2 ? .95 : s.io === 'in' ? .55 : .15 + .6 * Math.min(a, 1);
  });
}

/* ---------- HUD (same as 2D page) ---------- */
const bars = rows => rows.map(([n, val, txt, c]) => `<div class="bar"><span>${n}</span><i><u class="${c || ''}" style="width:${Sim.clamp(val, 0, 100).toFixed(1)}%"></u></i><em>${txt}</em></div>`).join('');
let hoverIO = -1;
function hud() {
  $('vTr').textContent = f1(S.Tr) + ' °C'; $('vC').textContent = Math.round(S.C) + ' ppm'; $('vRH').textContent = Math.round(S.RH) + '%'; $('vTp').textContent = f1(S.Tp) + ' °C';
  const fb = [['Exhaust fan', S.ex, Math.round(S.ex) + '%'], ['Supply fan', S.su, Math.round(S.su) + '%'], ['Recirculation fan', S.rec, Math.round(S.rec) + '%']];
  fb.push(['Cooling unit', S.comp * 100, Math.round(S.comp * 100) + '%', 'c']);
  $('fanBars').innerHTML = bars(fb);
  $('fQ').textContent = Math.round(S.Qf) + ' m³/h'; $('fACH').textContent = (S.Qf / 17.6).toFixed(1) + ' per hour';
  $('fLoad').textContent = (S.cool / 1000).toFixed(2) + ' kW';
  $('fCond').textContent = S.cond.toFixed(2) + ' L/h'; $('fFog').textContent = S.fog ? 'on' : 'off';
  const hh = Math.floor(S.t), mm = Math.floor((S.t - hh) * 60); $('fTime').textContent = `${hh} h ${String(mm).padStart(2, '0')} min`;
  const mx = Math.max(S.heatIn, S.heatOut, 100);
  $('heatBars').innerHTML = bars([['Heat coming in', S.heatIn / mx * 100, Math.round(S.heatIn) + ' W', 'w'], ['Removed by cool air', S.heatAir / mx * 100, Math.round(Math.max(0, S.heatAir)) + ' W', 'c'], ['Removed by fog evaporating', S.heatFog / mx * 100, Math.round(S.heatFog) + ' W', 'c']]);
  const [st, bad] = Sim.status(S); $('status').textContent = st; $('status3d').textContent = st; $('status3d').className = bad ? 'bad' : '';
  $('alarms').innerHTML = Sim.alarms(S).map(a => `<li>${esc(a)}</li>`).join('');
  $('ioRows').innerHTML = IO.map((s, i) => { const a = s.a(S); return `<tr data-i="${i}" class="${a >= 2 ? 'bad' : (s.io === 'out' && a > .05) ? 'on' : ''}${i === hoverIO ? ' hl' : ''}"><td>${s.k}</td><td>${s.n}</td><td>${esc(s.v(S))}</td></tr>`; }).join('') + '<tr><td>UO07</td><td>Lights on/off (not drawn)</td><td>schedule</td></tr>';
}
$('ioRows').addEventListener('click', e => {
  const r = e.target.closest('tr'); if (!r || r.dataset.i === undefined) return;
  const i = Number(r.dataset.i); hoverIO = hoverIO === i ? -1 : i;
  if (hoverIO >= 0 && !wires.visible) { wires.visible = true; syncButtons(); }
  hud();
});

/* ---------- controls ---------- */
function syncButtons() {
  for (const [g, k] of [['cSeason', 'season'], ['cVar', 'variety'], ['cUnit', 'unit'], ['cSpeed', 'speed']]) for (const b of $(g).querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.v === String(S[k])));
  $('bDoor').setAttribute('aria-pressed', String(S.door)); $('bDoor').textContent = S.door ? 'Close fruiting room door' : 'Open fruiting room door';
  $('bPDoor').setAttribute('aria-pressed', String(S.pdoor)); $('bPDoor').textContent = S.pdoor ? 'Close pre-con door' : 'Open pre-con door';
  $('bFault').setAttribute('aria-pressed', String(S.fault)); $('bFault').textContent = S.fault ? 'Repair cooling unit' : 'Cooling unit fault';
  $('bPause').setAttribute('aria-pressed', String(S.paused)); $('bPause').textContent = S.paused ? 'Play' : 'Pause';
  $('bWire').setAttribute('aria-pressed', String(wires.visible));
  $('bLabels').setAttribute('aria-pressed', String(showLabels));
  $('bBeams').setAttribute('aria-pressed', String(beams.visible));
  $('bAssumed').setAttribute('aria-pressed', String(assumedBoxes[0]?.visible || false));
  $('bagsTxt').textContent = `${S.bags} bags fruiting give off about ${Math.round(Sim.bagCO2(S))} L of CO₂ and ${Math.round(Sim.bagHeat(S))} W of heat (at a typical 1 W per kg of substrate).`;
  $('setpTxt').textContent = `Air leaves the pre-con room at about ${S.setp} °C. Suggested: 14 °C oyster, 12 °C lion's mane (wet season); 18 °C and 14 °C (dry season).` + (S.setp < 10 ? ' Coil icing risk.' : '');
  $('bags').value = S.bags; $('setp').value = S.setp;
}
for (const [g, k] of [['cSeason', 'season'], ['cVar', 'variety'], ['cUnit', 'unit'], ['cSpeed', 'speed']]) $(g).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S[k] = k === 'speed' ? Number(b.dataset.v) : b.dataset.v; if (k === 'variety' || k === 'season') S.setp = Sim.defaultSetp(S.variety, S.season); syncButtons(); hud(); });
$('bags').addEventListener('input', e => { S.bags = Number(e.target.value); syncButtons(); });
$('setp').addEventListener('input', e => { S.setp = Number(e.target.value); syncButtons(); });
$('bDoor').addEventListener('click', () => { S.door = !S.door; syncButtons(); hud(); });
$('bPDoor').addEventListener('click', () => { S.pdoor = !S.pdoor; syncButtons(); hud(); });
$('bFault').addEventListener('click', () => { S.fault = !S.fault; syncButtons(); hud(); });
$('bPause').addEventListener('click', () => { S.paused = !S.paused; syncButtons(); });
$('bReset').addEventListener('click', () => { const keep = { speed: S.speed, variety: S.variety, setp: S.setp, bags: S.bags, unit: S.unit, season: S.season }; S = Object.assign(Sim.init(), keep); S.Tr = Sim.targetOf(S); S.Tp = S.setp; attachProgram(); syncButtons(); hud(); });
$('bProg').addEventListener('click', () => { useProgram = !useProgram; $('bProg').setAttribute('aria-pressed', useProgram); attachProgram(); });
$('bWire').addEventListener('click', () => { wires.visible = !wires.visible; if (!wires.visible) hoverIO = -1; syncButtons(); });
$('bLabels').addEventListener('click', () => { showLabels = !showLabels; syncButtons(); });
$('bBeams').addEventListener('click', () => { beams.visible = !beams.visible; syncButtons(); });
$('bAssumed').addEventListener('click', () => { const on = !(assumedBoxes[0]?.visible); for (const b of assumedBoxes) { b.visible = on; b.update(); } syncButtons(); });
syncButtons(); hud();

/* ---------- loop ---------- */
let last = performance.now(), hudT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (!S.paused) {
    const h = dt * S.speed / 60, n = Math.ceil(h / (1 / 240));
    for (let i = 0; i < n; i++) Sim.step(S, h / n);
    stepParts(dt); stepWater(dt); visuals(dt);
  } else visuals(0);
  stepSignals(S.paused ? 0 : dt);
  if (tween) {
    tween.k = Math.min(1, tween.k + dt / .8); const e = tween.k < .5 ? 2 * tween.k ** 2 : 1 - ((-2 * tween.k + 2) ** 2) / 2;
    camera.position.lerpVectors(tween.p0, tween.p, e); controls.target.lerpVectors(tween.t0, tween.t, e);
    if (tween.k >= 1) tween = null;
  }
  controls.update(); fade(dt);
  renderer.render(scene, camera); drawLabels();
  hudT += dt; if (hudT > .25) { hudT = 0; hud(); }
  requestAnimationFrame(frame);
}
resize();
// draw one frame of particles even when paused (reduced motion)
stepParts(0); stepWater(0); visuals(0);
requestAnimationFrame(frame);
