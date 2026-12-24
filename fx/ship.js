/* A frigate at night, built from code: hull, upperworks, sea, moon and northern lights. 1 unit = 1 metre. */
import { THREE, join, grain } from "./kit3.js";
import { GRAIN } from "./kit.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const deckY = (x) => 6.3 + 3.9 * ss(6, 72, x) ** 1.3;
const deckHalf = (x) => 8.2 * (1 - cl((x - 4) / 64.5) ** 2.5) * (1 - 0.14 * ss(-28, -66, x));
const waterHalf = (x) => 7.7 * (1 - cl((x + 10) / 72) ** 1.75) * (1 - 0.16 * ss(-34, -66, x));
/** Half the hull's width at height y. */
const stemY = (x) => (x < 60 ? -5 : -5 + ((x - 60) / 8.4) * 15.2);
export const hullHalf = (x, y) => { const h = deckY(x), k = cl((y - stemY(x)) / Math.max(0.01, h - stemY(x))), b = ss(50, 62, x); return b >= 1 ? deckHalf(x) * k ** 1.15 : body(x, y, h) * (1 - b) + deckHalf(x) * k ** 1.15 * b; };
const body = (x, y, h) => { if (y < 0) return waterHalf(x) * cl((y + 5) / 5) ** 0.34; const k = cl(y / h); return waterHalf(x) + (deckHalf(x) - waterHalf(x)) * k ** 1.25; };

