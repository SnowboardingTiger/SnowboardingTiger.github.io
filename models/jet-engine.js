// A generic high-bypass turbofan. Axis along x, intake at +x. y up. Units ~ 1 m.
import * as THREE from "../vendor/three.min.js";
import { mat } from "./kit.js";

function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  return o;
}
const cylX = (r1, r2, h, m, x, seg = 64, open = false) => mesh(new THREE.CylinderGeometry(r1, r2, h, seg, 1, open).rotateZ(Math.PI / 2), m, x, 0, 0);
const ti = () => mat.aluminium(0xb8bcc3);

export function rotor(r0, r1, n, m, twist = 0.5, chord = 0.12) {
  const g = new THREE.Group();
  g.add(cylX(r0, r0, chord * 0.8, mat.aluminium(0x8a8e95), 0, 32));
  for (let k = 0; k < n; k++) {
    const b = mesh(new THREE.BoxGeometry(chord, r1 - r0, 0.012), m, 0, (r0 + r1) / 2, 0);
    b.rotation.y = twist;
    const arm = new THREE.Group();
    arm.add(b);
    arm.rotation.x = (k / n) * Math.PI * 2;
    g.add(arm);
  }
  return g;
}
export const COMP_X = [0.85, 0.72, 0.6, 0.48, 0.36, 0.24];
export const TURB_X = [-0.32, -0.46, -0.6, -0.74];

export const parts = [
  {
    id: "nacelle", name: "NACELLE", why: "the smooth outer cowling", explode: [0, 1.4, 0],
    anchor: [0.4, 1.02, 0.2], topAnchor: [0.6, 1.04, 0.0],
    build() {
      const g = new THREE.Group();
      g.add(cylX(1.02, 0.95, 1.8, new THREE.MeshPhysicalMaterial({ color: 0xe9e6df, roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 1 }), 0.5, 64, true));
      g.add(mesh(new THREE.TorusGeometry(1.02, 0.05, 12, 64).rotateY(Math.PI / 2), mat.aluminium(0xc9cdd3), 1.4, 0, 0));
      return g;
    },
  },
  {
    id: "fan", name: "FAN", why: "the giant blades at the front", explode: [1.3, 0.2, 0],
    anchor: [1.25, 0.7, 0.3], topAnchor: [1.25, 0.6, 0.0],
    build() {
      const g = new THREE.Group();
      const f = rotor(0.22, 0.96, 22, ti(), 0.7, 0.18); f.name = "fan";
      f.add(mesh(new THREE.ConeGeometry(0.24, 0.35, 32).rotateZ(-Math.PI / 2), mat.matte(0x2a2c31, 0.4, 0.4), 0.2, 0, 0));
      f.position.x = 1.25;
      g.add(f);
      return g;
    },
  },
  {
    id: "compressor", name: "COMPRESSOR", why: "rows of blades that squeeze air", explode: [0.4, 0.8, 1.0],
    anchor: [0.55, 0.45, 0.1], topAnchor: [0.55, 0.47, 0.0],
    build() {
      const g = new THREE.Group();
      const c = new THREE.Group(); c.name = "comp";
      COMP_X.forEach((x, i) => { const r = rotor(0.16, 0.44 - i * 0.03, 28, ti(), 0.5, 0.07); r.position.x = x; c.add(r); });
      g.add(c);
      return g;
    },
  },
  {
    id: "combustor", name: "COMBUSTOR", why: "where the fuel burns", explode: [0, -0.9, 1.0],
    anchor: [0.0, 0.42, 0.1], topAnchor: [0.0, 0.45, 0.0],
    build() {
      const g = new THREE.Group();
      const m = new THREE.MeshStandardMaterial({ color: 0x8a6d3b, metalness: 0.8, roughness: 0.4, emissive: 0xff5a1f, emissiveIntensity: 0, transparent: true, opacity: 1 });
      m.name = "burnMat";
      g.add(mesh(new THREE.TorusGeometry(0.3, 0.09, 16, 48).rotateY(Math.PI / 2).scale(1.8, 1, 1), m, 0.02, 0, 0));
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.1, 8), mat.aluminium(0xc9cdd3), 0.18, Math.cos(a) * 0.3, Math.sin(a) * 0.3).rotateZ(Math.PI / 2)); }
      return g;
    },
  },
  {
    id: "turbine", name: "TURBINE", why: "spun by the hot gas", explode: [-0.6, 0.8, 1.0],
    anchor: [-0.53, 0.42, 0.1], topAnchor: [-0.53, 0.44, 0.0],
    build() {
      const g = new THREE.Group();
      const t = new THREE.Group(); t.name = "turb";
      const hot = new THREE.MeshStandardMaterial({ color: 0x9a8a70, metalness: 0.9, roughness: 0.35, emissive: 0xff5a1f, emissiveIntensity: 0, transparent: true, opacity: 1 });
      hot.name = "turbMat";
      TURB_X.forEach((x, i) => { const r = rotor(0.18, 0.38 + i * 0.02, 32, hot, -0.5, 0.07); r.position.x = x; t.add(r); });
      g.add(t);
      return g;
    },
  },
  {
    id: "shaft", name: "SHAFT", why: "lets the turbine drive the front", explode: [0, -1.3, 0],
    anchor: [0.4, 0.05, 0.08], topAnchor: [0.4, 0.07, 0.0],
    build() { const g = new THREE.Group(); g.add(cylX(0.05, 0.05, 2.4, mat.aluminium(0xc9cdd3), 0.05, 20)); return g; },
  },
  {
    id: "casing", name: "CORE CASING", why: "holds the hot core together", explode: [0, -0.4, -1.3],
    anchor: [0.2, 0.52, 0.1], topAnchor: [0.2, 0.54, 0.0],
    build() { const g = new THREE.Group(); g.add(cylX(0.5, 0.42, 1.9, new THREE.MeshPhysicalMaterial({ color: 0x8a8e95, metalness: 0.8, roughness: 0.4, side: THREE.DoubleSide, transparent: true, opacity: 1 }), 0.05, 64, true)); return g; },
  },
  {
    id: "nozzle", name: "EXHAUST NOZZLE", why: "fires the hot gas out the back", explode: [-1.3, 0.0, 0],
    anchor: [-1.3, 0.4, 0.1], topAnchor: [-1.3, 0.42, 0.0],
    build() {
      const g = new THREE.Group();
      g.add(cylX(0.42, 0.32, 0.6, mat.matte(0x3a3d43, 0.5, 0.6), -1.2, 64, true));
      g.add(mesh(new THREE.ConeGeometry(0.2, 0.6, 32).rotateZ(Math.PI / 2), mat.matte(0x2a2c31, 0.5, 0.6), -1.3, 0, 0));
      return g;
    },
  },
];
