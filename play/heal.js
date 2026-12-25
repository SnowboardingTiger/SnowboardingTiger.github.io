/* Every click starts a crack. Its pieces tilt and shift, then heat closes it from the tips inward and the surface is whole again. */
import { page, pointer, run, glkit, GRAIN, el, still } from "../fx/kit.js";

const ui = page("heal"), canvas = ui.canvas, k = glkit(canvas), N = 7, LIFE = 6.2;
const p = pointer(canvas, {}), cracks = Array.from({ length: N }, () => ({ x: 0, y: 0, at: -99, seed: 0, size: 1 })); let next = 0;
const hit = (x, y, size = 1) => { const c = cracks[next]; next = (next + 1) % N; Object.assign(c, { x: x / canvas.clientHeight, y: 1 - y / canvas.clientHeight, at: performance.now() / 1000, seed: Math.random() * 50, size: size * (0.85 + Math.random() * 0.4) }); };
canvas.addEventListener("pointerdown", (e) => { touched = performance.now() / 1000; hit(e.clientX, e.clientY); });
canvas.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); touched = performance.now() / 1000; hit(innerWidth * (0.3 + Math.random() * 0.4), innerHeight * (0.3 + Math.random() * 0.3)); } });
let touched = -99, demo = 0;

await document.fonts.load("700 120px Tektur", "HEALS ITSELF").catch(() => 0);
const sign = el("canvas"); sign.width = 2048; sign.height = 1024; const c = sign.getContext("2d");
c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.font = "700 400px Tektur, sans-serif"; c.fillText("HEALS", 1024, 290); c.fillText("ITSELF", 1024, 730);
const word = k.texture(sign, { mip: true }), grain = k.grain();

