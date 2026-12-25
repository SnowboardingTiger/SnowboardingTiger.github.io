// Schematic 3D models for the science projects. They explain the principle and are
// not to scale. No process settings, compositions or client designs are shown.
//
// Each model is { parts: [...], az, el }. A part is
//   { id, name, why, explode: [x, y, z], build() -> THREE.Object3D }
// built in its assembled position; `explode` is where it moves when pulled apart.
import * as THREE from "../vendor/three.min.js";
import { mat, rng, slab } from "./kit.js";

/* ---------- helpers ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); return o; };
const box = (w, h, d, m, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
const cyl = (r, h, m, x = 0, y = 0, z = 0, seg = 40) => mesh(new THREE.CylinderGeometry(r, r, h, seg), m, x, y, z);
const ball = (r, m, x = 0, y = 0, z = 0) => mesh(new THREE.SphereGeometry(r, 24, 16), m, x, y, z);
const group = (...items) => { const g = new THREE.Group(); g.add(...items); return g; };
const clear = (hex, opacity = 0.3) => new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.15, clearcoat: 0.6, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false });
// Metal that still reads on a dark page (full metalness would mirror the dark room)
const metal = (hex) => new THREE.MeshStandardMaterial({ color: hex, metalness: 0.45, roughness: 0.34 });
const glow = (hex, k = 1) => new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: k, roughness: 0.4 });

const C = { carbon: 0x9db4f5, bond: 0x5f78d8, iron: 0xff8a3d, ligand: 0x35c9b4, gold: 0xe2b13c, steel: 0x8d97a8, silicon: 0x4a4f8f, oxide: 0x8fb7d9, violet: 0xb65cff, blue: 0x3d7dff, red: 0xff5a4d, dark: 0x343a4d };

function balls(points, r, m) {
  const o = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 14, 10), m, points.length);
  const M = new THREE.Matrix4();
  points.forEach((p, i) => o.setMatrixAt(i, M.makeTranslation(p.x, p.y, p.z)));
  o.computeBoundingSphere();
  return o;
}
function sticks(pairs, r, m) {
  const o = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, 1, 8), m, pairs.length);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V(0, 1, 0);
  pairs.forEach(([a, b], i) => {
    const d = b.clone().sub(a), L = d.length();
    M.compose(a.clone().add(b).multiplyScalar(0.5), Q.setFromUnitVectors(UP, d.divideScalar(L)), V(1, L, 1));
    o.setMatrixAt(i, M);
  });
  o.computeBoundingSphere();
  return o;
}
function bonds(points, max) {
  const out = [];
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++)
    if (points[i].distanceToSquared(points[j]) < max * max) out.push([points[i], points[j]]);
  return out;
}

// Flat honeycomb lattice of size w x d. a = bond length.
function lattice(w, d, a = 0.2) {
  const pts = [], dx = a * Math.sqrt(3), dz = a * 3;
  for (let ix = -Math.ceil(w / dx); ix <= Math.ceil(w / dx); ix++)
    for (let iz = -Math.ceil(d / dz); iz <= Math.ceil(d / dz); iz++)
      for (const [ox, oz] of [[0, 0], [dx / 2, a / 2], [dx / 2, a * 1.5], [0, a * 2]]) {
        const x = ix * dx + ox, z = iz * dz + oz;
        if (Math.abs(x) <= w / 2 && Math.abs(z) <= d / 2) pts.push(V(x, 0, z));
      }
  return pts;
}
function graphene(w, d, { a = 0.2, atom = C.carbon, bond = C.bond, wave = 0 } = {}) {
  const pts = lattice(w, d, a);
  if (wave) pts.forEach((p) => { p.y = wave * Math.sin(p.x * 2.1) * Math.cos(p.z * 1.7); });
  return group(balls(pts, a * 0.24, mat.matte(atom, 0.35, 0.2)), sticks(bonds(pts, a * 1.2), a * 0.1, mat.matte(bond, 0.4, 0.2)));
}

// Buckminsterfullerene: the 60 corners of a truncated icosahedron.
function c60(r, colour = C.carbon, bond = C.bond) {
  const f = (1 + Math.sqrt(5)) / 2, pts = [];
  for (const base of [[0, 1, 3 * f], [1, 2 + f, 2 * f], [f, 2, 2 * f + 1]])
    for (let s = 0; s < 8; s++) {
      const v = base.map((c, i) => (s >> i) & 1 ? -c : c);
      if (base[0] === 0 && s & 1) continue;
      for (let k = 0; k < 3; k++) pts.push(V(v[k % 3], v[(k + 1) % 3], v[(k + 2) % 3]));
    }
  const pairs = bonds(pts, 2.1), k = r / pts[0].length();
  pts.forEach((p) => p.multiplyScalar(k));
  return group(balls(pts, r * 0.085, mat.matte(colour, 0.35, 0.2)), sticks(pairs, r * 0.04, mat.matte(bond, 0.4, 0.2)));
}

function antibody(h, m) {
  const arm = (s) => [V(0, h * 0.55, 0), V(s * h * 0.3, h, 0)];
  return sticks([[V(0, 0, 0), V(0, h * 0.55, 0)], arm(1), arm(-1)], h * 0.06, m);
}
function virus(r) {
  const g = group(ball(r, mat.matte(0xff7a72, 0.5)));
  const pts = [];
  for (let i = 0; i < 26; i++) { const y = 1 - (2 * (i + 0.5)) / 26, a = i * 2.39996, q = Math.sqrt(1 - y * y); pts.push(V(q * Math.cos(a), y, q * Math.sin(a))); }
  g.add(sticks(pts.map((p) => [p.clone().multiplyScalar(r), p.clone().multiplyScalar(r * 1.35)]), r * 0.05, mat.matte(0xc93a3a)));
  g.add(balls(pts.map((p) => p.clone().multiplyScalar(r * 1.38)), r * 0.13, mat.matte(0xc93a3a)));
  return g;
}
// Thin curved flake
const flake = (w, d, m, bend = 0.15) => { const g = new THREE.PlaneGeometry(w, d, 10, 10).rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, bend * Math.sin((p.getX(i) / w) * 3) * Math.cos((p.getZ(i) / d) * 2.4) * w); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
const sheetMat = (hex = 0x5570c8) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide });

/* ---------- PhD: cage on graphene ---------- */
const cageCorners = () => { const R = 2.0, y = 0.62; const base = [0, 1, 2].map((k) => V(R * Math.cos((k * 2 * Math.PI) / 3), y, R * Math.sin((k * 2 * Math.PI) / 3))); return [...base, V(0, y + R * Math.SQRT2, 0)]; };
export const cage = {
  az: 0.5, el: 0.28,
  parts: [
    { id: "c60", name: "C60 guest", why: "The molecule the cage catches.", explode: [0, 3.3, 0], build() { const g = c60(0.86, 0xc7d4ff, 0x7f97f0); g.position.y = 1.33; return g; } },
    { id: "iron", name: "Iron(II) corners", why: "Four metal ions hold the cage together.", explode: [0, 1.5, 0], build: () => balls(cageCorners(), 0.26, mat.matte(C.iron, 0.35, 0.3)) },
    { id: "ligands", name: "Organic edges", why: "Six ligands form the edges of the tetrahedron.", explode: [0, 1.5, 0], build() { const c = cageCorners(), e = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) e.push([c[i], c[j]]); return sticks(e, 0.1, mat.matte(C.ligand, 0.4, 0.1)); } },
    { id: "graphene", name: "Graphene", why: "One atom thick. Its conductivity shifts when a cage, or a filled cage, sits on it.", explode: [0, 0, 0], build: () => graphene(6.4, 5.2, { a: 0.3 }) },
    { id: "oxide", name: "Silicon dioxide", why: "Insulates the graphene from the gate.", explode: [0, -0.9, 0], build: () => box(6.6, 0.3, 5.4, mat.matte(C.oxide, 0.3), 0, -0.3, 0) },
    { id: "silicon", name: "Silicon gate", why: "Applies the voltage that reads out the graphene.", explode: [0, -1.8, 0], build: () => box(6.6, 0.6, 5.4, mat.matte(C.silicon, 0.35, 0.4), 0, -0.76, 0) },
  ],
};

