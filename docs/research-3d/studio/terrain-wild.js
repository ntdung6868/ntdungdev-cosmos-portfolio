import { economy } from "./quality.js";
import * as T from "three";

const { sin, cos, PI, sqrt, abs, max, min, pow } = Math,
  TAU = PI * 2;
const v = (...p) => new T.Vector3(...p);
const at = (a, r, y) => v(r * cos(a), y, r * sin(a));
const clamp = (x) => max(0, min(1, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// Positions, material codes and animation weights are packed into a small
// number of draw calls. The scene below the lake is a reflected mesh.
class Batch {
  xyz = [];
  data = [];
  ids = [];
  put(p, k, a = 0, b = 0) {
    this.xyz.push(p.x, p.y, p.z);
    this.data.push(k, a, b);
    return this.data.length / 3 - 1;
  }
  quad(a, b, c, d) {
    this.ids.push(a, b, d, b, c, d);
  }
  grid(nx, ny, fn) {
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) {
        let id = fn(i / nx, j / ny, i, j);
        if (i && j) this.quad(id - nx - 2, id - nx - 1, id, id - 1);
      }
  }
  tube(path, r, k, n = 6, tone = 1) {
    let side = v(0, 0, 1);
    const points = path.map((p, j) => {
      const dir = path[min(path.length - 1, j + 1)]
        .clone()
        .sub(path[max(j - 1, 0)])
        .normalize();
      if (abs(dir.dot(side)) > 0.97)
        side = abs(dir.y) > 0.9 ? v(1, 0, 0) : v(0, 1, 0);
      const normal = v().crossVectors(dir, side).normalize();
      side = v().crossVectors(normal, dir);
      const width = typeof r === "number" ? r : r(j / (path.length - 1));
      return [side.clone().multiplyScalar(width), normal.multiplyScalar(width)];
    });
    this.grid(n, path.length - 1, (s, t, i, j) =>
      this.put(
        path[j]
          .clone()
          .addScaledVector(points[j][0], cos(TAU * s))
          .addScaledVector(points[j][1], sin(TAU * s)),
        k,
        tone,
        t,
      ),
    );
  }
  leaf(base, angle, len, width, rise, k, tint, droop) {
    const dir = at(angle, len, rise),
      side = at(angle + PI * 0.5, width, 0);
    const tip = base.clone().add(dir);
    if (k === 10 || k === 12) {
      // Fold the sides down from a curved midrib on the larger plants.
      const start = this.put(base, k, tint * 0.42, 0);
      for (const t of [0.32, 0.7]) {
        const stem = base.clone().addScaledVector(dir, t);
        stem.y += 4 * t * (1 - t) * droop;
        const edge = stem.clone();
        edge.y -= width * 0.48;
        this.put(edge.clone().addScaledVector(side, -1), k, tint * 0.46, t);
        this.put(stem, k, tint * 0.78 + 0.39, t);
        this.put(edge.clone().addScaledVector(side, 1), k, tint * 0.46, t);
      }
      this.put(tip, k, tint, 1);
      for (const j of [0, 1]) {
        const m = start + 1 + j;
        this.ids.push(start, m, m + 1, m + 3, start + 7, m + 4);
        this.quad(m, m + 1, m + 4, m + 3);
      }
      return;
    }
    const mid = base.clone().addScaledVector(dir, 0.42);
    mid.y += droop;
    const i = this.put(base, k, tint, 0);
    this.put(mid.clone().sub(side), k, tint, 0.42);
    this.put(mid.clone().add(side), k, tint, 0.42);
    this.put(tip, k, tint, 1);
    this.ids.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
  }
  geometry() {
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(this.xyz, 3));
    geo.setAttribute("info", new T.Float32BufferAttribute(this.data, 3));
    if (this.ids.length) {
      geo.setIndex(this.ids);
      geo.computeVertexNormals();
    }
    return geo;
  }
}

// All shader colors are authored in display space for the direct-to-canvas pass.
// Material ids 0–3 identify rock, ice, metal and conduits. 4–5 identify bark
// and sap. Ids from 10 upward share the same wind displacement in both passes.
const common = `
uniform float tick,act,mirror,jungle;
const float tau=6.283185307;
float hash(vec2 c){
  vec3 h=fract(c.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+31.31);
  return fract((h.x+h.y)*h.z);
}
float noise2(vec2 x){
  vec2 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),
             mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
}
float fb(vec2 x){
  mat2 r=mat2(1.73,1.11,-1.11,1.73);
  float n=.51*noise2(x);x=r*x;
  n+=.26*noise2(x);x=r*x;
  n+=.15*noise2(x);x=r*x;
  return n+.08*noise2(x);
}
vec2 waterPoint(vec3 p){
  return mix(cameraPosition.xz,p.xz,cameraPosition.y/(cameraPosition.y+abs(p.y)));
}
float ripples(vec2 w){
  return .56*noise2(w*vec2(1.35,6.)+tick*.21)+.3*noise2(w*vec2(2.,17.)-tick*.32)+.14*noise2(w*vec2(4.,31.)+tick*.34);
}
vec3 lake(vec3 c,vec3 p){
  if(mirror<.5)return c;
  vec2 w=waterPoint(p);
  float r=ripples(w),a=length(w);
  float ring=sin(2.7*a-tick*2.3+r*3.);
  float broken=noise2(w*vec2(1.6,7.1)+tick*.2);
  if(jungle>.5){
    c*=vec3(.29,.44,.49)*(.45+.79*r);
    c+=vec3(.002,.16,.17)*(.09+.8*r*r);
    c+=vec3(.16,.38,.29)*pow(broken,6.)*.35;
    c+=vec3(.23,1.,.91)*pow(r,8.)*.86;
    c+=act*vec3(.74,.48,.17)*pow(max(0.,ring),16.)*exp(-.13*a);
  }else{
    float seam=abs(fb(w*.48+17.)-.48);
    c*=vec3(.39,.55,.74)*(.62+.55*r);
    c+=vec3(.04,.17,.32)*(.08+fb(w*2.)*.23+smoothstep(.994,1.,1.-seam)*.75);
    c+=vec3(.076,.18,.32)*pow(broken,5.)*.33;
  }
  return c;
}
vec3 fog(vec3 c,vec3 p){
  float dist=length(cameraPosition-vec3(p.x,abs(p.y),p.z));
  float fog=1.-exp(-pow(max(0.,dist-16.-max(0.,length(cameraPosition)-26.)*.83)*mix(.014,.028,jungle),1.55));
  float haze=exp(-abs(p.y)*.52);
  vec3 ray=normalize(p-cameraPosition);
  float rays=noise2(vec2((ray.x-ray.y*.39)*32.+tick*.055,1.6));
  rays*=noise2(vec2((ray.x-ray.y*.39)*6.+tick*.08,3.));
  float shafts=smoothstep(12.,35.,dist)*rays*rays;
  vec3 air=mix(vec3(.22,.45,.74),vec3(.055,.39,.39),jungle);
  vec3 veil=mix(vec3(.49,.79,1.),vec3(.17,.69,.56),jungle);
  return mix(c,air,fog*.94)+veil*.28*haze*smoothstep(12.,38.,dist)+veil*shafts*(.11+.36*jungle);
}
float grit(vec2 coords){return (hash(coords)-.5)*.014;}
// The landing camera travels farther back on portrait screens. Extend only
// the distant shore beyond the flight bounds to preserve the approach.
float shore(vec3 p){
  return smoothstep(23.,32.,p.z)*max(0.,cameraPosition.z-30.5);
}
`;

