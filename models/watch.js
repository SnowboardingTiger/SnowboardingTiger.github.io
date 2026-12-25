// A generic hand-wound mechanical watch, lying face up. y up. Units ~ 1 cm.
// Wheels sit in the x-z plane; positions are schematic, not a copy of any real calibre.
import * as THREE from "../vendor/three.min.js";
import { mat } from "./kit.js";

function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  return o;
}
const cyl = (r, h, m, x, y, z, seg = 48) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);
const brass = () => new THREE.MeshPhysicalMaterial({ color: 0xd9b45a, metalness: 1, roughness: 0.28 });
const steel = () => mat.aluminium(0xc9cdd3);

export function gear(r, teeth, m, h = 0.025, pointed = false) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, h, 48), m));
  for (let k = 0; k < teeth; k++) {
    const a = (k / teeth) * Math.PI * 2;
    const t = mesh(pointed ? new THREE.ConeGeometry(0.018, 0.06, 4).rotateZ(-Math.PI / 2) : new THREE.BoxGeometry(0.04, h, 0.025), m, Math.cos(a) * r, 0, Math.sin(a) * r);
    t.rotation.y = -a;
    g.add(t);
  }
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, h + 0.06, 16), steel()));
  return g;
}

export const W = {
  barrel: [-0.38, 0.22], centre: [0, 0], third: [0.28, -0.18], fourth: [0.34, 0.2],
  escape: [0.42, 0.46], pallet: [0.5, 0.62], balance: [0.25, 0.8], crown: [1.12, 0],
};
const Y = 0.06;

