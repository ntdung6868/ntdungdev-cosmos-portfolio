import * as T from "three";

// In the light ray's plane, inverse distance u = Schwarzschild radius / r
// obeys u'' = 1.5 u² - u. Integrate once for all view angles, then look up
// the radius at which each ray intersects the disk, including its far side.
// Impact parameter 1 is the critical ray. Use extra resolution near the rim.
async function geodesics(pause) {
  const w = 1024,
    h = 193,
    step = Math.PI / 96;
  let since = performance.now();
  const texels = new Uint16Array(w * h);
  for (let j = 0; j < w; j++) {
    // A ray is independent of its neighbours. Yield between columns
    // when the CPU has already spent its share of this display frame.
    if (j && !(j % 64) && performance.now() - since > 3) {
      await pause(0);
      since = performance.now();
    }
    const b = 9 * ((j + 0.5) / w) ** 2;
    let u = 0,
      v = 1 / (b * 1.5 * Math.sqrt(3));
    for (let i = 1; i < h; i++) {
      v += 0.5 * step * u * (1.5 * u - 1);
      u += v * step;
      v += 0.5 * step * u * (1.5 * u - 1);
      if (u >= 1) {
        u = 1;
        v = 0;
      }
      if (u <= 0) break;
      texels[i * w + j] = T.DataUtils.toHalfFloat(u);
    }
  }
  const tex = new T.DataTexture(texels, w, h, T.RedFormat, T.HalfFloatType);
  tex.magFilter = tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export async function singularity(grain, pause) {
  const map = await geodesics(pause);
  const material = new T.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      ratio: { value: 16 / 9 },
      center: { value: new T.Vector2(0.682, 0.53) },
      radius: { value: 0.104 },
      color: { value: new T.Color(1, 0.5, 0.18) },
      grain: { value: grain },
      rayMap: { value: map },
    },
    toneMapped: false,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 uv0;
      void main(){uv0=uv;gl_Position=vec4(position.xy,1.,1.);}
    `,
    fragmentShader: `
      varying vec2 uv0;
      uniform sampler2D grain,rayMap;
      uniform float uTime,ratio,radius;
      uniform vec2 center;
      uniform vec3 color;
      const float PI=3.14159265359;
      mat2 spin(float t){float a=cos(t),b=sin(t);return mat2(a,b,-b,a);}
      vec3 hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yxz+33.33);
        return fract((q.xxy+q.yxx)*q.zyx);
      }
      // Filaments broad and fine are cut from separate channels of the
      // same periodically repeated noise atlas. Keep the stellar field still.
      vec3 noiseAt(vec2 p){
        vec2 f=fract(p);
        return texture2D(grain,(floor(p)+f*f*(3.-2.*f)+.5)/512.).rgb;
      }
      float clouds(vec2 p){
        mat2 m=mat2(1.62,1.29,-1.29,1.62);
        float n=0.;
        n+=.475*noiseAt(p).x; p=m*p;
        n+=.26*noiseAt(p).y; p=m*p;
        n+=.14*noiseAt(p).z; p=m*p;
        n+=.08*noiseAt(p).y; p=m*p;
        n+=.045*noiseAt(p).z;
        return n;
      }
      vec3 star(vec2 q,float freq,float cutoff,float width){
        q*=freq;
        vec3 h=hash(floor(q));
        vec2 d=(fract(q)-.14-.72*h.xy)/(width*freq);
        float r=dot(d,d);
        float mag=smoothstep(cutoff,1.,h.z);
        vec3 tint=mix(vec3(.52,.73,1.),vec3(1.,.84,.60),h.x);
        return mag*tint*(exp(-r)+.18*exp(-.108*r));
      }
      vec3 universe(vec2 p, float impact, float px){
        // Deflect the background around the critical curve. The quiescent
        // outer disk is fed from the spiral arms and cold dust lanes.
        if(impact<1.)return vec3(0.);
        float b=impact;
        vec2 q=spin(.28/(b*b)+.005*sin(uTime*.13))*p*(1.-.84/(b*b));
        vec2 curl=spin(.35*log(b))*q;
        float broad=clouds(curl*1.15+15.);
        vec2 warp=curl+vec2(1.1,.73)*(broad-.5);
        float cloud=clouds(warp*4.75);
        float lane=abs(warp.y+sin(warp.x*1.3)*.32+.35*(cloud-.5));
        float haze=exp(-.63*lane);
        float fog=pow(max(.0,broad+.58*cloud-.42),2.)*haze;
        float dust=clouds(warp*17.+vec2(cloud*.95));
        vec3 st=star(q,3.8,.945,px*1.25)*1.2;
        st+=star(q+3.7,11.1,.938,px*.73)*.78;
        st+=star(q-.33,25.4,.949,px*.53)*(.28+haze*.48);
        vec3 field=vec3(.004,.008,.021)+st;
        vec3 gas=mix(vec3(.078,.19,.48),color*vec3(.79,.73,.67),smoothstep(.34,.71,broad));
        field+=fog*gas*(.58+dust*1.28);
        field+=vec3(.013,.03,.059)*haze;
        field*=.45+.55*smoothstep(.16,.59,dust+.43*lane);
        return field*smoothstep(1.,1.23,impact);
      }
      float disk(float u,vec2 azimuth,float secondary,float span){
        if(u<.047 || u>.465) return 0.;
        float r=1./u;
        float s=log(r*.409);
        float speed=pow(u*2.45,1.5);
        // Time offsets are periodic. The differential angular shear never
        // grows without bound, even when the browser tab stays open.
        vec2 a=spin(-uTime*.23-2.45*s+.49*speed*sin(.48*uTime))*azimuth;
        vec2 m=spin(1.66*s-.33*uTime)*azimuth;
        float soft=noiseAt(a*2.2+vec2(14.,s*11.)).g;
        float flow=noiseAt(a*4.6+vec2(7.,s*28.)+soft*1.2).r;
        float detail=noiseAt(m*11.+vec2(27.,s*58.)+vec2(soft,flow)).b;
        float streak=s+.017*flow+.008*detail+.002*soft;
        float filament=noiseAt(a*18.+vec2(s*10.,streak*151.)).r;
        float crystal=noiseAt(m*43.+vec2(12.,streak*367.)+flow).g;
        // Fade unresolved lines continuously, rather than letting the core
        // flicker during the zoom between the chip and the whole system.
        float footprint=span*r;
        filament=mix(filament,.50,smoothstep(.004,.019,footprint));
        crystal=mix(crystal,.50,smoothstep(.002,.010,footprint));
        float bubbles=noiseAt(a*98.+vec2(streak*63.,s*93.)).b;
        float veins=pow(max(0.,.24*soft+.27*flow+.16*detail+.18*filament+.08*crystal+.07*bubbles),3.75);
        float bands=.52+.87*filament+.38*crystal;
        float falloff=smoothstep(2.22,2.81,r)*(1.-smoothstep(9.,20.,r))*exp(-1.74*s);
        float doppler=pow(1.+.46*azimuth.x*sqrt(u*2.35),2.);
        return falloff*(.20+15.7*veins)*bands*mix(1.,doppler,.84)*(1.-secondary*.34);
      }
      vec3 plasma(float energy){
        return 1.-exp(-energy*(.87*color*color+.14*color+.078*energy));
      }
      void main(){
        vec2 p=(uv0-center)/vec2(radius,radius*ratio);
        p=spin(-.20944)*p;
        float b=max(length(p),.000001);
        vec2 n=p/b;
        float px=fwidth(uv0.x)/radius;
        float inclination=.122;
        float sn=sin(inclination),cs=cos(inclination);
        float crossing=atan(n.y*cs,sn)+PI*.5;
        float phi=sin(crossing);
        vec2 azimuth=vec2(n.x*phi,n.y*sn*phi-cs*cos(crossing));
        vec2 lookup=vec2(sqrt(b)/3.,(.5+crossing*(96./PI))/193.);
        float front=texture2D(rayMap,lookup).r;
        float reverse=texture2D(rayMap,lookup+vec2(0.,96./193.)).r;
        float direct=disk(front,azimuth,0.,fwidth(front));
        float echo=disk(reverse,-azimuth,1.,fwidth(reverse))*smoothstep(.99,1.03,b);
        vec3 bg=universe(p,b,px);
        float edge=abs(b-1.);
        float light=.87+.31*n.x*smoothstep(.3,.8,b);
        float ring=exp(-edge/max(px*.85,.003))*3.+.51*exp(-edge*39.);
        float veil=exp(-abs(b-1.36)*2.7)*smoothstep(.925,1.3,b);
        float beam=exp(-abs(p.y)*3.3-abs(b-1.46)*.86)*smoothstep(.52,1.17,b);
        float flare=exp(-abs(p.y)*5.-abs(p.x-1.42)*1.94);
        float halo=.21*veil+.39*beam+.27*flare;
        float e=(ring+halo)*light+2.1*direct+1.95*echo;
        vec3 result=bg+plasma(e);
        result+=(texture2D(grain,gl_FragCoord.xy/512.).r-.5)*.012;
        gl_FragColor=vec4(result,1.);
      }
    `,
  });
  material.addEventListener("dispose", () => map.dispose());
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  plane.frustumCulled = false;
  plane.renderOrder = -100;
  return plane;
}