const skyFrag =
  common +
  `
varying vec3 viewRay;
float stars(vec2 q,float n,float limit){
  vec2 p=q*n,a=floor(p);
  vec2 d=fract(p)-.14-.72*vec2(hash(a),hash(a+32.61));
  float r=dot(d,d);
  return smoothstep(limit,1.,hash(a+7.9))*(exp(-r*980.)+.09*exp(-r*64.));
}
void main(){
  vec3 d=normalize(viewRay);
  bool water=d.y<0.;
  vec2 w=cameraPosition.xz+d.xz*(cameraPosition.y/max(.0001,abs(d.y)));
  float altitude=abs(d.y);
  d.y=altitude;
  if(water)d.y+=.084*(ripples(w)-.5);
  vec2 q=vec2(atan(d.x,-d.z),asin(clamp(d.y,0.,1.)));
  // Close the azimuth seam behind the landing path.
  q.x=mix(q.x,1.6*sin(q.x),smoothstep(1.1,3.10,abs(q.x)));
  vec3 c=mix(vec3(.006,.014,.058),vec3(.026,.014,.115),jungle);
  c+=mix(vec3(.195,.42,.70),vec3(.36,.26,.51),jungle)*exp(-max(0.,d.y)*4.4);
  c+=vec3(.71,.82,1.)*(stars(q,53.,.963)+stars(q+.31,128.,.965)*.66);
  float dust=fb(q*5.7+53.)*.6+fb(q*17.)*.4;
  c+=vec3(.064,.092,.187)*pow(dust,2.);
  if(jungle<.5){
    // Folded curtains of light use separate motion for their wisps.
    for(int i=0;i<3;i++){
      float f=float(i);
      float a=q.x+f*.81+tick*.024;
      float crease=.073*sin(4.4*a)+.031*sin(13.*a+tick*.08)+.11*sin(a*2.2);
      float y=q.y-.235-.13*f-crease;
      float x=a-.32*y;
      float filament=.37+.51*noise2(vec2(x*103.,f+tick*.29))+.18*noise2(vec2(x*427.,.27*tick));
      float drift=pow(noise2(vec2(x*4.7+f,tick*.082)),1.2);
      vec3 aurora=mix(vec3(.02,1.,.82),vec3(.30,.13,.85),smoothstep(-.03,.20,y));
      c+=aurora*filament*drift*(.92*exp(-abs(y-.03)*9.)*smoothstep(-.017,.029,y)+.25*exp(-abs(y)*27.));
    }
  }else{
    float veil=.33+.12*cos(q.x*3.)+dust*.14;
    c+=vec3(.59,.26,.40)*exp(-abs(q.y-veil)*5.)*dust*dust;
    c+=vec3(.11,.40,.45)*pow(dust,3.)*exp(-d.y);
  }
  vec3 moon=normalize(mix(vec3(-.57,.56,-1.),vec3(.11,.42,-1.),jungle));
  float r=length(d-moon)/mix(.065,.176,jungle);
  vec3 tint=mix(vec3(.66,.89,1.),vec3(1.,.62,.51),jungle);
  c+=tint*exp(-r*1.3)*.47;
  if(r<1.){
    vec3 n=(d-moon)/mix(.065,.176,jungle)-moon*sqrt(max(0.,1.-r*r));
    float lit=smoothstep(-.05,.22,dot(n,normalize(vec3(-1.,.58,-.58))));
    c=c*.47+tint*(lit*(.38+.58*fb(q*64.))+.54*pow(r,12.));
  }
  if(water){
    c*=.34;
    c+=mix(vec3(.02,.08,.16),vec3(.01,.12,.13),jungle)*(.36+ripples(w));
  }
  vec3 mist=mix(vec3(.26,.47,.69),vec3(.084,.32,.344),jungle);
  c=mix(c,mist,exp(-15.*altitude));
  gl_FragColor=vec4(c+grit(gl_FragCoord.xy),1.);
}
`;
const solidVert =
  common +
  `
attribute vec3 info;
uniform vec4 pivots;
varying vec3 pc,normalW,meta;
void main(){
  vec3 p=position;
  p.z+=shore(p);
  if(info.x>=10.){
    float sway=sin(tick*.72+p.x*.84+p.z)*.078+sin(tick*1.53+p.z*.6)*.031;
    p.x+=sway*info.z;
    p.y+=sway*.32*info.z;
  }
  meta=info;normalW=normal;
  if(info.x==8. || info.x==9.){
    vec2 base=mix(pivots.xy,pivots.zw,info.y);
    if(info.x==8.){
      float angle=tick*.52+act*2.3;
      mat2 twist=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
      p.xz=base+twist*(p.xz-base);
      normalW.xz=twist*normalW.xz;
      p.y+=.12*sin(tick*1.7+info.y*4.);
    }else if(info.y<.5){
      float bloom=(.08+.075*sin(tick*.71)+.71*act)*info.z*info.z;
      p.xz+=(p.xz-base)*bloom;
      p.y-=bloom*.72;
    }
  }
  if((info.x==2. || info.x==3.) && length(p.xy-vec2(0.,4.53))>5.18 && p.z<0.){
    float spin=.053*tick+act*1.28;
    p.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*(p.xy-vec2(0.,4.53))+vec2(0.,4.53);
    normalW.xy=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*normalW.xy;
  }
  if(mirror>.5){
    p.y=-p.y;
    vec2 w=waterPoint(p);
    p.y+=(ripples(w)-.5)*mix(.20,1.15,jungle)*min(1.,abs(p.y));
  }
  pc=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;
const solidFrag =
  common +
  `
