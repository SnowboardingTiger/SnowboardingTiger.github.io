/* The machine is drawn twice, as metal and as a glowing X-ray. The liquid decides which one you see. */
import { page, pointer, run, Fluid, EDGE, el, clamp, still } from "../fx/kit.js";
import { THREE, shared, studio, lights, bake, xray, TONE } from "../fx/kit3.js";

const TAU = Math.PI * 2;
// The film's engine is a plain cutaway. From outside it needs a cover, head, crankcase, exhaust and belt.
function dressEngine(id, g, { CX }) {
  const std = (color, metalness, roughness, more) => new THREE.MeshPhysicalMaterial({ color, metalness, roughness, ...more }), iron = std(0x9298a4, 0.72, 0.46), alu = std(0xc9ced8, 0.8, 0.34), black = std(0x1b1f30, 0.35, 0.5), gold = std(0xffbe24, 0.1, 0.36, { clearcoat: 0.8 }), bolt = std(0xe8ecf5, 0.95, 0.25), pipe = std(0xd08a4e, 0.92, 0.28);
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }, box = (w, h, d, m, x, y, z) => add(new THREE.BoxGeometry(w, h, d), m, x, y, z), tube = (r, h, m, x, y, z, axis) => add(axis === "x" ? new THREE.CylinderGeometry(r, r, h, 36).rotateZ(TAU / 4) : axis === "z" ? new THREE.CylinderGeometry(r, r, h, 28).rotateX(TAU / 4) : new THREE.CylinderGeometry(r, r, h, 24), m, x, y, z);
  const slab = (low, high, y0, y1, long, m) => { const s = new THREE.Shape(); s.moveTo(-low, y0); s.lineTo(low, y0); s.lineTo(high, y1); s.lineTo(-high, y1); s.closePath(); add(new THREE.ExtrudeGeometry(s, { depth: long, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 4 }).translate(0, 0, -long / 2).rotateY(TAU / 4), m); };
  const bolts = (y, z, h = 0.04) => { for (let i = 0; i < 7; i++) for (const s of [-1, 1]) tube(0.022, h, bolt, -0.96 + i * 0.32, y, s * z); };
  if (id === "cover") {
    g.clear(); slab(0.27, 0.2, 1.5, 1.63, 1.98, gold); box(2.14, 0.035, 0.7, gold, 0, 1.475, 0); bolts(1.5, 0.325);
    for (const z of [-0.09, 0, 0.09]) box(1.1, 0.016, 0.03, gold, -0.28, 1.662, z); tube(0.085, 0.06, black, 0.7, 1.685, 0); box(0.13, 0.03, 0.03, black, 0.7, 1.725, 0);
  }
  if (id === "block") {
    for (const s of [-1, 1]) { box(2.1, 0.14, 0.05, alu, 0, 1.4, s * 0.325); box(0.05, 0.14, 0.64, alu, s * 1.045, 1.4, 0); box(2.1, 0.4, 0.05, iron, 0, -0.03, s * 0.325); box(0.05, 0.4, 0.64, iron, s * 1.045, -0.03, 0); box(2.14, 0.05, 0.05, iron, 0, 0.16, s * 0.35); for (const x of [-1.02, -0.5, 0, 0.5, 1.02]) box(0.055, 0.86, 0.045, iron, x, 0.62, s * 0.355); }
    for (const x of CX) {
      tube(0.085, 0.03, bolt, x, 0.42, 0.345, "z"); box(0.2, 0.15, 0.035, bolt, x, 1.22, 0.36);
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x, 1.22, 0.34], [x, 1.23, 0.52], [x * 0.82, 1.06, 0.63], [x * 0.32 + 0.06, 0.74, 0.62], [0.1, 0.5, 0.58]].map((v) => new THREE.Vector3(...v))), 40, 0.056, 14), pipe);
    }
    tube(0.1, 0.34, pipe, 0.1, 0.38, 0.58); tube(0.13, 0.04, bolt, 0.1, 0.2, 0.58);
    const wheels = [[0, 0, 0.24], [0.92, 0.12, 0.12], [0.5, -0.24, 0.1]]; for (const [y, z, r] of wheels) { tube(r - 0.012, 0.07, black, 1.16, y, z, "x"); tube(r * 0.45, 0.085, bolt, 1.16, y, z, "x"); }
    const hull = (o) => Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * TAU, c = Math.cos(a), s = Math.sin(a), [y, z, r] = wheels.reduce((b, w) => (w[0] * s + w[1] * c + w[2] > b[0] * s + b[1] * c + b[2] ? w : b)); return new THREE.Vector2(-(z + (r + o) * c), y + (r + o) * s); });
    const belt = new THREE.Shape(hull(0.014)); belt.holes.push(new THREE.Path(hull(-0.004).reverse())); add(new THREE.ExtrudeGeometry(belt, { depth: 0.05, bevelEnabled: false }).rotateY(TAU / 4).translate(1.135, 0, 0), black);
  }
  if (id === "pan") { g.clear(); slab(0.2, 0.29, -0.55, -0.27, 1.94, black); box(2.14, 0.035, 0.72, black, 0, -0.235, 0); bolts(-0.262, 0.335); for (let i = 0; i < 6; i++) box(0.03, 0.2, 0.035, black, -0.75 + i * 0.3, -0.4, 0.29); }
}
const MACHINES = [
  { label: "Car engine", file: "car-engine", az: 0.62, el: 0.3, fit: 1.02, lift: 0.55, shell: ["cover", "block", "pan"], hot: ["pistons", "plugs"], cool: ["crank", "cam", "flywheel"], dress: dressEngine,
    names: ["cam", "crank", "fly", ...[0, 1, 2, 3].flatMap((i) => [`p${i}`, `r${i}`, `v${i}0`, `v${i}1`])],
    move(g, t, m) {
      const a = t * 2.6; g.crank.rotation.x = g.fly.rotation.x = a; g.cam.rotation.x = a / 2;
      m.TDC.forEach((d, i) => {
        const q = a + (d * Math.PI) / 180, y = m.R * Math.cos(q), z = m.R * Math.sin(q), w = y + Math.sqrt(m.L * m.L - z * z);
        g[`p${i}`].position.y = w + 0.02; const r = g[`r${i}`]; r.position.set(m.CX[i], (y + w) / 2, z / 2); r.rotation.x = Math.atan2(-z, w - y);
        const c = (a / 2 + (m.FIRE[i] * Math.PI) / 360) % TAU;
        g[`v${i}0`].position.y = m.HEAD_Y - 0.06 * Math.max(0, Math.sin(c - 3.6)) ** 2; g[`v${i}1`].position.y = m.HEAD_Y - 0.06 * Math.max(0, Math.sin(c - 1.7)) ** 2;
      });
    },
    sparks: (m) => m.CX.map((x, i) => ({ at: [x, 1.08, 0], on: (t) => { const c = ((t * 2.6) / 2 + (m.FIRE[i] * Math.PI) / 360) % TAU; return Math.exp(-c * 3.2); } })) },
  { label: "Jet engine", file: "jet-engine", az: 0.75, el: 0.22, fit: 1.0, dim: 0.42, shell: ["nacelle", "casing", "nozzle"], hot: ["combustor", "turbine"], cool: ["fan"], names: ["fan", "comp", "turb"],
    move(g, t) { g.fan.rotation.x = t * 2.2; g.comp.rotation.x = g.turb.rotation.x = t * 4.6; },
    sparks: () => [{ at: [0.02, 0, 0], on: (t) => 0.20 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23), r: 0.42 }] },
  { label: "Watch", file: "watch", az: 0.35, el: 1.02, fit: 1.0, shell: ["dial", "case"], hot: ["jewels", "escape"], cool: ["balance", "pallet"], names: ["hour", "minute", "second", "barrel", "centre", "third", "fourth", "escape", "pallet", "balance", "crown"],
    move(g, t) {
      const beat = Math.floor(t * 4) + Math.min(1, ((t * 4) % 1) * 6);
      g.balance.rotation.y = Math.sin(t * Math.PI * 4) * 1.5; g.pallet.rotation.y = 0.16 * Math.tanh(6 * Math.sin(t * Math.PI * 4)); g.escape.rotation.y = -beat * (TAU / 30);
      g.fourth.rotation.y = beat * 0.05; g.third.rotation.y = -beat * 0.03; g.centre.rotation.y = beat * 0.016; g.barrel.rotation.y = -beat * 0.008;
      g.second.rotation.y = -beat * (TAU / 240); g.minute.rotation.y = -1.05 - t * 0.0017; g.hour.rotation.y = 1.0;
    }, sparks: () => [] },
];