/* ---------- Hall bar device ---------- */
export const hallbar = {
  az: 0.7, el: 0.6,
  parts: [
    { id: "film", name: "Cage film", why: "Spin-coated into the open channel window.", explode: [0, 2.6, 0], build: () => box(1.9, 0.07, 0.72, new THREE.MeshPhysicalMaterial({ color: C.violet, transparent: true, opacity: 0.75, roughness: 0.2 }), 0, 0.2, 0) },
    { id: "alumina", name: "Alumina", why: "Atomic-layer-deposited insulation, with windows over the channel and pads.", explode: [0, 1.7, 0], build() {
      const s = new THREE.Shape(); s.moveTo(-3.2, -2.1); s.lineTo(3.2, -2.1); s.lineTo(3.2, 2.1); s.lineTo(-3.2, 2.1); s.closePath();
      const hole = (x, y, w, h) => { const p = new THREE.Path(); p.moveTo(x - w / 2, y - h / 2); p.lineTo(x - w / 2, y + h / 2); p.lineTo(x + w / 2, y + h / 2); p.lineTo(x + w / 2, y - h / 2); p.closePath(); s.holes.push(p); };
      hole(0, 0, 2, 0.8); hole(-2.4, 0, 0.9, 0.9); hole(2.4, 0, 0.9, 0.9);
      for (const x of [-0.9, 0.9]) for (const y of [-1.5, 1.5]) hole(x, y, 0.8, 0.7);
      return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false }).rotateX(-Math.PI / 2), clear(0x7be3d0, 0.35), 0, 0.14, 0);
    } },
    { id: "gold", name: "Gold contacts", why: "Evaporated chromium and gold, shaped by lift-off.", explode: [0, 0.95, 0], build() {
      const g = new THREE.Group(), m = metal(C.gold);
      for (const s of [-1, 1]) { g.add(box(1.1, 0.12, 1.1, m, s * 2.4, 0.08, 0), box(0.6, 0.12, 0.4, m, s * 1.65, 0.08, 0)); for (const z of [-1, 1]) g.add(box(0.95, 0.12, 0.8, m, s * 0.9, 0.08, z * 1.5), box(0.2, 0.12, 0.45, m, s * 0.9, 0.08, z * 0.95)); }
      return g;
    } },
    { id: "graphene", name: "Graphene Hall bar", why: "Patterned by laser lithography and oxygen plasma.", explode: [0, 0.35, 0], build() { const g = graphene(3.2, 0.7, { a: 0.13 }); for (const s of [-1, 1]) for (const z of [-1, 1]) { const t = graphene(0.22, 0.5, { a: 0.13 }); t.position.set(s * 0.9, 0, z * 0.58); g.add(t); } g.position.y = 0.03; return g; } },
    { id: "oxide", name: "Silicon dioxide", why: "The gate insulator.", explode: [0, -0.5, 0], build: () => box(6.4, 0.22, 4.2, mat.matte(C.oxide, 0.3), 0, -0.12, 0) },
    { id: "silicon", name: "Silicon", why: "The wafer, used as the back gate.", explode: [0, -1.2, 0], build: () => box(6.4, 0.45, 4.2, mat.matte(C.silicon, 0.35, 0.4), 0, -0.46, 0) },
  ],
};