varying vec3 pc,normalW,meta;
void main(){
  if((mirror>.5? -pc.y:pc.y)<-.003)discard;
  vec3 p=vec3(pc.x,abs(pc.y),pc.z);
  vec3 n=normalize(normalW);
  vec3 flatN=normalize(cross(dFdx(p),dFdy(p)));
  vec3 eye=normalize(cameraPosition-p),sun=normalize(vec3(-.66,.88,-.43));
  n*=sign(dot(n,flatN));n=normalize(mix(n,flatN,.38));
  if(mirror>.5)n=-n;
  float dif=dot(sun,n)*.5+.5;
  float rim=pow(max(.0,1.-abs(dot(n,eye))),3.);
  float k=meta.x,a=meta.y,b=meta.z;
  vec3 c=vec3(0.);
  vec3 ice=vec3(.035,.65,1.);
  if(k<.5){
    vec2 st=vec2(p.x+.38*p.z,p.y+.53*p.z);
    float crag=fb(st*vec2(1.37,.72));
    float rough=noise2(st*15.);
    float cover=smoothstep(.22,.67,n.y+.68*(crag-.55)+.16*(rough-.5)+.016*p.y);
    if(jungle<.5){
      c=mix(vec3(.024,.075,.16),vec3(.071,.27,.405),dif);
      c=mix(c,vec3(.57,.78,.96)*(.29+.78*dif),cover);
      c*=.47+.48*crag+.16*rough;
      c+=vec3(.42,.66,.96)*pow(dif,14.)*.64;
      c+=ice*.17*rim;
      float relief=fb(vec2(st.x*4.1,st.y*1.7)+crag*2.6);
      c*=.7+.53*relief;
      c+=vec3(.24,.37,.47)*smoothstep(.71,.90,relief+cover*.08);
    }else{
      c=mix(vec3(.008,.022,.074),vec3(.025,.197,.138),cover);
      c*=.42+dif*(.61+crag+rough*.83);
      c+=vec3(.085,.23,.18)*rim*cover;
    }
    c*=.28+.72*smoothstep(.0,1.6,p.y);
  }else if(k<1.5){
    float stria=fb(vec2(p.x+p.z*.72,p.y*.19)*4.);
    c=vec3(.021,.078,.192)+vec3(.124,.69,.86)*(dif*.48+rim*.32+stria*.25);
    c+=vec3(.51,.78,.95)*pow(dif,6.);
    c+=pow(stria,5.)*.65;
    float split=fb(vec2(p.x*6.+p.z*3.,p.y*2.));
    c*=.73+split*.54;
    c+=ice*(1.-smoothstep(.0,.024,abs(split-.42)))*.14;
    c*=.26+.74*smoothstep(.0,1.1,p.y);
  }else if(k<2.5){
    float edge=pow(max(0.,dot(reflect(-eye,n),sun)),26.);
    c=mix(vec3(.021,.042,.092),vec3(.29,.53,.76),a)*(.52+.5*dif)+edge*.84+vec3(.36,.68,1.)*rim*.72;
    c+=ice*pow(dif,12.)*.55;
  }else if(k<3.5){
    float wave=pow(.5+.5*cos(p.z*2.3-tick*3.8+a*9.),8.);
    c=mix(ice,vec3(.42,.88,1.),a)*(.7+.32*sin(5.*p.y+tick*2.1)+.55*act);
    c+=vec3(.47,.72,1.)*wave*(.35+.65*act);
  }else if(k<4.5){
    vec2 bark=vec2(atan(p.z,p.x)*6.+sin(p.y*1.26),p.y*.67+p.x+p.z);
    float g=fb(bark*2.13);
    c=mix(vec3(.016,.008,.056),vec3(.19,.085,.14),g)*(.35+dif);
    c+=vec3(.11,.53,.44)*rim*(.24+.71*g);
    c+=mix(vec3(.01,.26,.17),vec3(.42,.23,.034),act)*pow(g,2.)*smoothstep(1.,8.,p.y);
    c+=vec3(.01,.16,.15)*pow(max(0.,n.y),2.);
  }else if(k<5.5){
    c=mix(vec3(.095,1.3,.97),vec3(1.6,.97,.19),smoothstep(.0,.33,act*1.33-p.y*.073))*(.49+.42*sin(tick*.76-p.y*1.5+a*7.)+.33*act);
  }else if(k<9.5){
    vec3 accent=mix(vec3(.19,.77,1.),vec3(1.,.56,.12),a);
    if(jungle>.5)accent=mix(vec3(.99,.18,.45),vec3(.48,.33,1.),a);
    float gleam=pow(max(.0,dot(reflect(-eye,n),sun)),15.);
    if(k<6.5){
      // Brushed alloys alternate with bands of warm electrum.
      vec3 metal=mix(vec3(.18,.29,.47),vec3(.85,.47,.14),a);
      if(jungle>.5)metal=mix(vec3(.12,.075,.09),vec3(.91,.54,.18),a);
      c=metal*(.16+dif*.85+.22*noise2(p.xy*36.))+rim*.33+gleam*.74;
    }else if(k<7.5){
      c=accent*(1.03+.23*sin(tick*2.-p.y*4.)+.31*act)+.12;
    }else if(k<8.5){
      vec2 uv=vec2(p.x+p.z*.46,p.y);
      float lattice=fb(uv*vec2(5.,2.)+vec2(.0,tick*.57));
      float pulse=pow(.5+.5*cos(b*17.+lattice*5.+tick*2.),3.);
      c=accent*(.31+.76*lattice+.82*pulse+.6*rim)+.78*pow(rim,2.)+gleam*.61;
    }else{
      float silk=.5+.5*cos(b*3.14159);
      float veins=fb(vec2((p.x+p.z*.54)*8.,p.y*.93));
      float edge=smoothstep(.62,.89,veins);
      c=accent*(.12+dif*.28+rim*.47+silk*.25+veins*.35)+.27*rim;
      c+=vec3(.93,.56,.25)*edge*(.31+.49*silk);
      c+=accent*pow(.5+.5*sin(tick*2.7-b*18.+veins*.84),8.)*.19;
    }
  }else if(k<10.5){
    c=mix(vec3(.008,.043,.053),vec3(.014,.38,.235),a)*(.54+.62*dif);
    c+=vec3(.048,.43,.30)*b*b*(.21+dif);
    c+=vec3(.18,.57,.25)*smoothstep(.82,1.18,a)*(.23+dif*.5);
    c*=.84+.16*sin(b*81.+p.x*4.);
    c+=vec3(.18,.48,.61)*rim*.55;
  }else if(k<11.5){
    float glimmer=sin(p.x*2.+p.y*2.6+tick);
    vec3 hue=mix(vec3(.08,.68,.63),vec3(.44,.96,.51),a);
    c=hue*(.24+.64*dif)*(.46+.76*b);
    c+=vec3(.05,.43,.54)*rim*dif;
    c+=vec3(.04,.39,.48)*pow(b,6.)*smoothstep(.63,.98,a);
    c+=vec3(1.,.4,.14)*act*b*max(.0,glimmer);
  }else if(k<12.5){
    c=mix(vec3(.57,.06,.41),vec3(1.,.73,.55),a)*(.36+.86*b);
    c+=rim*vec3(.56,.24,.45);
  }else{
    c=mix(vec3(.047,.37,.28),vec3(.49,.99,.69),b)*(.36+.62*a);
    c+=vec3(.81,.52,.12)*act*b;
  }
  gl_FragColor=vec4(lake(fog(c,pc),pc)+grit(gl_FragCoord.xy),1.);
}
`;

const vortexFrag =
  common +
  `
