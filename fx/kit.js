/* Shared engine for everything that moves: the frame round an experiment, the pointer, the drawing loop, a small WebGL helper and the liquid. */

/** The experiments in play/. The main site reads the same names from projects.js (`play`). */
export const LIST = [
  { id: "xray", name: "X-ray", hint: "Hover to see inside. Drag to turn it.", tap: "Drag to see inside and turn it.", fact: "Models from my film series, Machines pulled apart in 3D.", project: "breakdowns" },
  { id: "heal", name: "Break it, it heals", hint: "Click anywhere to crack the coating.", fact: "Our alumina coating renews its own surface at around 600 °C.", project: "self-healing" },
  { id: "rust", name: "Beat the rust", hint: "Coat the hull with your cursor before the sea gets to it.", fact: "A game, not the lab test. There, our coating beat the benchmark by 93%.", project: "navy" },
  { id: "sensor", name: "Catch the virus", hint: "Stir the saliva with your cursor. The graphene feels every catch.", fact: "An illustration. The real sensor was validated with live virus.", project: "biosensor" },
  { id: "print", name: "Print the part", hint: "Move left or right to set the speed. Stay in the yellow zone.", tap: "Drag left or right to set the speed. Stay in the yellow zone.", fact: "A simple picture of the process. At SAIT we cut these faults, and the steel came out much stronger.", project: "printed-steel" },
];

export const still = matchMedia("(prefers-reduced-motion: reduce)").matches, touch = matchMedia("(hover: none)").matches;
if (touch) for (const s of LIST) s.hint = s.tap || s.hint.replace("with your cursor", "with your finger").replace("Click", "Tap"); // phones have no cursor
export const $ = (s, r = document) => r.querySelector(s);
export const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Builds the frame round an experiment. Returns the canvas and a place for extra buttons.
    Inside the site it runs in a frame: `?pane` is the small one on a project page, otherwise it fills the screen. */
export function page(id) {
  const me = LIST.find((s) => s.id === id), inside = window.parent !== window;
  document.body.classList.add("show", "no-tools"); document.body.classList.toggle("pane", /[?&]pane/.test(location.search)); document.body.classList.toggle("inside", inside);
  document.title = `${me.name} | Portfolio of Toby`;
  const canvas = el("canvas"); canvas.id = "stage"; canvas.tabIndex = 0; canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", `${me.name}. ${me.hint}`);
  const top = el("header", "top"); if (!inside) { const home = el("a", "pill", "← Portfolio of Toby"); home.href = "../#" + me.project; top.append(home); }
  addEventListener("keydown", (e) => { if (e.key === "Escape" && inside) parent.postMessage("close", location.origin); });
  const foot = el("div", "foot"), hint = el("p", "", me.hint);
  foot.append(el("h1", "", me.name), hint); if (me.fact) foot.append(el("p", "fact", me.fact));
  const tools = el("div", "tools");
  document.body.prepend(canvas, top, foot, tools);
  return {
    canvas, foot, hint, tools,
    /** A row of buttons where one is chosen at a time. */
    choice(options, pick, start = 0) {
      document.body.classList.remove("no-tools");
      const bs = options.map((label, k) => { const b = el("button", "pill", label); b.type = "button"; b.addEventListener("click", () => set(k)); tools.append(b); return b; });
      const set = (k) => { bs.forEach((b, j) => b.setAttribute("aria-pressed", String(j === k))); pick(k); };
      set(start); return set;
    },
    button(label, act) { document.body.classList.remove("no-tools"); const b = el("button", "pill", label); b.type = "button"; b.addEventListener("click", () => act(b)); tools.append(b); return b; },
  };
}
export function fail(text = "This one needs WebGL 2, which your browser does not offer.") { const f = el("div", "fail"); f.append(el("p", "", text)); document.body.append(f); }

