/* Three.js helpers for everything that uses real 3D scenes. */
import * as THREE from "../vendor/three.min.js";
import { glkit, grainData } from "./kit.js";

/** The noise picture for GRAIN, as a Three.js uniform. */
export const grain = { value: new THREE.DataTexture(grainData(), 256, 256) }; grain.value.needsUpdate = true;

/** Soft boxes to reflect: blue on the left, purple on the right, like the site's model viewer.
    Working this out takes a slow computer two seconds, so it is stored: assets/studio.webp holds each box as one grey picture (made by personal-site-tools/studio.mjs).
    Returns a texture at once. Its content arrives a moment later; await studioReady when the first picture has to be right. */
const W = 336, H = 256, stored = fetch(new URL("../assets/studio.webp", import.meta.url)).then((r) => r.blob()).then((b) => createImageBitmap(b, { colorSpaceConversion: "none", premultiplyAlpha: "none" })).then((bmp) => {
  const c = document.createElement("canvas"); c.width = W * 2; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(bmp, 0, 0); return g.getImageData(0, 0, W * 2, H).data;
});
export const studioReady = stored.then(() => 0, () => 0);
export function studio(renderer, { room = 0x2b3560, power = 1, left = 0x6f9bff, right = 0xc47bff, k = [8, 7, 7, 2] } = {}) { // k: how bright the box above, left, right and in front is
  const t = new THREE.DataTexture(new Uint16Array(W * H * 4), W, H, THREE.RGBAFormat, THREE.HalfFloatType, THREE.CubeUVReflectionMapping, THREE.ClampToEdgeWrapping, THREE.ClampToEdgeWrapping, THREE.LinearFilter, THREE.LinearFilter); t.needsUpdate = true;
  const base = new THREE.Color(room), a = new THREE.Color(left).multiplyScalar(k[1] * power), b = new THREE.Color(right).multiplyScalar(k[2] * power), half = THREE.DataUtils.toHalfFloat, sq = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2);
  stored.then((d) => {
    const out = t.image.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W * 2 + x) * 4, q = p + W * 4, o = (y * W + x) * 4, white = sq[d[p]] * k[0] * power + sq[d[q]] * k[3] * power, l = sq[d[p + 1]], r = sq[d[p + 2]]; out[o] = half(base.r + white + a.r * l + b.r * r); out[o + 1] = half(base.g + white + a.g * l + b.g * r); out[o + 2] = half(base.b + white + a.b * l + b.b * r); out[o + 3] = 15360; }
    t.needsUpdate = true;
  }).catch(() => 0);
  return t;
}
export function lights(scene, k = 1) {
  for (const [hex, p, x, y, z] of [[0xffffff, 2.2, -3, 6, 5], [0xb06bff, 2.6, 5, 2, -4], [0x4a83ff, 1.8, -5, -1, -2]]) { const l = new THREE.DirectionalLight(hex, p * k); l.position.set(x, y, z); l.layers.enableAll(); scene.add(l); }
}

/** One WebGL context shared by Three.js (the scenes) and the small kit (liquid, final picture). */
export function shared(canvas, { quiet = false, ...opts } = {}) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", ...opts }), k = glkit(gl || canvas, { quiet });
  const renderer = new THREE.WebGLRenderer({ canvas, context: k.gl }); renderer.setPixelRatio(1); renderer.autoClear = true; renderer.setClearColor(0, 0);
  return {
    k, renderer,
    target: (w, h, { samples = devicePixelRatio >= 1.4 ? 2 : 4, mip = false } = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples, generateMipmaps: mip, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter }),
    /** Renders a scene into a target and hands back the raw texture for the kit. */
    shoot(scene, camera, rt) { renderer.resetState(); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); const tex = renderer.properties.get(rt.texture).__webglTexture; return { tex }; },
    size(w, h) { renderer.setSize(w, h, false); },
  };
}