/* ---------- Saliva biosensor ---------- */
export const biosensor = {
  az: 0.45, el: 0.62,
  parts: [
    { id: "virus", name: "Virus", why: "Binding here changes the impedance.", explode: [0, 3.0, 0], build() { const a = virus(0.26), b = virus(0.2); a.position.set(-2.0, 0.95, 0.2); b.position.set(-1.25, 0.85, -0.35); return group(a, b); } },
    { id: "saliva", name: "Saliva drop", why: "No swab needed.", explode: [0, 2.1, 0], build: () => mesh(new THREE.SphereGeometry(1.35, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1), clear(0x8fd0ff, 0.22), -1.7, 0.14, 0) },
    { id: "capture", name: "Capture layer", why: "Proteins that grab the target: antibodies first, then ACE2.", explode: [0, 1.2, 0], build() { const g = new THREE.Group(), m = mat.matte(C.ligand, 0.4); for (let i = 0; i < 19; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(i); const y = antibody(0.42, m); y.position.set(-1.7 + r * Math.cos(a), 0.16, r * Math.sin(a)); y.rotation.y = a; g.add(y); } return g; } },
    { id: "working", name: "Graphene electrode", why: "Screen-printed with a graphene ink I formulated.", explode: [0, 0.65, 0], build: () => group(cyl(0.82, 0.08, mat.matte(0x4b5fae, 0.5, 0.3), -1.7, 0.12, 0, 64), box(3.9, 0.05, 0.12, metal(0xc8ccd6), 1.1, 0.1, 0)) },
    { id: "counter", name: "Counter and reference", why: "One closes the circuit, the other fixes the potential.", explode: [0, 0.35, 0], build() {
      const g = new THREE.Group(), m = mat.matte(0x6a7695, 0.5, 0.3), ag = metal(0xc8ccd6);
      const arc = (a0, a1) => { const s = new THREE.Shape(); s.absarc(0, 0, 1.28, a0, a1, false); s.absarc(0, 0, 1.06, a1, a0, true); return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2), m, -1.7, 0.08, 0); };
      g.add(arc(0.45, Math.PI * 1.35), arc(Math.PI * 1.45, Math.PI * 1.86));
      for (const z of [-0.6, 0.6]) g.add(box(3.6, 0.05, 0.12, ag, 1.25, 0.1, z));
      for (const z of [-0.6, 0, 0.6]) g.add(box(0.8, 0.08, 0.34, ag, 3.0, 0.11, z));
      return g;
    } },
    { id: "film", name: "Polyimide film", why: "Flexible, low-cost and easy to print in volume.", explode: [0, -0.6, 0], build: () => mesh(slab(7.2, 3.2, 0.3, 0.14).rotateX(-Math.PI / 2), mat.matte(0xd99a2b, 0.4), 0, 0, 0) },
  ],
};

/* ---------- Naval coating ---------- */
export const navy = {
  az: 0.6, el: 0.35,
  parts: [
    { id: "flakes", name: "Graphene", why: "Links the zinc particles into one conductive network.", explode: [0, 2.6, 0], build() { const g = new THREE.Group(), r = rng(7); for (let i = 0; i < 26; i++) { const f = flake(0.95, 0.6, sheetMat(0x6f8cff), 0.12); f.position.set((r() - 0.5) * 3.9, 0.4 + r() * 1.3, (r() - 0.5) * 2.5); f.rotation.set((r() - 0.5) * 0.9, r() * 3, (r() - 0.5) * 0.9); g.add(f); } return g; } },
    { id: "zinc", name: "Zinc particles", why: "Corrode first, so the steel does not.", explode: [0, 1.3, 0], build() { const r = rng(3), p = []; let n = 0; while (p.length < 78 && n++ < 6000) { const v = V((r() - 0.5) * 4.4, 0.28 + r() * 1.5, (r() - 0.5) * 3.0); if (p.every((q) => q.distanceTo(v) > 0.44)) p.push(v); } return balls(p, 0.21, metal(0xb9c3d6)); } },
    { id: "binder", name: "Inorganic binder", why: "Holds the coating to the steel.", explode: [0, 0, 0], build: () => box(5, 2.0, 3.5, clear(0x9fb6ff, 0.14), 0, 1.02, 0) },
    { id: "steel", name: "Steel", why: "Ship plate, grit-blasted so the coating can grip.", explode: [0, -1.1, 0], build: () => box(5, 0.8, 3.5, metal(0x707a8c), 0, -0.4, 0) },
  ],
};

/* ---------- Aerogel ---------- */
export const aerogel = {
  az: 0.6, el: 0.3,
  parts: [
    { id: "sheets", name: "Graphene walls", why: "Thin reduced graphene oxide sheets with open pores between them.", explode: [0, 0.4, 0], build() {
      const g = new THREE.Group(), r = rng(11), m = [sheetMat(0x7f97ff), sheetMat(0x5a6fd0), sheetMat(0x9a7bff)];
      for (let i = 0; i < 120; i++) { const f = flake(0.95 + r() * 0.5, 0.8 + r() * 0.5, m[i % 3], 0.22); f.position.set((r() - 0.5) * 3, (r() - 0.5) * 3, (r() - 0.5) * 3); f.rotation.set(Math.PI / 2 + (r() - 0.5) * 1.0, r() * 6.3, r() * 6.3 * 0.2); g.add(f); }
      return g;
    } },
    { id: "oil", name: "Diesel", why: "Fills the pores and squeezes back out, so the sponge can be used again.", explode: [0, -3.4, 0], build() { const r = rng(23), p = []; let n = 0; while (p.length < 60 && n++ < 4000) { const v = V((r() - 0.5) * 2.9, (r() - 0.5) * 2.9, (r() - 0.5) * 2.9); if (p.every((q) => q.distanceTo(v) > 0.5)) p.push(v); } return balls(p, 0.19, new THREE.MeshPhysicalMaterial({ color: C.gold, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.9 })); } },
  ],
};