varying vec2 st;
void main(){
  if(st.y < -1.103)discard; vec2 p=st;
  float r=length(p);
  vec2 dir=p/max(.001,r);
  float angle=atan(p.y,p.x);
  float radialWave=r+.026*sin(angle*9.+tick*1.8)+.013*sin(angle*17.-tick*.85);
  float t=3.3*radialWave-.32*tick-act*2.;
  vec2 spiral=mat2(cos(t),sin(t),-sin(t),cos(t))*dir;
  float plasma=fb(5.*spiral+vec2(tick*.17,r*18.-tick*.42));
  float cloud=fb(2.*spiral+vec2(plasma*1.5,r*6.-tick*.31));
  float edge=abs(1.-r);
  float filament=abs(radialWave+plasma*.082-1.01);
  vec3 blue=vec3(.06,.54,1.);
  vec3 c=blue*(.27*exp(-edge*2.48)+.74*exp(-edge*19.)+.45*exp(-edge*42.));
  c+=vec3(.31,.87,1.)*exp(-90.*filament);
  c+=vec3(.73,.95,1.)*exp(-225.*edge)*2.;
  c+=blue*plasma*(.38+.32*sin(angle*34.+r*3.+tick))*exp(-edge*6.);
  c+=vec3(.17,.45,.95)*exp(-abs(p.y)*173.-abs(r-1.)*1.84);
  c+=vec3(.35,.79,1.)*(.9*exp(-abs(p.x)*54.)+.14*exp(-abs(p.x)*7.))*exp(-abs(p.y)*1.36);
  float portal=1.-smoothstep(.86,1.01,r);
  float well=abs(r-.33*act);
  vec3 core=mix(vec3(.027,.14,.47),vec3(.41,.19,.95),cloud);
  core*=pow(cloud,2.3)*4.7+.63*plasma;
  core+=vec3(.39,.68,1.)*exp(-well*24.)*1.26;
  core+=vec3(.6,.89,1.)*exp(-r*12.)*(1.-act);
  core*=smoothstep(.19*act,.23*act+.03,r);
  float reveal=portal*smoothstep(.008,.93,act);
  c+=portal*vec3(.22,.41,.88)*pow(cloud,3.)*(1.-act);
  c=mix(c,core+c*.43,reveal);
  float alpha=clamp(max(reveal,max(c.r,max(c.g,c.b))),0.,1.)*smoothstep(.0,.26,2.02-r);
  alpha=max(alpha,portal*(.32+.14*cloud));
  if(mirror>.5){c*=.61;alpha*=.87;}
  // Ease through the plane as the pilot travels through the gate.
  gl_FragColor=vec4(c/max(.001,alpha),alpha*smoothstep(.62,1.8,abs(cameraPosition.z)));
}
`;
function frost(g, lights, rnd) {
  const P = (a, r, z) => v(r * cos(a), 4.53 + r * sin(a), z);
  function arc(a, b, r, w, z, thick, k, tone, n = 4) {
    const start = g.data.length / 3;
    for (let j = 0; j <= n; j++) {
      const t = a + ((b - a) * j) / n;
      for (const [dr, dz] of [
        [0, 0],
        [w, 0],
        [w, -thick],
        [0, -thick],
      ])
        g.put(P(t, r + dr, z + dz), k, tone);
      let h = start + 4 * j;
      if (j)
        for (let i = 0; i < 4; i++) {
          let a = h + i,
            b = h + ((i + 1) % 4);
          g.quad(a - 4, a, b, b - 4);
        }
    }
    if (n < 48) {
      g.quad(start, start + 1, start + 2, start + 3);
      let h = start + n * 4;
      g.quad(h + 3, h + 2, h + 1, h);
    }
  }
  arc(0, TAU, 4.12, 0.56, 0.06, 0.56, 2, 0.13, 112);
  arc(0, TAU, 4.1, 0.063, 0.35, 0.38, 3, 1, 112);
  arc(0, TAU, 4.49, 0.056, 0.14, 0.23, 3, 0, 112);
  arc(0, TAU, 4.92, 0.047, -0.15, 0.11, 2, 0.94, 112);
  for (let i = 0; i < 48; i++) {
    const a = (TAU * i) / 48,
      u = TAU / 48;
    arc(
      a + 0.003,
      a + u - 0.003,
      4.18,
      0.24,
      0.28,
      0.33,
      2,
      0.12 + rnd() * 0.34,
    );
    arc(
      a + 0.007,
      a + u - 0.007,
      4.61,
      0.24,
      0.22,
      0.52,
      2,
      0.26 + rnd() * 0.42,
    );
    if (i % 4 === 0) {
      arc(a - 0.04, a + 0.04, 4.35, 0.77, 0.46, 0.91, 2, 0.2);
      arc(a - 0.02, a + 0.02, 4.44, 0.53, 0.48, 0.14, 3, 0.86);
    }
    for (let j = 0; j < 3; j++)
      arc(
        a + 0.043 * j,
        a + 0.043 * j + 0.009,
        4.24,
        0.104,
        0.31,
        0.05,
        3,
        rnd(),
        1,
      );
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    const r = 5.23 + rnd() * 0.09;
    arc(a - 0.126, a + 0.126, r, 0.087 + rnd() * 0.08, -0.23, 0.22, 2, 0.6, 6);
    arc(a - 0.095, a + 0.054, r + 0.028, 0.012, -0.216, 0.08, 3, 0.86, 5);
  }
  for (let i = 0; i < 105; i++) {
    const a = TAU * rnd();
    lights.put(P(a, 3.7 + rnd() * 0.57, 0.51), 2, rnd(), rnd());
  }
  [1, -1].forEach((s) => {
    for (let j = 0; j < 3; j++) {
      const c = at(s > 0 ? 0.32 : PI - 0.32, 5.7 + j * 0.8, 0);
      const h = [5, 3.2, 1.83][j];
      const apex = c.clone().add(v(-s * 0.46, h, 0));
      g.tube([c, apex], (t) => 0.4 - t * 0.245, 2, 5, 0.38);
      g.tube(
        [c, apex].map((q) => q.clone().add(v(0, 0, 0.35))),
        0.045,
        3,
        4,
        0.83,
      );
      g.tube(
        [apex, apex.clone().add(v(0, 0.68, 0))],
        (t) => 0.175 * (1 - t * 0.96),
        1,
        6,
      );
      lights.put(apex, 2, 1, 0.9);
    }
    for (let j = 0; j < 5; j++) {
      const path = [];
      for (let i = 0; i <= 54; i++) {
        const t = i / 54;
        path.push(
          v(
            (j * 0.33 + 3.28 * sin(t * 5 + j * 0.37) + t * (j * 4 - 6)) * s,
            0.042 + 0.012 * j + t * t * 0.15,
            1 + t * 42,
          ),
        );
      }
      g.tube(path, 0.032, 3, 4, j * 0.12);
      for (let i = 0; i < 50; i++)
        lights.put(
          path[1 + Math.floor(rnd() * 29)].clone().add(v(0, 0.61 * rnd(), 0)),
          2,
          rnd(),
          rnd(),
        );
    }
  });
  for (let i = 0; i < 480; i++) {
    const a = TAU * rnd(),
      r = 8 + pow(rnd(), 2) * 28;
    const p = at(a, r, 0);
    if (p.z > 0 && abs(p.x) < 5.4 + p.z * 0.51) continue;
    p.y = -0.11;
    const h = 0.3 + pow(rnd(), 2) * 5.4;
    const to = v((rnd() - 0.5) * h * 0.71, h, (rnd() - 0.5) * h * 0.31);
    // Keep the low-altitude flight corridor clear of the glacier field.
    if (p.z > -13 && abs(p.x) < 17.6) {
      if (p.z < 0 && abs(p.x) < -p.z) p.z = min(-14, p.z - 7);
      else p.x = Math.sign(p.x) * max(17.3, abs(p.x) + 10);
    }
    const foot = p.clone().addScaledVector(to, 0.72);
    g.tube(
      [p, foot, p.clone().add(to)],
      (t) => h * (0.169 - 0.037 * t) * (t > 0.96 ? 0.05 : 1),
      1,
      5,
    );
  }
  for (let j = 0; j < 1400; j++) {
    lights.put(
      v(rnd() * 44 - 22, rnd() * 15, rnd() * 34 - 13),
      4,
      rnd(),
      rnd(),
    );
  }
}

function echo(g, lights, rnd) {
  const curve = (path, n = 14) => new T.CatmullRomCurve3(path).getPoints(n);
  const branch = (path, width, n = 12) =>
    g.tube(
      curve(path, economy ? Math.max(5, Math.round(n * 0.7)) : n),
      (t) => width * (1 - t * 0.91),
      4,
      economy ? 6 : 8,
    );
  function spray(origin, scale, n, k) {
    if (economy) n = Math.ceil(n * 0.48);
    for (let i = 0; i < n; i++) {
      const a = TAU * rnd(),
        r = scale * sqrt(rnd());
      const q = origin
        .clone()
        .add(
          at(
            a,
            r,
            (1 - r / scale) * scale * 0.64 + scale * 0.42 * (rnd() - 0.45),
          ),
        );
      const s = scale * (0.27 + 0.46 * rnd());
      g.leaf(
        q,
        a + (0.5 - rnd()) * 1.8,
        s,
        s * 0.35,
        s * (rnd() - 0.5) * 1.28,
        k,
        rnd(),
        s * 0.37,
      );
    }
  }
  for (let j = 0; j < 15; j++) {
    const a = (TAU * j) / 15;
    const points = [];
    for (let i = 0; i <= 25; i++) {
      const t = i / 25,
        height = -0.11 + t * 9.48;
      const r =
        0.57 + pow(1 - t, 11) * (3.6 + 1.6 * sin(j * 483)) + t ** 3 * 3.24;
      const q = at(a + 2.63 * t + 0.26 * sin(t * 7.3), r, height);
      q.x += 0.56 * sin(t * 6) + 0.18 * t;
      q.z += 0.46 * sin(t * 5.7);
      points.push(q);
    }
    g.tube(points, (t) => 0.19 + 0.45 * pow(1 - t, 0.8), 4, 9);
    // Project each luminous sap strand onto the tube. This follows the
    // changing tangent from the horizontal roots into the vertical trunk.
    const vein = points.map((p, i) => {
      const t = i / 25;
      const tangent = points[min(i + 1, 25)]
        .clone()
        .sub(points[max(0, i - 1)])
        .normalize();
      const normal = at(a + 2.63 * t + 0.26 * sin(t * 7.3), 1, 0);
      normal.addScaledVector(tangent, -normal.dot(tangent)).normalize();
      return p.clone().addScaledVector(normal, 0.21 + 0.45 * pow(1 - t, 0.8));
    });
    g.tube(vein, 0.04, 5, 5, rnd());
    for (let i = 0; i < 25; i += 3)
      lights.put(vein[i], 1, 0.3 + sin(i) * 0.12, j / 15);
  }
  for (let i = 0; i < 44; i++) {
    const a = i * 2.399;
    const length = 2.15 + Math.sqrt(rnd()) * 4.35;
    const y = 11.8 - length * 0.73 + 1.74 * rnd();
    const root = at(a, 0.42, 3.6 + rnd() * 2.48),
      end = at(a, length, y);
    branch(
      [
        root,
        at(a - 0.25, 1.88, y - 1.65),
        at(a + 0.14, length * 0.78, y - 0.88),
        end,
      ],
      0.25 + rnd() * 0.13,
    );
    for (let j = 0; j < 3; j++) {
      const offset = a + (j - 1) * 0.36;
      const tip = at(
        offset,
        length * (0.81 + 0.33 * rnd()),
        y + 0.15 + rnd() * 0.72,
      );
      branch(
        [
          at(a + 0.14, length * 0.78, y - 0.88),
          end.clone().lerp(tip, 0.55),
          tip,
        ],
        0.115,
        6,
      );
      spray(tip, 0.91 + 0.47 * rnd(), 63, 11);
      if (rnd() < 0.76) {
        const along = at(a, 0.64, 0).add(tip);
        const h = 0.81 + pow(rnd(), 2) * 4.6;
        const vine = [];
        for (let m = 0; m <= 10; m++) {
          const pt = along
            .clone()
            .add(
              v(0.16 * sin(m * 0.52 + i), (-h * m) / 10, 0.08 * cos(m * 0.62)),
            );
          vine.push(pt);
          if (m > 0) {
            g.leaf(pt, a + PI * (m % 2), 0.23, 0.059, -0.28, 13, rnd(), 0.05);
            if (rnd() < 0.19) lights.put(pt, 1, rnd(), rnd());
          }
        }
        g.tube(vine, 0.017, 13, 4, rnd());
        lights.put(vine[10], 1, 1, rnd());
      }
    }
  }
  for (let i = 0; i < 19; i++) {
    const a = i * 2.399,
      r = 2.8 * rnd();
    spray(at(a, r, 11.5 - r * 0.27 + rnd() * 0.74), 1.36, 79, 11);
  }
  for (let i = 0; i < 54; i++) {
    const a = i * 2.399,
      r = 11 + rnd() * 25;
    const p = at(a, r, 0);
    if (p.z > 0 && abs(p.x) < 13 + p.z * 0.88) continue;
    const h = 7 + rnd() * 22;
    const radius = p.z > -14 && abs(p.x) < 17 ? max(23, r) : r;
    p.copy(at(a, radius, 0));
    const top = at(a + 0.1, radius, h);
    g.tube(
      [p, at(a - 0.08, radius, h * 0.32), at(a, radius, h * 0.72), top],
      (t) => 1.22 * (1 - t * 0.8),
      4,
      7,
    );
    for (let j = 0; j < 4; j++) {
      const arm = top.clone().add(at(j * 1.58, 4, rnd() * 5 - 3));
      branch([at(a, radius, h * 0.72), arm], 0.48, 4);
      spray(arm, 3.5, 25, 10);
    }
  }
  for (let i = 0; i < 330; i++) {
    const a = rnd() * TAU;
    const r = 2.4 + rnd() ** 1.7 * 19;
    const pos = at(a, r, 0.016);
    if (pos.z > 5 && abs(pos.x + 0.31 * pos.z) < 3) continue;
    const s = 0.15 + 0.71 * rnd();
    if (abs(abs(pos.x) - 10.6) < 3 && abs(pos.z - 3.4) < 3.5) pos.z -= 8;
    if (r > 7 && abs(pos.x) > 5.3) {
      for (let j = 0; j < 11; j++) {
        const l = (0.65 + rnd() * 2.9) * s;
        g.leaf(
          pos,
          j * 2.39,
          l * 0.78,
          l * 0.092,
          l * (0.3 + rnd() * 0.63),
          10,
          rnd(),
          l * 0.27,
        );
      }
    } else {
      let tone = rnd();
      const idx = g.put(pos, 10, tone);
      for (let h = 0; h < 13; h++) {
        const rim = pos
          .clone()
          .add(
            at(
              (6.02 * h) / 12 + i,
              s * (0.81 + 0.07 * cos(h * 7)),
              0.023 + 0.028 * sin(h * 1.4),
            ),
          );
        const outer = g.put(rim, 10, tone, 0.21);
        if (h) g.ids.push(idx, outer - 1, outer);
      }
    }
    if (rnd() < 0.28) {
      const base = pos.clone().add(v(0, s * 0.21, 0));
      for (let j = 0; j < 13; j++) {
        const l = s * (0.6 - 0.027 * j);
        g.leaf(
          base,
          j * 2.39,
          l,
          l * 0.35,
          s * (0.17 + 0.027 * j),
          12,
          j / 13,
          s * 0.05,
        );
      }
      lights.put(base.clone().add(v(0, 0.3 * s, 0)), 3, rnd(), rnd());
    }
  }
  for (let j = 0; j < 1100; j++)
    lights.put(
      at(TAU * rnd(), 1.5 + 14 * rnd(), 0.3 + pow(rnd(), 2) * 13),
      0,
      rnd(),
      rnd(),
    );
  // The fine leaves above the crown catch the first light from the moon.
  for (let j = 0; j < 95; j++) {
    const r = 6.35 * sqrt(rnd()),
      a = j * 2.39;
    const bud = at(a, r, 12.08 - r * r * 0.071 + 0.38 * sin(a * 14));
    spray(bud, 0.55 + rnd() * 0.55, 38, 11);
    lights.put(bud, 1, rnd() * 0.62, rnd());
  }
}

function cliffs(g, jungle, rnd) {
  const levels = Array.from({ length: 90 }, () => rnd() - 0.5);
  function ridge(f) {
    let i = Math.floor(f),
      a = smooth(f - i);
    return levels[i % 90] * (1 - a) + a * levels[(i + 1) % 90];
  }
  const seam = [];
  g.grid(246, 49, (s, t, i, j) => {
    const a = TAU * s;
    const r = 12 + 11 * sin(3 * a) ** 2 + 61 * t;
    const h = 2.6 + ridge(8 * s) * 4 + ridge(17 * s) * 3 + ridge(41 * s) * 1.8;
    const p = at(a, r, 0);
    let m =
      1 - smooth(p.z / 9) * (1 - smooth((abs(p.x) - 6 - p.z * 0.58) / 10));
    // The back ridgeline encloses the basin when looking away from the landmark.
    m = max(m, smooth((p.z - 33) / 10));
    m *= smooth(max(abs(p.x) - 15.5, -p.z - 12, p.z - 32) / 5.2);
    if (!jungle) m *= 0.74 + 0.26 * smooth(abs(p.x + 9) / 17);
    const base = pow(clamp(t * 4), 0.72);
    const rise =
      base *
      (h +
        1.3 * sin(t * 14 + a * 3) +
        0.77 * cos(a * 19 + t * 11) +
        rnd() * 0.64);
    p.y =
      -0.24 +
      m * max(0, rise * (jungle ? 3.05 : 4.7) + 0.65 * sin(a * 33 + t * 26));
    if (i === 0) seam[j] = p;
    return g.put(i === 246 ? seam[j] : p, 0);
  });
}

const fliesVert =
  common +
  `