/** Mouse and touch in one place. While nobody is moving, it wanders along `path` so the effect shows itself. */
export function pointer(node, { path, wait = 2.6, first = 0, capture = true } = {}) {
  const p = { x: innerWidth / 2, y: innerHeight / 2, dx: 0, dy: 0, speed: 0, down: false, used: false, auto: true, seen: -1e9 };
  let tx = p.x, ty = p.y, jump = true;
  const move = (e) => { const r = node.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; if (p.auto && !p.used) jump = true; p.used = true; p.seen = performance.now() / 1000; };
  node.addEventListener("pointermove", move);
  node.addEventListener("pointerdown", (e) => { move(e); if (e.pointerType !== "mouse") jump = true; p.down = true; if (capture) node.setPointerCapture?.(e.pointerId); });
  const up = () => { p.down = false; };
  node.addEventListener("pointerup", up); node.addEventListener("pointercancel", up);
  let t0 = performance.now() / 1000 + first; p.restart = () => (t0 = performance.now() / 1000 + first); // when loading took a while
  /** Call once a frame, with the time in seconds. */
  p.update = (t, dt) => {
    p.auto = !still && !!path && !p.down && t - p.seen > wait;
    if (p.auto && t > t0) { const [ax, ay] = path(t - t0); tx = ax * node.clientWidth; ty = ay * node.clientHeight; }
    const k = jump ? 1 : 1 - Math.exp(-dt * (p.auto ? 5 : 22)), ox = p.x, oy = p.y;
    p.x += (tx - p.x) * k; p.y += (ty - p.y) * k;
    p.dx = jump ? 0 : p.x - ox; p.dy = jump ? 0 : p.y - oy; jump = false;
    p.speed = Math.hypot(p.dx, p.dy) / Math.max(dt, 1e-3);
  };
  return p;
}

/** Runs draw(time, dt) every frame, pauses in a hidden tab, and finds the highest resolution the device can draw smoothly. */
export function run(canvas, { size, draw, dpr = 2, least = 1, when = () => true }) { // dpr: the most pixels per point; least: draw larger than the screen and scale down, which smooths edges
  let idle = false, q = 1, top = 1, skip = 10, calm = 0, slow = 0, before = 0, stuck = 0, last = performance.now(), times = [], since = 0; const born = last;
  const fit = () => { const r = Math.max(least, Math.min(dpr, devicePixelRatio || 1)) * q, w = Math.max(2, Math.round(canvas.clientWidth * r)), h = Math.max(2, Math.round(canvas.clientHeight * r)); size(w, h, r); };
  let stale = false; new ResizeObserver(() => { stale = true; }).observe(canvas); fit(); // a new size wipes the canvas, so it waits for the next frame and is drawn over at once
  const stats = { frames: 0, ms: 0, quality: 1 }; (window.drawing ||= {})[canvas.id || "stage"] = stats; const set = (v) => { stats.quality = q = v; skip = 6; calm = 0; stale = true; };
  const judge = (ms) => {
    stats.ms = ms; if (stats.hold || stuck > 1) return; // fewer pixels did not help, so pixels are not the problem
    if (ms > 21.5) {
      if (ms < 36 && ++slow < 3) return; // a short slow spell passes by itself
      slow = 0;
      if (before) { stuck = ms > before * 0.94 ? stuck + 1 : 0; before = 0; if (stuck > 1) return set(1); }
      if (q > 0.5) { before = ms; top = q * 0.97; set(Math.max(0.5, q * clamp(Math.sqrt(15.5 / ms), 0.62, 0.93))); }
    } else { before = stuck = slow = 0; if (ms < 17.6 && q < top && ++calm > 3) set(Math.min(top, q * 1.15)); } // a long calm stretch earns some pixels back
  };
  const tick = (now) => {
    const raw = now - last, dt = raw > 0 ? Math.min(0.05, raw / 1000) : 0.016; last = now; // after a slow start the first frame can carry an older time than `last`
    if (!document.hidden && when()) {
      if (stale) { stale = false; fit(); }
      draw(now / 1000, dt); stats.frames++;
      if (skip > 0 || now - born < 1100) { skip--; times = []; since = now; } // loading is always slow, so do not judge it
      else if (raw < 250 && !idle) { times.push(raw); if (times.length >= 12 && now - since > 380) { const s = times.sort((a, b) => a - b).slice(times.length >> 2, -(times.length >> 2)); judge(s.reduce((a, b) => a + b) / s.length); times = []; since = now; } }
      idle = false;
    } else { idle = true; times = []; since = now; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return stats;
}

/** Random numbers in a small picture. Each texel holds the four corners of its cell, so smooth noise costs one lookup instead of four sums. */
export const GRAIN = "uniform sampler2D grain;float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 c=texelFetch(grain,ivec2(i)&255,0);vec2 m=mix(c.xz,c.yw,f.x);return mix(m.x,m.y,f.y);}\n";
export function grainData(n = 256) { const r = new Uint8Array(n * n).map(() => Math.random() * 256), d = new Uint8Array(n * n * 4), at = (x, y) => r[(y % n) * n + (x % n)]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d.set([at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)], (y * n + x) * 4); return d; }

export const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error("Could not load " + src)); i.src = src; });

