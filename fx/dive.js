/* The career as a dive: seven real 3D scenes, each about a hundred times smaller than the last.
   Scrolling opens a hexagon in the middle of one scene and the visitor falls through into the next.
   The words are ordinary text in the page. This file only draws behind them. The scenes are illustrations, not data.
   To use a scene, put its name in experience.js: ship, steel, sponge, healing, flakes, molecule, atom. */
import { run, clamp, lerp, smooth } from "./kit.js";
import { THREE, shared, studio, studioReady, TONE } from "./kit3.js";
import { makeShip, hullHalf } from "./ship.js";
import { makePrinter } from "./printer.js";
import { cage, c60 } from "../models/science.js";
import { rng } from "../models/kit.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), GLOW = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor };
const lit = (env, p = 1) => { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = 0.85; for (const [h, q, x, y, z] of [[0xffffff, 2, -3, 6, 5], [0xb06bff, 2.4, 5, 2, -4], [0x4a83ff, 1.6, -5, -1, -2]]) { const l = new THREE.DirectionalLight(h, q * p); l.position.set(x, y, z); s.add(l); } return s; };

/* A scene gives back:
     scene, update(time, look, w, dt, clock)   clock = seconds since the visitor arrived
     D      how far the camera stands,  half  half the width that has to fit on a narrow screen
     aim    where the camera looks,     to    the point the visitor falls into
     az, el camera angles */

/* 100 metres: a naval ship under the North Star */
function ship({ env }) {
  const s = makeShip(env), u = { t: { value: 0 } }, move = s.update;
  const star = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShaderMaterial({ ...GLOW, uniforms: u, vertexShader: "varying vec2 q;void main(){q=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy;gl_Position=projectionMatrix*m;}", fragmentShader: "uniform float t;varying vec2 q;void main(){vec2 a=abs(q);float k=pow(a.x+1e-4,.40)+pow(a.y+1e-4,.40),d=length(q),w=.95+.05*sin(t*1.9);gl_FragColor=vec4((vec3(1.2)*smoothstep(.83*w,.70*w,k)+vec3(.35,.55,1.)*exp(-d*9.)*.42*w)*smoothstep(1.,.55,d),0.);}" }));
  star.renderOrder = 10; s.scene.add(star);
  return Object.assign(s, { D: 190, half: 41, to: V(27, 3.4, hullHalf(27, 3.4)), aim: V(11, 17.5, 0), az: 0.86, el: 0.05, far: 6000, size(h, wide) { if (wide) star.position.set(11, 51, 0); else star.position.set(3.4, 40, 20.7); }, update(t) { move(t); u.t.value = t; } }); // on a narrow screen the star stands beside the headline
}

/* 20 centimetres: a steel part being printed (the same machine as in the game) */
function steel({ renderer }) {
  const p = makePrinter(renderer); let rest = 0; p.fill(0.46, true);
  return { scene: p.scene, D: 14.6, half: 2.5, to: V(0.17, 1.5, 1.06), aim: V(0, 2.2, 0), az: 0.16, el: 0.3, size: p.size, update(t, look, w, dt) {
    if (p.full && (rest += dt) > 6) { p.melt(Math.min(1, (rest - 6) / 3.5)); if (rest > 9.6) { p.clear(); rest = 0; } } // finished: show it, melt it down, start again
    p.step(dt, { layers: 0.9, printing: !p.full });
  } };
}

/* a crumpled flake with the colours thin films really show */
function oneFlake(r, w, grid = 40, wave = 1, glow = 0.12) {
  const n = 6 + Math.floor(r() * 3), corner = Array.from({ length: n }, (_, j) => { const a = ((j + (r() - 0.5) * 0.55) / n) * 6.283, R = 0.477 * (0.66 + 0.34 * r()); return [R * Math.cos(a), R * Math.sin(a)]; });
  const h = w * (0.72 + r() * 0.3), a1 = r() * 6, a2 = r() * 6, f = 2.8 / w, rings = grid >> 2, per = Math.max(2, grid >> 3), m = n * per, pos = [], ix = [];
  const add = (x, z) => { const X = x * f, Z = z * f; pos.push(x, (wave * (0.13 * Math.sin(X * 1.7 + a1) * Math.cos(Z * 1.3 + a2) + 0.035 * Math.sin(X * 5 + Z * 3 + a1) + 0.02 * Math.sin(Z * 9 - X * 4))) / f, z); };
  add(0, 0); // rings from the middle out to a crooked outline
  for (let k = 1; k <= rings; k++) for (let j = 0; j < m; j++) { const c = Math.floor(j / per), u = (j % per) / per, A = corner[c], B = corner[(c + 1) % n]; add(lerp(A[0], B[0], u) * (k / rings) * w, lerp(A[1], B[1], u) * (k / rings) * h); }
  for (let k = 0; k < rings; k++) for (let j = 0; j < m; j++) { const o = 1 + k * m, i = o - m, q = (j + 1) % m; if (k) ix.push(i + j, i + q, o + j, i + q, o + q, o + j); else ix.push(0, o + q, o + j); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x27398f, metalness: 0.55, roughness: 0.3, emissive: 0x2f55ff, emissiveIntensity: glow, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [200 + r() * 200, 420 + r() * 300], side: THREE.DoubleSide }));
}

