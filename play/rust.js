/* Rust is a tiny simulation: it creeps from spot to spot wherever the steel is bare. The coating stops it, and wears thin in the end. */
import { page, pointer, run, glkit, GRAIN, el, still } from "../fx/kit.js";

const ui = page("rust"), canvas = ui.canvas, k = glkit(canvas), gl = k.gl;
await document.fonts.load("700 120px Tektur", "TOBY").catch(() => 0);
const c = el("canvas"); c.width = 1536; c.height = 512; const q = c.getContext("2d"); q.font = "700 470px Tektur, sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.letterSpacing = "30px"; q.fillStyle = "#fff"; q.fillText("TOBY", 783, 282);
const word = k.texture(c, { mip: true });
const NOISE = `
float h21(vec2 p){uvec2 u=uvec2(ivec2(p))*uvec2(1597334677U,3812015801U);uint n=(u.x^u.y)*1597334677U;return float(n>>8)/16777215.;}
${GRAIN}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(.8,.6,-.6,.8)*p*2.03+17.;a*=.5;}return s;}`;

const grain = k.grain();
const live = k.program(NOISE + `uniform sampler2D st;uniform vec2 px,a,b;uniform float asp,dt,t,spray,first;
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float h=clamp(dot(p-a,d)/max(dot(d,d),1e-7),0.,1.);return length(p-a-d*h);}
void main(){
  vec2 p=uv*vec2(asp,1.);vec4 c=texture(st,uv);
  if(first>.5){vec2 g=floor(p*24.);float h=h21(g+first*31.),d=length(fract(p*24.)-vec2(h21(g+7.),h21(g+13.))*.7-.15);o=vec4(step(.955-.05*smoothstep(.8,.2,uv.y),h)*smoothstep(.36,.08,d)*.8,0.,0.,1.);return;}
  float m=0.;for(int i=0;i<8;i++){float w=float(i)*.7854+h21(gl_FragCoord.xy+floor(t*60.))*.7;m=max(m,texture(st,uv+px*1.7*vec2(cos(w),sin(w))).x);}
  float grain=fbm(p*15.)*.80+fbm(p*70.+3.)*.36,wet=1.5-uv.y;
  c.x+=dt*(smoothstep(.10,.55,m)*smoothstep(.22,.80,grain)*1.15*wet+c.x*.10)*(1.-smoothstep(.12,.45,c.y))*(1.-c.x*.55);
  float R=.105,d=seg(p,a,b)+(ns(p*42.+t*3.)-.5)*.040,s=smoothstep(R,R*.42,d)+.42*step(.80,h21(floor(p*250.)+floor(t*24.)))*smoothstep(R*1.55,R*.9,d);s*=spray;
  c.y=min(1.,c.y+s*dt*6.5);c.x=max(0.,c.x-s*dt*7.5);c.z=max(c.z*exp(-dt*.85),min(1.,s));
  c.y=max(0.,c.y-dt*(.010+.050*smoothstep(.52,.86,grain)));o=vec4(clamp(c.xyz,0.,1.),1.);}`);
