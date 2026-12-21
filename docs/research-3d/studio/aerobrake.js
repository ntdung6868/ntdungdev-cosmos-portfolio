import { economy } from "./quality.js";
import * as T from "three";

// All six planets use identical immutable vertex data. Only their materials,
// orientation and scale differ. Keep this lazy for non-map imports.
let sphere, atmosphere;
// A view in the orbit map and a close flyover share the same mesh and sun.
export function globe(grain, hue, kind) {
  const uniforms = {
    noiseTex: { value: grain },
    clock: { value: 0 },
    lightVec: { value: new T.Vector3() },
    hue: { value: hue },
    kind: { value: kind },
    entry: { value: 0 },
  };
  const vertexShader = `
  varying vec3 n; varying vec3 eye;
  void main(){
    n=normal;
    vec4 world=modelMatrix*vec4(position,1.);
    eye=cameraPosition-world.xyz;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`;
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: `
    varying vec3 n; varying vec3 eye;
    uniform sampler2D noiseTex;
    uniform float clock,kind,entry;
    uniform vec3 hue,lightVec;
    float noise(vec2 p) {
      vec2 f=fract(p);
      return texture2D(noiseTex,(floor(p)+f*f*(3.-2.*f)+.5)/512.).g;
    }
    float detail(vec2 st){
      float a=0.,w=.51;
      for(int i=0;i<6;i++){
        a+=w*noise(st);
        st=mat2(1.65,-1.36,1.36,1.65)*st+vec2(8.4,-3.7);
        w*=.51;
      }
      return a;
    }
    void main(){
      vec3 norm=normalize(n);
      vec2 st=vec2(atan(norm.x,norm.z)+clock*.019,asin(clamp(norm.y,-1.,1.))+kind*3.42);
      vec2 uv=st*vec2(1.,1.29);
      float drift=detail(uv*4.1);
      float continents=detail(uv*6.5+drift*2.7);
      float terrain=detail(uv*51.+continents*3.3);
      float continents2=continents+.19*(terrain-.5);
      float land=smoothstep(.45,.56,continents2);
      float bands=detail(uv*vec2(6.,26.)+drift*4.);
      float groove=sin(uv.y*41.+drift*10.+bands*5.);
      vec3 valley=mix(hue*.22,hue*.92,land)*(.74+.5*terrain);
      valley+=smoothstep(.57,.72,continents2)*(.41+terrain*.28)*vec3(.87,.8,.81);
      if(kind==3. || kind==2.)valley=mix(hue*.32,vec3(.9,.82,.77),.44+.22*groove+.32*(bands-.3));
      if(kind==1.)valley=mix(vec3(.075,.19,.37),vec3(.86,.93,.99),smoothstep(.29,.62,continents2));
      if(kind==4.)valley=mix(vec3(.018,.09,.21),vec3(.06,.87,.59)*(.48+terrain*.6),land);
      if(kind==5.)valley=mix(vec3(.05,.04,.16),vec3(.53,.12,.32),land);
      vec2 layer=uv*vec2(11.,15.)+.07*clock;
      float curl=detail(layer*.48);
      vec2 spun=layer+3.4*vec2(curl,detail(layer*.5+4.55));
      float wisp=detail(spun);
      float filaments=detail(spun*5.+wisp*2.);
      float vapor=smoothstep(.42,.75,wisp*.74+.26*filaments);
      float incidence=dot(norm,lightVec);
      float day=smoothstep(-.12,.28,incidence);
      vec3 col=mix(valley*(1.-.35*vapor),vec3(.90,.94,1.)*(.92+.18*filaments),vapor*.93);
      col*=.058+1.13*pow(max(0.,incidence),.58);
      float face=clamp(dot(norm,normalize(eye)),0.,1.);
      float coast=exp(-abs(continents2-.48)*30.);
      vec3 dots=texture2D(noiseTex,uv*1.23).rgb;
      col+=mix(vec3(1.,.52,.19),hue,.39)*coast*smoothstep(.68,.94,dots.r)*1.9*(1.-day*.89);
      col+=pow(max(dot(normalize(eye),reflect(-lightVec,norm)),.0),52.)*(1.-land)*.68;
      vec3 air=mix(hue,vec3(.38,.72,1.),.30);
      float scatter=exp(-4.3*face);
      col=mix(col,air*(.18+.86*day),scatter*.69);
      col+=air*(.21+1.82*day)*exp(-13.*face);
      col+=air*(.066+.25*(1.-face))*smoothstep(.235,.51,entry);
      gl_FragColor=vec4(col,1.);
    }
  `,
  });
  const body = new T.Mesh(
    (sphere ??= new T.SphereGeometry(1, economy ? 76 : 144, economy ? 56 : 96)),
    material,
  );
  const shell = new T.Mesh(
    (atmosphere ??= new T.SphereGeometry(
      1.15,
      economy ? 48 : 84,
      economy ? 32 : 56,
    )),
    new T.ShaderMaterial({
      vertexShader,
      uniforms,
      side: T.BackSide,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      fragmentShader: `
      varying vec3 n;varying vec3 eye;uniform vec3 hue,lightVec;
      void main(){
        vec3 ray=normalize(eye);
        float h=max(0.,length(cross(1.15*normalize(n),ray))-1.);
        float s=clamp(dot(lightVec,normalize(n))+.24,.04,1.);
        float b=(.8*exp(-h*127.)+.47*exp(-h*32.))*s*(1.-smoothstep(.09,.15,h));
        gl_FragColor=vec4(mix(hue,vec3(.56,.81,1.),.43)*b,1.);
      }`,
    }),
  );
  body.add(shell);
  return body;
}

