/* The first screen: a portrait under a helmet. The cursor wipes the helmet away like liquid, and it flows back.
   Nothing about the photo is altered: the helmet is a 3D object drawn by the shader and laid over it. */
import { pointer, run, glkit, Fluid, EDGE, picture, el, clamp } from "./kit.js";

const COMMON = EDGE + `
uniform sampler2D photo,dye,words;uniform vec2 res,look;uniform vec3 place;uniform float t,beam,fade;
const vec3 BLUE=vec3(.185,.42,1.),VIOLET=vec3(.69,.15,1.),SUN=vec3(1.,.785,.24),BG=vec3(.012,.020,.058);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec4 hexgrid(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy*s):vec4(h.zw,(c.zw+.5)*s);}
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.8660254)),p.x);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float box2(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}`;

const HELMET = `
const vec3 R3=vec3(.93,1.06,1.05);
float gV,gE,gPat,gVent;vec2 gId;
vec2 map(vec3 p){
  float s=ell(p-vec3(0,.02,-.03),R3);
  s=smin(s,ell(p-vec3(0,-.60,.28),vec3(.66,.47,.82)),.32);
  float az=atan(p.x,p.z);
  float v=box2(vec2(az*.92,p.y-.07+.05*az*az),vec2(.93,.285),.17);
  vec3 n=normalize(p/R3);
  vec4 h=hexgrid(n.xy/(1.+max(n.z,-.2))*8.5+vec2(.5,.2));
  float e=.5-hexd(h.xy),pat=smoothstep(.05,.13,v)*smoothstep(-.42,-.28,p.y)*smoothstep(.12,.15,abs(p.x)+step(p.y,.3));
  float ve=box2(vec2(az,p.y+.68),vec2(.36,.085),.05);
  float body=s-.017*smoothstep(0.,.10,e)*pat+.05*smoothstep(.012,-.02,ve)*step(0.,p.z);
  body=max(max(body,-v*.9),-(p.y+1.07));
  float glass=max(s+.034,v-.03),rim=length(vec2(s-.004,v))-.030;
  vec3 q=vec3(abs(p.x)-.905,p.y-.07,p.z+.02);float disc=max(length(q.yz)-.15,abs(q.x)-.05)-.015;
  gV=v;gE=e;gPat=pat;gVent=ve;gId=h.zw;
  vec2 d=vec2(body,1.);if(glass<d.x)d=vec2(glass,2.);if(rim<d.x)d=vec2(rim,3.);if(disc<d.x)d=vec2(disc,4.);
  return d;
}
vec3 env(vec3 d){
  vec3 c=mix(vec3(.010,.016,.05),vec3(.05,.085,.24),smoothstep(-1.,1.,d.y));
  c+=vec3(2.3,2.4,2.7)*smoothstep(.16,.02,abs(d.y-.70))*smoothstep(.95,.30,abs(d.x));
  c+=vec3(.22,.62,3.0)*smoothstep(.24,.02,abs(d.x+.82))*smoothstep(-.75,.4,d.y);
  c+=vec3(1.75,.20,2.8)*smoothstep(.22,.02,abs(d.x-.84))*smoothstep(-.75,.4,d.y);
  c+=vec3(1.5,.85,.18)*smoothstep(.07,.0,abs(d.y+.30))*smoothstep(1.,.2,abs(d.x-.2))*.55;
  return c;
}
// rgb, coverage; ghost = the faint outline left behind where the helmet has been wiped away
vec4 helmet(vec2 h,out vec3 ghost){
  ghost=vec3(0);
  vec3 ro=vec3(0,0,6),rd=normalize(vec3(h,0.)-ro);
  mat2 a=rot(-look.x*.30),b=rot(look.y*.16-.02);
  ro.yz=b*ro.yz;rd.yz=b*rd.yz;ro.xz=a*ro.xz;rd.xz=a*rd.xz;
  float d=4.7,near=9.,dn=d,cover=1.;vec2 m;bool hit=false;
  for(int i=0;i<64;i++){m=map(ro+rd*d);if(m.x<near){near=m.x;dn=d;}if(m.x<.0012){hit=true;break;}d+=m.x*.82;if(d>7.6)break;}
  float px=1./(res.y*place.z*.1864);                       // the size of one pixel on the helmet
  if(!hit){if(near>px*1.5)return vec4(0);cover=1.-near/(px*1.5);d=dn;}   // a ray that only just misses still counts a little: a smooth outline
  vec3 p=ro+rd*d;vec2 id=gId;float v=gV,e=gE,pat=gPat,ve=gVent,mt=m.y;
  vec2 q=vec2(1,-1)*max(.0016,px*.55);
  vec3 n=normalize(q.xyy*map(p+q.xyy).x+q.yyx*map(p+q.yyx).x+q.yxy*map(p+q.yxy).x+q.xxx*map(p+q.xxx).x);
  mat2 ia=rot(look.x*.30);vec3 wn=n;wn.xz=ia*wn.xz;vec3 wrd=rd;wrd.xz=ia*wrd.xz;   // lights stay put while the helmet turns
  float nv=clamp(dot(-wrd,wn),0.,1.),f=.045+.955*pow(1.-nv,5.)*smoothstep(.0,.22,nv);   // no mirror flashes on the very edge: they would be smaller than a pixel
  vec3 rf=reflect(wrd,wn),E=env(rf),c;
  float groove=(1.-smoothstep(.0,.055,e))*pat,pulse=.18+.95*smoothstep(.72,1.,sin(id.y*1.1+id.x*.8-t*1.7));
  if(mt<1.5){
    vec3 base=mix(vec3(.018,.024,.055),vec3(.035,.045,.10),hash(id))*(1.+.6*step(v,.12));
    float side=abs(p.x);
    vec3 grad=mix(BLUE,VIOLET,smoothstep(.45,.95,p.y));grad=mix(grad,SUN,smoothstep(.42,.33,p.y)*step(.0,p.y));
    float top=step(.30,p.y)*smoothstep(.36,.38,p.y);
    float band=smoothstep(.088,.082,side)*top,pin=smoothstep(.006,.0,abs(side-.108)-.004)*top;
    base=mix(base,grad*.55,band);base+=grad*pin*.8;
    c=base*(.35+.9*max(dot(wn,normalize(vec3(-.3,.8,.6))),0.))+E*(f+.20);
    c+=mix(BLUE,vec3(.45,.8,1.),.45)*groove*pulse*1.5;
    if(ve<.0&&p.z>0.){vec4 g=hexgrid(vec2(atan(p.x,p.z),p.y)*26.);float l=smoothstep(.06,.0,.5-hexd(g.xy));c=vec3(.006,.009,.022)+l*mix(BLUE,VIOLET,.5+p.x)*.8;}
    ghost=vec3(.35,.72,1.)*(groove*(.05+.20*pulse)+pow(1.-nv,2.5)*.45);
  }else if(mt<2.5){
    float g=clamp(rf.y*.75+.42+p.x*.16,0.,1.);
    vec3 tint=mix(SUN*1.05,vec3(1.,.22,.72),smoothstep(.12,.52,g));tint=mix(tint,VIOLET*1.05,smoothstep(.45,.72,g));tint=mix(tint,BLUE*1.15,smoothstep(.68,1.,g));
    float az=atan(p.x,p.z),band=smoothstep(.212,.222,p.y+.05*az*az);
    c=tint*(.085+.62*dot(E,vec3(.33)))+E*f*1.3+tint*pow(max(dot(rf,normalize(vec3(-.45,.55,.7))),0.),26.)*1.2;
    vec4 g2=hexgrid(vec2(az,p.y)*15.);c*=1.-.16*smoothstep(.05,.0,.5-hexd(g2.xy));
    vec2 w=vec2(az/.86+.5,(p.y+.05*az*az-.223)/.115);
    float txt=(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)?texture(words,w).a:0.;
    c=mix(c,vec3(.010,.014,.035)+E*f*.8+E*.05,band);c=mix(c,vec3(1.)*1.05,txt*band);
    ghost=vec3(.5,.45,1.)*(pow(1.-nv,3.)*.35);
  }else if(mt<3.5){c=SUN*(.13+.95*E)+SUN*.10;ghost=SUN*.40*pow(1.-nv,1.5);}
  else{float r=length(vec2(p.y-.07,p.z+.02));c=mix(vec3(.02,.025,.05),SUN*.6,smoothstep(.022,.012,abs(r-.112)))+E*(f+.28);ghost=BLUE*.35;}
  c=c/(1.+c*.28);
  ghost*=smoothstep(.02,.20,nv);   // fades out just before the edge, so the outline is a glow and not a dotted line
  return vec4(c,cover);
}`;