/* ---------- Battery coating ---------- */
const CELLS = [-2.4, -1.2, 0, 1.2, 2.4];
export const battery = {
  az: 0.5, el: 0.35,
  parts: [
    { id: "flakes", name: "Graphene flakes", why: "Carry heat sideways, away from the hot cell.", explode: [0, 0.4, 3.0], build() { const g = new THREE.Group(), r = rng(5); for (let i = 0; i < 46; i++) { const f = flake(0.62, 0.4, sheetMat(0x7f97ff), 0.08); f.position.set((r() - 0.5) * 5.9, (r() - 0.5) * 2.5, 0.82 + r() * 0.12); f.rotation.x = Math.PI / 2 + (r() - 0.5) * 0.25; g.add(f); } return g; } },
    { id: "silicone", name: "Silicone coating", why: "Sprayed on. It follows the shape of the cells.", explode: [0, 0.2, 1.7], build: () => box(6.3, 2.9, 0.24, clear(0xb9c8ff, 0.25), 0, 0, 0.88) },
    { id: "hot", name: "Overheating cell", why: "One hot cell can set off its neighbours. That is thermal runaway.", explode: [0, 1.6, 0], build: () => group(cyl(0.52, 2.5, glow(0xff4a2e, 0.55), 0, 0, 0), cyl(0.2, 0.16, metal(0xd5d9e2), 0, 1.32, 0)) },
    { id: "cells", name: "Lithium-ion cells", why: "The rest of the pack.", explode: [0, 0, 0], build() { const g = new THREE.Group(); for (const x of CELLS) if (x) g.add(cyl(0.52, 2.5, mat.matte(Math.abs(x) < 2 ? 0xe09a35 : 0x3f7fd6, 0.35, 0.3), x, 0, 0), cyl(0.2, 0.16, metal(0xd5d9e2), x, 1.32, 0)); return g; } },
    { id: "tray", name: "Pack tray", why: "Holds the cells.", explode: [0, -1.1, 0], build: () => box(6.4, 0.22, 1.7, mat.matte(C.dark, 0.5, 0.4), 0, -1.38, 0) },
  ],
};

/* ---------- Graphene-ferroelectric transistor ---------- */
export const gfet = {
  az: 0.55, el: 0.42,
  parts: [
    { id: "contacts", name: "Source and drain", why: "Current flows between them, through the graphene.", explode: [0, 2.1, 0], build: () => group(...[-1, 1].map((s) => box(1.0, 0.5, 2.6, metal(C.gold), s * 2.2, 0.98, 0))) },
    { id: "graphene", name: "Graphene channel", why: "Its resistance depends on the polarisation below it.", explode: [0, 1.2, 0], build() { const g = graphene(5.2, 2.4, { a: 0.2 }); g.position.y = 0.7; return g; } },
    { id: "ferro", name: "Ferroelectric", why: "Remembers its polarisation with the power off.", explode: [0, 0, 0], build() {
      const g = group(box(5.4, 0.95, 2.6, clear(0x5b8cff, 0.35), 0, 0.14, 0)), m = glow(0xffffff, 0.35);
      for (let i = 0; i < 7; i++) for (const z of [-0.75, 0, 0.75]) { const x = -2.25 + i * 0.75; g.add(cyl(0.035, 0.45, m, x, 0.06, z, 10), mesh(new THREE.ConeGeometry(0.1, 0.2, 14), m, x, 0.36, z)); }
      return g;
    } },
    { id: "gate", name: "Gate", why: "Flips the polarisation.", explode: [0, -0.9, 0], build: () => box(5.4, 0.2, 2.6, metal(C.gold), 0, -0.45, 0) },
    { id: "substrate", name: "Substrate", why: "The design suits the last stages of standard chip making.", explode: [0, -1.7, 0], build: () => box(6.2, 0.5, 3.2, mat.matte(C.silicon, 0.35, 0.4), 0, -0.82, 0) },
  ],
};

/* ---------- Graphite to graphene ---------- */
export const exfoliation = {
  az: 0.6, el: 0.3,
  parts: [0, 1, 2, 3, 4, 5].map((i) => ({
    id: `layer${i}`, name: i === 0 ? "Single layer" : i === 5 ? "Graphite" : `Layer ${i + 1}`,
    why: i === 0 ? "One sheet of carbon atoms: graphene." : i === 5 ? "Natural graphite is a stack of these sheets." : "High-pressure shear slides the sheets apart.",
    explode: [(2.5 - i) * 0.55, (2.5 - i) * 0.85, 0],
    build() { const g = graphene(5, 3.6, { a: 0.28, atom: i === 0 ? 0xffc83d : C.carbon, bond: i === 0 ? 0xd79a1c : C.bond, wave: 0.05 }); g.position.set((i % 2) * 0.28, (2.5 - i) * 0.36, 0); return g; },
  })),
};

