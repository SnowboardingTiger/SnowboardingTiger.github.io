/* Viruses drift in saliva. Antibodies standing on graphene grab them, and each catch sends a ripple through the lattice: that is the signal. */
import { page, pointer, run, el, clamp, lerp, still } from "../fx/kit.js";
import { THREE, shared, studio, lights, bake, finish } from "../fx/kit3.js";
import { lattice, bonds, virus } from "../models/science.js";
import { mat, rng } from "../models/kit.js";

const ui = page("sensor"), canvas = ui.canvas, { k, renderer, target, shoot, size } = shared(canvas), V = (x, y, z) => new THREE.Vector3(x, y, z);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100), r = rng(8); scene.environment = studio(renderer, { room: 0x2b3870 }); scene.environmentIntensity = 0.8; lights(scene, 0.8);
const W = 10.4, D = 6.6, EV = 10, u = { t: { value: 0 }, ev: { value: Array.from({ length: EV }, () => new THREE.Vector4(0, 0, -99, 0)) } }; let evAt = 0;
const ripple = (x, z, s = 1) => { u.ev.value[evAt].set(x, z, u.t.value, s); evAt = (evAt + 1) % EV; };
const FEEL = `uniform float t;uniform vec4 ev[${EV}];
float feel(vec2 p){float e=0.;for(int i=0;i<${EV};i++){float a=t-ev[i].z;if(a<0.||a>5.)continue;float d=distance(p,ev[i].xy);e+=ev[i].w*(exp(-(d-a*3.)*(d-a*3.)*6.76)*exp(-a*.75)+exp(-d*d*5.)*exp(-a*.55)*.8);}return e;}`;
const glowMat = (ball) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FEEL + "varying vec3 vN,vV;varying float vE;varying vec2 vP;void main(){vec4 q=instanceMatrix*vec4(position,1.);vec2 c=instanceMatrix[3].xz;vE=feel(c);q.y+=.10*sin(vE*2.4)*min(1.,vE)+.035*sin(c.x*1.3+t*.9)*cos(c.y*1.6+t*.7);vP=c;vec4 mv=modelViewMatrix*q;vN=normalMatrix*mat3(instanceMatrix)*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}",
  fragmentShader: `varying vec3 vN,vV;varying float vE;varying vec2 vP;uniform float t;void main(){vec3 n=normalize(vN),v=normalize(vV);float d=.35+.65*max(dot(n,normalize(vec3(-.4,.8,.5))),0.),f=pow(1.-clamp(dot(n,v),0.,1.),3.),s=pow(max(dot(reflect(-v,n),normalize(vec3(-.4,.8,.5))),0.),24.);
  vec3 b=mix(vec3(.10,.25,.95),vec3(.50,.14,1.),smoothstep(-4.,4.5,vP.x+sin(vP.y+t*.3)));vec3 c=b*(${ball ? ".55" : ".34"}*d+.10)+s*.55+f*b*.5;float e=min(vE,1.6);c+=mix(b*1.5,vec3(2.1,1.25,.20),smoothstep(.08,.55,e))*e*1.05;gl_FragColor=vec4(c,1.);}` });