attribute vec3 info;
varying vec3 tint;
varying float gain;
uniform float screen;
void main(){
  vec3 p=position;
  p.z+=shore(p);
  float a=info.y,b=info.z;
  float t=tick*(.37+.18*a)+b*tau;
  float scale=1.;
  gain=1.;
  if(info.x<.5){
    p+=vec3(cos(t+position.x),.42*sin(t*1.7),sin(t*1.24));
    float angle=2.7*a+b*12.566+tick*.95;
    float dist=2.+a*3.;
    p=mix(p,vec3(cos(angle)*dist,b*11.+.8+.4*sin(t*2.),sin(angle)*dist),act);
    tint=mix(vec3(.15,1.,.68),vec3(1.,.75,.21),act*.64+a*.36);
    gain=(.35+.65*pow(.5+.5*sin(t*4.),2.))*(1.+act*.75);
    scale=.55+1.17*a;
  }else if(info.x<1.5){
    p.x+=sin(tick*.72+p.x*.84+p.z)*.078;
    tint=mix(vec3(.22,1.,.91),vec3(1.,.86,.27),act);
    scale=1.+a*2.; gain=1.+.41*sin(t*4.);
  }else if(info.x<2.5){
    p.y+=.3*sin(t*3.)*act;
    tint=vec3(.19,.63,1.);
    scale=.6+1.8*a;gain=.43+act*.63;
  }else if(info.x<3.5){
    tint=vec3(1.,.28,.51);scale=2.3+a*1.8;gain=.59+.27*sin(t*2.2);
  }else if(info.x>5.5){
    tint=mix(vec3(.39,.81,1.),vec3(1.,.74,.34),a);
    if(jungle>.5)tint=mix(vec3(1.,.46,.7),vec3(.67,.42,1.),a);
    float h=fract(tick*.14+b);
    p.y+=3.91*h;
    p.x+=.13*sin(5.*h+b*tau);
    p.z+=.13*cos(5.*h+b*tau);
    gain=.74*sin(h*3.14159);
    scale=.31+.43*fract(b*17.);
  }else if(info.x>4.5){
    tint=mix(vec3(.23,.69,1.),vec3(1.,.57,.14),a);
    if(jungle>.5)tint=mix(vec3(1.,.18,.39),vec3(.54,.29,1.),a);
    scale=1.3+b*5.3;
    gain=(.64+.21*sin(tick*2.+b*5.))*.85;
  }else{
    float fall=mod(p.y-tick*(.43+a*.27),15.);
    p.x+=sin(t)*.35+1.21*cos(t*.36);
    p.z+=.74*sin(t*.43);
    p.y=fall;
    gain=(.41+.46*b)*smoothstep(.0,2.,fall)*smoothstep(.0,2.,15.-fall);
    gain*=smoothstep(1.5,5.,distance(p,cameraPosition));
    tint=vec3(.64,.87,1.);
    scale=.21+.31*a;
  }
  if(mirror>.5){p.y=-p.y;gain*=.36;}
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  gl_PointSize=clamp(scale*screen/max(1.,gl_Position.w),1.,123.);
}
`;
const fliesFrag = `
varying vec3 tint;
varying float gain;
void main(){
  vec2 q=gl_PointCoord.xy-.5;
  float r=dot(q,q);
  vec3 c=(tint*(.27*exp(-22.*r)+.73*exp(-210.*r))+.68*exp(-925.*r))*gain;
  gl_FragColor=vec4(c,1.);
}
`;
export function wild(index) {
  const grove = index === 4;
  let state = 84673;
  function rnd() {
    state = (Math.imul(1664525, state) + 1013904223) | 0;
    return (state >>> 0) / 4294967296;
  }
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(48, 1, 0.07, 750);
  const g = new Batch(),
    lights = new Batch();
  cliffs(g, grove, rnd);
  if (grove) echo(g, lights, rnd);
  else frost(g, lights, rnd);
  const flight = buildFlight(g, lights, grove, rnd, camera);
  const [, left, right] = flight.sites;
  const uniform = {
    pivots: {
      value: new T.Vector4(left.at[0], left.at[2], right.at[0], right.at[2]),
    },
    jungle: { value: grove ? 1 : 0 },
    tick: { value: 0 },
    act: { value: 0 },
    screen: { value: 385 },
  };
  function shader(vertexShader, fragmentShader, reflection = false, opts = {}) {
    return new T.ShaderMaterial({
      uniforms: { ...uniform, mirror: { value: reflection ? 1 : 0 } },
      vertexShader,
      fragmentShader,
      toneMapped: false,
      side: T.DoubleSide,
      ...opts,
    });
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(440, 28, 14),
    shader(
      `
    varying vec3 viewRay;
    void main(){
      viewRay=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
    }
  `,
      skyFrag,
      false,
      { depthWrite: false, side: T.BackSide },
    ),
  );
  // Pre-fill depth with the terrain to skip work on occluded sky fragments.
  sky.renderOrder = 100;
  sky.frustumCulled = false;
  scene.add(sky);
  const solid = g.geometry(),
    fireflies = lights.geometry();
  const buffer = new T.Vector2();
  scene.onBeforeRender = (renderer) => {
    // Keep screen-space halos consistent through dynamic resolution changes.
    renderer.getDrawingBufferSize(buffer);
    const focalScale =
      camera.projectionMatrix.elements[5] * Math.tan((Math.PI * 24) / 180);
    uniform.screen.value =
      buffer.y * (camera.aspect <= 1.1 ? 0.52 : 0.396) * focalScale;
  };
  for (const mirror of [false, true]) {
    const mesh = new T.Mesh(solid, shader(solidVert, solidFrag, mirror));
    const pts = new T.Points(
      fireflies,
      shader(fliesVert, fliesFrag, mirror, {
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    mesh.frustumCulled = pts.frustumCulled = false;
    pts.renderOrder = 7;
    scene.add(mesh, pts);
    if (!grove) {
      const aura = new T.Mesh(
        new T.PlaneGeometry(16.42, 16.42),
        shader(
          `
        varying vec2 st;
        uniform float mirror;
        void main(){
          st=4.*uv-2.;
          if(mirror>.5)st.y=-st.y;
          vec3 local=position;
          local.z=cameraPosition.z<0.? -1.02:0.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
        }
      `,
          vortexFrag,
          mirror,
          {
            transparent: true,
            depthWrite: false,
            side: T.DoubleSide,
            forceSinglePass: true,
          },
        ),
      );
      aura.position.set(0, mirror ? -4.53 : 4.53, 0.51);
      aura.renderOrder = 5;
      scene.add(aura);
    }
  }
  function update({ progress, time, aspect, px = 0, py = 0, action = 0 }) {
    uniform.tick.value = time;
    uniform.act.value = action;
    const p = clamp(progress);
    const t = (1 - p) * (1 - p);
    const portrait = aspect <= 1.1;
    const dist =
      (grove ? 24.5 : 19.35) * (portrait ? max(1.06, 0.807 / aspect) : 1);
    const angle =
      (grove ? -0.306 : 0.244) + (grove ? 1.07 : -0.91) * t + 0.115 * px;
    const height = (grove ? 2.12 : 1.63) + 56 * t + 0.82 * py;
    camera.position.set(
      (dist + 23 * t) * sin(angle),
      height,
      (dist + 23 * t) * cos(angle),
    );
    camera.lookAt(0, (grove ? 6.06 : 4.16) + t * 1.9, 0);
    // Shift the frustum to reserve space for the project copy while keeping
    // the lens pointed at the landmark on a curved descent.
    const offset = portrait ? 0 : -0.15 * (1 - t);
    camera.setViewOffset(
      aspect * 1000,
      1000,
      offset * aspect * 1000,
      portrait ? 110 * (1 - t) : 0,
      aspect * 1000,
      1000,
    );
    camera.updateMatrixWorld();
  }
  return { scene, camera, update, flight };
}

// All coordinates used for navigation come from the same landmarks as the
// geometry. Flight is confined to the open basin between distant ridges.
function buildFlight(g, lights, grove, rnd, camera) {
  const sites = grove
    ? [
        {
          name: "Echo Tree",
          at: [0, 5.7, 0],
          radius: 5.6,
          view: [-4.6, 4.8, 17.75],
        },
        {
          name: "Memory Bloom",
          at: [-10.5, 3.4, 3.8],
          radius: 3.06,
          view: [-10.42, 3.75, 12.65],
        },
        {
          name: "Voice Shrine",
          at: [10.5, 3.6, 3.4],
          radius: 3.1,
          view: [7.6, 3.2, 13.5],
        },
      ]
    : [
        {
          name: "Frost Gate",
          at: [0, 4.52, 0],
          radius: 5.1,
          view: [2.3, 3.5, 14.7],
        },
        {
          name: "Relay Spire",
          at: [-9.55, 3.8, 3.1],
          radius: 2.95,
          view: [-8.98, 4.1, 13.5],
        },
        {
          name: "Prism Vault",
          at: [9.55, 3.35, 3.1],
          radius: 2.83,
          view: [9.12, 3.8, 12.6],
        },
      ];
  const blocks = grove
    ? [
        [0, 0, 4.4, 0, 1.84],
        [0, 0, 2.65, 1.84, 5.25],
        [0, 0, 7.55, 5.25, 13.7],
      ]
    : [
        [0, 0, 1.2, 0, 1.06],
        [0, 0, 1.2, 8.02, 10.2],
      ];
  if (!grove) {
    // Thin cylinders follow the frame, leaving the passage itself traversable.
    for (const side of [-1, 1]) {
      blocks.push(
        [side * 4.45, 0, 1.25, 0, 9.5],
        [side * 2.25, 0, 1.35, 0, 1.8],
        [side * 2.25, 0, 1.35, 7.1, 9.7],
        [side * 5.37, 1.88, 0.94, 0, 5.92],
        [side * 6.62, 2.2, 0.91, 0, 4.08],
      );
    }
  }
  for (const [i, site] of sites.entries()) {
    if (!i) continue;
    const [x, y, z] = site.at;
    blocks.push([x, z, grove ? 3 : 2.72, 0, grove ? 7.55 : 8.25]);
    sanctuary(g, lights, grove, v(x, 0, z), i - 1, y);
  }
  horizon(g, lights, grove, rnd);
  return {
    start: grove ? [0, 4.45, 26.75] : [0, 4.3, 24.7],
    look: grove ? [0, 5.3, 0] : [0, 4.34, 0],
    min: [-14.3, grove ? 1.5 : 0.93, -10.8],
    max: [14.3, grove ? 17.5 : 14.5, 30.4],
    speed: grove ? 7 : 6.6,
    sites,
    blocks,
    sync() {
      camera.updateMatrixWorld();
    },
  };
}

function sanctuary(g, lights, grove, origin, variant, center) {
  const pos = (angle, r, y) => origin.clone().add(at(angle, r, y));
  const point = (p, r = 0.5) => lights.put(p, 5, variant, r);
  const profile = (rings, k, tone, n = 12, angle = 0) => {
    g.grid(n, rings.length - 1, (s, t, i, j) => {
      const [r, h, twist = 0] = rings[j];
      return g.put(pos(TAU * s + twist + angle, r, h), k, tone, t);
    });
  };
  const ring = (radius, y, width, k, tone, n = 24, incline = 0, angle = 0) => {
    const path = Array.from({ length: n + 1 }, (_, i) => {
      const a = (TAU * i) / n;
      const q = at(a, radius, 0)
        .applyAxisAngle(v(1, 0, 0), incline)
        .applyAxisAngle(v(0, 1, 0), angle);
      return q.add(origin).add(v(0, y, 0));
    });
    g.tube(path, width, k, 4, tone);
  };
  for (let i = 0; i < 100; i++) {
    const a = (TAU * i) / 100;
    lights.put(
      pos(a, 1.91 + 0.19 * sin(i * 4.43), 0.89),
      6,
      variant,
      (i * 0.618) % 1,
    );
  }
  // Stepped plinth with polished risers and luminous seams.
  const sides = grove ? 16 : 8;
  profile(
    [
      [2.46, -0.2],
      [2.46, 0.18],
      [2.33, 0.27],
      [2.04, 0.28],
      [2.04, 0.49],
      [1.79, 0.56],
      [1.79, 0.74],
      [0.001, 0.75],
    ],
    6,
    0.24,
    sides,
  );
  profile(
    [
      [2.48, 0.125],
      [2.48, 0.18],
    ],
    7,
    variant,
    sides,
  );
  profile(
    [
      [2.07, 0.31],
      [2.07, 0.41],
    ],
    6,
    0.91,
    sides,
  );
  profile(
    [
      [1.8, 0.56],
      [1.8, 0.62],
    ],
    7,
    variant,
    sides,
  );
  // A floating faceted crystal or a pulsing seed inside the structure.
  if (!grove) {
    profile(
      [
        [0.02, center - 1.53],
        [0.72, center - 0.44, 0.2],
        [0.72, center + 0.47, 0.43],
        [0.02, center + 1.63, 0.63],
      ],
      8,
      variant,
      6,
    );
  } else {
    profile(
      [
        [0.02, center - 1.25],
        [0.68, center - 0.83],
        [0.81, center - 0.15],
        [0.64, center + 0.39],
        [0.04, center + 1.28],
      ],
      8,
      variant,
    );
  }
  for (let j = 0; j < 8; j++)
    point(pos((j * TAU) / 8, 0.82, center + 0.39 * sin(2 * j)), 0.92);
  if (!grove) {
    // Spire has a tall tapering crown, the vault is enclosed by a low dome
    // and an inclined pair of orbital rails.
    const roof = variant ? 5.22 : 5.83;
    for (let j = 0; j < 6; j++) {
      const a = (j * TAU) / 6;
      const path = [
        pos(a, 2.15, 0.33),
        pos(a, 1.87, 1.15),
        pos(a, 1.53, 2.17),
        pos(a, 1.55, roof - 0.62),
        pos(a, 1.89, roof),
      ];
      g.tube(path, (t) => 0.29 - 0.143 * t, 2, 6, 0.52);
      g.tube(
        path.map((p, i) => p.clone().add(at(a, 0.276 - 0.029 * i, 0.01))),
        0.049,
        7,
        4,
        variant,
      );
      const spikes = [
        pos(a, 1.91, roof - 0.6),
        pos(a, 1.67, roof + 0.19),
        pos(a, variant ? 0.28 : 0.69, roof + (variant ? 1.11 : 1.64)),
      ];
      g.tube(spikes, (t) => 0.24 - 0.21 * t, 1, 6);
      g.tube([spikes[1], spikes[2]], 0.034, 7, 4, variant);
      point(spikes[1]);
      for (let w = 0; w < 4; w++) {
        const h = 1.17 + 0.19 * w;
        g.tube(
          [
            pos(a - 0.09, 2.07 - w * 0.066, h),
            pos(a + 0.09, 2.07 - w * 0.066, h),
          ],
          0.052,
          6,
          4,
          0.94,
        );
      }
    }
    // Faceted eaves, a fine encoding band and short antennae.
    for (let j = 0; j < 36; j++) {
      const a = (j * TAU) / 36;
      const foot = pos(a, 1.98, roof - 0.29);
      g.tube(
        [foot, pos(a, 1.98, roof + 0.18 * (j % 3 === 0 ? 1 : 0.25))],
        0.034,
        6,
        4,
        0.91,
      );
      if (j % 3 === 0) {
        point(foot, 0.29);
        g.tube(
          [
            pos(a, 1.92, roof + 0.12),
            pos(a, 1.56, roof + 0.42),
            pos(a, 1.28, roof + 0.42),
          ],
          0.041,
          7,
          4,
          variant,
        );
      }
    }
    for (let j = 0; j < 32; j++) {
      const a = (j * TAU) / 32;
      g.tube(
        [pos(a, 1.74, 0.78), pos(a, 1.31, 0.78)],
        j % 4 ? 0.017 : 0.04,
        7,
        4,
        variant,
      );
    }
    profile(
      [
        [1.6, roof - 0.25],
        [1.98, roof - 0.17],
        [1.98, roof + 0.09],
        [1.58, roof + 0.11],
        [1.32, roof + 0.38],
        [0.001, roof + 0.38],
      ],
      2,
      0.47,
    );
    profile(
      [
        [2.01, roof - 0.13],
        [2.01, roof - 0.05],
      ],
      7,
      variant,
    );
    profile(
      [
        [1.24, 0.72],
        [1.32, 0.89],
        [0.82, 1.22],
        [0.26, 1.35],
        [0.001, 1.4],
      ],
      2,
      0.66,
    );
    ring(1.23, 1.01, 0.058, 7, variant);
    if (variant) {
      ring(2.6, center, 0.083, 6, 0.91, 32, 0.73, 0.2);
      ring(2.59, center + 0.09, 0.029, 7, variant, 32, 0.73, 0.2);
      ring(2.32, center, 0.052, 7, variant, 32, -0.64, 0.42);
      profile(
        [
          [0.91, roof + 0.39],
          [0.08, roof + 1.29],
        ],
        1,
        0.36,
      );
    } else {
      profile(
        [
          [0.91, roof + 0.37],
          [0.42, roof + 1.19],
          [0.001, roof + 2.61],
        ],
        1,
        0.32,
        6,
      );
      ring(0.59, roof + 1, 0.047, 7, variant);
      ring(0.96, roof + 0.5, 0.046, 7, variant);
      point(pos(0, 0, roof + 2.48), 0.82);
    }
    // Feed the spires from the gate with embedded traces on the ice.
    for (let j = 0; j < 3; j++) {
      const path = [];
      for (let h = 0; h < 15; h++) {
        const t = h / 14;
        path.push(
          v(
            origin.x * t,
            0.056 + 0.014 * j,
            origin.z * t + (2.3 + j * 0.43) * sin(PI * t),
          ),
        );
      }
      g.tube(path, 0.032, 7, 4, variant);
    }
  } else {
    // Curved petals surround the memory seed. The voice shrine has an open
    // colonnade, a ribbed canopy and golden acoustic rings above its spire.
    for (let j = 0; j < 7; j++) {
      const a = (j * TAU) / 7 + (variant ? 0.55 : 0.03);
      const spine = [];
      const base = variant ? 4.95 : 0.65;
      const turn = variant ? 0.41 : 0.44;
      for (let h = 0; h <= 8; h++) {
        const t = h / 8;
        const r = variant
          ? 2.49 * (1 - t) ** 1.82 + 0.063
          : 1.23 + 0.92 * sin(PI * t * 0.93) - 0.63 * t ** 4;
        const y = base + (variant ? 2.03 : 5.29) * t;
        spine.push(pos(a + turn * t, r, y));
      }
      g.grid(4, 8, (s, t, i, h) => {
        const w = sin(PI * t) ** 0.57;
        const k = (s - 0.5) * 2;
        const q = spine[h]
          .clone()
          .add(
            at(
              a + turn * t + PI * 0.5,
              k * (variant ? 1.24 * (1 - t) : w * 0.49),
              0,
            ),
          );
        q.add(at(a + turn * t, -0.29 * w * k * k, variant ? -0.23 * k * k : 0));
        return g.put(q, 9, variant, t);
      });
      if (variant) g.tube(spine, 0.052, 6, 4, 0.94);
      else {
        // A separate static filigree cage supports the moving petals.
        const filigree = spine.map((q, i) =>
          q
            .clone()
            .add(at(a + (0.4 * i) / 8, 0.15 + 0.34 * sin((i / 8) * PI), 0.05)),
        );
        g.tube(filigree, 0.048, 6, 4, 0.97);
        for (const i of [2, 4, 6, 8]) {
          point(filigree[i], 0.34);
          g.tube(
            [filigree[i], filigree[i].clone().add(v(0, -0.15, 0))],
            0.063,
            7,
            4,
            0,
          );
        }
      }
      const trunk = variant
        ? [
            pos(a, 2.18, 0.31),
            pos(a + 0.09, 1.74, 1.26),
            pos(a - 0.12, 1.55, 3.37),
            pos(a, 1.94, 5.15),
          ]
        : [
            pos(a, 2.26, 0.21),
            pos(a + 0.23, 1.45, 0.96),
            pos(a + 0.36, 0.76, 1.52),
          ];
      g.tube(trunk, 0.19, 4, 6);
      g.tube(
        trunk.map((q) => q.clone().add(at(a, 0.19, 0))),
        0.031,
        7,
        4,
        variant,
      );
      if (variant) {
        const pendant = pos(a, 2.42, 4.17 + 0.32 * sin(j * 4));
        g.tube([spine[0], pendant], 0.027, 6, 4, 1);
        point(pendant, 0.75);
      }
      for (let h = 0; h < 4; h++) {
        const d = a + h * 0.19;
        g.leaf(
          pos(d, 1.79, 0.26),
          d,
          0.98,
          0.24,
          1.13 + 0.51 * sin(h * 3.4 + j),
          12,
          0.32 + 0.14 * h,
          0.12,
        );
      }
    }
    for (let i = 0; i < 28; i++) {
      const a = (TAU * i) / 28;
      const q = pos(a, 1.81, 0.81);
      g.tube([q, pos(a, 1.78, 1 + 0.13 * cos(a * 7))], 0.04, 6, 4, 0.97);
      point(pos(a, 1.78, 1.11 + 0.13 * cos(a * 7)), 0.22);
    }
    ring(1.38, 1.29, 0.06, 6, 0.89);
    ring(1.41, 1.4, 0.035, 7, variant);
    if (variant) {
      ring(2.39, 4.89, 0.12, 6, 0.78);
      ring(2.42, 4.73, 0.047, 7, variant);
      for (let i = 0; i < 3; i++)
        ring(0.46 + i * 0.29, 7.14 - 0.29 * i, 0.034, 7, variant, 16);
      point(pos(0, 0, 7.12), 0.71);
    } else {
      ring(1.14, center, 0.043, 6, 1, 24, 1.36, 0.34);
      ring(1.32, center, 0.036, 7, variant, 24, 1.37, -0.48);
      ring(1.74, 5.28, 0.048, 6, 0.98);
      ring(1.63, 5.45, 0.024, 7, variant);
    }
  }
}
function horizon(g, lights, grove, rnd) {
  if (grove) {
    for (let i = 0; i < 73; i++) {
      const p = v((rnd() - 0.5) * 38, 0.04, 31.8 + rnd() * 4.8);
      for (let j = 0; j < 8; j++) {
        const a = j * 2.399,
          l = 0.63 + 2.4 * rnd();
        g.leaf(
          p,
          a,
          l * 0.76,
          l * 0.154,
          l * (0.6 + rnd() * 0.47),
          10,
          rnd(),
          l * 0.42,
        );
      }
      if (i % 3 === 0) {
        const bud = p.clone().add(v(0, 2.04, 0));
        for (let j = 0; j < 6; j++)
          g.leaf(bud, j, 0.55, 0.19, 0.32, 12, 0.6, 0.09);
        g.tube([p, bud], 0.037, 4, 4);
        lights.put(bud, 3, rnd(), rnd());
      }
    }
    for (let i = 0; i < 310; i++)
      lights.put(
        v((rnd() - 0.5) * 32, rnd() * 8, 21 + rnd() * 15),
        0,
        rnd(),
        rnd(),
      );
  } else {
    for (let i = 0; i < 48; i++) {
      const p = v((rnd() - 0.5) * 29, 0.02, 32 + rnd() * 6);
      const h = 1 + rnd() * 3.2;
      g.tube(
        [
          p,
          p.clone().add(v(0.2, h * 0.76, 0.25)),
          p.clone().add(v(0.7, h, 0.12)),
        ],
        (t) => h * 0.27 * (1 - t * t),
        1,
        5,
      );
      if (i % 3 === 0)
        lights.put(p.clone().add(v(0, h * 0.54, 0.91)), 2, 0.79, 0.29);
    }
  }
  for (let i = 0; i < (grove ? 22 : 75); i++) {
    const theta = PI * (0.18 + (0.64 * (i + 0.58 * rnd())) / (grove ? 22 : 75));
    const radius = 33.5 + rnd() * 7;
    const h = grove ? 10 + rnd() * 13 : 1 + rnd() ** 1.5 * 8;
    const stem = at(theta, radius, -0.3);
    const top = at(theta + (rnd() - 0.5) * 0.081, radius, h);
    g.tube(
      [stem, at(theta - 0.02, radius, h * 0.66), top],
      (t) => (1 - t * 0.95) * (grove ? 1.3 : h * 0.18),
      grove ? 4 : 1,
      5,
    );
    if (grove) {
      for (let k = 0; k < 6; k++) {
        const d = (TAU * k) / 6;
        const q = stem.clone().add(at(d, 2.8, 0.35));
        g.tube(
          [
            q,
            stem.clone().add(at(d, 1.31, 1.6)),
            stem.clone().add(at(d, 0.86, 4.6)),
          ],
          (t) => 0.44 - 0.37 * t,
          4,
          5,
        );
      }
      for (let j = 0; j < 33; j++) {
        const a = j * 2.399;
        const leaf = top.clone().add(at(a, rnd() * 3.4, rnd() * 3.2 - 1.4));
        g.leaf(leaf, a, 2.9, 0.71, 0.21, 11, rnd(), 0.88);
        if (j % 4 === 0) lights.put(leaf, 1, 0.79, rnd());
      }
    }
  }
}
