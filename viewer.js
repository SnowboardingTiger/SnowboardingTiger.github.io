/* 3D model viewer. Loaded only when a project with a model is opened.
   Drag to turn, slide to pull the model apart, tap a part name to pick it out. */
import * as THREE from "three";
import * as science from "./models/science.js";

// Machines from the Object Breakdowns films, plus the science schematics.
const MACHINES = {
  "jet-engine": { load: () => import("./models/jet-engine.js"), az: 1.05, el: 0.24, spin: [["fan", "x", 2], ["comp", "x", 5], ["turb", "x", 5]] },
  "car-engine": { load: () => import("./models/car-engine.js"), az: 0.6, el: 0.3 },
  watch: { load: () => import("./models/watch.js"), az: 0.35, el: 0.75 },
  "ev-drivetrain": { load: () => import("./models/ev-drivetrain.js"), az: 0.95, el: 0.45 },
  earbuds: { load: () => import("./models/earbuds.js"), az: 0.95, el: 0.25, stack: 0.36 },
};

async function getModel(id) {
  if (science[id]) return science[id];
  const m = MACHINES[id];
  if (!m) throw new Error(`Unknown model "${id}"`);
  const parts = (await m.load()).parts;
  const n = parts.length;
  return { ...m, parts: parts.map((p, i) => ({ ...p, home: m.stack ? [0, 0, p.z] : [0, 0, 0], explode: p.explode || [0, 0, (n / 2 - 0.5 - i) * m.stack] })) };
}

function studio() { // softboxes for clean highlights, with the site's blue and purple in the rims
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0x46527e, side: THREE.BackSide })));
  const strip = (w, h, power, pos, hex) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos);
    if (pos[0] === 0 && pos[2] === 0) m.rotation.x = Math.PI / 2; else m.lookAt(0, 0, 0);
    s.add(m);
  };
  strip(5, 1.6, 7, [0, 4.8, 0], 0xffffff);
  strip(1.2, 6, 5, [-4.8, 0.6, 1.6], 0x9fb8ff);
  strip(1.2, 6, 5, [4.8, 0.6, -1.6], 0xd0a0ff);
  strip(5, 2, 2.2, [0, -0.6, 4.8], 0xffffff);
  return s;
}

function fade(obj, k) {
  obj.traverse((o) => {
    for (const m of o.material ? [].concat(o.material) : []) {
      if (!m.userData.base) m.userData.base = { o: m.opacity, t: m.transparent, d: m.depthWrite };
      const b = m.userData.base, t = b.t || k < 1;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.opacity = b.o * k;
      m.depthWrite = k < 1 ? false : b.d;
    }
  });
}

/** Mounts a model in `host`. Returns { dispose, set(explode) }. */
export async function mountModel(host, id, { explode = 0, still = false } = {}) {
  const model = await getModel(id);
  const calm = still || matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: still });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const canvas = renderer.domElement;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", `3D model with ${model.parts.length} parts. Drag to turn.`);
  canvas.tabIndex = 0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  const light = (hex, k, x, y, z) => { const l = new THREE.DirectionalLight(hex, k); l.position.set(x, y, z); scene.add(l); };
  light(0xffffff, 2.2, -3, 6, 5); light(0xb06bff, 2.4, 5, 2, -4); light(0x4a83ff, 1.6, -5, -1, -2);

  const root = new THREE.Group();
  scene.add(root);
  const parts = model.parts.map((p) => {
    const holder = new THREE.Group(), obj = p.build();
    holder.add(obj); root.add(holder);
    return { ...p, holder, home: new THREE.Vector3(...(p.home || [0, 0, 0])), off: new THREE.Vector3(...p.explode) };
  });
  const pose = (k) => parts.forEach((p) => p.holder.position.copy(p.home).addScaledVector(p.off, k));

  // Frame the model at both ends of the slider
  const measure = (k) => { pose(k); root.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(root), s = new THREE.Sphere(); b.getBoundingSphere(s); return { c: b.getCenter(new THREE.Vector3()), r: s.radius }; };
  const shut = measure(0), open = measure(1);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 200);

  let az = model.az ?? 0.6, el = model.el ?? 0.3, k = explode, kTo = explode, touched = false, raf = 0, dead = false, last = 0;
  const spinners = (model.spin || []).map(([n, axis, v]) => [root.getObjectByName(n), axis, v]).filter((s) => s[0]);

  function draw() {
    pose(k);
    const c = shut.c.clone().lerp(open.c, k), r = shut.r + (open.r - shut.r) * k;
    const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect));
    const d = (r * 0.98) / Math.sin(half);
    camera.position.set(c.x + d * Math.cos(el) * Math.sin(az), c.y + d * Math.sin(el), c.z + d * Math.cos(el) * Math.cos(az));
    camera.lookAt(c);
    renderer.render(scene, camera);
  }
  function tick(now) {
    if (dead) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    k += (kTo - k) * (1 - Math.exp(-dt * 7));
    if (!touched && !calm) az += dt * 0.22;
    if (!calm) spinners.forEach(([o, axis, v]) => { o.rotation[axis] += v * dt; });
    draw();
    raf = requestAnimationFrame(tick);
  }
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); draw(); };
  host.append(canvas);
  const ro = new ResizeObserver(fit); ro.observe(host); fit();

  let grab = null;
  canvas.addEventListener("pointerdown", (e) => { grab = [e.clientX, e.clientY, az, el]; touched = true; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (!grab) return; az = grab[2] - (e.clientX - grab[0]) * 0.009; el = Math.max(-1.2, Math.min(1.45, grab[3] + (e.clientY - grab[1]) * 0.008)); });
  const drop = () => { grab = null; };
  canvas.addEventListener("pointerup", drop); canvas.addEventListener("pointercancel", drop);
  canvas.addEventListener("keydown", (e) => {
    const m = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key];
    if (m) { e.preventDefault(); touched = true; az += m[0]; el = Math.max(-1.2, Math.min(1.45, el + m[1])); }
  });

  // Controls: explode slider and part names
  if (!still) {
    const ui = document.createElement("div");
    ui.className = "model-ui";
    ui.innerHTML = `<label class="mono"><span>Pull apart</span><input type="range" min="0" max="100" value="${explode * 100}"></label><div class="chips"></div><p class="why" aria-live="polite">Drag to turn. Tap a part to see what it does.</p>`;
    ui.querySelector("input").addEventListener("input", (e) => { kTo = e.target.value / 100; });
    const why = ui.querySelector(".why"), hint = why.textContent;
    const chips = parts.map((p) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = p.name[0] + (p.name === p.name.toUpperCase() ? p.name.slice(1).toLowerCase() : p.name.slice(1));
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        chips.forEach((c) => c.setAttribute("aria-pressed", String(on && c === b)));
        parts.forEach((q) => fade(q.holder, !on || q === p ? 1 : 0.1));
        why.textContent = on ? p.why[0].toUpperCase() + p.why.slice(1) + (/[.!?]$/.test(p.why) ? "" : ".") : hint;
      });
      ui.querySelector(".chips").append(b);
      return b;
    });
    host.after(ui);
    raf = requestAnimationFrame(tick);
    return { dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); ui.remove(); canvas.remove(); scene.traverse((o) => { o.geometry?.dispose(); [].concat(o.material || []).forEach((m) => m.dispose()); }); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss(); } };
  }
  return { dispose() {} };
}