/* ---------- Diffusion barrier ---------- */
function grains(n, w, d, h, y, hexes, seed) {
  const r = rng(seed), g = new THREE.Group(), s = w / n, rad = s / Math.sqrt(3), ms = hexes.map((c) => mat.matte(c, 0.45, 0.45));
  for (let i = 0; i < n; i++) for (let j = 0; j < Math.round(d / (rad * 1.5)); j++) {
    const k = 0.94 + r() * 0.06;
    g.add(mesh(new THREE.CylinderGeometry(rad * 0.97, rad * 0.97, h * k, 6), ms[Math.floor(r() * ms.length)], -w / 2 + s * (i + 0.5 + (j % 2) * 0.5) - s * 0.25, y - (h * (1 - k)) / 2, -d / 2 + rad * (j * 1.5 + 1)));
  }
  return g;
}
export const barrier = {
  az: 0.55, el: 0.3,
  parts: [
    { id: "gas", name: "Carbon-rich gas", why: "The furnace atmosphere that attacks the metal.", explode: [0, 2.4, 0], build() { const r = rng(2), p = []; for (let i = 0; i < 26; i++) p.push(V((r() - 0.5) * 4.6, 2.0 + r() * 0.9, (r() - 0.5) * 2.8)); return balls(p, 0.1, mat.matte(0x7a86a8, 0.5)); } },
    { id: "coating", name: "Inert coating", why: "Faces the gas and stays free of chromium.", explode: [0, 1.5, 0], build: () => grains(7, 5, 3.2, 0.9, 1.05, [0x9fb1d8, 0x8799c6, 0xb4c2e2], 4) },
    { id: "barrier", name: "Refractory-metal barrier", why: "The layer chromium cannot cross.", explode: [0, 0.6, 0], build: () => box(5.2, 0.26, 3.3, new THREE.MeshStandardMaterial({ color: C.violet, metalness: 0.6, roughness: 0.3, emissive: C.violet, emissiveIntensity: 0.25 }), 0, 0.44, 0) },
    { id: "chromium", name: "Chromium", why: "Moves outwards along grain boundaries when hot, and stops here.", explode: [0, 0, 1.6], build() { const r = rng(9), p = []; for (let i = 0; i < 46; i++) p.push(V((r() - 0.5) * 4.6, -0.95 + r() * 1.15, 1.62 + r() * 0.05)); return balls(p, 0.09, glow(0x35d07f, 0.5)); } },
    { id: "alloy", name: "Nickel-chromium alloy", why: "The pipe wall.", explode: [0, -0.7, 0], build: () => grains(6, 5, 3.2, 1.4, -0.42, [0x5d6880, 0x6c7893, 0x505a72], 6) },
  ],
};

/* ---------- Catalytic anti-coking coating ---------- */
export const coking = {
  az: 0.75, el: 0.3,
  parts: [
    { id: "methane", name: "Methane", why: "Leaves with the gas stream.", explode: [0, 1.6, 0], build() { const g = new THREE.Group(), r = rng(14), c = [], h = [], b = []; const T = [V(1, 1, 1), V(1, -1, -1), V(-1, 1, -1), V(-1, -1, 1)].map((v) => v.normalize().multiplyScalar(0.21)); for (let i = 0; i < 9; i++) { const p = V(-2.5 + i * 0.62, 0.25 + r() * 0.75, (r() - 0.5) * 1.1); c.push(p); T.forEach((t) => { const q = p.clone().add(t); h.push(q); b.push([p, q]); }); } g.add(balls(c, 0.13, mat.matte(0x8fa2d6, 0.4)), balls(h, 0.075, mat.matte(0xffffff, 0.3)), sticks(b, 0.025, mat.matte(0xb9c4e8))); return g; } },
    { id: "coke", name: "Coke", why: "Carbon that builds up and forces furnace shutdowns.", explode: [0, 0.7, 0], build() { const r = rng(8), p = []; for (let i = 0; i < 90; i++) { const a = Math.PI + 0.35 + r() * (Math.PI - 0.7), R = 1.28 - r() * 0.07; p.push(V(-2.6 + r() * 2.9, R * Math.sin(a), R * Math.cos(a))); } return balls(p, 0.11, mat.matte(0x3a4157, 0.9)); } },
    { id: "coating", name: "Catalytic coating", why: "Turns coke into methane using hydrogen already in the stream.", explode: [0, -0.5, 0], build: () => mesh(new THREE.CylinderGeometry(1.4, 1.4, 5.6, 64, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI), new THREE.MeshStandardMaterial({ color: C.ligand, roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide, emissive: C.ligand, emissiveIntensity: 0.12 })) },
    { id: "tube", name: "Furnace tube", why: "Cut open to show the inside wall.", explode: [0, -1.5, 0], build() { const s = new THREE.Shape(); s.absarc(0, 0, 1.85, Math.PI, 2 * Math.PI, false); s.absarc(0, 0, 1.43, 2 * Math.PI, Math.PI, true); return mesh(new THREE.ExtrudeGeometry(s, { depth: 5.6, bevelEnabled: false, curveSegments: 48 }).translate(0, 0, -2.8).rotateY(Math.PI / 2), metal(0x78849c)); } },
  ],
};