/** A thin layer over WebGL 2: full-screen shader passes, textures and render targets. */
export function glkit(canvas, { quiet = false, ...opts } = {}) { // quiet: throw without a message, for pages that have a still picture underneath
  const gl = canvas.getContext ? canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", ...opts }) : canvas; // or an existing context
  if (!gl) { if (!quiet) fail(); throw new Error("WebGL 2 is missing"); }
  gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  const VS = "#version 300 es\nout vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}";
  const vao = gl.createVertexArray();
  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s); throw new Error(log + "\n" + src.split("\n").map((l, i) => i + 1 + ": " + l).slice(Math.max(0, (+/\d+:(\d+)/.exec(log)?.[1] || 1) - 3), (+/\d+:(\d+)/.exec(log)?.[1] || 1) + 2).join("\n")); } return s; };
  const vs = shader(gl.VERTEX_SHADER, VS);
  const side = gl.getExtension("KHR_parallel_shader_compile"), made = [], HEAD = "#version 300 es\nprecision highp float;precision highp sampler2D;in vec2 uv;out vec4 o;\n";
  /** Shaders compile in the background. Asking how it went would freeze the page (seconds, for a big one), so nobody asks before the first use. Better: await settled() first. */
  const program = (fs) => { const p = gl.createProgram(), f = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(f, HEAD + fs); gl.compileShader(f); gl.attachShader(p, vs); gl.attachShader(p, f); gl.linkProgram(p); const prog = { p, fs, u: null }; made.push(prog); return prog; };
  const learn = (prog) => {
    const p = prog.p; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { shader(gl.FRAGMENT_SHADER, HEAD + prog.fs); throw new Error(gl.getProgramInfoLog(p)); } // compiling again gives the readable message
    prog.u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i), name = a.name.replace("[0]", ""); prog.u[name] = { type: a.type, size: a.size, loc: gl.getUniformLocation(p, a.name) }; }
  };
  /** Resolves when every shader made so far is ready, without blocking the page. */
  const settled = async () => { if (side) while (made.some((m) => !m.u && !gl.getProgramParameter(m.p, side.COMPLETION_STATUS_KHR))) await new Promise((ok) => setTimeout(ok, 20)); made.forEach((m) => m.u || learn(m)); };
  const set = (u, v, unit) => {
    switch (u.type) {
      case gl.FLOAT: u.size > 1 ? gl.uniform1fv(u.loc, v) : gl.uniform1f(u.loc, v); break;
      case gl.FLOAT_VEC2: gl.uniform2fv(u.loc, v); break;
      case gl.FLOAT_VEC3: gl.uniform3fv(u.loc, v); break;
      case gl.FLOAT_VEC4: gl.uniform4fv(u.loc, v); break;
      case gl.INT: case gl.BOOL: gl.uniform1i(u.loc, v); break;
      case gl.SAMPLER_2D: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex || v); gl.uniform1i(u.loc, unit); return 1;
    }
    return 0;
  };
  /** Draws one full-screen pass into `to` (a target) or onto the canvas. */
  const pass = (prog, values, to) => {
    if (!prog.u) learn(prog);
    gl.useProgram(prog.p); gl.bindVertexArray(vao); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); gl.viewport(0, 0, to ? to.w : gl.canvas.width, to ? to.h : gl.canvas.height);
    let unit = 0;
    for (const k in values) if (prog.u[k]) unit += set(prog.u[k], values[k], unit);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const texture = (src, { linear = true, repeat = false, mip = false, flip = true, premultiply = false } = {}) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flip); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
    if (src.data) gl.texImage2D(gl.TEXTURE_2D, 0, src.internal, src.w, src.h, 0, src.format, src.type, src.data); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : linear ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, linear ? gl.LINEAR : gl.NEAREST);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return { tex: t, w: src.width || src.w, h: src.height || src.h };
  };
  const full = !!gl.getExtension("EXT_color_buffer_float");
  const target = (w, h, { exact = false } = {}) => { // exact: 32-bit numbers for particle positions
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, exact && full ? gl.RGBA32F : gl.RGBA16F, w, h); const filter = exact ? gl.NEAREST : gl.LINEAR;
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex: t, fb, w, h, free() { gl.deleteTexture(t); gl.deleteFramebuffer(fb); } };
  };
  const pair = (w, h, o) => { let a = target(w, h, o), b = target(w, h, o); return { get read() { return a; }, get write() { return b; }, swap() { [a, b] = [b, a]; }, w, h, free() { a.free(); b.free(); } }; };
  const grain = () => texture({ data: grainData(), w: 256, h: 256, internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE }, { linear: false, repeat: true, flip: false });
  return { gl, program, settled, pass, texture, target, pair, shader, set, grain };
}