/* 1 centimetre: a block of graphene sheets soaks up diesel, is squeezed out, and is ready again */
function sponge({ env }) {
  const scene = lit(env, 0.9), r = rng(31), N = 300, R = 1.5, H = 2.5, parts = { position: [], normal: [], mid: [], seed: [] }, index = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), a = V(), n = V();
  for (let i = 0; i < N; i++) {
    const g = oneFlake(r, 0.62 + r() * 0.5, 12, 1.5).geometry, edge = i < N * 0.62, d = edge ? 0.83 + 0.17 * r() : Math.sqrt(r()) * 0.9, f = r() * 6.283, y = 0.2 + r() * (H - 0.4), c = [Math.cos(f) * d * (R - 0.25), y, Math.sin(f) * d * (R - 0.25)], o = parts.position.length / 3;
    M.compose(V(...c), Q.setFromEuler(E.set((r() - 0.5) * 2.6, r() * 6.283, (r() - 0.5) * 2.6)), V(1, 1, 1)); const p = g.attributes.position, q = g.attributes.normal, s = r();
    for (let k = 0; k < p.count; k++) { a.fromBufferAttribute(p, k).applyMatrix4(M); const far = Math.hypot(a.x, a.z), cut = far > R ? R / far : 1; a.x *= cut; a.z *= cut; a.y = clamp(a.y, 0.02, H); n.fromBufferAttribute(q, k).applyQuaternion(Q); parts.position.push(a.x, a.y, a.z); parts.normal.push(n.x, n.y, n.z); parts.mid.push(...c); parts.seed.push(s); }
    for (const k of g.index.array) index.push(k + o); g.dispose();
  }
  const geo = new THREE.BufferGeometry(); for (const k in parts) geo.setAttribute(k, new THREE.Float32BufferAttribute(parts[k], k === "seed" ? 1 : 3)); geo.setIndex(index);
  const U = { level: { value: 0 }, tall: { value: 1 } }, sheets = new THREE.MeshPhysicalMaterial({ color: 0x27398f, metalness: 0.5, roughness: 0.32, emissive: 0x2f55ff, emissiveIntensity: 0.1, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [240, 520], side: THREE.DoubleSide });
  sheets.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = "uniform float tall;attribute vec3 mid;attribute float seed;varying float vH,vS;\n" + s.vertexShader.replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\nobjectNormal=normalize(vec3(objectNormal.x*tall,objectNormal.y,objectNormal.z*tall));")
      .replace("#include <begin_vertex>", `float up=mid.y/${H.toFixed(1)},wide=1.+(1.-tall)*(.10+.34*sin(3.1416*clamp(up,0.,1.)));vec3 c=mid*vec3(wide,tall,wide),transformed=c+(position-mid)*vec3(1.,mix(1.,tall,.8),1.);vH=position.y/${H.toFixed(1)};vS=seed;`);
    s.fragmentShader = "uniform float level;varying float vH,vS;\n" + s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\nfloat wet=smoothstep(.10,-.06,vH-level*1.16+.10+(vS-.5)*.16);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.47,.035),wet*.96);")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.20,.092,.003)*(.35+.65*vS),wet);")
      .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\nmaterial.iridescence*=1.-wet;");
  };
  const block = new THREE.Mesh(geo, sheets); block.frustumCulled = false; scene.add(block);
  // a six-sided dish with the spill in it, and a press
  const metal = (hex, rough = 0.35) => new THREE.MeshStandardMaterial({ color: hex, metalness: 0.75, roughness: rough }), six = (a_, b, h, y, m, open = false) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a_, b, h, 6, 1, open), m); o.position.y = y; scene.add(o); return o; };
  six(2.5, 2.35, 0.16, -0.08, metal(0x38447a)); const wall = metal(0x5d70b8, 0.28); wall.side = THREE.DoubleSide; six(2.5, 2.5, 0.42, 0.13, wall, true); six(2.4, 2.4, 0.42, 0.13, wall, true); { const rim = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.5, 6, 1, Math.PI / 6).rotateX(-Math.PI / 2), wall); rim.rotation.y = Math.PI / 3; rim.position.y = 0.34; scene.add(rim); }
  const oil = new THREE.MeshPhysicalMaterial({ color: 0xe39a14, metalness: 0.3, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, emissive: 0x9a5200, emissiveIntensity: 0.3 }), pool = six(2.39, 2.39, 1, 0, oil), stir = { value: 0 };
  oil.onBeforeCompile = (s) => { s.uniforms.stir = stir; s.vertexShader = "varying vec3 vO;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;"); s.fragmentShader = "uniform float stir;varying vec3 vO;\n" + s.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n{float q=length(vO.xz);vec2 w=vO.xz/max(q,.01)*cos(q*8.-stir*2.6)*.20+vec2(sin(vO.z*3.1+stir),cos(vO.x*2.7-stir*.8))*.14;normal=normalize(normal+(viewMatrix*vec4(w.x,0.,w.y,0.)).xyz);}").replace("#include <clearcoat_normal_fragment_begin>", "#include <clearcoat_normal_fragment_begin>\nclearcoatNormal=normal;"); };
  const press = new THREE.Group(), plate = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.2, 6), metal(0x46548f, 0.3)), rod = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 6, 24), metal(0xb9c4ee, 0.2)), band = new THREE.Mesh(new THREE.CylinderGeometry(1.965, 1.965, 0.05, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xb026ff).multiplyScalar(1.8) })); plate.position.y = 0.1; band.position.y = 0.1; rod.position.y = 3.2; press.add(plate, band, rod); scene.add(press);
  const K = 54, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 12, 10), oil, K), seeds = Array.from({ length: K }, () => [r() * 6.283, r(), r()]); drops.frustumCulled = false; scene.add(drops);
  return { scene, D: 10.6, half: 2.75, to: V(0.35, 1.25, 1.35), aim: V(0, 1.55, 0), az: 0.42, el: 0.3, update(t, look, w, dt, clock) {
    const T = (clock + 0.4) % 11, soak = smooth(0.3, 4, T), out = smooth(5.7, 7.1, T), down = smooth(5.2, 7.0, T), back = smooth(7.9, 8.7, T), spring = T > 8.7 ? 0.05 * Math.exp(-(T - 8.7) * 3.4) * Math.sin((T - 8.7) * 11) : 0;
    const tall = 1 - 0.6 * smooth(5.75, 7.0, T) * (1 - back) + spring, level = soak * (1 - out), full = 0.05 + 0.24 * (1 - level); // pressed to 40% of its height, as in the tests
    stir.value = t % 1000; U.level.value = level; U.tall.value = tall; pool.scale.y = full; pool.position.y = full / 2;
    press.position.y = lerp(H + 1.9, H * (1 - 0.6 * smooth(5.75, 7.0, T)) + 0.02, down * (1 - smooth(7.9, 9.2, T))) ; if (T < 5.2) press.position.y = H + 1.9;
    for (let i = 0; i < K; i++) { const [f, a_, b] = seeds[i], u = (T - 5.9 - b * 1.3) / (0.42 + 0.2 * a_), on = u > 0 && u < 1, rad = R * (1.18 + 0.1 * a_) + 0.25 * u, y0 = H * tall * (0.25 + 0.6 * a_); drops.setMatrixAt(i, M.makeTranslation(Math.cos(f) * rad, on ? lerp(y0, 0.2, u * u) : -9, Math.sin(f) * rad)); } drops.instanceMatrix.needsUpdate = true;
  } };
}