/* ---------- Self-healing alumina + fine carbide ---------- */
export const wear = {
  az: 0.55, el: 0.35,
  parts: [
    { id: "alumina", name: "Alumina skin", why: "Forms again by itself when it is damaged.", explode: [0, 1.5, 0], build() { const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: 0xe8eeff, roughness: 0.25, clearcoat: 0.6 }); g.add(box(2.9, 0.16, 3, m, -1.05, 1.12, 0), box(1.2, 0.16, 3, m, 1.9, 1.12, 0), box(0.9, 0.1, 3, glow(0xffc83d, 0.5), 0.85, 1.07, 0)); return g; } },
    { id: "aluminium", name: "Aluminium reserve", why: "Moves to the surface and becomes new alumina.", explode: [0, 0.8, 0], build() { const r = rng(21), p = []; for (let i = 0; i < 40; i++) p.push(V((r() - 0.5) * 4.6, 0.1 + r() * 0.85, (r() - 0.5) * 2.7)); return balls(p, 0.11, mat.matte(C.iron, 0.35, 0.3)); } },
    { id: "coating", name: "Coating", why: "Keeps the reserve in place.", explode: [0, 0.2, 0], build: () => box(5, 1.06, 3, clear(0x7f97ff, 0.28), 0, 0.51, 0) },
    { id: "carbide", name: "Fine tungsten carbide", why: "Second programme: smaller grains, for longer-wearing parts.", explode: [0, -0.7, 0], build() { const g = new THREE.Group(), r = rng(31), m = metal(0x9aa5bd); for (let i = 0; i < 150; i++) { const o = mesh(new THREE.IcosahedronGeometry(0.16 + r() * 0.05, 0), m, (r() - 0.5) * 4.75, -0.42 + (r() - 0.5) * 0.45, (r() - 0.5) * 2.75); o.rotation.set(r() * 3, r() * 3, 0); g.add(o); } return g; } },
    { id: "steel", name: "Steel part", why: "What the coatings protect.", explode: [0, -1.6, 0], build: () => box(5, 0.7, 3, metal(0x5f697d), 0, -1.12, 0) },
  ],
};

/* ---------- Wire-laser DED ---------- */
export const ded = {
  az: 0.55, el: 0.25,
  parts: [
    { id: "robot", name: "Robot arm", why: "Moves the head along each layer.", explode: [-0.9, 0.9, 0], build() {
      const g = new THREE.Group(), o = mat.matte(0xff9a2e, 0.35, 0.2), d = mat.matte(C.dark, 0.5, 0.4);
      const link = (a, b, r) => sticks([[a, b]], r, o), A = V(-3.6, -1.3, 0), B = V(-3.3, 1.6, 0), D = V(-1.2, 3.1, 0), E = V(0.05, 2.35, 0);
      g.add(cyl(0.7, 0.5, d, -3.6, -1.65, 0), link(A, B, 0.26), link(B, D, 0.22), link(D, E, 0.17));
      for (const [p, r] of [[A, 0.42], [B, 0.38], [D, 0.32], [E, 0.26]]) { const j = cyl(r, 0.62, d, p.x, p.y, p.z); j.rotation.x = Math.PI / 2; g.add(j); }
      return g;
    } },
    { id: "head", name: "Laser head", why: "Laser power was one of the settings we varied.", explode: [0, 1.1, 0], build: () => group(cyl(0.3, 0.9, metal(0xb8c2d8), 0.05, 1.75, 0), mesh(new THREE.ConeGeometry(0.3, 0.5, 40).rotateX(Math.PI), mat.matte(C.dark, 0.4, 0.5), 0.05, 1.05, 0), mesh(new THREE.ConeGeometry(0.1, 0.75, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xff5a4d, transparent: true, opacity: 0.75 }), 0.05, 0.5, 0)) },
    { id: "wire", name: "Steel wire", why: "Fed into the melt pool.", explode: [1.1, 0.6, 0], build: () => group(sticks([[V(0.12, 0.16, 0), V(1.5, 1.2, 0)]], 0.045, metal(0xd5dbea)), sticks([[V(0.9, 0.75, 0), V(1.8, 1.43, 0)]], 0.15, mat.matte(C.ligand, 0.4))) },
    { id: "pool", name: "Melt pool", why: "Too small leaves gaps. Too hot brings oxidation and spatter.", explode: [0, 0.3, 0], build: () => mesh(new THREE.SphereGeometry(0.34, 32, 16).scale(1.35, 0.35, 0.9), glow(0xffa022, 1.2), 0.02, 0.1, 0) },
    { id: "build", name: "Printed steel", why: "Built layer by layer, then sectioned, imaged and tested.", explode: [0, -0.3, 0], build() { const g = new THREE.Group(), m = [metal(0x8d97a8), metal(0x778196)]; for (let i = 0; i < 8; i++) { const w = i === 7 ? 1.5 : 3.0; g.add(mesh(slab(w, 1.7, 0.16, 0.19, { bevel: 0.06 }).rotateX(-Math.PI / 2), m[i % 2], i === 7 ? -0.72 : 0, -1.42 + i * 0.2, 0)); } return g; } },
    { id: "plate", name: "Build plate", why: "Where the first layer sticks.", explode: [0, -1.0, 0], build: () => box(8.6, 0.3, 3, mat.matte(0x3e465c, 0.5, 0.5), -0.6, -1.78, 0) },
  ],
};