const ui = page("xray"), canvas = ui.canvas, { k, renderer, target, shoot, size } = shared(canvas);
const scene = new THREE.Scene(); scene.environment = studio(renderer, { room: 0x3a4678 }); scene.environmentIntensity = 0.95; lights(scene, 0.9);
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60), aim = new THREE.Vector3(), ray = new THREE.Raycaster(); ray.layers.set(2);
let now = null, picked = 0, seed = 0;

async function load(i) {
  const M = MACHINES[i], token = ++seed, m = await import(`../models/${M.file}.js`); if (token !== seed) return;
  if (now) { scene.remove(now.root); now.root.traverse((o) => o.geometry?.dispose()); }
  const dim = M.dim || 1, root = new THREE.Group(), movers = {}, pickable = [], moving = new Set(M.names);
  for (const part of m.parts) {
    const obj = part.build(); M.dress?.(part.id, obj, m); obj.updateMatrixWorld(true);
    const nodes = []; obj.traverse((o) => { if (moving.has(o.name)) nodes.push(o); });
    const shell = M.shell.includes(part.id), tint = M.hot.includes(part.id) ? 0xffb52e : M.cool.includes(part.id) ? 0xb65cff : shell ? 0x2f6bff : 0x46b4ff;
    for (const node of [obj, ...nodes]) {
      const b = bake(node, { stopAt: (o) => moving.has(o.name) }); if (!b.solid.attributes.position.count) continue;
      const hold = new THREE.Group(); node.matrixWorld.decompose(hold.position, hold.quaternion, hold.scale);
      for (const l of b.looks) { const x = new THREE.Mesh(l.geometry, l.material); x.layers.set(1); hold.add(x); }
      const x = new THREE.Mesh(b.solid, xray(tint, shell ? { body: 0.012, rim: 0.34, pow: 2.6 } : { body: 0.055 * dim, rim: 0.62 * dim })); x.layers.set(2); hold.add(x); if (!shell) { x.userData.part = part; pickable.push(x); }
      const e = new THREE.LineSegments(b.edges, new THREE.LineBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(shell ? 0.32 : 0.85 * dim), blending: THREE.AdditiveBlending, transparent: true, depthTest: false })); e.layers.set(2); hold.add(e);
      if (node !== obj || moving.has(node.name)) movers[node.name] = hold;
      root.add(hold);
    }
  }
  const flashes = M.sparks(m).map((s) => { const b = new THREE.Mesh(new THREE.SphereGeometry(s.r || 0.17, 20, 14), xray(0xffd36b, { body: 0.0, rim: 0, pow: 1 })); b.position.set(...s.at); b.layers.set(2); b.material.fragmentShader = "uniform vec3 col;uniform float body;varying vec3 vN,vV;void main(){float f=max(dot(normalize(vN),normalize(vV)),0.);gl_FragColor=vec4(col*body*pow(f,3.),1.);}"; root.add(b); return { b, on: s.on }; });
  const box = new THREE.Box3().setFromObject(root), sphere = box.getBoundingSphere(new THREE.Sphere());
  now = { M, m, root, movers, pickable, flashes, c: sphere.center, r: sphere.radius }; scene.add(root); view.az = M.az; view.el = M.el; born = performance.now() / 1000;
}
const view = { az: 0.6, el: 0.3 }; let born = 0;