/* 0.1 millimetre: the skin of a coating cracks. Aluminium held inside travels up and grows it back. */
function healing({ env }) {
  const scene = lit(env, 0.85), g = new THREE.Group(), r = rng(8), X = 2.9, Y = 1.8, Z = 1.8, S = 0.19, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(); scene.add(g);
  scene.add(new THREE.HemisphereLight(0x000000, 0xff5a14, 2.6)); // the glow of the furnace, from below
  const alloy = new THREE.MeshStandardMaterial({ color: 0x4d5670, metalness: 0.75, roughness: 0.42 }); // hot underneath
  alloy.onBeforeCompile = (s) => { s.vertexShader = "varying float vH;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvH=position.y;"); s.fragmentShader = "varying float vH;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\nfloat hot=clamp(.5-vH/1.1,0.,1.);totalEmissiveRadiance+=mix(vec3(.55,.06,.01),vec3(1.5,.52,.06),hot*hot)*pow(hot,2.2)*.95;"); };
  const slab = new THREE.Mesh(new THREE.BoxGeometry(2 * X, 1.1, 2 * Z), alloy); slab.position.y = -0.55; g.add(slab);
  const glass = new THREE.BoxGeometry(2 * X, Y, 2 * Z), body = new THREE.Mesh(glass, new THREE.MeshBasicMaterial({ color: 0x3f56b8, transparent: true, opacity: 0.12, depthWrite: false })), lines = new THREE.LineSegments(new THREE.EdgesGeometry(glass), new THREE.LineBasicMaterial({ color: 0x6f92ff, transparent: true, opacity: 0.75 })); body.position.y = lines.position.y = Y / 2; g.add(body, lines);
  // the store of aluminium
  const store = []; for (let tries = 0; store.length < 70 && tries < 9000; tries++) { const s = 0.09 + 0.2 * r() ** 1.6, q = [(r() * 2 - 1) * (X - s - 0.04), s + 0.05 + r() * (Y - 2 * s - 0.25), (r() * 2 - 1) * (Z - s - 0.04)]; if (store.every((o) => Math.hypot(o.q[0] - q[0], o.q[1] - q[1], o.q[2] - q[2]) > (o.s + s) * 1.12)) store.push({ q, s }); }
  const grains = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: 0xe6e9f5, metalness: 0.85, roughness: 0.26 }), store.length); store.forEach((o, i) => grains.setMatrixAt(i, M.compose(V(...o.q), Q.identity(), V(o.s, o.s, o.s)))); g.add(grains);
  // the skin: six-sided tiles
  const tiles = [], pitch = S * Math.sqrt(3); for (let j = 0, z = -Z + S; z <= Z - S * 0.6; j++, z += S * 1.5) for (let x = -X + pitch * (j % 2 ? 1 : 0.5); x <= X - pitch * 0.45; x += pitch) tiles.push({ x, z, j, y: Y + 0.07 + (r() - 0.5) * 0.045, a: (r() - 0.5) * 0.07, b: (r() - 0.5) * 0.07 });
  const hex = new THREE.CylinderGeometry(S * 0.965, S * 0.965, 0.14, 6), skin = new THREE.InstancedMesh(hex, new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.45, roughness: 0.24, iridescence: 1, iridescenceIOR: 1.8, iridescenceThicknessRange: [260, 420], clearcoat: 0.6 }), tiles.length), put = (i, k = 1, drop = 0, tip = 0) => { const o = tiles[i]; skin.setMatrixAt(i, M.compose(V(o.x, o.y - drop, o.z), Q.setFromEuler(E.set(o.a + tip, 0, o.b + tip * 0.6)), V(k, k, k))); };
  tiles.forEach((o, i) => { put(i); skin.setColorAt(i, C.set(0x2a41a8).lerp(new THREE.Color(0x5b34b8), clamp(0.5 + o.x / 6 + (r() - 0.5) * 0.5, 0, 1)).multiplyScalar(0.8 + r() * 0.45)); }); g.add(skin);
  // four different cracks, one after the other: each knows its tiles and where the aluminium for them comes from
  const rows = Math.max(...tiles.map((o) => o.j)) + 1, cracks = [0.5, -1.4, 1.6, -0.4].map((x0) => {
    const line = []; let x = x0; for (let j = 0; j < rows; j++) { x += (r() < 0.5 ? -1 : 1) * pitch * (0.35 + 0.6 * r()); line.push(x); }
    const hit = tiles.map((o, i) => ({ i, o, d: Math.abs(o.x - line[o.j]) })).filter((h) => h.d < pitch * (0.62 + 0.35 * r())), ways = [];
    for (const h of hit) { h.late = r(); const from = [...store].sort((a, b) => Math.hypot(a.q[0] - h.o.x, a.q[1] - Y, a.q[2] - h.o.z) - Math.hypot(b.q[0] - h.o.x, b.q[1] - Y, b.q[2] - h.o.z)); for (let k = 0; k < 4; k++) { const s = from[Math.floor(r() * 7)], a = V(...s.q), b = V(h.o.x + (r() - 0.5) * 0.14, Y + 0.05, h.o.z + (r() - 0.5) * 0.14); ways.push({ curve: new THREE.QuadraticBezierCurve3(a, V(lerp(a.x, b.x, 0.3) + (r() - 0.5) * 0.7, lerp(a.y, b.y, 0.45), lerp(a.z, b.z, 0.3) + (r() - 0.5) * 0.7), b), late: h.late * 1.6 + r() * 0.7 }); } }
    const p = [], ix = [], glow = []; line.forEach((q, j) => { glow.push(1.35, 0.72, 0.12, 0.95, 1.05, 0.27, 0.02, 0.8, 0.5, 0.05, 0.01, 0); const z = -Z + S + j * S * 1.5, deep = 0.55 + 0.75 * r(); p.push(q, Y + 0.02, z, q + (r() - 0.5) * 0.22, Y - deep * 0.5, z, q + (r() - 0.5) * 0.3, Y - deep, z); if (j) { const a = (j - 1) * 3, b = j * 3; ix.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2); } });
    const s = new THREE.BufferGeometry(); s.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); s.setAttribute("color", new THREE.Float32BufferAttribute(glow, 4)); s.setIndex(ix); const gap = new THREE.Mesh(s, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); g.add(gap); return { hit, ways, gap };
  });
  const most = Math.max(...cracks.map((c) => c.hit.length)), many = Math.max(...cracks.map((c) => c.ways.length)), fire = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.3, roughness: 0.28, clearcoat: 0.6 }), hot = new THREE.InstancedMesh(new THREE.CylinderGeometry(S * 0.99, S * 0.99, 0.165, 6), fire, most), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.034, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.3, 0.22) }), many), P = V(), none = M.clone().makeScale(0, 0, 0), T = 8.4;
  fire.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance=vColor.rgb*.62;"); };
  for (let i = 0; i < most; i++) hot.setColorAt(i, C.setRGB(0, 0, 0)); hot.frustumCulled = dots.frustumCulled = skin.frustumCulled = false; g.add(hot, dots); let last = -1;
  return { scene, D: 12.4, half: 2.9, to: V(0.3, 1.2, Z), aim: V(0, 0.75, 0), az: 0.36, el: 0.4, update(t, look, w, dt, clock) {
    const turn = Math.floor((clock + 0.2) / T), a = (clock + 0.2) % T, c = cracks[turn % cracks.length]; if (turn !== last) { if (last >= 0) cracks[last % cracks.length].hit.forEach((h) => put(h.i)); last = turn; }
    cracks.forEach((q) => (q.gap.visible = q === c)); const open = smooth(0.9, 1.25, a), shut = smooth(3.2, 5.6, a), red = open * (1 - shut); c.gap.material.opacity = red * 0.92;
    c.hit.forEach((h, k) => { const gone = smooth(0.9 + h.late * 0.25, 1.35 + h.late * 0.3, a), grow = smooth(3.0 + h.late * 1.6, 3.9 + h.late * 1.6, a), heat = grow * (1 - smooth(4.3 + h.late * 1.5, 6.6 + h.late * 0.8, a)); if (grow > 0) put(h.i, 0.25 + 0.75 * grow); else put(h.i, 1 - gone, gone * 0.5, gone * 0.9 * (h.late - 0.5)); const size = heat > 0.02 ? grow : 0; M.makeTranslation(h.o.x, h.o.y, h.o.z).scale(P.set(size, size, size)); hot.setMatrixAt(k, M); hot.setColorAt(k, C.setRGB(0.03 + 1.12 * heat, 0.05 + 0.50 * heat * heat, 0.03 + 0.42 * (1 - heat) ** 3)); });
    for (let k = c.hit.length; k < most; k++) hot.setMatrixAt(k, none);
    for (let k = 0; k < many; k++) { const q = c.ways[k], u = q ? (a - 1.5 - q.late) / 1.5 : -1; if (u > 0 && u < 1) { q.curve.getPoint(u * u * (3 - 2 * u), P); dots.setMatrixAt(k, M.makeTranslation(P.x, P.y, P.z)); } else dots.setMatrixAt(k, none); }
    skin.instanceMatrix.needsUpdate = hot.instanceMatrix.needsUpdate = hot.instanceColor.needsUpdate = dots.instanceMatrix.needsUpdate = true;
  } };
}

