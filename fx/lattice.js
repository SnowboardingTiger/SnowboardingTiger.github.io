/* A field of hexagons that moves to a song. Every column is an eighth note, a line of light sweeps over two bars, and kicks, bass and tune push the cells up.
   Visitors can play along: a tap plants a hexagon, and it rings in the key of the song each time the light passes.
   Used on the main page and on cybomeld/. Without sound it keeps the same beat, quietly. */
import { pointer, run, clamp, still } from "./kit.js";
import { THREE, shared, finish } from "./kit3.js";

const S3 = Math.sqrt(3), EV = 16, SCALE = [0, 3, 5, 7, 10]; // F minor pentatonic

/** area: hears the cursor and starts at the same top left corner as the canvas. player: from cybomeld/player.js. */
export async function mountLattice(canvas, { area = canvas, player, when, side = 0, lift = 0 } = {}) { // side, lift: move the field to the right or up, to make room for words
  const { k, renderer, target, shoot, size } = shared(canvas, { quiet: true }), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const phone = canvas.clientWidth < 700, STEPS = phone ? 8 : 16, ROWS = phone ? 10 : 15, SIDE = phone ? 5 : 12, BACK = phone ? 9 : 6, FRONT = phone ? 14 : 5, cells = [], LONG = 30 / player.bpm, HALF = (STEPS / 2) * S3 * 0.5, DEEP = ROWS * 0.375;
  for (let j = -BACK; j < ROWS + FRONT; j++) for (let i = -SIDE; i < STEPS + SIDE; i++) cells.push({ i, j, live: i >= 0 && i < STEPS && j >= 0 && j < ROWS, x: (i - (STEPS - 1) / 2 + ((j + 20) % 2) * 0.5 - 0.25) * S3 * 0.5, z: (j - (ROWS - 1) / 2) * 0.75 });
  const u = { t: { value: 0 }, sweep: { value: -99 }, low: { value: 0 }, mid: { value: 0 }, ev: { value: Array.from({ length: EV }, () => new THREE.Vector4(0, 0, -99, 0)) } }; let evAt = 0;
  const ping = (c, s) => { u.ev.value[evAt].set(c.x, c.z, u.t.value, s); evAt = (evAt + 1) % EV; };
  const geo = new THREE.CylinderGeometry(0.478, 0.478, 1, 6, 1).translate(0, -0.5, 0), on = new THREE.InstancedBufferAttribute(new Float32Array(cells.length), 1), hot = new THREE.InstancedBufferAttribute(new Float32Array(cells.length), 1); geo.setAttribute("on", on); geo.setAttribute("hot", hot);
  const mesh = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: `uniform float t,sweep,low,mid;uniform vec4 ev[${EV}];attribute float on,hot;varying vec3 vP,vN,vW;varying float vE,vG,vOn,vS;varying vec2 vC;
  void main(){vec2 c=instanceMatrix[3].xz;float e=0.,g=0.,h=0.;for(int i=0;i<${EV};i++){float a=t-ev[i].z;if(a<0.||a>4.)continue;float d=distance(c,ev[i].xy),w=exp(-(d-a*4.6)*(d-a*4.6)*1.82)*exp(-a*1.35);h+=ev[i].w*(w*.62+exp(-d*d*4.5)*exp(-a*3.2)*.95);float q=ev[i].w*(w*.75+exp(-d*d*4.5)*exp(-a*2.2)*1.3);if(ev[i].w>.3)e+=q;else g+=q;}
  float mid2=length(c*vec2(.62,1.)),swell=low*exp(-mid2*mid2*.045)*(.55+.45*sin(mid2*1.7-t*5.))+mid*.34*(.5+.5*sin(c.x*1.9+t*2.3)*cos(c.y*2.3-t*1.7));
  e=1.5*(1.-exp(-e*.85));h=.85*(1.-exp(-h*1.1));vS=exp(-(c.x-sweep)*(c.x-sweep)*4.41);vG=.8*(1.-exp(-(g+swell*.85)*1.3))+hot*.55;h+=.10*sin(c.x*.8+t*.8)*cos(c.y*.9-t*.6)+on*.30+hot*.24+vS*.10+swell*.62;vE=e;vOn=max(on,0.);vC=c;vP=position;vN=normal;vec3 p=position;p.y=p.y*(1.7+h)+h;vec4 w4=instanceMatrix*vec4(p,1.);vW=w4.xyz;gl_Position=projectionMatrix*viewMatrix*w4;}`,
    fragmentShader: `uniform float t;varying vec3 vP,vN,vW;varying float vE,vG,vOn,vS;varying vec2 vC;float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.8660254,.5)),p.y);}
  void main(){vec3 v=normalize(cameraPosition-vW),b=mix(vec3(.07,.24,1.),vec3(.56,.10,1.),smoothstep(-7.,7.5,vC.x+1.2*sin(vC.y*.7+t*.25)));vec3 sun=vec3(1.7,1.0,.16);float e=min(vE,1.7);vec3 c;
  if(vN.y>.5){float d=.478*.8660254-hexd(vP.zx),rim=smoothstep(.040,.010,d),inner=smoothstep(.0,.33,d);vec3 n=normalize(vec3(vP.x*.35,1.,vP.z*.35)),r=reflect(-v,n);float s=smoothstep(.55,.95,r.y*.6+r.x*.35+.2);
    c=b*(.030+.045*(1.-inner))+vec3(.012,.018,.045)+s*b*.10+rim*b*(.30+.35*vS);c+=b*vS*.32+(b*1.5+vec3(.05,.10,.16))*vG*(.35+.6*rim+.35*inner);c=mix(c,vec3(1.15,.64,.05)*(.16+.36*inner+.95*rim+.5*vS*inner),vOn*.94);c+=mix(b*1.6,sun,max(vOn,smoothstep(.12,.7,e)))*e*(.30+.5*rim+.30*inner);}
  else{float y=smoothstep(-.62,.0,vP.y);c=b*(.012+.14*y*y*y)+vec3(.004,.006,.018);c+=b*vG*.3*y*y;c=mix(c,vec3(1.1,.56,.04)*(.02+.42*y*y*y),vOn*.94);c+=mix(b*1.4,sun,max(vOn,smoothstep(.12,.7,e)))*e*.34*y*y;c*=.6+.4*abs(vN.z);}
  vec2 far=max(abs(vC)-vec2(${HALF.toFixed(2)},${DEEP.toFixed(2)}),0.);gl_FragColor=vec4(c*mix(.16,1.,exp(-dot(far,far)*.40)),1.);}` }), cells.length);
  const M = new THREE.Matrix4(); cells.forEach((c, i) => mesh.setMatrixAt(i, M.makeTranslation(c.x, 0, c.z))); mesh.frustumCulled = false; scene.add(mesh);
  const plant = (i, v) => { on.array[i] = v; on.needsUpdate = true; }, find = (i, j) => cells.findIndex((c) => c.i === i && c.j === j), live = cells.map((c, i) => i).filter((i) => cells[i].live);
  for (const [i, j] of phone ? [[1, 3], [4, 6], [6, 2]] : [[2, 4], [6, 9], [9, 3], [13, 7]]) plant(find(i, j), 1); // a few are planted already, so the idea is clear
  const pitch = (j) => { const n = ROWS - 1 - j; return 174.61 * 2 ** ((SCALE[n % 5] + 12 * Math.floor(n / 5)) / 12); };

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.12), hit = new THREE.Vector3();
  const under = (x, y) => { ray.setFromCamera(new THREE.Vector2((x / canvas.clientWidth) * 2 - 1, 1 - (y / canvas.clientHeight) * 2), camera); if (!ray.ray.intersectPlane(plane, hit)) return -1; let b = -1, bd = 0.3; for (const i of live) { const c = cells[i], d = (c.x - hit.x) ** 2 + (c.z - hit.z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
  let last = -1, lastPlay = 0, before = -1, kicked = 0, floor = 0, slow = 0; const p = pointer(area, { capture: false }), end = finish(k, { glow: 0.62, low: 0.42 }), look = [0, 0];
  let from = null; canvas.addEventListener("pointerdown", (e) => (from = [e.clientX, e.clientY])); // a tap plants a hexagon, a swipe scrolls the page
  canvas.addEventListener("pointerup", (e) => { if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 9) return; const r = canvas.getBoundingClientRect(), i = under(e.clientX - r.left, e.clientY - r.top); if (i < 0) return; const c = cells[i]; plant(i, on.array[i] ? 0 : 1); ping(c, 1.1); player.bell(pitch(c.j), 0, 0.22, c.x / HALF); last = i; });
  await Promise.all([k.settled(), renderer.compileAsync(scene, camera)]); let A, done; const first = new Promise((ok) => (done = ok));
  window.lattice = { get planted() { return on.array.reduce((a, b) => a + b, 0); }, get low() { return u.low.value; }, get step() { return before; } }; // for the tests
  run(canvas, {
    dpr: 1.6, when,
    size(w, h) { size(w, h); A?.dispose(); A = target(w, h, { mip: true }); },
    draw(t, dt) {
      p.update(t, dt); u.t.value = t % 5000; const w = canvas.clientWidth, h = canvas.clientHeight, asp = w / h, narrow = asp < 0.9, f = 1 - Math.exp(-dt * 3); look[0] += ((p.used ? p.x / w - 0.5 : 0) - look[0]) * f; look[1] += ((p.used ? p.y / h - 0.5 : 0) - look[1]) * f;
      const az = look[0] * 0.22 + (still ? 0 : 0.04 * Math.sin(t * 0.2)), eL = (narrow ? 1.02 : 0.80) - look[1] * 0.12, d = phone ? 14.4 / asp - 2.4 : Math.max(16, 25.4 / asp + 3.7), x = narrow ? 0 : -side * HALF; camera.aspect = asp; camera.position.set(x + d * Math.cos(eL) * Math.sin(az), d * Math.sin(eL), d * Math.cos(eL) * Math.cos(az)); camera.lookAt(x, 0, (phone ? 2.6 : 0.4) + lift); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      if (p.used && t - p.seen < 0.12 && t - lastPlay > 0.045) { const i = under(p.x, p.y); if (i >= 0 && i !== last) { last = i; lastPlay = t; hot.array[i] = 1; ping(cells[i], 0.13); } }
      for (let i = 0; i < hot.array.length; i++) hot.array[i] *= Math.exp(-dt * 6); hot.needsUpdate = true;
      // the music: what is heard now moves the field, and the light follows the bars
      const at = player.time, loud = player.listen(), beat = at / LONG, step = Math.floor(beat);
      if (loud) {
        const lift = loud.low - floor; floor += (loud.low - floor) * (1 - Math.exp(-dt * (loud.low > floor ? 1.3 : 3.5))); u.low.value += (clamp(loud.low * 1.15 - 0.22, 0, 1) - u.low.value) * (1 - Math.exp(-dt * 18)); u.mid.value += (clamp(loud.high * 2.0 - 0.12, 0, 1) - u.mid.value) * (1 - Math.exp(-dt * 11));
        if (lift > 0.14 && loud.low > 0.42 && t - kicked > 0.21) { kicked = t; const c = cells[live[Math.floor(Math.random() * live.length)]]; ping({ x: c.x * 0.55, z: c.z * 0.5 }, 0.34 + 0.5 * loud.low); }
      } else { slow += dt; u.low.value += ((still ? 0 : 0.10 + 0.08 * Math.sin(slow * 0.9)) - u.low.value) * (1 - Math.exp(-dt * 2)); u.mid.value *= Math.exp(-dt * 3); }
      if (step !== before) { // one eighth note further: planted hexagons ring
        const go = step - before; if (before >= 0 && go > 0 && go < 4 && !still) for (const i of live) { const c = cells[i]; if (on.array[i] && c.i === ((step % STEPS) + STEPS) % STEPS) { ping(c, 0.62); player.bell(pitch(c.j), 0, 0.12, c.x / HALF); } } before = step;
      }
      u.sweep.value = still ? -99 : (((beat % STEPS) + STEPS) % STEPS / STEPS) * 2 * HALF - HALF; end(shoot(scene, camera, A), asp, t); done();
    },
  });
  return first;
}