/* ---------- Alloy ageing chamber ---------- */
export const chamber = {
  az: 0.5, el: 0.28,
  parts: [
    { id: "door", name: "Door", why: "Coupons come out at set times for testing.", explode: [0, 0, 2.6], build: () => group(box(4.6, 3.4, 0.08, clear(0xa9c8ff, 0.2), 0, 0, 1.45), box(0.12, 0.9, 0.16, metal(0xd5dbea), 2.0, 0, 1.58)) },
    { id: "coupons", name: "Alloy coupons", why: "Candidate metals, pulled to breaking after ageing.", explode: [0, 0.2, 1.3], build() { const g = new THREE.Group(), h = [0x9fb1d8, 0xd0a25a, 0x8d97a8, 0xb07a5a, 0xc6cddd, 0x7f8ba5]; h.forEach((c, i) => { const x = -1.6 + i * 0.64; const s = new THREE.Shape(); s.moveTo(-0.2, -0.8); s.lineTo(0.2, -0.8); s.lineTo(0.2, -0.45); s.lineTo(0.1, -0.3); s.lineTo(0.1, 0.3); s.lineTo(0.2, 0.45); s.lineTo(0.2, 0.8); s.lineTo(-0.2, 0.8); s.lineTo(-0.2, 0.45); s.lineTo(-0.1, 0.3); s.lineTo(-0.1, -0.3); s.lineTo(-0.2, -0.45); s.closePath(); g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), metal(c), x, 0.1, 0)); }); g.add(box(4.1, 0.06, 0.1, metal(0xd5dbea), 0, 0.98, 0.04)); return g; } },
    { id: "liquid", name: "Contaminant environment", why: "Simulates the client's process, made to a known standard.", explode: [0, 0, 0], build: () => box(4.4, 1.7, 2.2, clear(0x35d0a0, 0.2), 0, -0.15, 0) },
    { id: "heater", name: "Heater", why: "Holds the chamber at up to 70 °C.", explode: [0, -1.4, 0], build: () => box(4.2, 0.22, 2.0, glow(0xff5a2e, 0.7), 0, -1.35, 0) },
    { id: "box", name: "Insulated chamber", why: "Designed and built for this study. It is still in use.", explode: [0, 0, -1.4], build() { const m = mat.matte(0x55618a, 0.5, 0.3); return group(box(5, 0.2, 3, m, 0, 1.8, 0), box(5, 0.2, 3, m, 0, -1.8, 0), box(0.2, 3.5, 3, m, -2.4, 0, 0), box(0.2, 3.5, 3, m, 2.4, 0, 0), box(4.8, 3.5, 0.2, m, 0, 0, -1.4)); } },
  ],
};

/* ---------- Hemp composite ---------- */
export const hemp = {
  az: 0.6, el: 0.35,
  parts: [
    { id: "top", name: "Hot-press plate", why: "Heat and pressure form the part.", explode: [0, 2.2, 0], build: () => group(box(4.8, 0.4, 3.4, metal(0x8d97a8), 0, 1.15, 0), cyl(0.5, 0.7, metal(0xc6cddd), 0, 1.7, 0)) },
    { id: "fibres", name: "Hemp filler", why: "A natural, renewable filler.", explode: [0, 1.0, 0], build() { const r = rng(17), p = []; for (let i = 0; i < 130; i++) { const a = r() * Math.PI, L = 0.3 + r() * 0.45, c = V((r() - 0.5) * 3.5, (r() - 0.5) * 1.3, (r() - 0.5) * 2.2), d = V(Math.cos(a) * L, (r() - 0.5) * 0.25, Math.sin(a) * L); p.push([c.clone().sub(d), c.clone().add(d)]); } return sticks(p, 0.04, mat.matte(0x8fd06a, 0.6)); } },
    { id: "matrix", name: "Polymer matrix", why: "Binds the filler. Its limits set the safe temperature.", explode: [0, 0, 0], build: () => box(4.4, 1.6, 3.0, clear(0xffd98a, 0.2)) },
    { id: "bottom", name: "Lower plate", why: "The other half of the press.", explode: [0, -1.3, 0], build: () => box(4.8, 0.4, 3.4, metal(0x8d97a8), 0, -1.15, 0) },
  ],
};

/* ---------- Copper double helix ---------- */
export const helix = {
  az: 0.3, el: 0.12,
  parts: [0, 1].map((s) => ({
    id: `strand${s}`, name: s ? "Second strand" : "First strand", why: "An organic polymer chain that winds around the copper ions.", explode: [s ? 1.3 : -1.3, 0, 0],
    build() {
      const pts = Array.from({ length: 241 }, (_, i) => { const t = i / 240, a = t * Math.PI * 7 + s * Math.PI; return V(Math.cos(a) * 0.85, (t - 0.5) * 7, Math.sin(a) * 0.85); });
      const hex = s ? C.violet : C.blue, g = group(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.11, 12), mat.matte(hex, 0.3, 0.2)));
      g.add(balls(pts.filter((_, i) => i % 10 === 0), 0.19, mat.matte(hex, 0.3, 0.2)));
      return g;
    },
  })).concat({ id: "copper", name: "Copper ions", why: "A line of copper. Mixing its charge states raises the conductivity.", explode: [0, 0, 0], build: () => balls(Array.from({ length: 13 }, (_, i) => V(0, (i - 6) * 0.54, 0)), 0.2, new THREE.MeshStandardMaterial({ color: 0xe07b3a, metalness: 0.7, roughness: 0.25, emissive: 0xe07b3a, emissiveIntensity: 0.25 })) }),
};

/* ---------- Fullerene-amino acid ---------- */
export const fullerene = {
  az: 0.5, el: 0.15,
  parts: [
    { id: "c60", name: "C60", why: "Accepts electrons in a solar cell.", explode: [-0.5, 0, 0], build() { const g = c60(1.7); g.position.x = -1.1; return g; } },
    { id: "ring", name: "Pyrrolidine ring", why: "Links the carbon ball to the amino acid.", explode: [0.4, 0, 0], build() { const p = Array.from({ length: 5 }, (_, i) => V(1.12 - Math.cos((i / 5) * 6.2832 + 0.63) * 0.52, Math.sin((i / 5) * 6.2832 + 0.63) * 0.52, 0)); return group(balls(p.slice(0, 2).concat(p.slice(3)), 0.14, mat.matte(0x8fa2d6, 0.4)), balls([p[2]], 0.17, mat.matte(C.blue, 0.35)), sticks(p.map((a, i) => [a, p[(i + 1) % 5]]), 0.05, mat.matte(0xb9c4e8))); } },
    { id: "acid", name: "Amino acid", why: "Acid groups bond to each other, so the molecules assemble themselves.", explode: [1.0, 0, 0], build() {
      const c = [V(2.25, 0.1, 0), V(2.75, 0.55, 0), V(3.35, 0.2, 0), V(2.6, -0.6, 0)], o = [V(3.85, 0.6, 0.1), V(3.45, -0.35, -0.1), V(3.1, -0.95, 0.1), V(2.15, -1.0, -0.1)], n = V(1.64, 0, 0);
      return group(balls(c, 0.15, mat.matte(0x8fa2d6, 0.4)), balls(o, 0.16, mat.matte(C.red, 0.35)), sticks([[n, c[0]], [c[0], c[1]], [c[1], c[2]], [c[0], c[3]], [c[2], o[0]], [c[2], o[1]], [c[3], o[2]], [c[3], o[3]]], 0.05, mat.matte(0xb9c4e8)));
    } },
  ],
};