function hull() {
  const N = 90, M = 16, p = [], ix = [], X = (i) => -66 + (i / N) * 134.4;
  for (const side of [1, -1]) {
    const o = p.length / 3;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = X(i), y0 = stemY(x), y = y0 + (j / M) * (deckY(x) - y0); p.push(x, y, side * hullHalf(x, y)); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = o + i * (M + 1) + j, b = a + M + 1; side > 0 ? ix.push(a, b, a + 1, b, b + 1, a + 1) : ix.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  const d = [], di = []; for (let i = 0; i <= N; i++) { const x = X(i), w = deckHalf(x), y = deckY(x) - 0.02; d.push(x, y, w, x, y, -w); if (i < N) { const a = i * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const o = d.length / 3; for (let j = 0; j <= 10; j++) { const y = -5 + (j / 10) * (deckY(-66) + 5), w = hullHalf(-66, y); d.push(-66, y, w, -66, y, -w); if (j < 10) { const a = o + j * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } // stern
  const deck = new THREE.BufferGeometry(); deck.setAttribute("position", new THREE.Float32BufferAttribute(d, 3)); deck.setIndex(di); deck.computeVertexNormals();
  return { g, deck };
}
/** A block with sloping sides, like modern warships have. */
function block(x0, x1, z0, z1, y0, y1, front = 0, back = 0) {
  const b = [V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, -z0), V(x0, y0, -z0)], t = [V(x0 + back, y1, z1), V(x1 - front, y1, z1), V(x1 - front, y1, -z1), V(x0 + back, y1, -z1)], p = [];
  const quad = (a, c, d, e) => p.push(...a.toArray(), ...c.toArray(), ...d.toArray(), ...a.toArray(), ...d.toArray(), ...e.toArray());
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(b[i], b[j], t[j], t[i]); } quad(t[0], t[1], t[2], t[3]);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const at = (g, x, y, z) => (g.index ? g.toNonIndexed() : g).translate(x, y, z), bx = (w, h, d, x, y, z) => at(new THREE.BoxGeometry(w, h, d), x, y, z), cy = (a, b, h, x, y, z, s = 20) => at(new THREE.CylinderGeometry(a, b, h, s), x, y, z);

export const NIGHT = `
float h21(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334677U,3812015801U);uint n=(q.x^q.y)*1597334677U;return float(n>>8)/16777215.;}
`+ GRAIN + `float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}
const vec3 MOON=vec3(-.988,.152,-.017);
vec3 sky(vec3 d,float stars){
  float y=max(d.y,0.),a=atan(d.x,-d.z);
  vec3 c=mix(vec3(.030,.062,.185),vec3(.0035,.006,.024),pow(y,.40));
  float sway=fbm(vec2(a*2.6,t*.045))*1.7,wav=y*1.4+.35*sin(a*5.+t*.12),band=pow(fbm(vec2(a*4.6+sway+wav,t*.035+4.)),2.9)*5.2,rayv=.42+.58*ns(vec2(a*52.+sway*9.+wav*2.,t*.25))*ns(vec2(a*19.-t*.1,2.)),el=y*2.5;
  c+=mix(vec3(.06,.52,1.),vec3(.70,.14,1.),smoothstep(.10,.55,el))*band*rayv*smoothstep(.02,.20,el)*exp(-el*2.7)*.95;
  float m=dot(d,normalize(MOON));c+=vec3(.92,.95,1.)*(smoothstep(.99955,.99975,m)*(1.5-.5*ns(d.xy*160.))+pow(max(m,0.),900.)*.35+pow(max(m,0.),30.)*.045);
  if(stars>.5){vec2 q=vec2(a*95.,d.y*105.),id=floor(q);float r=h21(id);c+=step(.984,r)*smoothstep(.32,.0,length(fract(q)-.5-(r-.99)*20.))*(.55+.45*sin(t*1.7+r*900.))*.9*smoothstep(.02,.2,y);}
  return c;}`;

export function makeShip(env) {
  const scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 0.26;
  const light = (h, k, x, y, z) => { const l = new THREE.DirectionalLight(h, k); l.position.set(x, y, z); scene.add(l); }; light(0xd6e0ff, 2.6, -90, 40, -20); light(0x7f97d8, 0.95, 40, 34, 90); light(0x8f5cff, 0.55, 100, 10, 10);
  const time = { value: 0 }, ship = new THREE.Group(); scene.add(ship);
  const grey = new THREE.MeshStandardMaterial({ color: 0x5d6b8c, metalness: 0.35, roughness: 0.5, side: THREE.DoubleSide }), dark = new THREE.MeshStandardMaterial({ color: 0x1d2438, metalness: 0.4, roughness: 0.6, side: THREE.DoubleSide }), upper = new THREE.MeshStandardMaterial({ color: 0x7584a8, metalness: 0.3, roughness: 0.5, side: THREE.DoubleSide, flatShading: true });
  const { g, deck } = hull(); ship.add(new THREE.Mesh(g, grey), new THREE.Mesh(deck, dark));
  const D = deckY;
  ship.add(new THREE.Mesh(join([
    block(6, 29, 7.0, 5.7, D(8), D(8) + 7.2, 3.2, 0.6), block(9, 23.5, 5.6, 4.7, D(8) + 7.2, D(8) + 11.2, 2.0, 0.8), block(-13, 4, 5.4, 4.4, D(0), D(0) + 6.4, 1, 1), block(-9.5, 0.5, 2.9, 2.2, D(0) + 6.4, D(0) + 11.4, 1.0, 1.4),
    block(-39, -15, 7.0, 6.0, D(-20), D(-20) + 7.4, 0.8, 0.5), block(-24, -17, 3.4, 2.7, D(-20) + 7.4, D(-20) + 10.2, 0.6, 0.6), block(31, 38, 4.6, 4.3, D(33), D(33) + 1.1, 0.3, 0.3),
    block(43.4, 48.6, 2.3, 1.5, D(46) + 0.5, D(46) + 3.3, 2.2, 0.5), cy(2.7, 2.7, 0.6, 46, D(46) + 0.3, 0),
    block(12, 17.5, 1.9, 0.65, D(8) + 11.2, D(8) + 24, 2.3, 2.0), block(-21.8, -18.4, 1.2, 0.4, D(-20) + 10.2, D(-20) + 18, 1.3, 1.3),
    bx(0.35, 0.35, 9, 14.6, D(8) + 19, 0), bx(0.3, 0.3, 6.4, 14.6, D(8) + 22, 0), cy(0.12, 0.2, 7, 14.7, D(8) + 27, 0, 8), cy(1.5, 1.5, 1.7, 21, D(8) + 12.1, 0), at(new THREE.SphereGeometry(1.5, 20, 12), 21, D(8) + 13, 0), at(new THREE.SphereGeometry(1.35, 20, 12), -27, D(-20) + 8.6, 0),
  ]), upper));
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.26, 7.5, 12), dark); barrel.position.set(51, D(46) + 2.6, 0); barrel.rotation.z = -Math.PI / 2 + 0.16; ship.add(barrel);
  ship.add(new THREE.Mesh(join([bx(7.6, 0.8, 3.4, -4.4, D(0) + 11.8, 0), bx(9, 5.0, 11.2, -38.7, D(-20) + 2.7, 0).scale(1, 1, 1)].slice(0, 1)), dark));
  const radar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.1, 6.4), upper); radar.position.set(14.7, D(8) + 25, 0); ship.add(radar);
  // boats, rails, windows, lights
  const boats = [], glow = [], rail = [];
  for (const s of [1, -1]) { boats.push(at(new THREE.CapsuleGeometry(0.85, 4.6, 6, 14).rotateZ(Math.PI / 2), -1, D(0) + 2.3, s * 6.6)); for (let x = -62; x < 62; x += 3) { const a = V(x, D(x), s * (deckHalf(x) - 0.15)), b = V(x + 3, D(x + 3), s * (deckHalf(x + 3) - 0.15)), up = V(0, 1.1, 0), mid = V(0, 0.55, 0); rail.push(a, a.clone().add(up), a.clone().add(up), b.clone().add(up), a.clone().add(mid), b.clone().add(mid)); } }
  ship.add(new THREE.Mesh(join(boats), new THREE.MeshStandardMaterial({ color: 0xff9d2e, roughness: 0.5 })), new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rail), new THREE.LineBasicMaterial({ color: 0x5f7099, transparent: true, opacity: 0.55 })));
  const y1 = D(8) + 9.2; for (let i = 0; i < 8; i++) glow.push(bx(0.12, 1.0, 0.95, 22.35 + 0.05, y1, -4.05 + i * 1.157)); for (const s of [1, -1]) for (let i = 0; i < 8; i++) glow.push(bx(1.1, 1.0, 0.12, 10.9 + i * 1.42, y1, s * 5.2));
  for (const s of [1, -1]) { for (let x = -36; x < -17; x += 3.1) glow.push(bx(0.55, 0.55, 0.12, x, D(-20) + 4.2, s * 6.5)); for (let x = 8.5; x < 25; x += 2.7) glow.push(bx(0.5, 0.5, 0.12, x, D(8) + 3.2, s * 6.5)); for (let x = -44; x < 28; x += 4.8) { const y = D(x) - 2.3; glow.push(at(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 12).rotateX(Math.PI / 2), x, y, s * (hullHalf(x, y) + 0.02))); } }
  ship.add(new THREE.Mesh(join(glow), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.32, 0.55) })));
  const ring = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fb4e8 })); ring.position.set(-52, D(-52) + 0.06, 0); ship.add(ring);
  const lamp = (hex, x, y, z, r = 0.34) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(3.4) })); m.position.set(x, y, z); ship.add(m); return m; }; lamp(0x35ff8a, 20, D(8) + 7.8, 5.7); lamp(0xff3b30, 20, D(8) + 7.8, -5.7); lamp(0xffffff, 14.7, D(8) + 30.6, 0, 0.42); lamp(0xffffff, -20, D(-20) + 18.3, 0, 0.3); lamp(0xffd27a, 67, D(66) + 1.6, 0, 0.26);
  // his name on the bow, laid exactly on the curved plating
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256; const q = c.getContext("2d"); q.font = "700 226px Tektur, sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.letterSpacing = "26px"; q.fillStyle = "#fff"; q.fillText("TOBY", 525, 140);
  const paint = new THREE.CanvasTexture(c); paint.anisotropy = 8;
  for (const s of [1, -1]) {
    const x0 = 34, x1 = 48.4, y0 = 3.3, y1b = 6.9, p = [], uv = [], ix = [], N = 24, M = 6;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = x0 + ((x1 - x0) * i) / N, y = y0 + ((y1b - y0) * j) / M; p.push(x, y, s * (hullHalf(x, y) + 0.05)); uv.push(s > 0 ? i / N : 1 - i / N, j / M); if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } }
    const g2 = new THREE.BufferGeometry(); g2.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g2.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g2.setIndex(ix); g2.computeVertexNormals();
    ship.add(new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ map: paint, transparent: true, color: new THREE.Color(0.62, 0.7, 0.95), side: THREE.DoubleSide })));
  }
  const VS = "varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}";
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2600, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: time, grain }, vertexShader: VS, fragmentShader: "uniform float t;varying vec3 P;" + NIGHT + "void main(){gl_FragColor=vec4(sky(normalize(P-cameraPosition),1.),1.);}" })); dome.renderOrder = 9; scene.add(dome);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(2500, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { t: time, grain }, vertexShader: VS, fragmentShader: "uniform float t;varying vec3 P;" + NIGHT + `
    float H(vec2 p){return fbm(p*.055+vec2(t*.16,t*.05))*2.3+fbm(p*.21-vec2(t*.30,-t*.12))*.62+ns(p*.9+vec2(-t*.7,t*.5))*.10;}
    vec2 span(vec3 o,vec3 d,vec3 a,vec3 b){vec3 i=1./d,u=(a-o)*i,v=(b-o)*i,n=min(u,v),f=max(u,v);return vec2(max(max(max(n.x,n.y),n.z),0.),min(min(f.x,f.y),f.z));}
    float wh(float x){float a=clamp((x+10.)/72.,0.,1.);return 7.7*(1.-pow(a,1.75))*(1.-.16*smoothstep(-34.,-66.,x));}
    void main(){
      vec2 p=P.xz;vec3 v=P-cameraPosition;float d=length(v);v/=d;float e=.12+d*.0016,k=1./(1.+d*.0022),h=H(p);
      vec3 n=normalize(vec3((h-H(p+vec2(e,0.)))/e*k,1.,(h-H(p+vec2(0.,e)))/e*k));
      vec3 r=reflect(v,n);r.y=abs(r.y)+.004;float F=.025+.975*pow(1.-clamp(dot(-v,n),0.,1.),5.);
      vec3 c=mix(vec3(.003,.010,.034)+vec3(.0,.012,.03)*h*.3,sky(r,0.),F);
      // the ship in the water: walk along the mirrored ray until it is inside the shape of the hull, then light the windows
      float hit=0.;vec3 w=vec3(0.);vec2 s=span(P,r,vec3(-66.,-1.,-8.),vec3(63.,8.4,8.));
      if(s.y>s.x)for(int j=0;j<8;j++){w=P+r*mix(s.x,s.y,(float(j)+.25)/8.);if(abs(w.z)<wh(w.x)+.3){hit=1.;break;}}
      if(hit<.5){s=span(P,r,vec3(-38.,7.,-6.),vec3(27.,17.,6.));if(s.y>s.x){hit=1.;w=P+r*s.x;}}
      if(hit>.5){float win=smoothstep(1.,.2,abs(w.y-5.3))*smoothstep(.20,.05,abs(fract((w.x+44.)/4.8+.5)-.5))*step(-47.,w.x)*step(w.x,30.)+smoothstep(1.3,.3,abs(w.y-11.6))*smoothstep(.24,.06,abs(fract(w.x/3.)-.5));
        c=mix(c,vec3(.010,.019,.062)+vec3(1.9,1.2,.45)*win*.55,.82*smoothstep(190.,40.,length(p-w.xz)));}
      c+=vec3(1.,.97,.9)*pow(max(dot(r,normalize(MOON)),0.),520.)*.55;
      float off=abs(p.y)-wh(p.x),lace=fbm(p*.75+vec2(t*1.1,0.));
      float side=smoothstep(2.6,.0,off)*step(-66.,p.x)*step(p.x,63.);
      float bow=smoothstep(2.4+(62.-p.x)*.05,.0,abs(off-(62.-p.x)*.20))*smoothstep(-40.,55.,p.x)*step(p.x,63.);
      float wake=smoothstep(9.,2.,abs(p.y))*smoothstep(-64.,-70.,p.x)*smoothstep(-330.,-70.,p.x);
      c+=vec3(.42,.56,.86)*smoothstep(.40,.72,lace)*(side*.55+bow*.75+wake*.62);
      if(d>260.)c=mix(c,sky(normalize(vec3(v.x,.012,v.z)),0.),smoothstep(260.,1900.,d));
      gl_FragColor=vec4(c,1.);}` })); sea.renderOrder = 8; scene.add(sea);
  return { scene, ship, update(t) { time.value = t % 4000; radar.rotation.y = t * 1.5; ship.rotation.x = Math.sin(t * 0.5) * 0.012; ship.rotation.z = Math.sin(t * 0.37) * 0.006; ship.position.y = Math.sin(t * 0.43) * 0.22; } };
}