export const parts = [
  {
    id: "dial", name: "DIAL AND HANDS", why: "show you the time", explode: [0, 1.0, 0],
    anchor: [0.95, 0.32, 0.2], topAnchor: [0.0, 0.33, -0.5],
    build() {
      const g = new THREE.Group();
      g.add(cyl(1.0, 0.02, mat.matte(0xeeeae2, 0.5), 0, 0.3, 0, 64));
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.add(mesh(new THREE.BoxGeometry(0.03, 0.01, 0.12), mat.matte(0x15171a, 0.5), Math.sin(a) * 0.85, 0.315, -Math.cos(a) * 0.85).rotateY(-a)); }
      const hh = new THREE.Group(); hh.name = "hour"; hh.add(mesh(new THREE.BoxGeometry(0.05, 0.01, 0.5), mat.matte(0x15171a, 0.4), 0, 0, -0.22)); hh.position.y = 0.33; g.add(hh);
      const mh = new THREE.Group(); mh.name = "minute"; mh.add(mesh(new THREE.BoxGeometry(0.035, 0.01, 0.78), mat.matte(0x15171a, 0.4), 0, 0, -0.36)); mh.position.y = 0.34; g.add(mh);
      const sh = new THREE.Group(); sh.name = "second"; sh.add(mesh(new THREE.BoxGeometry(0.015, 0.01, 0.82), mat.accent(), 0, 0, -0.34)); sh.position.y = 0.35; g.add(sh);
      return g;
    },
  },
  {
    id: "crown", name: "CROWN", why: "the knob you wind", explode: [0.9, 0.2, 0],
    anchor: [W.crown[0] + 0.1, Y, W.crown[1]], topAnchor: [W.crown[0], Y + 0.12, W.crown[1]],
    build() {
      const g = new THREE.Group();
      const c = new THREE.Group(); c.name = "crown";
      const k = cyl(0.12, 0.14, steel(), 0, 0, 0, 24); k.rotation.z = Math.PI / 2; c.add(k);
      const stem = cyl(0.025, 0.25, steel(), -0.18, 0, 0, 12); stem.rotation.z = Math.PI / 2; c.add(stem);
      c.position.set(W.crown[0], Y, W.crown[1]);
      g.add(c);
      return g;
    },
  },
  {
    id: "barrel", name: "MAINSPRING", why: "a coiled spring that stores energy", explode: [-0.9, 0.35, 0.3],
    anchor: [W.barrel[0] - 0.3, Y, W.barrel[1]], topAnchor: [W.barrel[0], Y + 0.06, W.barrel[1]],
    build() {
      const g = new THREE.Group();
      const b = gear(0.3, 40, brass(), 0.06); b.name = "barrel"; b.position.set(W.barrel[0], Y, W.barrel[1]); g.add(b);
      const pts = []; for (let k = 0; k <= 200; k++) { const a = k * 0.25, r = 0.05 + 0.2 * (k / 200); pts.push(new THREE.Vector3(Math.cos(a) * r, 0.035, Math.sin(a) * r)); }
      const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.006, 4), steel()); sp.name = "spring"; b.add(sp);
      return g;
    },
  },
  {
    id: "train", name: "GEAR TRAIN", why: "sets how fast each hand turns", explode: [0, 0.6, -0.5],
    anchor: [W.third[0] + 0.15, Y, W.third[1]], topAnchor: [W.centre[0], Y + 0.04, W.centre[1]],
    build() {
      const g = new THREE.Group();
      [["centre", 0.24, 36], ["third", 0.17, 28], ["fourth", 0.15, 24]].forEach(([n, r, t]) => { const w = gear(r, t, brass()); w.name = n; w.position.set(W[n][0], Y, W[n][1]); g.add(w); });
      return g;
    },
  },
  {
    id: "escape", name: "ESCAPE WHEEL", why: "lets the gears move tick by tick", explode: [0.75, 0.55, 0.2],
    anchor: [W.escape[0] + 0.12, Y, W.escape[1]], topAnchor: [W.escape[0], Y + 0.04, W.escape[1]],
    build() { const g = new THREE.Group(); const w = gear(0.11, 15, steel(), 0.02, true); w.name = "escape"; w.position.set(W.escape[0], Y, W.escape[1]); g.add(w); return g; },
  },
  {
    id: "pallet", name: "PALLET FORK", why: "rocks to lock and release", explode: [0.9, 0.75, 0.6],
    anchor: [W.pallet[0] + 0.1, Y, W.pallet[1]], topAnchor: [W.pallet[0], Y + 0.04, W.pallet[1]],
    build() {
      const g = new THREE.Group();
      const f = new THREE.Group(); f.name = "pallet";
      f.add(mesh(new THREE.BoxGeometry(0.24, 0.02, 0.03), steel(), 0, 0, 0));
      f.add(mesh(new THREE.BoxGeometry(0.03, 0.02, 0.18), steel(), 0, 0, 0.08));
      for (const s of [-1, 1]) f.add(mesh(new THREE.BoxGeometry(0.03, 0.024, 0.05), new THREE.MeshPhysicalMaterial({ color: 0xc0182a, roughness: 0.1, clearcoat: 1 }), s * 0.11, 0, -0.03));
      f.position.set(W.pallet[0], Y + 0.01, W.pallet[1]);
      g.add(f);
      return g;
    },
  },
  {
    id: "balance", name: "BALANCE WHEEL", why: "swings back and forth to keep time", explode: [0.3, 1.0, 0.9],
    anchor: [W.balance[0] + 0.28, Y + 0.05, W.balance[1]], topAnchor: [W.balance[0], Y + 0.08, W.balance[1]],
    build() {
      const g = new THREE.Group();
      const b = new THREE.Group(); b.name = "balance";
      b.add(mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 64).rotateX(Math.PI / 2), brass()));
      for (let k = 0; k < 3; k++) { const s = mesh(new THREE.BoxGeometry(0.48, 0.015, 0.02), brass()); s.rotation.y = (k / 3) * Math.PI; b.add(s); }
      const pts = []; for (let k = 0; k <= 160; k++) { const a = k * 0.3, r = 0.03 + 0.12 * (k / 160); pts.push(new THREE.Vector3(Math.cos(a) * r, 0.03, Math.sin(a) * r)); }
      const hs = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.004, 4), steel()); hs.name = "hair"; b.add(hs);
      b.position.set(W.balance[0], Y + 0.05, W.balance[1]);
      g.add(b);
      return g;
    },
  },
  {
    id: "jewels", name: "JEWELS", why: "tiny bearings for every pivot", explode: [-0.6, 0.85, -0.6],
    anchor: [W.third[0] + 0.05, Y + 0.12, W.third[1]], topAnchor: [W.third[0], Y + 0.13, W.third[1]],
    build() {
      const g = new THREE.Group();
      const m = new THREE.MeshPhysicalMaterial({ color: 0xc0182a, roughness: 0.05, clearcoat: 1, emissive: 0x400008 });
      Object.values(W).slice(0, 7).forEach(([x, z]) => g.add(cyl(0.035, 0.02, m, x, Y + 0.1, z, 20)));
      return g;
    },
  },
  {
    id: "case", name: "CASE AND PLATE", why: "holds the whole movement", explode: [0, -0.7, 0],
    anchor: [1.08, -0.05, 0.3], topAnchor: [0, -0.02, -0.7],
    build() {
      const g = new THREE.Group();
      g.add(cyl(0.98, 0.04, mat.brushed(0xb8bcc3), 0, 0.0, 0, 64));
      g.add(mesh(new THREE.TorusGeometry(1.06, 0.08, 12, 64).rotateX(Math.PI / 2), steel(), 0, 0.12, 0));
      g.add(cyl(1.0, 0.04, mat.matte(0x2a2c31, 0.4, 0.6), 0, -0.1, 0, 64));
      return g;
    },
  },
];