const draw = k.program(`
uniform sampler2D word;uniform vec2 res,mouse;uniform float t,wide;uniform vec4 crack[${N}];uniform float seeds[${N}];
const vec3 BLUE=vec3(.185,.42,1.),VIOLET=vec3(.69,.15,1.),SUN=vec3(1.,.785,.24);
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h1(float n){return fract(sin(n*91.345)*47453.5);}
${GRAIN}
float fbm(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.25+ns(p*4.3+3.)*.125+ns(p*8.7)*.0625;}
vec4 hexgrid(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy*s):vec4(h.zw,(c.zw+.5)*s);}
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
vec2 spot(vec2 p){return texelFetch(grain,ivec2(p)&255,0).xw*.9+.05;}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x),mg,mr;float md=8.;                 // distance to the nearest edge, and which piece this is
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+spot(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
  md=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+spot(n+g)-f;if(dot(mr-r,mr-r)>1e-5)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}
  return vec3(md,n+mg);}
float rim(vec2 q,float R0,float sd){vec2 u=q/max(length(q),1e-4);return R0*(.42+.95*ns(u*1.6+sd*3.)*(.5+.5*ns(u*4.2+sd*2.+9.))*1.35);}   // how far the damage runs in this direction
vec3 room(vec3 d){
  vec3 c=mix(vec3(.010,.018,.055),vec3(.03,.06,.19),d.y*.5+.5);
  c+=vec3(1.5,1.7,2.2)*smoothstep(.30,.0,abs(d.y-.42+d.x*.18))*smoothstep(1.,.1,abs(d.x+.1))*.62;
  c+=vec3(.18,.48,2.2)*smoothstep(.34,.0,abs(d.x+.62))*.62;c+=vec3(1.35,.18,2.1)*smoothstep(.34,.0,abs(d.x-.66))*.62;return c;}
vec3 heat(float k){return mix(mix(vec3(.10,.02,.32),vec3(1.,.20,.05),smoothstep(.0,.45,k)),mix(SUN,vec3(1.,.97,.85),smoothstep(.75,1.,k)),smoothstep(.35,.8,k));}
void main(){
  float asp=res.x/res.y;vec2 s=vec2(uv.x*asp,uv.y);
  vec2 shift=vec2(0),tilt=vec2(0);float gap=0.,edge=0.,hot=0.,lip=0.,deep=0.;
  for(int i=0;i<${N};i++){
    float a=crack[i].z;if(a<0.||a>${LIFE.toFixed(1)})continue;
    float R0=.34*crack[i].w,sd=seeds[i];vec2 q=s-crack[i].xy;float r=length(q);if(r>R0*2.2)continue;
    float R=rim(q,R0,sd);
    float warm=smoothstep(.55,1.7,a)*(1.-smoothstep(4.9,6.1,a));edge+=exp(-r*7.5/crack[i].w)*warm*.35;
    float ring=a*1.35;edge+=.32*exp(-(r-ring)*(r-ring)*676.)*exp(-a*4.2);if(r>R*1.03+.11)continue;   // glow reaches further than the cracks do
    float grow=1.-exp(-a*16.),heal=smoothstep(1.5,5.1,a),now=grow*(1.-heal*1.02),reach=R*now;
    float keep=smoothstep(reach,reach*.72-.0001,r)*step(.0001,reach);
    vec2 wq=q+(vec2(fbm(s*13.+sd),fbm(s*13.+sd+40.))-.47)*.045;
    vec3 v=vor(wq*9.5+sd);vec2 id=v.yz,mid=(id+spot(id)-sd)/9.5;float d=v.x/9.5;
    bool shard=length(mid)<.075*crack[i].w;if(shard){vec3 v2=vor(wq*21.+sd*2.);id=v2.yz;mid=(id+spot(id)-sd*2.)/21.;d=min(d,v2.x/21.);}   // the pieces that took the hit break again
    vec2 rnd=h2(id+sd)-.5;
    float Rm=rim(mid,R0,sd)*now,loose=smoothstep(Rm,Rm*.72-.0001,length(mid))*step(.0001,Rm)*(1.-heal*.72);   // each piece moves as a whole
    float open=keep*(1.-heal*.72);
    tilt+=rnd*loose*(shard?1.9:.95);shift+=(rnd*.034+normalize(mid+1e-4)*.013*(1.-min(1.,length(mid)/R0)))*loose;
    float w=(.0066*(1.-.55*r/R0))*(shard?.8:1.)*open*smoothstep(.0,.06,a);
    float g=smoothstep(w,w*.45,d)*step(.0002,w);gap=max(gap,g);deep=max(deep,smoothstep(w*.7,.0,d)*g);
    lip=max(lip,smoothstep(w+.0045,w,d)*(1.-g)*open);
    float seam=smoothstep(R*1.02,R*.5,r)*warm;                                    // where it has just closed it still glows for a moment
    hot=max(hot,max(g*(.35+.75*warm),exp(-d*(120.+210.*heal))*seam*(.30+.60*smoothstep(reach-.10,reach+.02,r)*step(r,R))));
  }
  vec2 ss=s+shift;
  // the coating: glossy, dark, with the honeycomb just under the surface
  vec4 hg=hexgrid(ss*10.);float he=.5-hexd(hg.xy);float seamH=smoothstep(.05,.0,he);
  float n1=fbm(ss*3.),n2=fbm(ss*38.);
  vec3 n=normalize(vec3(tilt+(vec2(fbm(ss*2.2+3.),fbm(ss*2.2+17.))-.47)*.24+(vec2(ns(ss*90.),ns(ss*90.+9.))-.5)*.018+hg.xy*seamH*.12,1.));
  vec2 vw=(uv-.5)*vec2(asp,1.)*.62-(mouse-.5)*vec2(.34,.22);
  vec3 rf=reflect(normalize(vec3(vw,-1.6)),n);
  vec3 col=vec3(.022,.036,.095)*(.8+.5*n1)+room(rf)*(.13+.30*pow(max(0.,1.-abs(rf.z)),2.));
  col+=mix(BLUE,VIOLET,smoothstep(.1,.95,uv.x+.2*sin(t*.2)))*seamH*(.035+.06*smoothstep(.75,1.,sin(hg.z*.9-hg.w*.7+t*.8)));
  // the words, printed on the pieces, so they break with them
  float tw=wide>.5?min(asp*.62,1.08):asp*.94;vec2 wc=vec2((ss.x-asp*(wide>.5?.5:.5))/tw+.5,(ss.y-(wide>.5?.56:.60))/(tw*.5)+.5);
  float ink=(wc.x>0.&&wc.x<1.&&wc.y>0.&&wc.y<1.)?texture(word,wc).a:0.;
  vec3 paint=mix(vec3(.62,.70,.95),vec3(.96,.97,1.),smoothstep(.2,.9,wc.y));
  col=mix(col,paint*(.60+.40*n1)+room(rf)*.22,ink*.93);
  col+=lip*vec3(.75,.85,1.)*.34*(.4+max(dot(n.xy,vec2(-.5,.8)),0.));
  col*=1.-gap;col+=gap*mix(vec3(.004,.006,.02),heat(.25+.65*hot),smoothstep(.36,1.,hot))*(1.-.45*deep*step(hot,.5));
  col+=heat(clamp(hot*1.02,0.,1.))*hot*(1.-gap)*1.05+vec3(1.,.42,.12)*edge*.42;
  col*=1.-.42*smoothstep(.45,1.15,length((uv-.5)*vec2(1.1,1.)));
  col+=(h1(dot(gl_FragCoord.xy,vec2(.129,.782)))-.5)*.012;
  o=vec4(pow(max(col,0.),vec3(.95)),1.);
}`);

await k.settled();
run(canvas, {
  dpr: 1.5, least: 1.5,
  size(w, h) { canvas.width = w; canvas.height = h; },
  draw(t, dt) {
    p.update(t, dt);
    if (!still && t - touched > 9 && t > demo) { demo = t + 4.6; const w = canvas.clientWidth, h = canvas.clientHeight, s = w > 760; hit(w * (s ? 0.33 + Math.random() * 0.36 : 0.25 + Math.random() * 0.5), h * (s ? 0.27 + Math.random() * 0.34 : 0.26 + Math.random() * 0.26), 1.15); }
    k.pass(draw, { grain, word, res: [canvas.width, canvas.height], mouse: [p.x / canvas.clientWidth, 1 - p.y / canvas.clientHeight], t: t % 1000, wide: canvas.clientWidth > 760 ? 1 : 0,
      crack: cracks.flatMap((c) => [c.x, c.y, t - c.at, c.size]), seeds: cracks.map((c) => c.seed) });
  },
});
