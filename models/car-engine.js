// A generic inline-four petrol engine. y up, x along the crankshaft, z across. Units ~ 10 cm.
import * as THREE from "../vendor/three.min.js";
import { mat } from "./kit.js";

function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  return o;
}
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r, h, m, x, y, z, seg = 32) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);
const cylX = (r, h, m, x, y, z, seg = 32) => mesh(new THREE.CylinderGeometry(r, r, h, seg).rotateZ(Math.PI / 2), m, x, y, z);

export const CX = [-0.75, -0.25, 0.25, 0.75];
export const R = 0.2, L = 0.62, BORE = 0.18, PH = 0.2; // crank throw, rod length, bore radius, piston height
export const HEAD_Y = 1.18;
export const TDC = [0, 180, 180, 0]; // crank angle offset per cylinder (1&4 together, 2&3 together)
export const FIRE = [0, 540, 180, 360]; // 4-stroke phase offset per cylinder: firing order 1-3-4-2
const steel = () => mat.aluminium(0xc9cdd3);
const dark = () => mat.matte(0x2a2c31, 0.5, 0.4);

export const parts = [
  {
    id: "cover", name: "VALVE COVER", why: "keeps the oil in up top", explode: [0, 1.6, 0],
    anchor: [1.05, 1.55, 0.2], topAnchor: [0.3, 1.62, 0.1],
    build() { const g = new THREE.Group(); g.add(box(2.1, 0.16, 0.6, mat.matte(0xff5a1f, 0.4, 0.3), 0, 1.55, 0)); return g; },
  },
  {
    id: "cam", name: "CAMSHAFT", why: "opens the valves on time", explode: [0, 1.25, -0.6],
    anchor: [1.05, 1.42, -0.12], topAnchor: [0.4, 1.47, -0.12],
    build() {
      const g = new THREE.Group();
      const c = new THREE.Group(); c.name = "cam";
      c.add(cylX(0.035, 2.0, steel(), 0, 0, 0, 16));
      CX.forEach((x) => [-0.07, 0.07].forEach((dx) => { const lobe = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 24).rotateZ(Math.PI / 2).scale(1, 1.4, 1).translate(0, 0.02, 0), steel(), x + dx, 0, 0); c.add(lobe); }));
      c.position.set(0, 1.42, -0.12);
      g.add(c);
      return g;
    },
  },
  {
    id: "valves", name: "VALVES", why: "let air in and gas out", explode: [0, 0.95, 0.6],
    anchor: [0.85, 1.25, 0.1], topAnchor: [0.75, 1.3, 0.1],
    build() {
      const g = new THREE.Group();
      CX.forEach((x, i) => [-0.07, 0.07].forEach((dx, j) => {
        const v = new THREE.Group(); v.name = `v${i}${j}`;
        v.add(cyl(0.012, 0.26, steel(), 0, 0.13, 0, 8));
        v.add(cyl(0.055, 0.015, steel(), 0, 0, 0, 20));
        v.position.set(x + dx, HEAD_Y, j ? 0.1 : -0.1);
        g.add(v);
      }));
      return g;
    },
  },
  {
    id: "plugs", name: "SPARK PLUGS", why: "light the fuel", explode: [0, 1.3, 0.9],
    anchor: [0.85, 1.35, 0.0], topAnchor: [0.75, 1.42, 0.0],
    build() {
      const g = new THREE.Group();
      CX.forEach((x) => { g.add(cyl(0.025, 0.2, mat.matte(0xeeeae2, 0.3), x, 1.32, 0, 12)); g.add(cyl(0.012, 0.06, steel(), x, 1.2, 0, 8)); });
      return g;
    },
  },
  {
    id: "pistons", name: "PISTONS", why: "get pushed down by each bang", explode: [0, 0.45, 1.0],
    anchor: [0.95, 0.9, 0.1], topAnchor: [0.75, 1.0, 0.0],
    build() {
      const g = new THREE.Group();
      CX.forEach((x, i) => {
        const p = new THREE.Group(); p.name = `p${i}`;
        p.add(cyl(BORE - 0.005, PH, steel(), 0, 0, 0));
        for (const dy of [0.06, 0.03]) p.add(mesh(new THREE.TorusGeometry(BORE - 0.003, 0.006, 6, 32).rotateX(Math.PI / 2), dark(), 0, dy, 0));
        p.position.set(x, 0.8, 0);
        g.add(p);
      });
      return g;
    },
  },
  {
    id: "rods", name: "CONNECTING RODS", why: "link pistons to the crank", explode: [0, 0.1, 1.2],
    anchor: [0.85, 0.45, 0.05], topAnchor: [0.75, 0.55, 0.05],
    build() {
      const g = new THREE.Group();
      CX.forEach((x, i) => { const r = box(0.06, L, 0.05, steel(), x, 0.4, 0); r.name = `r${i}`; r.geometry.translate(0, 0, 0); g.add(r); });
      return g;
    },
  },
  {
    id: "crank", name: "CRANKSHAFT", why: "turns up-and-down into spinning", explode: [0, -0.6, 0.6],
    anchor: [1.2, 0, 0.1], topAnchor: [0.5, 0.1, 0.1],
    build() {
      const g = new THREE.Group();
      const c = new THREE.Group(); c.name = "crank";
      c.add(cylX(0.06, 2.3, steel(), 0, 0, 0, 20));
      CX.forEach((x, i) => {
        const a = (TDC[i] * Math.PI) / 180;
        const pin = cylX(0.05, 0.12, steel(), x, Math.cos(a) * R, Math.sin(a) * R, 20);
        c.add(pin);
        for (const dx of [-0.08, 0.08]) { const web = box(0.04, R + 0.12, 0.16, steel(), x + dx, Math.cos(a) * R / 2, Math.sin(a) * R / 2); web.rotation.x = -a; c.add(web); }
      });
      g.add(c);
      return g;
    },
  },
  {
    id: "block", name: "ENGINE BLOCK", why: "the cast metal body", explode: [0, 0, -1.2],
    anchor: [1.08, 0.7, 0.3], topAnchor: [0.0, 1.12, 0.32],
    build() {
      const g = new THREE.Group();
      const m = new THREE.MeshPhysicalMaterial({ color: 0x8a8e95, metalness: 0.7, roughness: 0.5, transparent: true, opacity: 1 });
      g.add(box(2.1, 1.0, 0.04, m, 0, 0.65, -0.32));
      g.add(box(2.1, 1.0, 0.04, m, 0, 0.65, 0.32));
      g.add(box(0.04, 1.0, 0.64, m, -1.05, 0.65, 0));
      g.add(box(0.04, 1.0, 0.64, m, 1.05, 0.65, 0));
      g.add(box(2.1, 0.2, 0.68, m, 0, HEAD_Y + 0.05, 0));
      CX.forEach((x) => g.add(mesh(new THREE.CylinderGeometry(BORE + 0.012, BORE + 0.012, 0.8, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.6, roughness: 0.4, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false }), x, 0.75, 0)));
      return g;
    },
  },
  {
    id: "flywheel", name: "FLYWHEEL", why: "smooths out the pulses", explode: [-1.0, -0.2, 0],
    anchor: [-1.25, 0.4, 0.1], topAnchor: [-1.25, 0.46, 0.0],
    build() {
      const g = new THREE.Group();
      const f = new THREE.Group(); f.name = "fly";
      f.add(cylX(0.42, 0.08, dark(), 0, 0, 0, 48));
      for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2; f.add(box(0.06, 0.03, 0.03, steel(), 0, Math.cos(a) * 0.43, Math.sin(a) * 0.43)); }
      f.position.set(-1.25, 0, 0);
      g.add(f);
      return g;
    },
  },
  {
    id: "pan", name: "OIL PAN", why: "holds the oil underneath", explode: [0, -1.1, 0],
    anchor: [1.0, -0.35, 0.25], topAnchor: [0.3, -0.24, 0.25],
    build() { const g = new THREE.Group(); g.add(box(2.0, 0.3, 0.62, dark(), 0, -0.38, 0)); return g; },
  },
];
