// A generic stemmed wireless earbud. Local frame: z = towards the ear canal (stack axis),
// y = down the stem. Units ~ 1 cm. (Rounded rects always keep r < w/2: a full-circle
// rounded rect has zero-length sides and hangs getSpacedPoints.)
import * as THREE from "../vendor/three.min.js";
import { slab, mat, rng } from "./kit.js";

function mesh(geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  return o;
}
const zUp = (g) => g.rotateX(Math.PI / 2);
const cylZ = (r1, r2, h, m, x = 0, y = 0, z = 0, seg = 48) => mesh(zUp(new THREE.CylinderGeometry(r1, r2, h, seg)), m, x, y, z);
const white = () => new THREE.MeshPhysicalMaterial({ color: 0xeeeae2, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.2 });
export const STEM = { y0: -0.3, y1: -1.25 };
export const OUTMICS = [[0, -1.18], [0, -0.55]];

export const parts = [
  {
    id: "tip", name: "EAR TIP", why: "soft seal for your ear", z: 0.42,
    anchor: [0.33, 0, 0], topAnchor: [0, 0.2, 0.08],
    build() {
      const g = new THREE.Group();
      const m = new THREE.MeshPhysicalMaterial({ color: 0xb8bcc3, roughness: 0.6, transparent: true, opacity: 0.85 });
      const pts = [[0.12, -0.12], [0.33, -0.1], [0.3, 0.02], [0.2, 0.1], [0.12, 0.12]].map(([r, z]) => new THREE.Vector2(r, z));
      const lg = new THREE.LatheGeometry(pts, 48);
      lg.rotateX(Math.PI / 2);
      g.add(mesh(lg, m));
      return g;
    },
  },
  {
    id: "mesh", name: "MESH FILTER", why: "keeps out earwax", z: 0.32,
    anchor: [0.2, 0, 0],
    build() {
      const g = new THREE.Group();
      g.add(cylZ(0.17, 0.17, 0.02, mat.matte(0x2a2c31, 0.8)));
      g.add(mesh(new THREE.TorusGeometry(0.17, 0.012, 8, 40), mat.accent(), 0, 0, 0.01));
      for (let k = -3; k <= 3; k++) {
        g.add(mesh(new THREE.BoxGeometry(0.3, 0.006, 0.004), mat.matte(0x5a5d63, 0.6), 0, k * 0.04, 0.012));
        g.add(mesh(new THREE.BoxGeometry(0.006, 0.3, 0.004), mat.matte(0x5a5d63, 0.6), k * 0.04, 0, 0.012));
      }
      return g;
    },
  },
  {
    id: "driver", name: "SPEAKER DRIVER", why: "the tiny speaker", z: 0.22,
    anchor: [0.4, 0, 0], topAnchor: [0, 0.05, 0.05],
    build() {
      const g = new THREE.Group();
      g.add(mesh(new THREE.TorusGeometry(0.36, 0.025, 10, 48), mat.matte(0x2a2c31, 0.5)));
      const cone = new THREE.Group();
      cone.name = "cone";
      cone.add(mesh(new THREE.ConeGeometry(0.34, 0.08, 48, 1, true).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.4, side: THREE.DoubleSide, transparent: true, opacity: 1 }), 0, 0, 0));
      cone.add(cylZ(0.12, 0.12, 0.02, mat.accent(), 0, 0, 0.035));
      g.add(cone);
      g.add(cylZ(0.18, 0.18, 0.08, mat.aluminium(0x9aa0a8), 0, 0, -0.07));
      g.add(mesh(new THREE.TorusGeometry(0.15, 0.02, 8, 40), mat.copper(), 0, 0, -0.03));
      return g;
    },
  },
  {
    id: "inmic", name: "INNER MIC", why: "hears what reaches your ear", z: 0.14,
    anchor: [0.35, 0.15, 0], topAnchor: [0.25, 0.15, 0.02],
    build() {
      const g = new THREE.Group();
      g.add(mesh(new THREE.RingGeometry(0.28, 0.36, 48), mat.matte(0x1d4a35, 0.55)));
      g.add(mesh(new THREE.BoxGeometry(0.1, 0.07, 0.05), mat.matte(0x8a8d92, 0.35, 0.8), 0.25, 0.15, 0.02));
      return g;
    },
  },
  {
    id: "battery", name: "BATTERY", why: "a cell smaller than a coin", z: 0.04,
    anchor: [0.36, 0, 0], topAnchor: [0, 0, 0.07],
    build() {
      const g = new THREE.Group();
      g.add(cylZ(0.3, 0.3, 0.12, mat.aluminium(0xc9cdd3)));
      g.add(cylZ(0.22, 0.22, 0.005, mat.accent(), 0, 0, 0.062));
      return g;
    },
  },
  {
    id: "board", name: "BLUETOOTH CHIP", why: "talks to your phone", z: -0.06,
    anchor: [0.4, -0.1, 0], topAnchor: [0, -0.1, 0.02],
    build() {
      const g = new THREE.Group();
      g.add(mesh(slab(0.62, 0.5, 0.2, 0.02, { bevel: 0.004 }), mat.matte(0x1d4a35, 0.55, 0.1), 0, -0.1, 0));
      g.add(mesh(new THREE.BoxGeometry(0.18, 0.18, 0.04), mat.matte(0x0b0c0e, 0.35, 0.2), 0, -0.1, 0.02));
      const r = rng(14);
      for (let i = 0; i < 9; i++) g.add(mesh(new THREE.BoxGeometry(0.04, 0.02, 0.02), mat.matte(0x8a6d3b, 0.4, 0.5), -0.22 + r() * 0.44, -0.3 + r() * 0.36, 0.015));
      // antenna trace along the stem
      g.add(mesh(new THREE.BoxGeometry(0.03, 0.8, 0.006), mat.brushed(0xd9c37a), 0.06, -0.75, 0));
      return g;
    },
  },
  {
    id: "touch", name: "TOUCH SENSOR", why: "tap to play or pause", z: -0.14,
    anchor: [0.36, -0.05, 0],
    build() {
      const g = new THREE.Group();
      g.add(mesh(slab(0.5, 0.42, 0.16, 0.01, { bevel: 0.002 }), mat.brushed(0xc07a42), 0, -0.05, 0));
      return g;
    },
  },
  {
    id: "outmics", name: "OUTER MICS", why: "hear the noise around you", z: -0.2,
    anchor: [0.12, OUTMICS[1][1], 0], topAnchor: [0, OUTMICS[0][1] + 0.3, 0.02],
    build() {
      const g = new THREE.Group();
      for (const [x, y] of OUTMICS) {
        g.add(mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), mat.matte(0x8a8d92, 0.35, 0.8), x, y, 0));
        g.add(cylZ(0.025, 0.025, 0.02, mat.matte(0x0b0c0e, 0.8), x, y, 0.03, 16));
      }
      g.add(mesh(new THREE.BoxGeometry(0.03, 0.65, 0.008), mat.matte(0xc9a46a, 0.5, 0.4), 0, -0.86, -0.02));
      return g;
    },
  },
  {
    id: "shell", name: "OUTER SHELL", why: "the part you see", z: -0.3,
    anchor: [0.48, -0.2, 0],
    build() {
      const g = new THREE.Group();
      const m = white();
      g.add(mesh(new THREE.SphereGeometry(0.45, 48, 24).scale(1, 0.9, 0.35), m, 0, -0.05, 0));
      g.add(mesh(slab(0.24, 1.1, 0.11, 0.18, { bevel: 0.05 }), m, 0, -0.85, 0));
      const grille = mat.matte(0x2a2c31, 0.8);
      g.add(cylZ(0.035, 0.035, 0.2, grille, 0, OUTMICS[0][1] - 0.15, 0, 16));
      return g;
    },
  },
];