const label = el("div", "say part"), title = el("b"), why = el("span"); label.append(title, why); document.body.append(label);
const p = pointer(canvas, { path: (t) => [(innerWidth < 760 ? 0.5 : 0.54) + 0.21 * Math.sin(t * 0.9), (innerWidth < 760 ? 0.36 : 0.45) + 0.15 * Math.sin(t * 1.43 + 0.8)] });
const fluid = new Fluid(k, { fade: 0.5, drag: 1.5, swirl: 8 });
let A, B;
const draw = k.program(TONE + EDGE + `uniform sampler2D solid,rays,dye;uniform vec2 res;uniform float t,show;
vec4 hexgrid(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy*s):vec4(h.zw,(c.zw+.5)*s);}
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
void main(){
  float asp=res.x/res.y;vec2 s=vec2((uv.x-.5)*asp,uv.y);
  vec2 E2=edge(soft(dye,uv),.31,res.y);float m=E2.x,line=E2.y;
  float grid=smoothstep(.035,.0,.5-hexd(hexgrid(s*15.).xy));
  vec3 bg=vec3(.014,.022,.062)+vec3(.02,.05,.17)*smoothstep(.95,.0,length((uv-vec2(.53,.5))*vec2(asp*.8,1.)));
  vec3 off=bg+vec3(.2,.45,1.)*grid*.045;
  vec4 S=texture(solid,uv);vec3 a=mix(off,tone(S.rgb/max(S.a,1e-3)),S.a);
  vec3 X=texture(rays,uv).rgb,G=textureLod(rays,uv,2.5).rgb*.5+textureLod(rays,uv,4.2).rgb*.55+textureLod(rays,uv,6.).rgb*.5;
  float scan=smoothstep(.10,.0,abs(fract(uv.y*.9+t*.13)-.5));
  vec3 b=bg*.45+vec3(.25,.55,1.)*grid*(.10+.16*scan)+(1.-exp(-(X*1.15+G)*1.25))*(1.+.22*scan);
  vec3 c=mix(mix(off,a,show),mix(bg*.5,b,show),m);
  c+=mix(vec3(.16,.42,1.)*.6,vec3(1.,.80,.36)*.95,S.a)*line;
  c*=1.-.3*smoothstep(.5,1.2,length(uv-.5)*1.3);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.01;
  o=vec4(c,1.);
}`);
ui.choice(MACHINES.map((m) => m.label), (i) => load((picked = i)), 0);