const DRAW = COMMON + HELMET + `
void main(){
  float asp=res.x/res.y;vec2 s=vec2((uv.x-.5)*asp,uv.y);
  float liquid=soft(dye,uv);vec2 E2=edge(liquid,.33,res.y);float m=E2.x,line=E2.y;
  // backdrop: a beam of light, one big hexagon, and a honeycomb that lights up where the liquid is
  vec2 bs=s-vec2(place.x-look.x*.012,0.);
  vec3 bg=BG+vec3(.012,.03,.10)*smoothstep(1.1,.1,length(bs-vec2(0,.62)))+VIOLET*.05*smoothstep(1.,.0,length(s-vec2(asp*.5,.0)));
  vec4 hg=hexgrid((bs+vec2(0,.013))*13.);float he=.5-hexd(hg.xy);
  bg+=vec3(.25,.55,1.)*smoothstep(.030,.0,he)*(.055+.40*smoothstep(.02,.4,liquid))*smoothstep(1.3,.25,length(bs-vec2(0,.55)));
  bg+=(vec3(.25,.6,1.)*exp(-abs(bs.x)*9.)*.24+vec3(.8,.95,1.)*smoothstep(.0032,.0,abs(bs.x))*.9)*beam*smoothstep(.0,.30,uv.y);
  vec2 q=(s-place.xy-vec2(look.x*.010,look.y*.006))/place.z;vec2 pu=vec2(q.x/.9612+.5,q.y);
  bool in_=pu.x>0.&&pu.x<1.&&pu.y>0.&&pu.y<1.;
  vec4 A=in_?texture(photo,pu):vec4(0);float solid=A.a;
  float H=hexd((bs-vec2(0,place.y+place.z*.60)).xy/(place.z*.92));
  bg=mix(bg,BG*1.15+vec3(.008,.02,.075)*(1.-uv.y),smoothstep(.503,.5,H)*.9);
  bg+=mix(BLUE,VIOLET,clamp(uv.y*1.1-.1,0.,1.)).rgb*(smoothstep(.006,.0,abs(H-.5))*1.2+smoothstep(.07,.0,abs(H-.5))*.24)*(1.-solid);
  A.a*=smoothstep(.055,.30,q.y);
  vec3 a=mix(bg,A.rgb,A.a);
  vec2 h=(q-vec2(-.002,.7777))/.1864;h=rot(.075)*h;
  vec3 on=a,off=a,ghost=vec3(0);
  float below=smoothstep(-.55,-1.0,h.y)*smoothstep(1.15,.35,length((h-vec2(0,-1.05))*vec2(.95,1.35)));
  on*=1.-.78*below*A.a;
  if(abs(h.x)<1.12&&abs(h.y)<1.22){vec4 c=helmet(h,ghost);on=mix(on,c.rgb,c.a);off+=ghost*.62;}
  vec3 col=mix(on,off,m);
  float body=max(A.a,smoothstep(1.25,1.,length((q-vec2(0,.7777))/.1864)));
  col+=mix(vec3(.16,.42,1.)*.55,mix(vec3(.45,.8,1.),SUN,.72)*.92,body)*line;
  col*=1.-.35*smoothstep(.55,1.25,length((uv-.5)*vec2(1.1,1.)));
  col=mix(vec3(.0196,.0314,.0863),col,smoothstep(0.,fade,uv.y));             // ends in the colour of the page
  col+=(hash(uv*res+fract(t))-.5)*.012;
  o=vec4(pow(max(col,0.),vec3(.96)),1.);
}`;