/* 1 micrometre: graphene flakes bridging two grains of metal, with charge running along them */
function flakes({ env }) {
  const scene = lit(env, 0.75), r = rng(12), group = new THREE.Group(); scene.add(group);
  const zinc = new THREE.MeshStandardMaterial({ color: 0x5f6b92, metalness: 0.75, roughness: 0.44 });
  for (const [x, y, z, s] of [[-4.6, -0.5, -0.4, 2.35], [4.7, 0.5, -0.7, 2.5], [1.4, 4.2, -4.2, 2.0], [-2.4, -4.6, -3.6, 2.2]]) { const g = new THREE.SphereGeometry(s, 64, 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), n = 1 + 0.008 * Math.sin(v.x * 5 + s) * Math.sin(v.y * 6) + 0.004 * Math.sin(v.z * 11 + v.x * 7); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals(); const m = new THREE.Mesh(g, zinc); m.position.set(x, y, z); group.add(m); }
  for (let i = 0; i < 11; i++) { const s = i / 10, m = oneFlake(r, 2.3 + r() * 1.5); m.position.set(lerp(-2.9, 2.9, s) + (r() - 0.5) * 0.5, 0.15 * Math.sin(i * 2.1) + (r() - 0.5) * 0.5, (r() - 0.5) * 1.5); m.rotation.set((r() - 0.5) * 0.75 + 0.18, r() * 6, (r() - 0.5) * 0.65); group.add(m); }
  const paths = Array.from({ length: 5 }, () => new THREE.CatmullRomCurve3([V(-3.4, -0.2, 0.7), V(-1.7, 0.1 + r() * 0.7, (r() - 0.2) * 1.4), V(0, (r() - 0.3) * 0.9, 0.3 + r() * 0.9), V(1.7, 0.1 + r() * 0.6, (r() - 0.2) * 1.4), V(3.4, 0.4, 0.5)]));
  const n = 60, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.15, 0.16) }), n), M = new THREE.Matrix4(), P = V(0, 0, 0); group.add(dots);
  return { scene, D: 9.2, to: V(0.1, 0.15, 0.3), aim: V(0, 0, 0), az: 0.25, el: 0.34, half: 1.95, update(t) { for (let i = 0; i < n; i++) { paths[i % 5].getPoint((i / n * 3.7 + t * 0.16) % 1, P); dots.setMatrixAt(i, M.makeTranslation(P.x, P.y + 0.05 * Math.sin(t * 5 + i), P.z)); } dots.instanceMatrix.needsUpdate = true; } };
}

