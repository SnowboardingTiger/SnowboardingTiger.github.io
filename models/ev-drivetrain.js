// A generic electric car drivetrain: floor battery + rear drive unit. y up, x = forward,
// z = across the car. Units ~ 50 cm. Rounded rects keep r < w/2.
import * as THREE from "../vendor/three.min.js";
import { slab, mat } from "./kit.js";

function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  return o;
}
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cylZ = (r, h, m, x, y, z, seg = 40, open = false) => mesh(new THREE.CylinderGeometry(r, r, h, seg, 1, open).rotateX(Math.PI / 2), m, x, y, z);

export const MOT = { x: -1.5, y: 0.42, z: 0.18 };
export const DIFF = { x: -1.5, y: 0.38, z: -0.18 };
export const WHEEL_Z = 1.0, AXLE_Y = 0.38;
export const NCOIL = 6;

export const parts = [
  {
    id: "battery", name: "BATTERY PACK", why: "thousands of cells under the floor", explode: [0.4, -0.5, 0],
    anchor: [1.2, 0.2, 0.6], topAnchor: [0.3, 0.3, 0.3],
    build() {
      const g = new THREE.Group();
      g.add(mesh(slab(2.4, 1.5, 0.1, 0.18, { bevel: 0.02 }).rotateX(-Math.PI / 2), mat.matte(0x2a2c31, 0.5, 0.4), 0.1, 0.2, 0));
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) g.add(box(0.34, 0.02, 0.4, mat.matte(0x3a3d43, 0.5, 0.3), -0.95 + i * 0.4, 0.3, -0.45 + j * 0.45));
      const lvl = box(1, 0.03, 0.08, mat.accent(), 0, 0.31, 0.68);
      lvl.geometry.translate(0.5, 0, 0);
      lvl.position.x = -1.0;
      lvl.name = "level";
      g.add(lvl);
      g.add(box(2.0, 0.03, 0.1, mat.matte(0x15171a, 0.6), 0.0, 0.305, 0.68));
      return g;
    },
  },
  {
    id: "inverter", name: "INVERTER", why: "turns battery DC into AC", explode: [0, 0.8, 0.2],
    anchor: [MOT.x + 0.3, 0.8, MOT.z], topAnchor: [MOT.x, 0.86, MOT.z],
    build() {
      const g = new THREE.Group();
      g.add(box(0.5, 0.16, 0.45, mat.aluminium(0x9aa0a8), MOT.x, 0.78, MOT.z));
      const cable = [new THREE.Vector3(-0.9, 0.3, 0.3), new THREE.Vector3(-1.2, 0.6, 0.3), new THREE.Vector3(MOT.x + 0.2, 0.78, MOT.z + 0.1)];
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cable), 30, 0.03, 10), mat.matte(0xff5a1f, 0.5)));
      return g;
    },
  },
  {
    id: "stator", name: "STATOR", why: "copper coils that make the field", explode: [-0.2, 0.45, 0.9],
    anchor: [MOT.x + 0.3, MOT.y, MOT.z + 0.1], topAnchor: [MOT.x, MOT.y + 0.3, MOT.z],
    build() {
      const g = new THREE.Group();
      g.add(cylZ(0.3, 0.4, mat.matte(0x5a5d63, 0.5, 0.6), MOT.x, MOT.y, MOT.z, 48, true));
      for (let k = 0; k < NCOIL; k++) {
        const a = (k / NCOIL) * Math.PI * 2;
        const m = new THREE.MeshStandardMaterial({ color: 0xc07a42, metalness: 1, roughness: 0.3, emissive: 0xff5a1f, emissiveIntensity: 0, transparent: true, opacity: 1 });
        m.name = `coil${k}`;
        const c = box(0.08, 0.1, 0.38, m, MOT.x + Math.cos(a) * 0.24, MOT.y + Math.sin(a) * 0.24, MOT.z);
        c.rotation.z = a;
        g.add(c);
      }
      return g;
    },
  },
  {
    id: "rotor", name: "ROTOR", why: "the only part that spins", explode: [-0.2, 0.35, 1.5],
    anchor: [MOT.x + 0.17, MOT.y, MOT.z + 0.25], topAnchor: [MOT.x, MOT.y + 0.17, MOT.z + 0.2],
    build() {
      const g = new THREE.Group();
      const r = new THREE.Group(); r.name = "rotor";
      r.add(cylZ(0.15, 0.42, mat.aluminium(0xb8bcc3)));
      for (let k = 0; k < 4; k++) { const b = box(0.04, 0.02, 0.44, mat.accent(), Math.cos(k * Math.PI / 2) * 0.15, Math.sin(k * Math.PI / 2) * 0.15, 0); b.rotation.z = k * Math.PI / 2; r.add(b); }
      r.add(cylZ(0.03, 0.7, mat.aluminium(0xc9cdd3), 0, 0, -0.1, 16));
      r.position.set(MOT.x, MOT.y, MOT.z);
      g.add(r);
      return g;
    },
  },
  {
    id: "gear", name: "REDUCTION GEAR", why: "one gear, no gear changes", explode: [-0.9, 0.5, 0.1],
    anchor: [MOT.x - 0.25, 0.4, -0.05], topAnchor: [MOT.x - 0.15, 0.62, -0.05],
    build() {
      const g = new THREE.Group();
      const big = new THREE.Group(); big.name = "big";
      big.add(cylZ(0.2, 0.05, mat.brushed(0xd9c37a)));
      for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; big.add(box(0.03, 0.03, 0.05, mat.brushed(0xd9c37a), Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0)); }
      big.position.set(MOT.x - 0.05, AXLE_Y + 0.02, -0.02);
      g.add(big);
      g.add(box(0.6, 0.6, 0.12, new THREE.MeshPhysicalMaterial({ color: 0x8a8e95, metalness: 0.7, roughness: 0.5, transparent: true, opacity: 0.3, depthWrite: false }), MOT.x - 0.05, 0.42, -0.02));
      return g;
    },
  },
  {
    id: "diff", name: "DIFFERENTIAL", why: "lets the wheels turn at different speeds", explode: [-0.8, 0.0, -0.6],
    anchor: [DIFF.x + 0.15, DIFF.y, DIFF.z - 0.05], topAnchor: [DIFF.x, DIFF.y + 0.14, DIFF.z],
    build() { const g = new THREE.Group(); g.add(mesh(new THREE.SphereGeometry(0.14, 24, 16), mat.aluminium(0x9aa0a8), DIFF.x, DIFF.y, DIFF.z)); return g; },
  },
  {
    id: "shafts", name: "DRIVESHAFTS", why: "carry the turn to the wheels", explode: [0, -0.3, 0],
    anchor: [DIFF.x + 0.05, AXLE_Y, 0.6], topAnchor: [DIFF.x, AXLE_Y + 0.04, 0.6],
    build() {
      const g = new THREE.Group();
      for (const s of [-1, 1]) { const sh = cylZ(0.035, 0.8, mat.aluminium(0xc9cdd3), DIFF.x, AXLE_Y, s * 0.55 + (s < 0 ? -0.05 : 0.05), 16); sh.name = s < 0 ? "shL" : "shR"; g.add(sh); }
      return g;
    },
  },
  {
    id: "wheels", name: "WHEELS", why: "where the motion meets the road", explode: [0, 0, 0],
    anchor: [MOT.x + 0.35, AXLE_Y, WHEEL_Z + 0.1], topAnchor: [MOT.x, AXLE_Y + 0.36, WHEEL_Z],
    build() {
      const g = new THREE.Group();
      for (const s of [-1, 1]) {
        const w = new THREE.Group(); w.name = s < 0 ? "wL" : "wR";
        w.add(mesh(new THREE.TorusGeometry(0.27, 0.09, 16, 48), mat.matte(0x15171a, 0.8)));
        w.add(cylZ(0.2, 0.1, mat.aluminium(0xb8bcc3)));
        for (let k = 0; k < 5; k++) { const sp = box(0.05, 0.36, 0.03, mat.aluminium(0x8a8e95), 0, 0, s * 0.05); sp.rotation.z = (k / 5) * Math.PI * 2; w.add(sp); }
        w.position.set(DIFF.x, AXLE_Y, s * WHEEL_Z);
        g.add(w);
      }
      return g;
    },
  },
];