const inst = (geo, m, list, make) => { const o = new THREE.InstancedMesh(geo, m, list.length), M = new THREE.Matrix4(); list.forEach((q, i) => o.setMatrixAt(i, make(M, q, i))); o.frustumCulled = false; scene.add(o); return o; };
const pts = lattice(W, D, 0.235); inst(new THREE.IcosahedronGeometry(0.062, 3), glowMat(true), pts, (M, q) => M.makeTranslation(q.x, q.y, q.z));
const Q = new THREE.Quaternion(), UP = V(0, 1, 0); inst(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), glowMat(false), bonds(pts, 0.28), (M, [a, b]) => { const d = b.clone().sub(a), L = d.length(); return M.compose(a.clone().add(b).multiplyScalar(0.5), Q.setFromUnitVectors(UP, d.divideScalar(L)), V(1, L, 1)); });
// the chip underneath, with gold contacts at both ends
const chip = new THREE.Mesh(new THREE.BoxGeometry(W + 1.9, 0.3, D + 0.7), new THREE.MeshStandardMaterial({ color: 0x101a48, metalness: 0.3, roughness: 0.42 })); chip.position.y = -0.36; scene.add(chip);
for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, D + 0.2), new THREE.MeshStandardMaterial({ color: 0xffbf3f, metalness: 0.5, roughness: 0.36, emissive: 0x5a3400, emissiveIntensity: 0.35 })); for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.16), g.material); f.position.set(0, 0.1, (i - 5.5) * 0.55); g.add(f); } g.position.set(s * (W / 2 + 0.35), -0.13, 0); scene.add(g); }
// antibodies
const Y = 0.66, arm = (a, b, w) => { const d = b.clone().sub(a), g = new THREE.CapsuleGeometry(w, d.length(), 5, 12); g.translate(0, d.length() / 2, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate(a.x, a.y, a.z); return g; };
const one = new THREE.Group(); for (const g of [arm(V(0, 0, 0), V(0, Y * 0.52, 0), 0.048), arm(V(0, Y * 0.52, 0), V(0.21, Y, 0), 0.044), arm(V(0, Y * 0.52, 0), V(-0.21, Y, 0), 0.044)]) one.add(new THREE.Mesh(g, mat.matte(0xffffff)));
const spots = []; for (let n = 0; spots.length < 44 && n < 4000; n++) { const q = V((r() - 0.5) * (W - 0.9), 0.05, (r() - 0.5) * (D - 0.8)); if (spots.every((s) => s.at.distanceTo(q) > 0.92)) spots.push({ at: q, turn: r() * 3.14, busy: false }); }
inst(bake(one).solid, new THREE.MeshStandardMaterial({ color: 0x8fb4ff, emissive: 0x2a50ff, emissiveIntensity: 0.35, roughness: 0.35, metalness: 0.1 }), spots, (M, s) => M.compose(s.at, new THREE.Quaternion().setFromAxisAngle(UP, s.turn), V(1, 1, 1)));
// viruses, with their spikes
const skin = new THREE.MeshPhysicalMaterial({ color: 0xff5148, roughness: 0.42, clearcoat: 0.5, emissive: 0x8a0f1c, emissiveIntensity: 0.35 }), spike = new THREE.MeshStandardMaterial({ color: 0xffa06a, roughness: 0.5, emissive: 0x8a2a10, emissiveIntensity: 0.3 });
const proto = virus(0.27); const parts = bake(proto).looks, bugs = [], COUNT = innerWidth < 760 ? 7 : 10;
for (let i = 0; i < COUNT; i++) { const g = new THREE.Group(); parts.forEach((l, j) => g.add(new THREE.Mesh(l.geometry, j === 0 ? skin : spike))); scene.add(g); bugs.push({ g, p: V(0, 0, 0), v: V(0, 0, 0), spin: V(r() - 0.5, r() - 0.5, r() - 0.5), size: 0.85 + r() * 0.35, wait: i * 0.18, spot: null }); }
const drop = (b, high = true) => { b.p.set((r() - 0.5) * (W - 2), high ? 4.4 + r() * 1.6 : 1.7 + r() * 1.7, (r() - 0.5) * (D - 1.8)); b.v.set(0, high ? -0.5 : 0, 0); if (b.spot) b.spot.busy = false; b.spot = null; b.age = 0; }; bugs.forEach((b) => drop(b, false));
// specks in the liquid show how it moves
const NP = innerWidth < 760 ? 220 : 420, sp = new Float32Array(NP * 3), sv = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) sp.set([(r() - 0.5) * W * 1.1, 0.4 + r() * 3.6, (r() - 0.5) * D * 1.1], i * 3);
const home = sp.slice(), speck = new THREE.BufferGeometry(); speck.setAttribute("position", new THREE.BufferAttribute(sp, 3)); const pm = new THREE.ShaderMaterial({ uniforms: { px: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: "uniform float px;varying float f;void main(){vec4 v=modelViewMatrix*vec4(position,1.);f=fract(position.x*7.+position.z*3.);gl_PointSize=px*(.035+.05*f)/-v.z;gl_Position=projectionMatrix*v;}", fragmentShader: "varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.8,d)*(.25+.75*smoothstep(.4,.95,d));gl_FragColor=vec4(vec3(.22,.42,.85)*a*(.35+.4*f),0.);}" }); const points = new THREE.Points(speck, pm); points.frustumCulled = false; scene.add(points);

const box = el("div", "say meter"), num = el("b", "", "0"), cap = el("span", "", "caught"), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), line = document.createElementNS("http://www.w3.org/2000/svg", "path"); svg.setAttribute("viewBox", "0 0 300 84"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "The signal steps up with every catch"); svg.append(line); box.append(num, cap, svg); document.body.append(box);
const trace = new Float32Array(120); let level = 0, sampleAt = 0, full = 0;