/** Shader helper: the liquid read smoothly, its mask `m` (0 or 1 with a clean edge) and a thin line of even width along that edge. */
export const EDGE = `
float soft(sampler2D T,vec2 u){vec2 s=vec2(textureSize(T,0)),p=u*s-.5,f=fract(p);p-=f;vec2 a=1.-f,w0=a*a*a/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,g0=w0+w1,g1=1.-g0,A=(p-.5+w1/g0)/s,B=(p+1.5+w3/g1)/s;
  return g0.y*(g0.x*texture(T,A).x+g1.x*texture(T,vec2(B.x,A.y)).x)+g1.y*(g0.x*texture(T,vec2(A.x,B.y)).x+g1.x*texture(T,B).x);}
vec2 edge(float l,float at,float high){float w=max(fwidth(l),.0016),d=(l-at)/w,e=d*900./high;return vec2(smoothstep(-1.1,1.1,d),exp(-e*e*.20)+.20*exp(-abs(e)*.13)*smoothstep(at*.45,at,l));}`;

/** A small liquid simulation. `dye` is how much liquid is where; `vel` is how fast it moves (screen heights per second). */
export class Fluid {
  constructor(k, { sim = 110, dye = 300, fade = 0.55, drag = 1.6, swirl = 7, rounds = 14 } = {}) {
    Object.assign(this, { k, sim, size: dye, fade, drag, swirl, rounds, aspect: 0 });
    this.pSplat = k.program("uniform sampler2D src;uniform vec2 a,b;uniform vec3 add;uniform float r,aspect,cap;void main(){vec2 s=vec2(aspect,1.),p=uv*s,q=a*s,d=b*s-q;float h=clamp(dot(p-q,d)/max(dot(d,d),1e-7),0.,1.);float w=exp(-dot(p-q-d*h,p-q-d*h)/(r*r));vec4 c=texture(src,uv);o=vec4(c.xyz+add*w,1.);if(cap>0.)o.x=max(c.x,min(c.x+add.x*w,cap));}");
    this.pMove = k.program("uniform sampler2D src,vel;uniform float dt,aspect,keep;void main(){vec2 v=texture(vel,uv).xy;o=texture(src,uv-dt*v/vec2(aspect,1.))*keep;}");
    this.pCurl = k.program("uniform sampler2D vel;uniform vec2 px;void main(){float l=texture(vel,uv-vec2(px.x,0)).y,r=texture(vel,uv+vec2(px.x,0)).y,b=texture(vel,uv-vec2(0,px.y)).x,t=texture(vel,uv+vec2(0,px.y)).x;o=vec4(.5*(r-l-t+b),0,0,1);}");
    this.pSwirl = k.program("uniform sampler2D vel,curl;uniform vec2 px;uniform float e,dt;void main(){float l=abs(texture(curl,uv-vec2(px.x,0)).x),r=abs(texture(curl,uv+vec2(px.x,0)).x),b=abs(texture(curl,uv-vec2(0,px.y)).x),t=abs(texture(curl,uv+vec2(0,px.y)).x),c=texture(curl,uv).x;vec2 f=vec2(t-b,l-r);f/=length(f)+1e-4;o=vec4(texture(vel,uv).xy+f*e*c*dt,0,1);}");
    this.pDiv = k.program("uniform sampler2D vel;uniform vec2 px;void main(){float l=texture(vel,uv-vec2(px.x,0)).x,r=texture(vel,uv+vec2(px.x,0)).x,b=texture(vel,uv-vec2(0,px.y)).y,t=texture(vel,uv+vec2(0,px.y)).y;vec2 c=texture(vel,uv).xy;if(uv.x<px.x)l=-c.x;if(uv.x>1.-px.x)r=-c.x;if(uv.y<px.y)b=-c.y;if(uv.y>1.-px.y)t=-c.y;o=vec4(.5*(r-l+t-b),0,0,1);}");
    this.pPress = k.program("uniform sampler2D p,d;uniform vec2 px;void main(){o=vec4((texture(p,uv-vec2(px.x,0)).x+texture(p,uv+vec2(px.x,0)).x+texture(p,uv-vec2(0,px.y)).x+texture(p,uv+vec2(0,px.y)).x-texture(d,uv).x)*.25,0,0,1);}");
    this.pFree = k.program("uniform sampler2D p,vel;uniform vec2 px;void main(){float l=texture(p,uv-vec2(px.x,0)).x,r=texture(p,uv+vec2(px.x,0)).x,b=texture(p,uv-vec2(0,px.y)).x,t=texture(p,uv+vec2(0,px.y)).x;o=vec4(texture(vel,uv).xy-.5*vec2(r-l,t-b),0,1);}");
  }
  resize(aspect) {
    if (Math.abs(aspect - this.aspect) < 0.01) return;
    this.aspect = aspect; const k = this.k, W = (n) => Math.max(16, Math.round(n * aspect));
    for (const t of [this.vel, this.dye, this.press, this.div, this.curl]) t?.free();
    this.vel = k.pair(W(this.sim), this.sim); this.press = k.pair(W(this.sim), this.sim); this.div = k.target(W(this.sim), this.sim); this.curl = k.target(W(this.sim), this.sim); this.dye = k.pair(W(this.size), this.size);
    this.px = [1 / W(this.sim), 1 / this.sim];
  }
  /** Drops liquid along the line from a to b (0 to 1, y up). push = velocity to add, amount = liquid to add. */
  splat(a, b, push, r, amount, cap = 1.15) {
    const { k, aspect } = this;
    k.pass(this.pSplat, { src: this.vel.read, a, b, add: [push[0], push[1], 0], r, aspect, cap: 0 }, this.vel.write); this.vel.swap();
    k.pass(this.pSplat, { src: this.dye.read, a, b, add: [amount, 0, 0], r: r * 0.92, aspect, cap }, this.dye.write); this.dye.swap();
  }
  step(dt) {
    const { k, px, aspect } = this;
    k.pass(this.pCurl, { vel: this.vel.read, px }, this.curl);
    k.pass(this.pSwirl, { vel: this.vel.read, curl: this.curl, px, e: this.swirl, dt }, this.vel.write); this.vel.swap();
    k.pass(this.pDiv, { vel: this.vel.read, px }, this.div);
    for (let i = 0; i < this.rounds; i++) { k.pass(this.pPress, { p: this.press.read, d: this.div, px }, this.press.write); this.press.swap(); }
    k.pass(this.pFree, { p: this.press.read, vel: this.vel.read, px }, this.vel.write); this.vel.swap();
    k.pass(this.pMove, { src: this.vel.read, vel: this.vel.read, dt, aspect, keep: Math.exp(-dt * this.drag) }, this.vel.write); this.vel.swap();
    k.pass(this.pMove, { src: this.dye.read, vel: this.vel.read, dt, aspect, keep: Math.exp(-dt * this.fade) }, this.dye.write); this.dye.swap();
  }
  /** Feeds a pointer (from `pointer()`) into the liquid. */
  feed(p, canvas, { r = 0.1, push = 6, amount = 0.5 } = {}) {
    const W = canvas.clientWidth, H = canvas.clientHeight, b = [p.x / W, 1 - p.y / H], a = [(p.x - p.dx) / W, 1 - (p.y - p.dy) / H], m = Math.min(1, p.speed / 260);
    if (m > 0.004) this.splat(a, b, [(p.dx / H) * push, (-p.dy / H) * push], r, amount * m);
  }
}