/* 1 nanometre: his PhD */
function molecule({ env }) {
  const scene = lit(env, 0.85), g = new THREE.Group(); cage.parts.filter((p) => p.id !== "c60").forEach((p) => { const o = p.build(); if (p.id === "oxide") o.material.color.set(0x1b2a66); if (p.id === "silicon") o.material.color.set(0x11163c); g.add(o); }); const free = c60(0.86, 0xffd36b, 0xffb52e); g.add(free); scene.add(g);
  // the C60 floats in and out of the cage
  return { scene, D: 13.6, to: V(0, 1.35, 0.8), aim: V(0.25, 1.25, 0), az: 0.5, el: 0.24, half: 2.6, update(t, m, w) { const q = Math.abs(w) > 0.3 ? 0 : smooth(0.25, 0.75, Math.sin(t * 0.55) * 0.5 + 0.5); free.position.set(q * 2.5, 1.33 + q * 1.35, q * 1.7); free.rotation.set(t * 0.3, t * 0.42, 0); } };
}

/* 0.1 nanometre: a nucleus in its cloud of electrons (drawn far too large, or you would never see it) */
function atom({ env, canvas }) {
  const scene = lit(env), r = rng(5), N = innerWidth < 760 ? 11000 : 20000, p = new Float32Array(N * 3), s = new Float32Array(N), c = new Float32Array(N * 3), A = new THREE.Color(0x3d7dff), B = new THREE.Color(0xb026ff), G = new THREE.Color(0x7fd0ff), q = new THREE.Color();
  const gauss = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r());
  for (let i = 0; i < N; i++) {
    const kind = r(), rad = 0.55 + 1.75 * Math.pow(r(), 0.62); let x, y, z;
    if (kind < 0.62) { const a = (Math.floor(r() * 3) * 2 * Math.PI) / 3 + Math.PI / 2, spread = 0.30 * Math.sin(Math.min(1, rad / 2.4) * Math.PI) + 0.05; x = rad * Math.cos(a) + gauss() * spread; z = rad * Math.sin(a) + gauss() * spread; y = gauss() * spread; q.copy(A).lerp(G, r() * 0.7); }
    else if (kind < 0.9) { const u = r() < 0.5 ? 1 : -1, h = 0.35 + 1.55 * Math.pow(r(), 0.7), spread = 0.36 * Math.sin((h / 2.0) * Math.PI) + 0.05; y = u * h; x = gauss() * spread; z = gauss() * spread; q.copy(B).lerp(A, r() * 0.35); }
    else { const h = Math.abs(gauss()) * 0.3, a = r() * 6.283, b = Math.acos(2 * r() - 1); x = h * Math.sin(b) * Math.cos(a); y = h * Math.cos(b); z = h * Math.sin(b) * Math.sin(a); q.set(0x8fd8ff); }
    p.set([x, y, z], i * 3); c.set([q.r, q.g, q.b], i * 3); s[i] = r();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("tint", new THREE.BufferAttribute(c, 3)); g.setAttribute("seed", new THREE.BufferAttribute(s, 1));
  const u = { t: { value: 0 }, px: { value: 1 } };
  scene.add(new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: "attribute vec3 tint;attribute float seed;uniform float t,px;varying vec3 vC;void main(){float l=fract(seed*17.+t*(.22+.2*seed)),k=sin(l*3.1416);vec3 p=position*(1.+.05*sin(t*1.4+seed*40.))+.05*vec3(sin(seed*91.+floor(seed*17.+t*(.22+.2*seed))*7.),cos(seed*57.+floor(seed*17.+t*(.22+.2*seed))*5.),sin(seed*33.));vec4 v=modelViewMatrix*vec4(p,1.);vC=tint*k*1.0;gl_PointSize=clamp(px*(.030+.026*seed)/-v.z,1.,26.);gl_Position=projectionMatrix*v;}", fragmentShader: "varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC*pow(max(0.,1.-d*2.),1.6)*1.5,0.);}" })));
  const nucleus = new THREE.Group(), pm = new THREE.MeshStandardMaterial({ color: 0xffb52e, emissive: 0xff8a00, emissiveIntensity: 0.9, roughness: 0.35 }), nm = new THREE.MeshStandardMaterial({ color: 0xcfd6ff, emissive: 0x5160c8, emissiveIntensity: 0.35, roughness: 0.35 });
  for (let i = 0; i < 12; i++) { const y = 1 - (2 * (i + 0.5)) / 12, a = i * 2.39996, w = Math.sqrt(1 - y * y), m = new THREE.Mesh(new THREE.SphereGeometry(0.105, 24, 16), i % 2 ? pm : nm); m.position.set(w * Math.cos(a) * 0.17, y * 0.17, w * Math.sin(a) * 0.17); nucleus.add(m); } scene.add(nucleus);
  return { scene, D: 8.3, to: V(0, 0, 0), aim: V(0, 0, 0), az: 0.4, el: 0.36, half: 1.45, update(t) { u.t.value = t % 1000; u.px.value = canvas.height * 1.9; nucleus.rotation.set(t * 0.5, t * 0.7, 0); } };
}
const SCENES = { ship, steel, sponge, healing, flakes, molecule, atom };

