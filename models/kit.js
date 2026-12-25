// Geometry and material helpers shared by the 3D models (from the Object Breakdowns kit).
import * as THREE from "../vendor/three.min.js";

// Seeded PRNG (mulberry32) for any random-looking detail.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- geometry ----------
export function roundedRectShape(w, h, r, cx = 0, cy = 0) {
  const s = new THREE.Shape();
  const x = cx - w / 2;
  const y = cy - h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function roundedRectPath(w, h, r, cx = 0, cy = 0) {
  const p = new THREE.Path();
  const x = cx - w / 2;
  const y = cy - h / 2;
  r = Math.min(r, w / 2, h / 2);
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}

// Rounded slab, centred on z = 0, thickness d, small bevel.
export function slab(w, h, r, d, { bevel = 0.004, holes = [] } = {}) {
  const shape = roundedRectShape(w, h, r);
  for (const hole of holes) shape.holes.push(hole);
  const b = Math.min(bevel, d / 3);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: d - 2 * b,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 14,
  });
  g.translate(0, 0, -(d - 2 * b) / 2);
  g.computeVertexNormals();
  return g;
}

// Ring slab (outline) for frames and highlight outlines.
export function ringSlab(w, h, r, wall, d, opts) {
  const hole = roundedRectPath(w - 2 * wall, h - 2 * wall, Math.max(0.002, r - wall));
  return slab(w, h, r, d, { ...opts, holes: [hole] });
}

// ---------- materials ----------
// Solid materials start opaque; setPartOpacity switches them to transparent only
// while they fade, so full-opacity parts depth-sort correctly and never flicker.
export const mat = {
  glass: (tint = 0x0c1016, opts = {}) =>
    new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.62, ...opts }),
  // Real refractive glass. Best where the glass sits in front of other parts;
  // over empty background it reads darker than `glass`, because the page
  // background behind the canvas is not visible to the refraction.
  glassClear: (tint = 0xdde6f0, opts = {}) =>
    new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.05, transmission: 1, thickness: 0.006, ior: 1.5, attenuationColor: tint, attenuationDistance: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, ...opts }),
  frosted: (tint = 0x2c3036) =>
    new THREE.MeshPhysicalMaterial({ color: tint, metalness: 0.1, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  aluminium: (tint = 0xb8bcc3) =>
    new THREE.MeshPhysicalMaterial({ color: tint, metalness: 1, roughness: 0.32 }),
  // Brushed metal: highlights stretch along the brushing direction (radians, 0 = along x).
  brushed: (tint = 0xb8bcc3, { anisotropy = 0.5, direction = 0, rough = 0.34 } = {}) =>
    new THREE.MeshPhysicalMaterial({ color: tint, metalness: 1, roughness: rough, anisotropy, anisotropyRotation: direction }),
  matte: (tint, rough = 0.7, metal = 0) =>
    new THREE.MeshStandardMaterial({ color: tint, roughness: rough, metalness: metal }),
  copper: () => new THREE.MeshStandardMaterial({ color: 0xc07a42, metalness: 1, roughness: 0.3 }),
  accent: (hex = 0xff5a1f) =>
    new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 1, toneMapped: false }),
};