const small = k.program("uniform sampler2D st;void main(){float r=0.,n=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 u=uv+(vec2(i,j)-1.5)*vec2(.0078,.0125)*.8;if(u.y>.15&&u.y<.86){r+=smoothstep(.12,.40,texture(st,u).x);n+=1.;}}o=vec4(r,n,0.,1.);}");
const draw = k.program(NOISE + `uniform sampler2D st,word;uniform vec2 res,px,m;uniform float t,asp,spray;
const vec3 BLUE=vec3(.185,.42,1.),VIOLET=vec3(.69,.15,1.),SUN=vec3(1.,.785,.24);
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
vec4 hexgrid(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy*s):vec4(h.zw,(c.zw+.5)*s);}
vec3 room(vec3 d){vec3 c=mix(vec3(.010,.018,.055),vec3(.04,.08,.24),d.y*.5+.5);c+=vec3(1.3,1.5,2.)*smoothstep(.36,.0,abs(d.y-.50+d.x*.12))*smoothstep(1.,.2,abs(d.x))*.7;c+=vec3(.16,.46,2.1)*smoothstep(.4,.0,abs(d.x+.62))*.6;c+=vec3(1.25,.16,2.)*smoothstep(.4,.0,abs(d.x-.66))*.6;return c;}
float deck(float x){float u=x/asp;return .872+.030*u*u;}
vec2 bead(float d){float w=.0042;return d<w?vec2(sqrt(1.-d*d/(w*w)),1.):vec2(0.);}
float plate(vec2 p){                                                  // welded plates, pulled in a little between the ribs like on a real ship
  float r=floor((p.y-.105)/.262),x=mod(p.x+r*.27,.56),y=mod(p.y-.105,.262);
  float dent=sin(p.x*6.2832/.14)*.5+.5;return bead(min(abs(x-.28),1.)).x*.0030+bead(min(y,.262-y)).x*.0034-dent*dent*.0016*smoothstep(.0,.06,min(y,.262-y));}
void main(){
  vec2 p=uv*vec2(asp,1.);float yd=deck(p.x);vec3 col;
  float w1=.108+.012*sin(p.x*7.+t*1.25)+.008*sin(p.x*15.3-t*1.8)+.005*sin(p.x*31.+t*2.6);
  if(p.y>yd){                                                          // night sky and the rail
    float h=(p.y-yd);col=mix(vec3(.035,.075,.22),vec3(.006,.010,.035),smoothstep(0.,.13,h));float a=fbm(vec2(p.x*2.2+t*.03,t*.05));
    col+=mix(vec3(.06,.52,1.),VIOLET,smoothstep(.0,.11,h))*pow(max(a,0.),2.4)*1.35*(.5+.5*ns(vec2(p.x*42.,t*.3)));
    vec2 g=floor(p*150.);col+=step(.994,h21(g))*smoothstep(.5,.1,length(fract(p*150.)-.5))*.8*smoothstep(.02,.08,h);
    float post=smoothstep(.0032,.0018,abs(mod(p.x,.105)-.0525))*step(h,.058),bar=max(smoothstep(.0026,.0014,abs(h-.056)),smoothstep(.0020,.0010,abs(h-.030)));col=mix(col,vec3(.13,.17,.29),max(post,bar));
  }else{
    vec4 S=texture(st,uv);float e=.0016,pl=plate(p);
    float rn=fbm(p*34.),r0=S.x,rust=smoothstep(.10,.42,r0+(rn-.5)*.20*step(.02,r0)),coat=smoothstep(.12,.55,S.y+(ns(p*160.)-.5)*.14);
    float run=0.;for(int i=1;i<7;i++){float k=float(i)*.020;run=max(run,smoothstep(.25,.7,texture(st,uv+vec2(0.,k)).x)*(1.-float(i)/7.5));}run*=smoothstep(.38,.78,ns(vec2(p.x*110.,p.y*3.)))*(1.-coat)*(1.-rust);
    float Hc=pl+rust*(.004+rn*.0060),Hx=plate(p+vec2(e,0.))+smoothstep(.10,.42,texture(st,uv+vec2(e/asp,0.)).x)*(.004+fbm((p+vec2(e,0.))*34.)*.0060),Hy=plate(p+vec2(0.,e))+smoothstep(.10,.42,texture(st,uv+vec2(0.,e)).x)*(.004+fbm((p+vec2(0.,e))*34.)*.0060);
    vec4 hg=hexgrid(p*30.);float he=.5-hexd(hg.xy),net=smoothstep(.075,.02,he);
    vec3 n=normalize(vec3((Hc-Hx)/e*1.25,(Hc-Hy)/e*1.25,1.));n=normalize(n+vec3((ns(p*220.)-.5)*.05*(1.-coat),(ns(p*vec2(30.,260.))-.5)*.06*(1.-coat),0.));
    vec2 v2=(uv-.5)*vec2(asp,1.)*.55-(m-vec2(asp,1.)*.5)*.10;vec3 rf=reflect(normalize(vec3(v2,-1.4)),n);
    float lamp=.28+1.15*exp(-dot(p-m,p-m)*4.2),dif=.55+.45*dot(n,normalize(vec3(-.45,.75,.55)));
    vec3 steel=vec3(.155,.180,.245)*(.80+.45*fbm(p*7.))*dif*(.55+.85*lamp)+room(rf)*.115;
    float tw=min(asp*.60,.98);vec2 wc=vec2((p.x-asp*.5)/tw+.5,(p.y-.475)/(tw/3.)+.5);float ink=(wc.x>0.&&wc.x<1.&&wc.y>0.&&wc.y<1.)?texture(word,wc).a:0.;
    steel=mix(steel,vec3(.60,.66,.80)*dif*(.42+.75*lamp),ink*(.72+.28*ns(p*60.)));
    vec3 rc=mix(vec3(.105,.030,.012),vec3(.56,.185,.035),smoothstep(.25,.75,rn));rc=mix(rc,vec3(.88,.42,.10),smoothstep(.50,.68,fbm(p*64.+5.))*.55);rc*=(.50+.85*lamp)*(.55+.75*dif);
    col=mix(steel,rc*.8,run*.62);col=mix(col,rc,rust);
    vec3 cc=mix(vec3(.016,.040,.150),vec3(.050,.018,.135),smoothstep(.1,1.,uv.x))*(.55+.8*lamp)*dif+room(rf)*(.30+.45*pow(max(0.,1.-abs(rf.z)),2.));
    cc=mix(cc,vec3(.82,.88,1.)*dif*(.50+.60*lamp)+room(rf)*.18,ink*.92);cc+=mix(BLUE,VIOLET,uv.x)*net*(.10+1.35*S.z);
    col=mix(col,cc,coat);col+=mix(vec3(.5,.8,1.),SUN,.5)*smoothstep(.0,.5,coat)*(1.-smoothstep(.5,1.,coat))*.10*(1.+3.*S.z);
    vec2 po=vec2(mod(p.x,.235)-.1175,p.y-(yd-.120));float pr=length(po);                                // portholes
    col=mix(col,vec3(.24,.29,.42)*(.55+.9*max(dot(normalize(po+1e-5),vec2(-.45,.75)),0.)+.4*lamp),smoothstep(.0305,.0290,pr)*smoothstep(.0205,.0220,pr));
    col=mix(col,vec3(1.25,.82,.30)*(.80-.35*smoothstep(-.02,.02,po.y))*(.85+.15*ns(vec2(floor(p.x/.235)*9.,t*.7))),smoothstep(.0222,.0205,pr));
    col*=1.-.55*smoothstep(.016,.0,yd-p.y);col+=vec3(.55,.68,1.)*smoothstep(.0030,.0,abs(yd-p.y-.002))*.55;
    float wetb=smoothstep(.075,.0,p.y-w1);col*=1.-.42*wetb;col+=room(rf)*wetb*.10;
  }
  // the sea, in three rolling layers
  for(int i=0;i<3;i++){float f=float(i),y=w1-.030*f-.012*f*f+.010*sin(p.x*(5.+f*2.)-t*(1.1+f*.3)+f*2.),d=y-p.y;
    float mask=smoothstep(-.0015,.0015,d);if(mask<=0.)continue;float lace=fbm(vec2(p.x*(16.-f*2.)+t*(.6-f*.4),d*34.+t*.5+f*5.));
    vec3 sea=mix(vec3(.012,.050,.145),vec3(.004,.012,.042),smoothstep(.0,.075,d))*(1.+.35*f);sea+=vec3(.12,.36,.95)*smoothstep(.62,.86,ns(vec2(p.x*11.-t*.8,d*66.-t*.6+f)))*.26*exp(-d*13.);
    sea+=vec3(.62,.78,1.)*smoothstep(.013,.0,d)*smoothstep(.30,.68,lace)*(.95-.25*f);sea+=vec3(1.1,.65,.2)*.10*smoothstep(.5,1.,sin(p.x*26.7))*exp(-d*20.)*step(f,.5);
    col=mix(col,sea,mask*(i==0?.90:.96));}
  float R=length(p-m);col+=mix(vec3(.45,.75,1.),SUN,.65)*spray*(smoothstep(.0030,.0010,abs(R-.062))*.85+exp(-R*24.)*.30);
  float mist=step(.90,h21(floor(p*190.)+floor(t*30.)))*smoothstep(.12,.0,R)*spray;col+=vec3(.55,.75,1.)*mist*.45;
  col*=1.-.34*smoothstep(.5,1.2,length((uv-.5)*vec2(1.15,1.)));col+=(h21(gl_FragCoord.xy+floor(t*30.)*vec2(17.,31.))-.5)*.014;o=vec4(pow(max(col,0.),vec3(.88)),1.);}`);