/** canvas: where to draw. area: the element that hears the cursor; it starts at the same top left corner. */
export async function mountPortrait(canvas, area, { photo, name = "TOBY", when } = {}) {
  const k = glkit(canvas, { quiet: true });
  const strip = el("canvas"); strip.width = 512; strip.height = 96;
  const [img] = await Promise.all([picture(photo), document.fonts.load("700 120px Tektur", name).catch(() => 0)]), sci = k.texture(img, { mip: true });
  const c2 = strip.getContext("2d"); c2.font = "700 84px Tektur, sans-serif"; c2.textAlign = "center"; c2.textBaseline = "middle"; c2.letterSpacing = "26px"; c2.fillStyle = "#fff"; c2.fillText(name, 269, 52);
  const words = k.texture(strip, { mip: true }), draw = k.program(DRAW);
  // where the portrait stands: x from the middle and y from the bottom, in canvas heights, then its height. The stills in styles.css follow the same numbers
  const narrow = matchMedia("(max-aspect-ratio: 23/20), (max-width: 899px)"); // the same rule as in styles.css
  const stand = () => { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); if (!narrow.matches) return [0.232 * asp, -0.02, Math.min(0.9, 0.56 * asp)]; const z = Math.min(0.94 * asp, 0.79); return [0, 0.895 - 1.131 * z, z]; };
  const p = pointer(area, { capture: false, first: 0.4, path: (t) => { // while nobody moves, it wipes across the face by itself
    const [x, y, z] = stand(), H = canvas.clientHeight, W = canvas.clientWidth, s = 0.16 * z;
    return [(W / 2 + H * (x + s * Math.sin(t * 1.15) + s * 0.38 * Math.sin(t * 2.9))) / area.clientWidth, (H * (1 - y - 0.755 * z - 0.12 * z * Math.sin(t * 1.7 + 0.6))) / area.clientHeight];
  } });
  const fluid = new Fluid(k, { dye: 340, fade: 0.62, drag: 1.5, swirl: 9 }), look = [0, 0]; await k.settled(); p.restart(); let ready; const first = new Promise((ok) => (ready = ok));
  run(canvas, {
    dpr: 1.75, least: 1.5, when,
    size(w, h) { canvas.width = w; canvas.height = h; fluid.resize(w / h); },
    draw(t, dt) {
      p.update(t, dt); const place = stand(), wide = !narrow.matches, W = canvas.clientWidth, H = canvas.clientHeight;
      fluid.feed(p, canvas, { r: 0.088 * clamp(place[2] / 1.06, 0.6, 1), push: 5.5, amount: 0.62 }); fluid.step(dt);
      const e = 1 - Math.exp(-dt * 4), cx = W / 2 + place[0] * H; look[0] += (clamp((p.x - cx) / (W * 0.5), -1, 1) - look[0]) * e; look[1] += (clamp((0.5 - p.y / H) * 2, -1, 1) - look[1]) * e;
      k.pass(draw, { photo: sci, words, dye: fluid.dye.read, res: [canvas.width, canvas.height], look, t: t % 1000, place, beam: wide ? 1 : 0, fade: wide ? 0.10 : 0.34 });
      ready();
    },
  });
  return first;
}