/* ---------- Three grants ---------- */
const plinth = (x) => mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.28, 6), mat.matte(0x39437a, 0.4, 0.3), x, -1.1, 0);
export const grants = {
  az: 0.35, el: 0.32,
  parts: [
    { id: "water", name: "Metals for clean water", why: "Low-temperature metals for water purification.", explode: [-0.8, 0, 0], build() { const p = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) p.push(V(-2.7 + (x - 1) * 0.48, -0.45 + y * 0.48, (z - 1) * 0.48)); return group(plinth(-2.7), balls(p, 0.22, metal(0x8fc6e8))); } },
    { id: "anode", name: "Graphitic battery anode", why: "A new anode material for batteries.", explode: [0, 0.9, 0], build() { const g = group(plinth(0)); for (let i = 0; i < 4; i++) { const s = graphene(1.7, 1.5, { a: 0.18 }); s.position.y = -0.65 + i * 0.42; g.add(s); } const r = rng(4), p = []; for (let i = 0; i < 12; i++) p.push(V((r() - 0.5) * 1.3, -0.44 + (i % 3) * 0.42, (r() - 0.5) * 1.1)); g.add(balls(p, 0.1, glow(0xffc83d, 0.5))); return g; } },
    { id: "hand", name: "3D-printed robotic hands", why: "Printed hands for robots.", explode: [0.8, 0, 0], build() {
      const g = group(plinth(2.7), box(0.95, 0.85, 0.36, mat.matte(C.violet, 0.4, 0.2), 2.7, -0.45, 0)), j = [], b = [];
      for (let f = 0; f < 4; f++) { let p = V(2.35 + f * 0.235, 0.02, 0); for (let k = 0; k < 3; k++) { const q = p.clone().add(V((f - 1.5) * 0.02, 0.32 - k * 0.04, 0.05 * k)); j.push(p.clone()); b.push([p, q]); p = q; } j.push(p.clone()); }
      const t = [V(2.2, -0.55, 0.05), V(1.95, -0.25, 0.15), V(1.88, 0.05, 0.22)]; j.push(...t); b.push([t[0], t[1]], [t[1], t[2]]);
      g.add(balls(j, 0.085, metal(0xd5dbea)), sticks(b, 0.07, mat.matte(C.violet, 0.4, 0.2))); return g;
    } },
  ],
};

/* ---------- Cybomeld: a circular equaliser ---------- */
export const equaliser = {
  az: 0.5, el: 0.5,
  parts: [
    { id: "core", name: "Core", why: "The pulse in the middle.", explode: [0, 2.2, 0], build: () => group(
      mesh(new THREE.IcosahedronGeometry(0.62, 1), glow(C.violet, 0.7), 0, 1.15, 0),
      mesh(new THREE.IcosahedronGeometry(0.92, 1), new THREE.MeshBasicMaterial({ color: 0x9db4f5, wireframe: true, transparent: true, opacity: 0.7 }), 0, 1.15, 0)) },
    { id: "treble", name: "Treble", why: "The inner ring: quick and bright.", explode: [0, 1.1, 0], build: () => eqRing(40, 1.45, 0.11, 0.95, C.ligand, 5) },
    { id: "mids", name: "Mids", why: "The middle ring: melody and voices.", explode: [0, 0.4, 0], build: () => eqRing(44, 2.0, 0.15, 1.35, C.violet, 6) },
    { id: "bass", name: "Bass", why: "The outer ring: the part you feel.", explode: [0, -0.3, 0], build: () => eqRing(48, 2.65, 0.2, 1.8, C.blue, 12) },
    { id: "deck", name: "Deck", why: "What it all sits on.", explode: [0, -1.4, 0], build: () => group(cyl(3.1, 0.24, mat.matte(0x232b52, 0.35, 0.4), 0, -0.12, 0, 6), mesh(new THREE.TorusGeometry(2.98, 0.05, 10, 6).rotateX(Math.PI / 2).rotateY(Math.PI / 6), glow(0xffc83d, 0.7), 0, 0.02, 0)) },
  ],
};
function eqRing(n, r, w, h, hex, seed) {
  const g = new THREE.Group(), q = rng(seed), m = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.3, roughness: 0.35, metalness: 0.2 });
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = h * (0.16 + 0.5 * Math.abs(Math.sin(a * 2.5 + seed)) + 0.34 * q());
    const b = box(w, k, w, m, r * Math.cos(a), k / 2, r * Math.sin(a)); b.rotation.y = -a; g.add(b);
  }
  return g;
}

// The showcases use these helpers directly.
export { balls, sticks, bonds, lattice, graphene, c60, antibody, virus, flake, sheetMat, metal, clear, C };
