/* Wire-laser printing, in 3D: a laser melts wire into a small pool, and bead after bead stacks up into a nozzle.
   Used by the game (play/print.html) and by the dive on the main page. The caller decides how fast it prints. */
import { clamp, lerp, GRAIN } from "./kit.js";
import { THREE, studio, grain } from "./kit3.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }; // light added on top, without covering the backdrop

// the path of the bead: one long spiral up the wall of a nozzle
const LAYERS = 25, SEG = 120, N = LAYERS * SEG, M = 11, LH = 0.17, H = LAYERS * LH, A = 0.14, B = 0.125, FLOOR = 0.02, FRONT = 1.02;
const shape = new THREE.SplineCurve([[0, 1.60], [0.5, 1.47], [1.1, 1.22], [1.7, 0.90], [2.2, 0.63], [2.5, 0.54], [2.78, 0.58], [3.1, 0.78], [3.42, 0.92], [3.75, 0.97], [H, 0.97]].map(([y, r]) => new THREE.Vector2(y, r))).getPoints(500);
const radius = (y) => { let a = 0, b = shape.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (shape[m].x < y) a = m; else b = m; } const p = shape[a], q = shape[b]; return lerp(p.y, q.y, clamp((y - p.x) / Math.max(1e-6, q.x - p.x), 0, 1)); };
const place = (i, out) => { const a = (i / SEG) * Math.PI * 2, y = (i / SEG) * LH, r = radius(y); return out.set(Math.cos(a) * r, FLOOR + y + B, Math.sin(a) * r); };