/** Joins every mesh under `node` into one geometry per material look, so a machine of 400 pieces draws in a few calls. */
export function bake(node, { stopAt = () => false } = {}) {
  node.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(node.matrixWorld).invert(), looks = new Map(), all = [], edges = [], M = new THREE.Matrix4(), I = new THREE.Matrix4();
  const visit = (o) => {
    if (o !== node && stopAt(o)) return;
    if (o.isMesh) {
      const m = o.material, key = [m.color?.getHex(), m.metalness, m.roughness, m.emissive?.getHex(), m.opacity, m.side, m.clearcoat].join();
      const n = o.isInstancedMesh ? o.count : 1;
      for (let i = 0; i < n; i++) {
        M.multiplyMatrices(inv, o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(i, I); M.multiply(I); }
        const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(M);
        if (!looks.has(key)) looks.set(key, { material: m, list: [] });
        looks.get(key).list.push(g); all.push(g);
        if (!o.isInstancedMesh) edges.push(new THREE.EdgesGeometry(o.geometry, 32).applyMatrix4(M));
      }
    }
    o.children.forEach(visit);
  };
  visit(node);
  return { looks: [...looks.values()].map((l) => ({ material: l.material, geometry: join(l.list) })), solid: join(all), edges: join(edges, false) };
}
export function join(list, normals = true) {
  const n = list.reduce((s, g) => s + g.attributes.position.count, 0), p = new Float32Array(n * 3), q = normals ? new Float32Array(n * 3) : null; let i = 0;
  for (const g of list) { p.set(g.attributes.position.array, i); if (q) q.set(g.attributes.normal.array, i); i += g.attributes.position.count * 3; }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(p, 3)); if (q) out.setAttribute("normal", new THREE.BufferAttribute(q, 3)); return out;
}

/** Glowing see-through material: bright at the edges, like an X-ray. */
export const xray = (hex, { body = 0.05, rim = 0.8, pow = 2.2 } = {}) => new THREE.ShaderMaterial({
  uniforms: { col: { value: new THREE.Color(hex) }, body: { value: body }, rim: { value: rim }, pw: { value: pow } },
  vertexShader: "varying vec3 vN,vV;void main(){vec4 p=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;n=mat3(instanceMatrix)*n;\n#endif\nvec4 mv=modelViewMatrix*p;vN=normalMatrix*n;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}",
  fragmentShader: "uniform vec3 col;uniform float body,rim,pw;varying vec3 vN,vV;void main(){float f=max(0.,1.-abs(dot(normalize(vN),normalize(vV))));gl_FragColor=vec4(col*(body+rim*pow(f,pw)),1.);}",
  transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
});

/** Colour from a Three.js target (linear light) to the screen. */
export const TONE = "vec3 tone(vec3 c){c*=1.05;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}\n";
export { THREE };

/** Backdrop, glow and tone for a page that draws one 3D scene. */
export const finish = (k, { glow = 0.55, low = 0.5 } = {}) => {
  const prog = k.program(TONE + `uniform sampler2D T;uniform float asp,t;
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
vec4 hexgrid(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy*s):vec4(h.zw,(c.zw+.5)*s);}
void main(){vec2 s=(uv-.5)*vec2(asp,1.);float g=smoothstep(.035,.0,.5-hexd(hexgrid(s*12.).xy));vec3 bg=vec3(.009,.014,.046)+vec3(.018,.05,.20)*smoothstep(1.,.0,length((s-vec2(0.,.05))*vec2(.75,1.)))+vec3(.2,.45,1.)*g*.032;
  vec4 c=texture(T,uv);vec3 b=max(textureLod(T,uv,2.5).rgb-${low.toFixed(2)},0.)*.35+max(textureLod(T,uv,4.).rgb-${(low * 0.8).toFixed(2)},0.)*.45+max(textureLod(T,uv,5.5).rgb-${(low * 0.5).toFixed(2)},0.)*.5;
  vec3 o_=bg*(1.-clamp(c.a,0.,1.))+tone(c.rgb)+tone(b)*${glow.toFixed(2)};o_*=1.-.34*smoothstep(.45,1.2,length((uv-.5)*vec2(1.15,1.)));o_+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.012;o=vec4(o_,1.);}`);
  return (T, asp, t) => k.pass(prog, { T, asp, t: t % 1000 });
};