/** Runs the dive behind the words.
    stops: the list items with the words, in order. scenes: the name of the scene for each. */
export async function mountDive({ canvas, section, stops, scenes, ruler, still, when }) {
  const { k, renderer, target, shoot, size } = shared(canvas, { quiet: true }); // first of all: without WebGL 2 it stops here, before anything on the page has changed
  const stage = canvas.parentElement, last = stops.length - 1, ticks = [...ruler.children], pause = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));
  // ---- where the visitor is: 0 = the first stop is in place, 1 = the second one, and so on
  let ends = [], high = 1; const measure = () => { const top = section.getBoundingClientRect().top; ends = stops.map((s) => s.getBoundingClientRect().bottom - top); high = stage.clientHeight; }; new ResizeObserver(measure).observe(section); measure();
  const read = () => { const s = high - section.getBoundingClientRect().top; let i = 0; while (i < last && ends[i + 1] <= s) i++; const u = i === last ? 0 : clamp((s - ends[i]) / (ends[i + 1] - ends[i]), 0, 1); return { i, u, at: i + 0.22 * u + 0.78 * smooth(0.12, 0.92, u) }; };
  ticks.forEach((a, i) => { a.addEventListener("click", (e) => { e.preventDefault(); scrollTo({ top: scrollY + section.getBoundingClientRect().top + ends[i] - high, behavior: "smooth" }); }); });
  let near = -1; const words = (at, raw) => { // the ruler, and the words fading as they leave the middle of the scene
    ruler.style.setProperty("--at", clamp(at / last, 0, 1).toFixed(4)); const n = clamp(Math.round(at), 0, last); if (n !== near) { near = n; ticks.forEach((a, j) => a.setAttribute("aria-current", String(j === n))); }
    stops.forEach((s, j) => { const d = raw - j, o = d > 0 ? 1 - smooth(0.34, 0.66, d) : 1 - smooth(0.62, 0.95, -d); s.lastElementChild.style.opacity = j === 0 && d <= 0 ? 1 : j === last && d >= 0 ? 1 : o.toFixed(3); });
  };
  let ready = false; const before = () => { if (ready) return; const q = read(); words(q.at, q.i + q.u); const src = `assets/stills/dive-${scenes[Math.round(q.at)]}`; if (still && section.getBoundingClientRect().top < innerHeight * 1.5 && !still.src.endsWith(src + ".webp")) { const tall = still.parentElement.querySelector("source"); if (tall) tall.srcset = src + "-tall.webp"; still.src = src + ".webp"; } }; addEventListener("scroll", before, { passive: true }); before();

  // ---- build the scenes one by one, so the page stays smooth while it happens
  await document.fonts.load("700 120px Tektur", "TOBY").catch(() => 0);
  const env = studio(renderer, { room: 0x25305c }), worlds = [], tiny = target(32, 32);
  const draw = k.program(TONE + `uniform sampler2D A,B;uniform float r,t,asp,lvA,lvB;uniform vec2 c;
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
vec4 hexgrid(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy*s):vec4(h.zw,(c.zw+.5)*s);}
vec3 pic(sampler2D T,vec2 q,float lv){
  vec2 s=(q-c)*vec2(asp,1.);float g=smoothstep(.04,.0,.5-hexd(hexgrid(s*13.).xy)),f=smoothstep(5.6,6.,lv);
  vec3 bg=vec3(.010,.017,.052)+mix(vec3(.02,.06,.22),vec3(.05,.02,.15),f)*smoothstep(1.,.0,length(s*vec2(.75,1.)))+vec3(.2,.45,1.)*g*.035*(1.-f);
  vec4 C=texture(T,q);vec3 b=max(textureLod(T,q,3.).rgb-.55,0.)*.30+max(textureLod(T,q,5.).rgb-.45,0.)*.42;
  return bg*(1.-clamp(C.a,0.,1.))+tone(C.rgb)+tone(b)*.55;}
void main(){
  vec2 s=(uv-c)*vec2(asp,1.);vec3 col;
  if(r<=0.)col=pic(A,uv,lvA);
  else{
    float a=.55*exp(-r*3.2),k=cos(a),n=sin(a),d=hexd(mat2(k,-n,n,k)*s)-r,px=fwidth(d);vec2 dir=s/max(length(s),1e-4)/vec2(asp,1.);
    vec3 o_=pic(A,uv-dir*.050*exp(-max(d,0.)*16.)*min(1.,r*5.),lvA),i_=pic(B,uv+dir*.030*exp(min(d,0.)*20.)*min(1.,r*5.),lvB);
    col=mix(o_*(1.-.55*exp(-max(d,0.)*20.)),i_,smoothstep(px,-px,d));
    float e=abs(d);vec3 rim=mix(vec3(.18,.42,1.),vec3(.69,.15,1.),.5+.5*sin(atan(s.y,s.x)*1.+t*.7));
    col+=(rim*(exp(-e*46.)*.85+exp(-e*11.)*.22)+vec3(1.,.82,.42)*smoothstep(max(px*1.6,.0028),.0,e))*smoothstep(.0,.03,r);
  }
  col*=1.-.36*smoothstep(.45,1.2,length((uv-.5)*vec2(1.15,1.)));col*=1.-(c.x>.55?.62*smoothstep(c.x-.06,.06,uv.x)*smoothstep(.72,.22,uv.y):.72*smoothstep(.44,.20,uv.y));col=mix(vec3(.0196,.0314,.0863),col,smoothstep(0.,.10,uv.y)*smoothstep(1.,.93,uv.y));col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.012;o=vec4(col,1.);}`);
  for (const name of scenes) {
    await pause(30); const w = SCENES[name]({ env, renderer, canvas }); w.camera = new THREE.PerspectiveCamera(30, 1, 0.05, w.far || 400); w.clock = 0; worlds.push(w);
    await pause(30); w.camera.position.set(0, 2, w.D); w.camera.lookAt(0, 0, 0); renderer.setRenderTarget(tiny); await renderer.compileAsync(w.scene, w.camera); shoot(w.scene, w.camera, tiny); // get it ready now, so the first dive does not stutter
  }
  tiny.dispose(); await Promise.all([k.settled(), studioReady]);

  const look = { x: 0, y: 0, k: 0 }, mouse = { x: 0, y: 0, on: false }; section.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") Object.assign(mouse, { x: (e.clientX / innerWidth - 0.5) * 2, y: (0.5 - e.clientY / innerHeight) * 2, on: true }); });
  let A, B, z = 0, vel = 0, seen = -9, c = [0.5, 0.5], done; const first = new Promise((ok) => (done = ok)), tan = Math.tan(Math.PI / 12);
  function frame(i, w, t, dt) { // w: 0 = this scene is home, below 0 = still ahead of us, above 0 = we are falling through it
    const L = worlds[i], W = canvas.clientWidth, H = canvas.clientHeight, cam = L.camera, room = tan * (W / H) * 2 * Math.min(c[0], 1 - c[0]); if (Math.abs(w) < 0.6) L.clock += dt;
    const dist = Math.max(L.D, L.half / room) * Math.exp(w < 0 ? -w * 1.75 : -w * 2.5), m = smooth(0, 0.34, w), az = L.az * (W < H && i === 0 ? 1.42 : 1) + Math.sin(t * 0.16 + i) * (i ? 0.13 : 0.05) - look.x * (i ? 0.24 : 0.10) + (i > 1 ? w * 0.5 : 0), e = clamp(L.el - look.y * (i ? 0.16 : 0.03), i ? -0.5 : 0.03, 1.3);
    const aim = L.aim.clone().lerp(L.to, m); cam.position.set(aim.x + dist * Math.cos(e) * Math.sin(az), aim.y + dist * Math.sin(e), aim.z + dist * Math.cos(e) * Math.cos(az)); if (i === 0) cam.position.y = Math.max(1.6, cam.position.y);
    cam.aspect = W / H; cam.setViewOffset(W, H, (0.5 - c[0]) * W, (c[1] - 0.5) * H, W, H); cam.lookAt(aim); cam.updateProjectionMatrix(); L.update(t, look, w, dt, L.clock);
    return shoot(L.scene, cam, i % 2 ? B : A);
  }
  window.dive = { get z() { return z; }, get goal() { return read().at; }, get ready() { return ready; }, worlds }; // for the tests
  run(canvas, {
    dpr: 1.25, when,
    size(w, h) { size(w, h); A?.dispose(); B?.dispose(); A = target(w, h, { mip: true }); B = target(w, h, { mip: true }); const wide = w / h > 1.15 && canvas.clientWidth >= 900; worlds.forEach((q) => q.size?.(h, wide)); c = wide ? [0.62, 0.5] : [0.5, 0.63]; }, // the middle of the scene, from the bottom left corner. The words have the rest.
    draw(t, dt) {
      const f = 1 - Math.exp(-dt * 4); look.x += (mouse.x - look.x) * f; look.y += (mouse.y - look.y) * f; look.k += ((mouse.on ? 1 : 0) - look.k) * f;
      const q = read(), goal = q.at; words(z, q.i + q.u); if (t - seen > 0.4) { z = goal; vel = 0; } seen = t; // back from elsewhere: start where the visitor is
      const om = 2 / 0.28, x = om * dt, ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = z - goal, tmp = (vel + om * ch) * dt; vel = (vel - om * tmp) * ex; z = clamp(goal + (ch + tmp) * ex, 0, last); if (Math.abs(goal - z) < 0.0006) z = goal;
      const asp = canvas.width / canvas.height, far = Math.hypot(Math.max(c[0], 1 - c[0]) * asp, Math.max(c[1], 1 - c[1])), i = Math.min(last, Math.floor(z + 1e-6)), u = z - i, r = u < 0.1 || i === last ? 0 : (0.014 * Math.exp((u - 0.1) * 5.6) - 0.012) * Math.max(1, far / 1.3), covers = r > far + 0.14;
      const outer = covers ? null : frame(i, u, t, dt), inner = r > 0 ? frame(i + 1, u - 1, t, dt) : null;
      k.pass(draw, { A: outer || inner, B: inner || outer, r: covers ? 0 : r, t: t % 1000, asp, c, lvA: covers ? i + 1 : i, lvB: i + 1 });
      if (!ready) { ready = true; removeEventListener("scroll", before); stage.classList.add("drawn"); done(); }
    },
  });
  return first;
}