let lastPick = 0;
await renderer.compileAsync(scene, camera); await k.settled();
run(canvas, {
  dpr: 1.75,
  size(w, h) { size(w, h); A?.dispose(); B?.dispose(); A = target(w, h); B = target(w, h, { mip: true }); fluid.resize(w / h); },
  draw(t, dt) {
    p.update(t, dt); fluid.feed(p, canvas, { r: 0.10, push: 5, amount: 0.62 }); fluid.step(dt);
    if (!now) return;
    const W = canvas.clientWidth, H = canvas.clientHeight, narrow = W < 760, asp = W / H, M = now.M;
    if (p.down) { view.az -= p.dx * 0.008; view.el = clamp(view.el + p.dy * 0.006, -0.5, 1.45); } else if (!still) view.az += dt * 0.09;
    M.move(now.movers, t % 3600, now.m); now.flashes.forEach((f) => (f.b.material.uniforms.body.value = f.on(t % 3600)));
    const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, asp * (narrow ? 1.06 : 0.86))), d = (now.r * M.fit) / Math.sin(half), ce = Math.cos(view.el);
    camera.aspect = asp; camera.position.set(now.c.x + d * ce * Math.sin(view.az), now.c.y + d * Math.sin(view.el), now.c.z + d * ce * Math.cos(view.az)); camera.lookAt(aim.copy(now.c));
    camera.setViewOffset(W, H, narrow ? 0 : -W * 0.035, narrow ? H * 0.12 : 0, W, H); camera.updateProjectionMatrix();
    camera.layers.set(1); const solid = shoot(scene, camera, A); camera.layers.set(2); const rays = shoot(scene, camera, B);
    k.pass(draw, { solid, rays, dye: fluid.dye.read, res: [canvas.width, canvas.height], t: t % 1000, show: Math.min(1, (t - born) * 2.2) });
    if (t - lastPick > 0.09) {
      lastPick = t; let part; const near = narrow ? 22 : 12; // a finger is not a fine point: look just beside it too
      for (const [a, b] of [[0, 0], [near, 0], [-near, 0], [0, near], [0, -near]]) { ray.setFromCamera(new THREE.Vector2(((p.x + a) / W) * 2 - 1, 1 - ((p.y + b) / H) * 2), camera); part = ray.intersectObjects(now.pickable, false)[0]?.object.userData.part; if (part) break; }
      if (part) { title.textContent = part.name[0] + part.name.slice(1).toLowerCase(); why.textContent = part.why[0].toUpperCase() + part.why.slice(1) + "."; }
      label.style.opacity = part ? 1 : 0;
    }
    const lx = clamp(p.x + 26, 12, W - 262), ly = clamp(p.y + 22, 74, H - 190); label.style.transform = `translate(${lx}px,${ly}px)`;
  },
});