// Trace cloud layers along the forward axis. At the dense centre the surface
// replaces the orbital camera beneath a completely opaque bank of vapour.
export function cloudPass(grain, movie) {
  const uniforms = {
    u: { value: 0 },
    ratio: { value: 1 },
    clock: { value: 0 },
    tint: { value: new T.Color() },
    tex: { value: grain },
  };
  const material = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    transparent: false,
    uniforms,
    vertexShader: `varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 varying vec2 uv0;
 uniform float u,clock,ratio; uniform vec3 tint;uniform sampler2D tex;
 float noise(vec3 x){
    vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    vec2 xy=i.xy+f.xy+i.z*vec2(31.,73.);
    float a=textureLod(tex,(xy+.5)/512.,0.).x;
    float b=textureLod(tex,(xy+vec2(31.,73.)+.5)/512.,0.).x;
    return mix(a,b,f.z);
 }
 float fog(vec3 p){
    float f=noise(p)*.52;
    p=p.zxy*2.06+vec3(1.7,-7.4,2.);
    f+=noise(p)*.272;
    f+=noise(p.yzx*2.18)*.143;
    f+=noise(p*4.16+3.4)*.077;
    return f;
 }
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
   vec2 xy=(uv0-.5)*vec2(ratio,1.)/max(1.,ratio*.7);
   float dense=smoothstep(.31,.505,u)*(1.-smoothstep(.522,.727,u));
   vec3 ray=normalize(vec3(xy, .61));
   float travel=(u-.29)*15.;
   vec3 eye=vec3(.044*clock+travel*.11,1.-.54*travel,travel);
   vec3 sun=normalize(vec3(.58,.27,.90));
   float phase=pow(max(0.,dot(sun,ray)),7.);
   float jitter=hash(gl_FragCoord.xy);
   vec4 cloud=vec4(0.);
   vec3 haze=mix(vec3(.45,.58,.81),tint,.42);
   if(u>.283){
     for(int i=0;i<10;i++){
       float r=.48+.33*float(i)+.024*(jitter-.5);
       vec3 q=eye+r*ray;
       q.y*=2.;
       float f=fog(q);
       float v=smoothstep(.62-.265*dense,.825-.21*dense,f);
       float key=clamp(.52+(f-noise(q+sun*.25))*1.15,.0,1.);
       vec3 light=mix(haze*.39,haze*.88+vec3(.26),key)+vec3(.38,.28,.2)*phase;
       float alpha=v*(1.-cloud.a)*.65;
       cloud+=vec4(light*alpha,alpha);
     }
   }
   vec3 col=mix(haze*vec3(.64,.82,.98)+phase*.34,cloud.rgb/max(.0001,cloud.a),cloud.a);
   col*=.79+.43*fog(ray*4.+eye*1.6);
   float coverage=mix(cloud.a,1.,smoothstep(.37,.90,dense))*smoothstep(.285,.404,u)*(1.-smoothstep(.59,.723,u));
   float d=length(xy);
   float ang=atan(xy.y,xy.x)*57.;
   float id=floor(ang);
   float speed=hash(vec2(id,1.43));
   float width=clamp(fwidth(ang)*.52,.023,.155);
   float streak=exp(-abs(fract(ang)-.5)/width)*(.032/width)*smoothstep(.22,.9,d);
   streak*=pow(1.-abs(2.*fract(speed*11.3+travel*1.47-d*1.4)-1.),5.);
   float heat=smoothstep(.20,.395,u)*(1.-smoothstep(.49,.661,u));
   float edge=clamp(d*.92,0.,1.);
   vec3 fire=mix(vec3(1.,.46,.12),tint,.47);
   float flow=noise(vec3(ang*.4,d*3.-travel*4.,travel*.2));
   float plasma=heat*(edge*edge*flow*.78+streak*2.3);
   vec3 result=col*coverage+fire*plasma;
   float alpha=clamp(coverage+plasma*.86,0.,1.);
   gl_FragColor=vec4(result,alpha);
 }`,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  const camera = new T.Camera();
  // Integrate the low-frequency vapour in a smaller buffer. Keep it
  // premultiplied so its fringes survive bilinear reconstruction.
  const buffer = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const composite = new T.Mesh(
    mesh.geometry,
    new T.ShaderMaterial({
      transparent: true,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
      vertexShader: material.vertexShader,
      uniforms: { vapor: { value: buffer.texture } },
      fragmentShader: `varying vec2 uv0;uniform sampler2D vapor;void main(){gl_FragColor=texture2D(vapor,uv0);}`,
    }),
  );
  composite.frustumCulled = false;
  function size(w, h) {
    const scale = movie
      ? 1
      : Math.min(0.72, Math.sqrt((economy ? 225000 : 620000) / (w * h)));
    buffer.setSize(
      Math.max(1, Math.round(w * scale)),
      Math.max(1, Math.round(h * scale)),
    );
  }
  function render(gl, progress, aspect, time, color) {
    if (progress <= 0.2 || progress >= 0.723) return;
    uniforms.ratio.value = aspect;
    uniforms.u.value = progress;
    uniforms.clock.value = time;
    uniforms.tint.value.copy(color);
    const clear = gl.autoClear;
    gl.autoClear = false;
    gl.setRenderTarget(buffer);
    gl.render(mesh, camera);
    gl.setRenderTarget(null);
    gl.render(composite, camera);
    gl.autoClear = clear;
  }
  return { size, render };
}