const box = el("div", "say score"), num = el("b", "", "100%"); box.append(num, el("span", "", "of the hull is still sound")); document.body.append(box);
let fresh = 1; ui.button("Start again", () => { fresh = 1 + Math.random(); });
const p = pointer(canvas, { path: (t) => { const s = t * 0.55; return [0.5 + 0.36 * Math.sin(s * 1.3), 0.46 + 0.22 * Math.sin(s * 2.9 + 0.5)]; }, first: 2.2 });
let st, tiny = k.target(32, 20), n = 0, shown = 100; const buf = new Float32Array(32 * 20 * 4);
await k.settled();
run(canvas, {
  dpr: 1.5, least: 1.5,
  size(w, h) { canvas.width = w; canvas.height = h; const H = 420, W = Math.round((H * w) / h); if (!st || Math.abs(st.w - W) > 3) { st?.free(); st = k.pair(W, H); fresh = 1; } },
  draw(t, dt) {
    p.update(t, dt); const asp = canvas.width / canvas.height, W = canvas.clientWidth, H = canvas.clientHeight, a = [(p.x - p.dx) / H, 1 - (p.y - p.dy) / H], b = [p.x / H, 1 - p.y / H], spray = p.used || (p.auto && t > 3) ? 1 : 0;
    k.pass(live, { grain, st: st.read, px: [1 / st.w, 1 / st.h], a, b, asp, dt, t: t % 600, spray, first: fresh }, st.write); st.swap(); fresh = 0;
    k.pass(draw, { grain, st: st.read, word, res: [canvas.width, canvas.height], px: [1 / st.w, 1 / st.h], m: b, t: t % 1000, asp, spray });
    if (++n % 20 === 0) { k.pass(small, { st: st.read }, tiny); gl.readPixels(0, 0, 32, 20, gl.RGBA, gl.FLOAT, buf); let r = 0, m = 0; for (let i = 0; i < buf.length; i += 4) { r += buf[i]; m += buf[i + 1]; } shown = Math.round(100 - (100 * r) / Math.max(1, m)); num.textContent = shown + "%"; }
  },
});