/** Builds the machine. `step(dt, off, printing)` moves it on: `off` is how wrong the speed is, from -1 (far too slow) to 1 (far too fast). */
export function makePrinter(renderer) {
  const scene = new THREE.Scene(); scene.environment = studio(renderer, { room: 0x474b5c, left: 0xe4ebff, right: 0xd9b8ff }); scene.environmentIntensity = 0.72;
  for (const [hex, power, x, y, z] of [[0xfff4e6, 1.15, -4, 6, 6], [0xb06bff, 2.0, 6, 2, -4], [0x5a8dff, 1.4, -6, 0, -2]]) { const l = new THREE.DirectionalLight(hex, power); l.position.set(x, y, z); scene.add(l); }

  // ---- the path of the bead: one long spiral up the wall of a nozzle
  const pos = new Float32Array((N + 1) * M * 3), nor = pos.slice(), mid = pos.slice(), at = new Float32Array((N + 1) * M * 2), index = [], c = V();
  for (let i = 0; i <= N; i++) {
    place(i, c); const r = Math.hypot(c.x, c.z), ex = c.x / r, ez = c.z / r;
    for (let j = 0; j < M; j++) {
      const f = (j / M) * Math.PI * 2, q = i * M + j, u = Math.cos(f), v = Math.sin(f), l = Math.hypot(u / A, v / B);
      pos.set([c.x + ex * u * A, c.y + v * B, c.z + ez * u * A], q * 3); nor.set([(ex * u) / A / l, v / B / l, (ez * u) / A / l], q * 3); mid.set([c.x, c.y, c.z], q * 3); at.set([i, f], q * 2);
      if (i < N) { const j2 = (j + 1) % M, a = q, b = i * M + j2, d = q + M, e = b + M; index.push(a, b, d, b, e, d); }
    }
  }
  const geo = new THREE.BufferGeometry(); for (const [n, arr, s] of [["position", pos, 3], ["normal", nor, 3], ["mid", mid, 3], ["at", at, 2]]) geo.setAttribute(n, new THREE.BufferAttribute(arr, s)); geo.setIndex(index);
  // what happened at every point of the path: when it was printed, and how wrong the speed was (below 0 too slow, above 0 too fast)
  const ROW = 64, ROWS = Math.ceil((N + SEG + 2) / ROW), log = new Float32Array(ROW * ROWS * 4).fill(-1), tex = new THREE.DataTexture(log, ROW, ROWS, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const U = { log: { value: tex }, now: { value: 0 }, melt: { value: 0 }, drain: { value: 1 }, grain };
  const steel = new THREE.MeshStandardMaterial({ color: 0xa7adbc, metalness: 0.9, roughness: 0.34 }); // beads are closed tubes, so their inside never shows
  steel.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = `uniform sampler2D log;uniform float now,melt,drain;attribute vec3 mid;attribute vec2 at;varying vec2 vAt;varying float vE,vT,vM;varying vec3 vAlong;
  vec4 read(float i){int n=int(i+.5);return texelFetch(log,ivec2(n%${ROW},n/${ROW}),0);}
  float hot(vec4 d){float a=now-d.x;return d.x<0.||a<0.?0.:exp(-a/(.72+1.3*max(0.,-d.y)));}\n` + s.vertexShader
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
    vec4 d1=read(at.x),d2=read(at.x+${SEG}.);vE=d1.y;vAt=at;vT=max(hot(d1),.5*hot(d2));vAlong=normalMatrix*normalize(vec3(-mid.z,0.,mid.x));
    float high=mid.y/${H.toFixed(2)};vM=smoothstep(0.,1.,melt*1.9-(1.-high)*.9);objectNormal=normalize(mix(objectNormal,vec3(objectNormal.x*.25,1.,objectNormal.z*.25),vM)+vec3(0.,.002,0.));`)
      .replace("#include <begin_vertex>", `float fat=vE<0.?1.-.42*vE:1.-.46*vE;vec3 transformed=mid+(position-mid)*vec3(fat,mix(1.,fat,.4),fat);transformed.y-=.05*max(0.,-vE);
    vec2 way=normalize(mid.xz);float out_=(.25+1.45*sqrt(fract(high*7.31+.13*high)))*drain;transformed=mix(transformed,vec3(way.x*out_,${(FLOOR + 0.03).toFixed(3)}+.05*drain*(1.-out_/2.),way.y*out_),vM);`);
    s.fragmentShader = GRAIN + "varying vec2 vAt;varying float vE,vT,vM;varying vec3 vAlong;\n" + s.fragmentShader
      .replace("#include <color_fragment>", `#include <color_fragment>
    float fast=clamp(vE,0.,1.)*(1.-vM),slow=clamp(-vE,0.,1.)*(1.-vM);
    if(fast>.02&&ns(vec2(vAt.x*.21,vAt.y*.9))*.72+ns(vec2(vAt.x*.8+9.,vAt.y*2.6))*.28<fast*.60)discard;
    float burn=slow>.02?ns(vec2(vAt.x*.10,vAt.y*.9+4.))*.7+ns(vec2(vAt.x*.5,vAt.y*2.))*.3:0.;vec3 tint=.5+.5*cos(6.2832*(vec3(.03,.36,.62)+burn*.75+.22));
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*fast),tint*vec3(.92,.55,1.05),slow*.88);`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
    float wet=max(smoothstep(.50,.92,vT),smoothstep(.15,.8,vM));roughnessFactor=mix(roughnessFactor+.20*slow+.18*fast,.05,wet);`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
    normal=normalize(normal+normalize(vAlong)*.17*(1.-wet)*cos(vAt.x*5.4+2.2*cos(vAt.y-1.2)));`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
    float heat=max(vT,0.);totalEmissiveRadiance+=vec3(2.9*pow(heat,1.25),1.25*pow(heat,2.1),.42*pow(heat,4.2));`);
  };
  const part = new THREE.Group(), wall = new THREE.Mesh(geo, steel); wall.frustumCulled = false; part.add(wall); scene.add(part);
  // the finished shape, as a faint blue ghost above the metal
  const ghostU = { top: { value: 0 }, on: { value: 1 } }, ghost = new THREE.Mesh(new THREE.LatheGeometry(shape.filter((_, i) => i % 5 === 0).map((p) => new THREE.Vector2(p.y + 0.02, p.x + FLOOR + B)), 72), new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: ghostU,
    vertexShader: "varying vec3 vN,vV;varying float vY;void main(){vec4 q=modelViewMatrix*vec4(position,1.);vY=position.y;vN=normalMatrix*normal;vV=-q.xyz;gl_Position=projectionMatrix*q;}",
    fragmentShader: `uniform float top,on;varying vec3 vN,vV;varying float vY;void main(){float f=max(0.,1.-abs(dot(normalize(vN),normalize(vV))));float bands=.55+.45*smoothstep(.35,.5,abs(fract(vY/${LH})-.5));gl_FragColor=vec4(vec3(.10,.30,1.)*(.035+.55*pow(f,3.))*bands*on*smoothstep(top+.02,top+.30,vY),0.);}` })); scene.add(ghost);

  // ---- build plate
  const metal = (hex, rough = 0.4, m = 0.7) => new THREE.MeshStandardMaterial({ color: hex, metalness: m, roughness: rough }), turn = (a, b, h, y, m, n = 72) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, n), m); o.position.y = y; scene.add(o); return o; };
  turn(2.0, 2.06, 0.2, -0.1, metal(0x4b557e, 0.3)); turn(1.3, 1.6, 0.4, -0.4, metal(0x10183c, 0.5, 0.4));
  for (const r of [0.5, 1.0, 1.85]) { const o = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 90), metal(0x1a2350, 0.6)); o.rotation.x = Math.PI / 2; o.position.y = 0.002; scene.add(o); }
  { const o = new THREE.Mesh(new THREE.TorusGeometry(2.045, 0.022, 8, 110), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3f78ff).multiplyScalar(2.2) })); o.rotation.x = Math.PI / 2; o.position.y = -0.2; scene.add(o); }

  // ---- the laser head: nozzle, wire, beam and pool
  const head = new THREE.Group(), between = (a, b, r1, r2, m, n = 24) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, d.length(), n), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); head.add(o); return o; };
  const orange = metal(0xff9d2e, 0.38, 0.25), dark = metal(0x151c3e, 0.42, 0.5), light = metal(0xd9def2, 0.3, 0.35);
  between(V(0, 0.62, 0), V(0, 0.98, 0), 0.075, 0.17, metal(0xd98a4a, 0.3, 0.9)); between(V(0, 0.98, 0), V(0, 1.75, 0), 0.22, 0.25, light); between(V(0, 1.2, 0), V(0, 1.3, 0), 0.262, 0.262, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xb026ff).multiplyScalar(1.7) })); between(V(0, 1.75, 0), V(0, 2.05, 0), 0.33, 0.33, dark);
  between(V(0, 1.95, 0), V(1.5, 3.1, -0.9), 0.25, 0.3, orange); { const o = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 20), dark); o.position.set(1.5, 3.1, -0.9); head.add(o); } between(V(1.5, 3.1, -0.9), V(4.6, 3.7, -2.6), 0.32, 0.42, orange);
  between(V(-1.05, 0.88, 0.25), V(-0.36, 0.3, 0.085), 0.06, 0.04, dark); between(V(-1.7, 1.42, 0.4), V(-0.02, 0.01, 0.005), 0.02, 0.02, metal(0xe8ecff, 0.22, 0.95), 10); between(V(-0.9, 1.05, 0.2), V(-0.16, 1.5, 0.02), 0.035, 0.035, dark, 10);
  const beamU = { p: { value: 1 }, t: { value: 0 } }, beam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 0.64, 24, 1, true), new THREE.ShaderMaterial({ ...add, side: THREE.DoubleSide, uniforms: beamU, vertexShader: "varying vec2 q;varying vec3 vN,vV;void main(){q=uv;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}", fragmentShader: "uniform float p,t;varying vec2 q;varying vec3 vN,vV;void main(){float f=abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(mix(vec3(.55,.20,1.5),vec3(1.0,.50,.22),smoothstep(.45,.0,q.y))*pow(f,1.6)*(1.1+.25*sin(t*40.+q.y*30.))*p,0.);}" })); beam.position.y = 0.33; head.add(beam);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.04, emissive: 0xff9a3c, emissiveIntensity: 0.75 })); head.add(drop); scene.add(head);
  const haloU = { p: { value: 1 } }, halo = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.ShaderMaterial({ ...add, depthTest: false, uniforms: haloU, vertexShader: "varying vec2 q;void main(){q=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy;gl_Position=projectionMatrix*m;}", fragmentShader: "uniform float p;varying vec2 q;void main(){float d=length(q),g=max(0.,1.-d);gl_FragColor=vec4((vec3(.62,.26,.07)*pow(g,4.)+vec3(.26,.07,.03)*pow(g,1.9))*p,0.);}" })); halo.frustumCulled = false; head.add(halo);
  const lamp = new THREE.PointLight(0xffa24a, 6, 7, 2); lamp.position.set(0.12, 0.3, 0.32); head.add(lamp);
  // sparks
  const NS = 170, sp = new Float32Array(NS * 3).fill(-99), sv = new Float32Array(NS * 3), life = new Float32Array(NS), sg = new THREE.BufferGeometry(); let nextSpark = 0, owed = 0; sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("life", new THREE.BufferAttribute(life, 1));
  const sm = new THREE.ShaderMaterial({ ...add, uniforms: { px: { value: 1 } }, vertexShader: "uniform float px;attribute float life;varying float f;void main(){vec4 v=modelViewMatrix*vec4(position,1.);f=clamp(life,0.,1.);gl_PointSize=px*(.020+.035*f)/-v.z;gl_Position=projectionMatrix*v;}", fragmentShader: "varying float f;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(vec3(1.6,.25,.03),vec3(4.,2.4,.9),f)*smoothstep(1.,.2,d)*min(1.,f*3.),0.);}" }), sparks = new THREE.Points(sg, sm); sparks.frustumCulled = false; scene.add(sparks);

  let done = 0, good = 0, now = 0, err = 0, alpha = 0, spin = 0, lift = 0, melted = 0; const pt = V();
  const api = {
    scene, H, get done() { return done; }, get share() { return done / N; }, get sound() { return done ? good / done : 1; }, get error() { return err; }, get full() { return done >= N; },
    /** Empties the plate. */
    clear() { log.fill(-1); tex.needsUpdate = true; done = good = err = 0; api.melt(0); },
    /** Fills the part up to a share of its height, as if it had just been printed at the right speed. */
    fill(share, cold = false) { done = Math.min(N, Math.floor(N * share)); for (let i = 0; i <= done; i++) log.set([cold ? 0 : Math.max(0, now - (done - i) / 110), 0, 0, 0], i * 4); if (cold) now = Math.max(now, 99); good = done; tex.needsUpdate = true; },
    /** 0 = solid, 1 = a puddle that has run off the plate. */
    melt(k) { melted = k; U.melt.value = clamp(k * 1.5, 0, 1); U.drain.value = 1 - clamp((k - 0.72) / 0.28, 0, 1) ** 2; },
    /** One frame. `layers`: how many turns a second it prints. */
    step(dt, { layers = 0, off = 0, printing = false, still = false } = {}) {
      now += dt; const rate = SEG * layers;
      if (printing) {
        const from = Math.floor(done); done = Math.min(N, done + rate * dt);
        for (let i = from; i <= Math.floor(done); i++) { err += (off - err) * 0.09; if (log[i * 4] < 0) { log.set([now, err, 0, 0], i * 4); if (Math.abs(err) < 0.1) good++; } } tex.needsUpdate = true;
        owed += dt * (6 + 130 * Math.max(0, -err) + 26 * Math.max(0, err)); spin = layers * Math.PI * 2;
      }
      // the plate turns so that the pool always faces the visitor
      place(Math.min(done, N), pt); const r = Math.hypot(pt.x, pt.z); if (printing) alpha = (done / SEG) * Math.PI * 2 - FRONT; else { spin += ((still ? 0 : 0.45) - spin) * (1 - Math.exp(-dt * 1.6)); alpha += spin * dt; } part.rotation.y = alpha;
      lift += ((printing ? 0 : 1) - lift) * (1 - Math.exp(-dt * (printing ? 5 : 1.7))); const on = printing ? 1 - lift : 0;
      head.position.set(Math.cos(FRONT) * r + lift * 2.6, (printing ? pt.y : FLOOR + H + B) + lift * 3.4, Math.sin(FRONT) * r); beamU.p.value = haloU.p.value = on; beamU.t.value = now % 100; const big = 1 + 0.55 * Math.max(0, -err) - 0.3 * Math.max(0, err);
      drop.scale.set(0.215 * big, 0.135 * big, 0.215 * big).multiplyScalar(Math.max(0.001, on) * (1 + 0.05 * Math.sin(now * 23) + 0.04 * Math.sin(now * 37))); lamp.intensity = 6 * on * big; geo.setDrawRange(0, Math.floor(done) * M * 6); ghostU.top.value = pt.y; ghostU.on.value = printing ? 1 : 0; U.now.value = now;
      // sparks fly from the pool
      while (owed > 1) { owed--; const a = Math.random() * 6.283, s = 0.7 + Math.random() * (1.4 + 2.2 * Math.max(0, -err)); sp.set([head.position.x, head.position.y + 0.05, head.position.z], nextSpark * 3); sv.set([Math.cos(a) * s, 1 + Math.random() * 2.4, Math.sin(a) * s], nextSpark * 3); life[nextSpark] = 0.6 + Math.random() * 0.8; nextSpark = (nextSpark + 1) % NS; }
      for (let i = 0; i < NS; i++) if (life[i] > 0) { const j = i * 3; life[i] -= dt * 1.15; sv[j + 1] -= 6.5 * dt; sp[j] += sv[j] * dt; sp[j + 1] += sv[j + 1] * dt; sp[j + 2] += sv[j + 2] * dt; if (sp[j + 1] < 0.03 && Math.hypot(sp[j], sp[j + 2]) < 2.0) { sp[j + 1] = 0.03; sv[j + 1] *= -0.35; } } sg.attributes.position.needsUpdate = sg.attributes.life.needsUpdate = true;
    },
    /** Sparks are drawn in pixels, so they need the height of the picture. */
    size(h) { sm.uniforms.px.value = h * 1.9; },
    state: () => ({ now: +now.toFixed(2), done: +done.toFixed(1), good, first: +log[0].toFixed(2), melted }),
  };
  return api;
}