const p = pointer(canvas, { path: (t) => [0.5 + 0.3 * Math.sin(t * 0.9), 0.42 + 0.16 * Math.sin(t * 1.7 + 1)] }), ray = new THREE.Raycaster(), before = V(0, 0, 0), here = V(0, 0, 0), plane = new THREE.Plane(), stir = V(0, 0, 0), near = V(0, 0, 0), look = [0, 0], end = finish(k, { glow: 0.6, low: 0.55 }); let A, primed = false;
await renderer.compileAsync(scene, camera); await k.settled();
run(canvas, {
  dpr: 1.6,
  size(w, h) { size(w, h); A?.dispose(); A = target(w, h, { mip: true }); pm.uniforms.px.value = h * 1.9; },
  draw(t, dt) {
    p.update(t, dt); u.t.value = t % 5000; const w = canvas.clientWidth, h = canvas.clientHeight, asp = w / h, narrow = asp < 0.9, f = 1 - Math.exp(-dt * 3);
    look[0] += ((p.x / w - 0.5) - look[0]) * f; look[1] += ((p.y / h - 0.5) - look[1]) * f; const az = (narrow ? 0.62 : 0.30) + look[0] * 0.3 + (still ? 0 : 0.10 * Math.sin(t * 0.17)), eL = 0.40 + look[1] * 0.16, dist = narrow ? 21 : 13.2;
    const aimY = narrow ? 0.2 : 1.05; camera.aspect = asp; camera.position.set(dist * Math.cos(eL) * Math.sin(az), aimY + dist * Math.sin(eL), dist * Math.cos(eL) * Math.cos(az)); camera.lookAt(narrow ? 0 : 0.2, aimY, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    ray.setFromCamera(new THREE.Vector2((p.x / w) * 2 - 1, 1 - (p.y / h) * 2), camera); plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(near).negate(), V(0, 1.7, 0)); if (ray.ray.intersectPlane(plane, here)) { if (primed) stir.lerp(here.clone().sub(before).divideScalar(Math.max(dt, 0.008)).clampLength(0, 9), 0.4); before.copy(here); primed = true; }
    const push = (q, v, k1, reach) => { ray.ray.closestPointToPoint(q, near); const d = near.distanceTo(q); if (d < reach * 2.2) { const e = Math.exp(-((d / reach) ** 2)); v.addScaledVector(stir, e * k1 * dt); } };
    let caught = 0; const T = V(0, 0, 0);
    for (const b of bugs) {
      b.age = (b.age || 0) + dt;
      if (b.spot) { caught++; const q = b.spot.at; b.p.lerp(T.set(q.x, Y + 0.27 * b.size + 0.05 + 0.03 * Math.sin(t * 2 + q.x), q.z), 1 - Math.exp(-dt * 10)); }
      else {
        push(b.p, b.v, 3.4, 0.9); b.v.x -= b.p.x * 0.42 * dt; b.v.z -= b.p.z * 0.6 * dt; for (const c of bugs) if (c !== b && !c.spot) { T.subVectors(b.p, c.p); const d = T.length(); if (d < 1.25 && d > 0.01) b.v.addScaledVector(T, ((1.25 - d) / d) * 2.6 * dt); } b.v.x += (Math.sin(t * 0.7 + b.size * 40) * 0.5 - b.v.x * 1.5) * dt; b.v.z += (Math.cos(t * 0.6 + b.size * 70) * 0.5 - b.v.z * 1.5) * dt; b.v.y += ((1.75 + 0.6 * Math.sin(t * 0.33 + b.size * 90) - b.p.y) * 0.7 - 0.20 - b.v.y * 1.3) * dt; b.p.addScaledVector(b.v, dt);
        for (const [a, m] of [["x", W / 2 - 0.4], ["z", D / 2 - 0.3]]) if (Math.abs(b.p[a]) > m) { b.p[a] = Math.sign(b.p[a]) * m; b.v[a] *= -0.6; } b.p.y = Math.max(0.75, b.p.y);
        if (b.age > 1.2 && b.p.y < 1.42) { let best = null, bd = 0.62; for (const s of spots) if (!s.busy) { const d = Math.hypot(s.at.x - b.p.x, s.at.z - b.p.z); if (d < bd) { bd = d; best = s; } } if (best) { b.spot = best; best.busy = true; ripple(best.at.x, best.at.z, 1.25); } }
        b.g.rotation.x += b.spin.x * dt * 1.6; b.g.rotation.y += b.spin.y * dt * 1.6;
      }
      b.g.position.copy(b.p); b.g.scale.setScalar(b.size * clamp(b.age * 1.6, 0, 1));
    }
    if (caught === COUNT) { full += dt; if (full > 3.4) { bugs.forEach((b) => drop(b)); full = 0; } } else full = 0;
    const calm = Math.exp(-dt * 1.6); for (let i = 0; i < NP; i++) { const j = i * 3; T.set(sp[j], sp[j + 1], sp[j + 2]); ray.ray.closestPointToPoint(T, near); const d = near.distanceTo(T), e = d < 1.9 ? Math.exp(-d * d * 1.6) * 3.4 * dt : 0, h = 0.5 * dt; sv[j] = (sv[j] + stir.x * e + (home[j] - sp[j]) * h) * calm; sv[j + 1] = (sv[j + 1] + stir.y * e + (home[j + 1] - sp[j + 1]) * h) * calm; sv[j + 2] = (sv[j + 2] + stir.z * e + (home[j + 2] - sp[j + 2]) * h) * calm; sp[j] += sv[j] * dt; sp[j + 1] += sv[j + 1] * dt; sp[j + 2] += sv[j + 2] * dt; } speck.attributes.position.needsUpdate = true;
    level += (caught / COUNT - level) * (1 - Math.exp(-dt * 7)); if (t - sampleAt > 0.055) { sampleAt = t; trace.copyWithin(0, 1); trace[119] = level + (still ? 0 : (Math.random() - 0.5) * 0.018); line.setAttribute("d", "M" + Array.from(trace, (v, i) => `${(i * 300) / 119} ${(80 - v * 74).toFixed(1)}`).join("L")); num.textContent = caught; cap.textContent = caught === COUNT ? "caught, that's all of them" : "caught"; }
    end(shoot(scene, camera, A), asp, t);
  },
});
