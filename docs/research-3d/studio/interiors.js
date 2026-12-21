import * as T from "three";
import { chapters } from "./landmarks.js";

// Site identity, instrument colours and three sample states per project.
const worlds = [
  [
    "cxsw",
    ["Native Gate", "Proxy Gate", "Router Gate"],
    ["#ff9a4e", "#ff6552", "#ffcb5a"],
    "#74edff",
    ["NATIVE", "CLIProxyAPI", "9ROUTER"],
    ["macOS", "zsh  +  Python", "SQLite"],
  ],
  [
    "CLIProxyAPI",
    ["Frost Gate", "Relay Spire", "Prism Vault"],
    ["#7eeeff", "#71a5ff", "#af9eff"],
    "#ddfbff",
    ["CLIENT", "GATEWAY", "ACCOUNT"],
    ["Python", "OAuth", "HTTP API"],
  ],
  [
    "csw",
    ["Profile Vault", "Mirror Gate", "Memory Spire"],
    ["#b885ff", "#ff98cc", "#9eacff"],
    "#ffc994",
    ["PROFILES", "SWITCH", "HISTORY"],
    ["Claude Code", "OAuth", "zsh  +  jq"],
  ],
  [
    "9router",
    ["Relay Core", "Client Dock", "Failover Array"],
    ["#ffcb6e", "#a4edff", "#ffa379"],
    "#60d9ff",
    ["ENDPOINT", "CLIENT", "FALLBACK"],
    ["Node.js", "Local proxy", "OpenAI API"],
  ],
  [
    "AI Chatbot",
    ["Echo Tree", "Memory Bloom", "Voice Shrine"],
    ["#74ffc6", "#c8ff88", "#61ddff"],
    "#ffdb80",
    ["WIDGET", "CONTEXT", "STREAM"],
    ["WordPress", "Shadow DOM", "JavaScript"],
  ],
  [
    "Social Data",
    ["Launch Dock", "Stream Gate", "Export Tower"],
    ["#ff557b", "#fb84ff", "#ff9577"],
    "#5deaff",
    ["LAUNCH", "NORMALIZE", "EXPORT"],
    ["React", "TypeScript", "Pagination"],
  ],
];
const tau = Math.PI * 2,
  { cos, sin } = Math;
const V = (...p) => new T.Vector3(...p);
const rgb = (c) => new T.Color(c).convertLinearToSRGB();
const pad = (n) => String(n).padStart(2, "0");

// Paint once at entry. Moving traces and breathing are added in the shader
// to avoid uploading a new canvas to the GPU every frame.
function artwork(w, s, kind, low) {
  const [name, names, palette, cold, steps, stack] = worlds[w],
    accent = palette[s];
  const canvas = document.createElement("canvas");
  const title = kind === 3;
  const W = 1024,
    H = title ? 144 : kind ? 672 : 576,
    k = low ? 0.75 : 1;
  canvas.width = W * k;
  canvas.height = H * k;
  const c = canvas.getContext("2d");
  c.scale(k, k);
  const rect = (x, y, a, b, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, a, b);
  };
  const dot = (x, y, r, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fill();
  };
  const text = (
    label,
    x,
    y,
    size,
    col = "#edf8ff",
    weight = 600,
    face = "Arial",
    max = 980,
  ) => {
    c.fillStyle = col;
    c.font = weight + " " + size + "px " + face;
    c.fillText(label, x, y, max);
  };
  const code = (label, x, y, size = 24, col = cold) =>
    text(label, x, y, size, col, 600, "monospace");
  const arc = (x, y, r, a, b, col, d = 2) => {
    c.strokeStyle = col;
    c.lineWidth = d;
    c.beginPath();
    c.arc(x, y, r, a, b);
    c.stroke();
  };
  const line = (x, y, u, v, col, d = 2) => {
    c.strokeStyle = col;
    c.lineWidth = d;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.stroke();
  };
  rect(0, 0, W, H, "#040d19");
  if (title) {
    code(pad(w + 1) + " / " + pad(s + 1), 32, 88, 39, accent);
    rect(244, 23, 4, 98, accent);
    text(names[s].toUpperCase(), 288, 99, 72, "#f4fbff", 700, "Arial", 694);
  } else {
    const gradient = c.createRadialGradient(700, 320, 8, 705, 314, 470);
    gradient.addColorStop(0, accent + "42");
    gradient.addColorStop(1, accent + "00");
    rect(0, 0, W, H, gradient);
    for (let x = 0; x < W; x += 32)
      for (let y = 0; y < H; y += 32) rect(x, y, 2, 2, "#b6edff37");
    rect(0, 0, 12, H, kind ? cold : accent);
    code(
      ["01  /  INTERACTIVE", "02  /  OVERVIEW", "03  /  SYSTEM"][kind],
      54,
      65,
      kind ? 39 : 29,
      kind ? cold : accent,
    );
    for (let n = 0; n < 9; n++)
      rect(887 + n * 11, 38, 6, 20, n <= s + 3 ? accent : "#557084");
    line(54, 95, 965, 95, "#446279");
    text(
      ["Demo", "Project", "Specs"][kind],
      48,
      kind ? 246 : 224,
      kind ? 125 : 120,
    );
    text(name, 54, kind ? 327 : 290, kind ? 62 : 55, accent);
    if (!kind) {
      code(steps[s], 54, 365, 33);
      rect(54, 429, 370, 83, accent);
      code("RUN  /  " + pad(s + 1), 78, 485, 40, "#101325");
      line(337, 468, 383, 468, "#101325", 5);
      line(383, 468, 365, 451, "#101325", 5);
      line(383, 468, 365, 486, "#101325", 5);
      const x = 749,
        y = 324;
      for (let j = 0; j < 90; j++) {
        const a = (j * tau) / 90;
        line(
          x + 188 * cos(a),
          y + 188 * sin(a),
          x + (j % 5 ? 196 : 206) * cos(a),
          y + (j % 5 ? 196 : 206) * sin(a),
          j % 5 ? "#7890af" : cold,
          j % 5 ? 2 : 4,
        );
      }
      for (let j = 0; j < 3; j++) {
        const a = (tau * j) / 3 + 0.19;
        arc(x, y, 171, a, a + 1.83, j === s ? accent : cold, j === s ? 11 : 3);
      }
      if (w === 0 || w === 1 || w === 3) {
        for (let j = 0; j < (w === 3 ? 9 : w === 1 ? 4 : 3); j++) {
          const a = (tau * j) / (w === 3 ? 9 : w === 1 ? 4 : 3) - tau / 4,
            u = x + 126 * cos(a),
            v = y + 126 * sin(a);
          line(x, y, u, v, j === s ? accent : cold, j === s ? 8 : 2);
          dot(u, v, 16, "#111a24");
          arc(u, v, 16, 0, tau, cold, 3);
          dot(u, v, j === s ? 11 : 5, j === s ? accent : cold);
        }
        dot(x, y, 51, "#0b1323");
        arc(x, y, 53, 0, tau, accent, 5);
        code(pad(s + 1), x - 33, y + 18, 54, "white");
      } else if (w === 2) {
        for (const j of [-1, 1]) {
          arc(x + j * 39, y, 99, 0, tau, j < 0 ? accent : cold, 6);
          dot(x + j * 39, y - 23, 25, j < 0 ? accent : cold);
          arc(x + j * 39, y + 48, 42, Math.PI, tau, j < 0 ? accent : cold, 14);
        }
      } else {
        for (let j = -12; j <= 12; j++) {
          const extent =
            12 + Math.abs(sin(j * 0.57 + s)) * Math.sqrt(144 - j * j) * 9;
          rect(
            x + j * 11 - 3,
            y - (w === 4 ? extent : extent * 1.5 - 65),
            6,
            extent * (w === 4 ? 2 : 1.5),
            j % 3 ? accent : cold,
          );
        }
      }
    } else if (kind === 1) {
      const label = chapters[w][s][0];
      text(label, 54, 435, 50, "#f0f6ff", 500, "Arial", 900);
      for (let i = 0; i < 3; i++) {
        const x = 70 + i * 320;
        if (i < 2) line(x, 526, x + 320, 526, "#7394ad", 4);
        dot(x, 526, i === s ? 17 : 10, i === s ? accent : cold);
        code(steps[i], x - 15, 605, 31, i === s ? accent : cold);
      }
    } else {
      for (let i = 0; i < 3; i++) {
        const y = 412 + 90 * i;
        code(pad(i + 1), 56, y, 34, accent);
        text(stack[i], 146, y, 45);
        for (let j = 0; j < 20; j++)
          rect(
            663 + j * 15,
            y - 30,
            8,
            29,
            j < 6 + (((s + 3 * i) * 5) % 14) ? cold : "#2c4352",
          );
      }
    }
  }
  const tex = new T.CanvasTexture(canvas);
  tex.anisotropy = 2;
  return tex;
}

const lighting = `
uniform vec3 key,rim;
uniform float tick;
varying vec3 wp;
float hash(vec2 v){vec3 f=fract(v.xyx*.1031);f+=dot(f,f.yzx+31.23);return fract((f.x+f.y)*f.z);}
float gauss(float v){return exp(-v*v);}
float beam(float x,float size){return exp(-abs(x)*size);}
`;
const simpleVS = `
varying vec3 wp;
varying vec2 uv0;
void main(){uv0=uv;vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
`;
const bodyVS = `
attribute vec4 tint;
varying vec4 paint;
varying vec3 wp,n;
void main(){
  paint=tint;
  mat3 m=mat3(instanceMatrix);
  n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  wp=(instanceMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`;
const bodyFS = `
varying vec3 n;varying vec4 paint;
void main(){
  vec3 N=normalize(n), eye=normalize(cameraPosition-wp);
  vec3 light=normalize(vec3(-.3,1.,.25));
  float fresnel=pow(1.-abs(dot(N,eye)),3.);
  float diffuse=max(dot(N,light),0.);
  float spec=pow(max(dot(N,normalize(light+eye)),0.),17.);
  vec3 reflection=reflect(-eye,N);
  vec2 st=wp.xy*abs(N.z)+wp.xz*abs(N.y)+wp.zy*abs(N.x);
  float grain=mix(hash(floor(st*vec2(76.,394.))),.5,smoothstep(.002,.02,length(fwidth(st))));
  float occlusion=.4+.6*smoothstep(.0,.8,wp.y);
  float port=gauss((abs(wp.x)-5.)*.76);
  float back=gauss((wp.z+3.6)*.54);
  vec3 sun=mix(key,rim,clamp(.5+wp.x*.09,.0,1.));
  vec3 base=paint.rgb*(.24+.53*diffuse+.11*N.z+.06*grain);
  base+=sun*(.095*port+.12*back+.21*fresnel)+vec3(.57,.72,.95)*spec*.45;
  base+=mix(key,rim,step(.0,wp.x))*.33*beam(abs(reflection.y)-.59,24.);
  base*=occlusion;
  if(paint.w>0.)base=paint.rgb*paint.w*(.95+.05*sin(tick*2.+wp.z));
  float fog=smoothstep(13.,54.,distance(wp,cameraPosition));
  gl_FragColor=vec4(mix(base,key*.25+vec3(.04,.07,.12),fog),1.);
}
`;
const floorFS = `
uniform vec3 shadow[3],centres[3];
uniform vec4 planes[3];
uniform sampler2D demo,projectMap,specs;
void main(){
  vec2 p=wp.xz;
  float radius=length(p-vec2(0.,1.3));
  vec2 cell=(p+vec2(.82,.25))/vec2(1.64,1.32);
  vec2 edge=abs(fract(cell+.5)-.5);
  float grain=hash(floor(p*vec2(65.,753.)));
  float seam=min(edge.x,edge.y);
  vec3 v=normalize(cameraPosition-wp);
  float fresnel=pow(1.-abs(v.y),2.);
  vec3 base=vec3(.077,.104,.15)*(.79+hash(floor(cell))*.24+.17*grain);
  base*=.33+.67*smoothstep(.002,.016,seam);
  base+=.042*beam(seam-.018,176.);
  vec3 shine=vec3(0.);
  for(int i=0;i<3;i++){
    vec2 delta=p-shadow[i].xz;
    base*=1.-.8*gauss(length(delta/vec2(shadow[i].y,.76)));
    vec2 pt=delta-v.xz*2./max(.05,v.y);
    shine+=mix(key,rim,i==0?.16:.84)*gauss(pt.x/shadow[i].y)*gauss(pt.y*.28);
  }
  base+=shine*(.078+.18*fresnel)*(.61+grain*.37);
  vec3 reflection=vec3(0.);
  for(int i=0;i<3;i++){
    vec3 n=planes[i].xyz;
    vec3 ray=vec3(-v.x,v.y,-v.z);
    float facing=dot(ray,n);
    float t=dot(centres[i]-wp,n)/min(-.001,facing);
    vec3 pt=wp+t*ray-centres[i];
    vec2 uv=vec2(dot(pt,vec3(n.z,0.,-n.x))/planes[i].w,pt.y/(planes[i].w*(i==0?.5625:.65625)))+.5;
    uv+=vec2(.006,.021)*(grain-.5);
    vec2 bounds=abs(uv-.5);
    float fade=(1.-smoothstep(.42,.535,max(bounds.x,bounds.y)))*step(.0,t)*step(facing,-.01);
    vec3 sampleRGB=i==0?texture2D(demo,uv,2.).rgb:i==1?texture2D(projectMap,uv,2.).rgb:texture2D(specs,uv,2.).rgb;
    reflection+=sampleRGB*fade;
  }
  base+=reflection*(.2+.17*fresnel)*(.72+.28*grain);
  base+=rim*.14*gauss(abs(p.x)-5.9)+key*.05*gauss(p.y+2.1);
  float rail=abs(p.x)-1.30;
  base+=key*(beam(rail,86.)*.54+beam(rail,6.)*.13)*smoothstep(1.5,2.9,p.y);
  float stripe=step(.36,fract(atan(p.x,p.y-1.3)*17.19));
  base+=key*(beam(radius-2.27,75.)*.6+beam(radius-2.27,8.)*.14);
  base+=rim*beam(radius-2.4,90.)*stripe*.5;
  gl_FragColor=vec4(base,1.);
}
`;
const skyFS = `
void main(){
  vec3 d=normalize(wp-cameraPosition);
  float a=atan(d.x,-d.z),h=d.y;
  float v=.65+.2*sin(7.*a)+.14*sin(11.*a+tick*.12);
  vec3 b=mix(vec3(.014,.022,.075),key*.55+rim*.12,gauss(h*5.)*v);
  b+=rim*gauss(h*30.)*.34;
  #if THEME==3
    b+=vec3(.43,.42,.39)*gauss((h+.04)*4.)+vec3(.10,.18,.26);
  #elif THEME==5
    b+=rim*.26*smoothstep(.0,.6,h)*(.6+.4*sin(a*27.+tick*.08));
  #elif THEME==1 || THEME==4
    b+=key*.27*gauss((h-.36-.085*sin(7.*a+tick*.12))*8.)*v;
  #endif
  vec2 star=vec2(a,h)*134.;
  float seed=hash(floor(star));
  b+=step(.989,seed)*gauss(length(fract(star)-.5)*7.)*.9;
  for(int i=0;i<2;i++){
    vec3 axis=normalize(i==0?vec3(-.59,.31,-1.):vec3(1.,.27,.39));
    float r=length(d-axis)/(i==0?.196:.12);
    if(r<1.)b=mix(b,vec3(.055,.072,.123)+key*(.14+.77*smoothstep(.64,.99,r)),.9);
    b+=key*beam(r-1.,9.)*.43;
  }
  gl_FragColor=vec4(b,1.);
}
`;

export function interior(worldId, siteId, low = false) {
  const w = worldId,
    s = siteId;
  const scene = new T.Scene(),
    screens = [],
    blocks = [],
    panels = [],
    tasks = [];
  const [, names, palette, rim] = worlds[w],
    key = palette[s];
  const ceramic = [0xb9a080, 0xc6dff7, 0x958db8, 0xfff1d2, 0xccac75, 0x8393bb][
    w
  ];
  const shell = [0x714a3e, 0x466882, 0x45406d, 0x817c77, 0x336057, 0x48375e][w];
  const black = 0x101827,
    alloy = 0x57677f,
    copper = s === 2 ? ceramic : 0xa06842;
  const width = [7.3, 6.9, 7.6, 7.2, 7.5, 7.1][w],
    roof = [5.4, 5.9, 6.4][s];
  const clearX = width - 0.8;
  let seed = 777 + w * 578 + s * 143;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const tick = { value: 0 };
  const materials = new Set(),
    maps = new Set(),
    shapes = new Set();
  function material(fs, vs = simpleVS, options = {}) {
    const mat = new T.ShaderMaterial({
      uniforms: { key: { value: rgb(key) }, rim: { value: rgb(rim) }, tick },
      defines: { THEME: w },
      toneMapped: false,
      vertexShader: vs,
      fragmentShader: lighting + fs,
      ...options,
    });
    materials.add(mat);
    return mat;
  }
  function add(geo, mat) {
    shapes.add(geo);
    materials.add(mat);
    const obj = new T.Mesh(geo, mat);
    scene.add(obj);
    return obj;
  }
  const sky = add(
    new T.SphereGeometry(86, 32, 18),
    material(skyFS, simpleVS, { side: T.BackSide, depthWrite: false }),
  );
  sky.renderOrder = -8;
  const shadows = [],
    centres = [],
    planes = [];
  const deck = material(floorFS);
  deck.uniforms.shadow = { value: shadows };
  deck.uniforms.centres = { value: centres };
  deck.uniforms.planes = { value: planes };
  const ground = add(new T.PlaneGeometry(width * 2 + 0.2, 14.6), deck);
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = 0.8;

  // Each group of repeatable parts becomes one instanced draw. All lighting
  // colours, light strips and patina are encoded per-instance.
  const items = new Map(),
    lightFlares = [],
    rays = [],
    scratch = new T.Object3D();
  const cube = new T.BoxGeometry(),
    drum = new T.CylinderGeometry(1, 1, 1, low ? 10 : 16);
  const donut = new T.TorusGeometry(1, 0.026, low ? 4 : 6, low ? 40 : 68);
  const gem = new T.OctahedronGeometry(1),
    cone = new T.CylinderGeometry(0.07, 1, 1, 6);
  const up = V(0, 1, 0),
    zAxis = V(0, 0, 1),
    xAxis = V(1, 0, 0);
  const rot = (a, y) => new T.Quaternion().setFromAxisAngle(a, y);
  const pitch = (a) => rot(xAxis, a),
    yaw = (a) => rot(up, a),
    roll = (a) => rot(zAxis, a);
  const frame = (point, angle) => (x, y, z) =>
    V(x, y, z).applyQuaternion(angle).add(point);
  function part(g, p, size, col, lit = 0, q = null) {
    if (!items.has(g)) items.set(g, []);
    scratch.position.copy(p);
    scratch.scale.copy(size);
    if (q) scratch.quaternion.copy(q);
    else scratch.quaternion.identity();
    scratch.updateMatrix();
    items.get(g).push([scratch.matrix.clone(), rgb(col), lit]);
  }
  const box = (p, size, col, k = 0, q) => part(cube, p, size, col, k, q);
  const cyl = (p, r, h, col, k = 0, q) => part(drum, p, V(r, h, r), col, k, q);
  const ring = (p, r, col, k = 0, q) => part(donut, p, V(r, r, r), col, k, q);
  const spark = (p, r, col, energy = 0.62) =>
    lightFlares.push([p, r, rgb(col), energy]);
  const line = (a, b, r, col, k = 0, geo = cube) => {
    const v = b.clone().sub(a),
      len = v.length();
    part(
      geo,
      a.clone().lerp(b, 0.5),
      V(r, len, r),
      col,
      k,
      new T.Quaternion().setFromUnitVectors(up, v.normalize()),
    );
  };
  function complete() {
    const mat = material(bodyFS, bodyVS);
    for (const [geo, list] of items) {
      shapes.add(geo);
      const mesh = new T.InstancedMesh(geo, mat, list.length),
        colors = new Float32Array(list.length * 4);
      list.forEach(([m, c, e], i) => {
        mesh.setMatrixAt(i, m);
        c.toArray(colors, i * 4);
        colors[i * 4 + 3] = e;
      });
      geo.setAttribute("tint", new T.InstancedBufferAttribute(colors, 4));
      scene.add(mesh);
    }
    items.clear();
    const haze = material(
      `varying vec2 st;varying vec4 light;
      void main(){
        float radius=length(st);
        float alpha=exp(-radius*4.)*(1.-smoothstep(.78,1.,radius))*light.a;
        gl_FragColor=vec4(light.rgb*alpha,1.);
      }`,
      `attribute vec4 tint;varying vec2 st;varying vec4 light;varying vec3 wp;
      void main(){
        st=position.xy;
        wp=instanceMatrix[3].xyz;
        vec4 p=viewMatrix*vec4(wp,1.);
        p.xy+=position.xy*instanceMatrix[0].x;
        light=tint;
        gl_Position=projectionMatrix*p;
      }`,
      { transparent: true, blending: T.AdditiveBlending, depthWrite: false },
    );
    const panel = new T.PlaneGeometry(2, 2);
    shapes.add(panel);
    const glow = new T.InstancedMesh(panel, haze, lightFlares.length),
      tint = new Float32Array(lightFlares.length * 4);
    lightFlares.forEach(([p, r, c, f], i) => {
      glow.setMatrixAt(i, new T.Matrix4().makeScale(r, r, r).setPosition(p));
      c.toArray(tint, i * 4);
      tint[4 * i + 3] = f;
    });
    panel.setAttribute("tint", new T.InstancedBufferAttribute(tint, 4));
    scene.add(glow);
    const shafts = material(
      `varying vec2 coord;varying vec3 tone;
     void main(){
       float width=mix(.105,1.,coord.y);
       float spread=gauss(coord.x/width*1.74)*pow(1.-coord.y,1.65);
       gl_FragColor=vec4(tone*spread*.28,1.);
     }
   `,
      `attribute vec3 hue;varying vec3 tone;varying vec2 coord;varying vec3 wp;
     void main(){
       tone=hue;
       coord=vec2(position.x,.5-.5*position.y);
       vec3 right=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));
       wp=instanceMatrix[3].xyz+position.x*instanceMatrix[0].x*right;
       wp.y-=coord.y*instanceMatrix[1].y;
       gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
     }
   `,
      {
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
      },
    );
    shafts.forceSinglePass = true;
    const quad = new T.PlaneGeometry(2, 2);
    shapes.add(quad);
    const cones = new T.InstancedMesh(quad, shafts, rays.length),
      hues = new Float32Array(3 * rays.length);
    rays.forEach(([p, w, h, color], i) => {
      cones.setMatrixAt(i, new T.Matrix4().makeScale(w, h, 1).setPosition(p));
      rgb(color).toArray(hues, i * 3);
    });
    quad.setAttribute("hue", new T.InstancedBufferAttribute(hues, 3));
    cones.frustumCulled = false;
    scene.add(cones);
  }
  function panel(kind, p, q, a, b) {
    const map =
      kind === 3 && panels.length > 3
        ? panels[3].uniforms.image.value
        : artwork(w, s, kind, low);
    maps.add(map);
    const mat = material(`varying vec2 uv0;uniform sampler2D image;
    uniform float focused, display;
    void main(){
      vec3 base=texture2D(image,uv0).rgb;
      if(display>0.){
        vec2 pt=uv0-vec2(.731,.439);
        vec2 point=pt*vec2(1.778,1.);
        float theta=atan(point.y,point.x)-tick*.82;
        float sweep=pow(max(0.,cos(theta)),38.)*gauss((length(point)-.27)*48.);
        base+=key*.45*sweep;
      }
      base+=rim*.043*beam(fract(.113*tick)-uv0.y,27.);
      base+=.012*vec3(.37,.73,1.)*(1.+sin(uv0.y*1060.));
      base+=key*.14*focused;
      gl_FragColor=vec4(base,1.);
    }`);
    mat.uniforms.image = { value: map };
    mat.uniforms.focused = { value: 0 };
    mat.uniforms.display = { value: kind === 0 ? 1 : 0 };
    const mesh = add(new T.PlaneGeometry(a, b), mat);
    mesh.position.copy(p);
    mesh.quaternion.copy(q);
    mesh.name = kind === 3 ? names[s] : ["Demo", "Project", "Specs"][kind];
    if (panels.length < 4) panels.push(mat);
    return mesh;
  }
  // Sightlines from the arrival door stay clear. The two side instruments
  // wrap toward the visitor, with enough room to walk behind the cabinets.
  const wing = 3.94 + (s - 1) * 0.07;
  const wingZ = [-1.94, -1.63, -1.8][s];
  for (let i = 0; i < 3; i++) {
    const side = i === 0 ? 0 : i === 1 ? -1 : 1;
    const q = yaw(-side * (0.47 + 0.065 * s));
    const base = V(side * wing, i ? 1.8 : 2.04, i ? wingZ : -2.72 - 0.22 * s);
    const at = frame(base, q);
    const a = i ? 2.34 : 4.16,
      b = i ? (a * 672) / 1024 : a * 0.5625,
      style = i ? rim : key;
    const mesh = panel(i, base, q, a, b);
    const view = at(0, 0, i ? 2.74 : 4.26);
    view.y = 1.7;
    screens.push({
      mesh,
      at: base.toArray(),
      radius: i ? 1.07 : 1.76,
      view: view.toArray(),
    });
    shadows.push(V(base.x, a * 0.68, base.z));
    centres.push(base);
    const normal = zAxis.clone().applyQuaternion(q);
    planes.push(new T.Vector4(normal.x, normal.y, normal.z, a));
    deck.uniforms[["demo", "projectMap", "specs"][i]] =
      mesh.material.uniforms.image;
    for (let j = -1; j <= 1; j++) {
      const v = at(j * a * 0.39, 0, 0.13);
      blocks.push([v.x, v.z, a * 0.19 + 0.21]);
    }
    box(at(0, 0, -0.16), V(a + 0.37, b + 0.39, 0.28), black, 0, q);
    box(at(0, 0, -0.33), V(a + 0.22, b + 0.16, 0.16), shell, 0, q);
    box(at(0, 0, -0.44), V(a * 0.75, b * 0.72, 0.12), black, 0, q);
    for (const sign of [-1, 1]) {
      box(
        at(0, sign * (b * 0.5 + 0.08), -0.034),
        V(a + 0.19, 0.1, 0.08),
        alloy,
        0,
        q,
      );
      box(
        at(sign * (a * 0.5 + 0.065), 0, -0.025),
        V(0.065, b + 0.18, 0.08),
        style,
        0.93,
        q,
      );
      box(
        at(sign * (a * 0.5 + 0.137), 0, -0.14),
        V(0.095, b + 0.28, 0.32),
        ceramic,
        0,
        q,
      );
      box(
        at(sign * a * 0.34, -base.y * 0.61, -0.272),
        V(0.21, base.y * 0.86, 0.35),
        alloy,
        0,
        q,
      );
      box(
        at(sign * a * 0.34, -base.y + 0.43, -0.014),
        V(0.062, 0.52, 0.045),
        style,
        0.76,
        q,
      );
      for (let j = 0; j < 7; j++)
        box(
          at(sign * a * 0.33, 0.41 - j * 0.14, -0.513),
          V(0.41, 0.051, 0.046),
          j === 1 ? style : alloy,
          j === 1 ? 1 : 0,
          q,
        );
    }
    box(at(0, -base.y + 0.087, -0.05), V(a + 0.2, 0.17, 0.85), black, 0, q);
    box(at(0, -base.y + 0.163, 0.38), V(a, 0.039, 0.032), style, 0.72, q);
    const h = -base.y + 0.73,
      slant = q.clone().multiply(pitch(0.21));
    box(at(0, h - 0.12, 0.28), V(a + 0.08, 0.19, 0.81), alloy, 0, slant);
    box(at(0, h - 0.01, 0.28), V(a, 0.048, 0.77), black, 0, slant);
    // Raised keys, individual faders and knurled dials sit on the
    // inclined face rather than a separate flat interface.
    for (let j = -4; j <= 4; j++) {
      const x = j * a * 0.062;
      for (let k = 0; k < 4; k++) {
        const hot = (j + 5 * k + s + i) % 9 === 0;
        const y = h + 0.08 - k * 0.027;
        if (i === 2 || (s === 1 && i === 0 && j > 0)) {
          if (k === 0) {
            box(
              at(x, h + 0.022, 0.304),
              V(a * 0.022, 0.026, 0.43),
              alloy,
              0,
              slant,
            );
            const v = (0.5 + 0.5 * sin(j * 4.62 + s)) * 3;
            box(
              at(x, h + 0.088 - v * 0.027, 0.124 + v * 0.126),
              V(0.112, 0.057, 0.067),
              j % 3 ? ceramic : style,
              j % 3 ? 0 : 1.13,
              slant,
            );
          }
        } else {
          box(
            at(x, y, 0.105 + k * 0.126),
            V(a * 0.049, 0.047, 0.091),
            hot ? style : k === 3 ? ceramic : alloy,
            hot ? 1.06 : 0,
            slant,
          );
          if (!low || k === 1)
            box(
              at(x, y + 0.024, 0.107 + k * 0.126),
              V(a * 0.019, 0.012, 0.023),
              hot ? black : rim,
              hot ? 0 : 0.53,
              slant,
            );
        }
      }
    }
    for (const sign of [-1, 1]) {
      const x = sign * a * 0.386;
      const r = i ? 0.102 : 0.136;
      cyl(at(x, h + 0.05, 0.366), r + 0.026, 0.044, alloy, 0, slant);
      cyl(at(x, h + 0.091, 0.37), r, 0.071, black, 0, slant);
      cyl(at(x, h + 0.138, 0.381), r * 0.95, 0.023, ceramic, 0, slant);
      box(
        at(x, h + 0.155, 0.397),
        V(0.017, 0.013, r * 0.86),
        style,
        1.18,
        slant,
      );
      for (let j = -2; j <= 2; j++)
        box(
          at(x + j * 0.049, h + 0.126, 0.041),
          V(0.029, 0.032, 0.039),
          j <= s ? style : alloy,
          j <= s ? 1.21 : 0,
          slant,
        );
    }
    box(at(0, h - 0.212, 0.688), V(a * 0.69, 0.031, 0.038), style, 0.74, q);
    for (let j = -1; j <= 1; j += 2) {
      const x = j * (a * 0.5 + 0.137);
      for (let k = -2; k <= 2; k++)
        box(
          at(x, k * 0.232, 0.043),
          V(0.049, 0.085, 0.035),
          k === s ? style : black,
          k === s ? 1.06 : 0,
          q,
        );
    }
    box(
      at(0, b * 0.5 + 0.18, 0.014),
      V(a * 0.47, 0.045, 0.066),
      style,
      1.38,
      q,
    );
    spark(at(0, b * 0.5 + 0.18, 0.053), 0.91, style, 0.52);
  }
  // Overhead ID, matching illuminated lintel on the return door.
  const screenSign = V(0, 3.84, -3.41 - 0.22 * s);
  panel(3, screenSign, yaw(0), 3.64, 0.512);
  box(screenSign.clone().add(V(0, 0, -0.127)), V(3.85, 0.66, 0.19), black);
  for (const d of [-1, 1])
    box(
      screenSign.clone().add(V(d * 1.79, 0.72, -0.14)),
      V(0.093, 1.7, 0.084),
      ceramic,
    );
  box(V(0, roof + 0.1, 0.2), V(width * 2, 0.19, 15.9), black);
  box(V(0, roof - 0.094, 0.2), V(3.66, 0.17, 15.9), shell);
  for (let k = 0; k < 9; k++) {
    const z = k * 1.63 - 5.52;
    box(V(0, roof - 0.18, z), V(2.92, 0.072, 1.43), black);
    for (const d of [-1, 1]) {
      box(V(d * 1.27, roof - 0.232, z), V(0.14, 0.062, 1.05), alloy);
      box(
        V(d * 0.97, roof - 0.227, z),
        V(0.17, 0.078, 1.14),
        key,
        k % 3 === s ? 1.18 : 0.42,
      );
    }
    for (let j = -2; j <= 2; j++)
      box(
        V(0, roof - 0.229, z + j * 0.198),
        V(1.34 - 0.18 * Math.abs(j), 0.049, 0.09),
        alloy,
      );
  }
  for (const d of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const z = j * 1.66 - 5.61;
      box(
        V(d * 4.24, roof - 0.088, z),
        V(4.61, 0.16, 1.63),
        j % 3 ? alloy : shell,
      );
      box(V(d * 1.71, roof - 0.202, z), V(0.055, 0.081, 1.52), rim, 0.9);
      box(V(d * 3.89, roof - 0.211, z), V(2.7, 0.09, 0.12), ceramic);
    }
    box(
      V((d * (width + 1.3)) / 2, roof * 0.5, 7.76),
      V(width - 1.3, roof, 0.28),
      shell,
    );
    box(V(d * 1.47, 1.79, 7.53), V(0.41, 3.64, 0.39), alloy);
    box(V(d * 1.34, 1.69, 7.31), V(0.069, 3.33, 0.091), key, 1.25);
    for (let k = 0; k < 5; k++) {
      box(V(d * (2 + k * 0.95), 2.54, 7.49), V(0.78, 4.36, 0.26), black);
      for (let n = 0; n < 9; n++)
        box(
          V(d * (2 + k * 0.95), 1 + n * 0.34, 7.32),
          V(0.65, 0.23, 0.14),
          n % 4 ? alloy : ceramic,
        );
    }
    spark(V(d * 1.34, 3.28, 7.21), 1.66, key);
  }
  box(V(0, roof / 2 + 1.7, 7.68), V(3.1, roof - 3.25, 0.33), black);
  box(V(0, 1.67, 7.91), V(2.74, 3.47, 0.32), black);
  for (const d of [-1, 1]) {
    box(V(d * 0.61, 1.64, 7.69), V(1.187, 3.22, 0.095), alloy);
    box(V(d * 0.61, 1.65, 7.609), V(1.03, 2.74, 0.067), shell);
    for (let j = 0; j < 3; j++)
      box(
        V(d * 0.27, 0.92 + j * 0.22, 7.55),
        V(0.46, 0.051, 0.047),
        rim,
        1.13,
        roll(d * 0.48),
      );
  }
  panel(3, V(0, 3.71, 7.23), yaw(Math.PI), 2.77, 0.39);
  // Steel piers around the glass perimeter. The alternating offset produces
  // a different silhouette in each section, even when looking off-axis.
  const brace = [0.72, 1.34, 0.44, 1.15, 0.96, 0.67][w];
  const lip = (p, q, span) => {
    const at = frame(p, q);
    for (const [y, h, dep, c, lit] of [
      [0.21, 0.42, 0.34, black, 0],
      [0.43, 0.086, 0.39, alloy, 0],
      [0.52, 0.064, 0.29, key, 1.2],
      [0.61, 0.13, 0.21, shell, 0],
      [roof - 0.58, 0.94, 0.5, shell, 0],
      [roof - 0.99, 0.063, 0.59, rim, 0.89],
    ]) {
      box(at(0, y, 0), V(span, h, dep), c, lit, q);
    }
    for (let j = 0; j < 12; j++) {
      const x = ((j - 5.5) * span) / 12;
      box(
        at(x, 0.22, 0.188),
        V(span / 12 - 0.04, 0.29, 0.064),
        j % 2 ? alloy : shell,
        0,
        q,
      );
      if (j % 2)
        box(at(x, roof - 0.66, 0.321), V(span / 26, 0.09, 0.19), ceramic, 0, q);
    }
  };
  lip(V(0, 0, -6.18), yaw(0), width * 2);
  for (const d of [-1, 1]) {
    const q = yaw((-d * Math.PI) / 2);
    lip(V(d * width, 0, 0.77), q, 14.2);
    for (let n = 0; n < 6; n++) {
      const z = -6.02 + n * 2.71;
      const B = (offset, y, advance = 0) =>
        V(d * (width - offset), y, z + advance);
      const skew =
        w === 1 || w === 5 ? (n % 2 ? 0.68 : -0.68) : s === 1 ? 0.31 : 0;
      const start = B(0.42, 0.09),
        knee = B(0.08, 1.24),
        end = B(0.07, roof - 1.58, skew),
        top = B(brace, roof - 0.31, skew);
      line(start, knee, 0.42, shell);
      line(knee, end, 0.29, alloy);
      line(end, top, 0.37, ceramic);
      line(
        B(0.244, 1.25),
        B(0.244, roof - 1.6, skew),
        0.056,
        n % 2 ? rim : key,
        1.19,
      );
      line(
        B(0.32, roof - 1.66, skew),
        B(brace + 0.23, roof - 0.42, skew),
        0.068,
        rim,
        0.95,
      );
      box(B(0.115, 1.17), V(0.58, 0.27, 0.54), black);
      box(B(0.422, 1.17), V(0.072, 0.113, 0.41), key, 1);
      if (s === 2 || n % 2 === 0) {
        line(top, B(2.63, roof - 0.28, skew), 0.19, n % 2 ? alloy : shell);
        cyl(B(1.21, roof - 0.41, skew), 0.26, 0.28, black);
        cyl(B(1.21, roof - 0.57, skew), 0.17, 0.059, rim, 1.22);
        spark(B(1.21, roof - 0.66, skew), 1.58, rim, 0.68);
        rays.push([B(1.21, roof - 0.66, skew), 1.69, roof - 1.01, rim]);
      }
      if (n < 5) {
        for (const y of [0.91, roof - 1.44]) {
          line(B(0.09, y, 0), B(0.09, y, 2.76), 0.034, alloy);
        }
      }
    }
    for (let k = 0; k < 3; k++) {
      const x = d * (2.51 + k * 1.92);
      line(V(x, 0.15, -6.08), V(x - d * brace * 0.7, roof, -6.08), 0.28, alloy);
      line(
        V(x, 0.15, -5.92),
        V(x - d * brace * 0.7, roof, -5.92),
        0.051,
        rim,
        1.14,
      );
    }
  }

  // Crown and central instrument behind the demo station.
  const core = V(0, 2.19, -5.37),
    r = 2.38 + s * 0.151;
  const angles = [12, 6, 24, 18, 13, 8][w] + s * 2;
  const orbitPoint = (a, radius, z) =>
    core.clone().add(V(radius * cos(a), radius * sin(a), z));
  for (let j = 0; j < angles; j++) {
    const a = (tau * j) / angles,
      b = (tau * (j + 1)) / angles;
    const h = r + (s === 1 && j % 2 ? 0.48 : 0),
      next = r + (s === 1 && !(j % 2) ? 0.48 : 0);
    const q = roll(a);
    line(
      orbitPoint(a, h, 0),
      orbitPoint(b, next, 0),
      w === 2 ? 0.117 : 0.26,
      shell,
    );
    line(
      orbitPoint(a, h - 0.16, 0.137),
      orbitPoint(b, next - 0.16, 0.137),
      0.041,
      key,
      1.28,
    );
    box(
      orbitPoint(a, h, 0.067),
      V(0.5, 0.15, 0.25),
      j % 3 ? ceramic : alloy,
      0,
      q,
    );
    box(
      orbitPoint(a, h, 0.204),
      V(0.27, 0.09, 0.069),
      j % 2 ? rim : key,
      1.12,
      q,
    );
    if (j % 3 === 0) spark(orbitPoint(a, h, 0.36), 1.14, key, 0.57);
  }
  if (s !== 1) ring(core, r - 0.36, rim, 1.22);
  if (w === 0 || w === 2 || w === 3) {
    const moving = add(
      new T.TorusGeometry(r + 0.23, 0.032, 4, 54, Math.PI * 0.75),
      new T.MeshBasicMaterial({ color: key }),
    );
    moving.position.copy(core);
    tasks.push((t) => {
      moving.rotation.z = t * 0.18 + s * 1.42;
    });
  }
  // Two flanking exhibits track the function of each world: switching rotors,
  // crystal conduits, profile archives, antennae, bioluminescent trees, city buoys.
  for (const d of [-1, 1]) {
    for (let n = 0; n < 2; n++) {
      const x = d * (n ? width - 1.18 : 5.51 + s * 0.12),
        z = n ? 3.38 + s * 0.47 : -4.51;
      const at = (u, y, v) => V(x + u, y, z + v);
      const m = n ? 0.72 : 1;
      blocks.push([x, z, 1.02 * m + 0.17]);
      for (const [height, size, h, col, e] of [
        [0.11, 1, 0.22, black, 0],
        [0.28, 0.91, 0.13, ceramic, 0],
        [0.4, 0.82, 0.11, key, 1],
        [0.79, 0.75, 0.76, shell, 0],
        [1.13, 0.88, 0.11, alloy, 0],
        [1.23, 0.83, 0.09, rim, 1.14],
      ]) {
        cyl(at(0, height, 0), size * m, h, col, e);
      }
      for (let j = 0; j < 10; j++) {
        const a = (tau * j) / 10;
        box(
          at(0.78 * m * cos(a), 0.746, 0.78 * m * sin(a)),
          V(0.095, 0.42, 0.146),
          j % 2 ? shell : ceramic,
          0,
          yaw(-a),
        );
      }
      spark(at(0, 1.39, 0), 1.64 * m, key, 0.68);
      if (w === 0) {
        const count = 6 + s * 3;
        for (const y of [1.42, 3.48, 3.78]) {
          cyl(at(0, y, 0), 0.67 * m, 0.13, alloy);
          cyl(at(0, y + 0.097, 0), 0.69 * m, 0.075, key, 1.18);
        }
        cyl(at(0, 2.54, 0), 0.37 * m, 2.24, key, 1.2);
        for (let j = 0; j < count; j++) {
          const a = (tau * j) / count;
          const p = (radius, y, off = 0) =>
            at(m * radius * cos(a + off), y, m * radius * sin(a + off));
          line(p(0.52, 1.55), p(0.52, 3.49, 0.42 * s), 0.164, ceramic);
          line(p(0.72, 3.83), p(0.48, roof - 0.44, 0.24), 0.128, copper);
          if (j % 2) line(p(0.78, 1.56), p(0.78, 3.52), 0.048, alloy);
        }
        spark(at(0, 2.52, 0.51), 1.54, key, 0.54);
      } else if (w === 1) {
        for (let j = 0; j < 6 + s; j++) {
          const a = j * 2.41,
            h = 1.38 + rand() * 1.9;
          const q = roll(0.35 * cos(a)).multiply(pitch(0.35 * sin(a)));
          const pt = at(0.44 * cos(a), 1.36 + h * 0.39, 0.44 * sin(a));
          part(gem, pt, V(0.27, h * 0.61, 0.33), j % 2 ? ceramic : rim, 0, q);
          line(
            pt.clone().addScaledVector(up.clone().applyQuaternion(q), 0.16),
            pt.clone().addScaledVector(up.clone().applyQuaternion(q), h * 0.62),
            0.044,
            key,
            1.25,
          );
        }
        for (let j = 0; j < 2; j++)
          ring(
            at(0, 2.23 + 0.41 * j, 0),
            0.87 + 0.1 * j,
            rim,
            1.14,
            pitch(1.14 + j * 0.48),
          );
      } else if (w === 2) {
        for (let level = 0; level < 7 + s; level++) {
          const y = 1.48 + 0.34 * level;
          const q = yaw(level * 0.17 * (s + 1) * d);
          const plane = frame(at(0, y, 0), q);
          box(plane(0, 0, 0), V(1.42 * m, 0.297, 1.04 * m), shell, 0, q);
          for (const v of [-1, 1]) {
            box(
              plane(0, 0, 0.53 * m * v),
              V(1.23 * m, 0.154, 0.047),
              black,
              0,
              q,
            );
            box(
              plane(-0.29 * m, 0, 0.56 * m * v),
              V(0.46 * m, 0.058, 0.042),
              level % 3 ? key : rim,
              1.19,
              q,
            );
          }
        }
        ring(at(0, 3.2, 0), 1.14 * m, key, 1.3, yaw(-d * 0.52));
      } else if (w === 3) {
        cyl(at(0, 2.49, 0), 0.14, 2.58, ceramic);
        for (let j = 0; j < 10; j++) {
          const a = (tau * j) / 10,
            h = 1.06 + 0.48 * cos(a * 3);
          const p = at(0.51 * m * cos(a), 1.32 + 0.5 * h, 0.51 * m * sin(a));
          cyl(p, 0.12, h, alloy);
          cyl(p.clone().add(V(0, 0.5 * h, 0)), 0.125, 0.08, key, 1.28);
        }
        for (let j = 0; j < 3; j++)
          ring(
            at(0, 2.92, 0),
            m * (0.75 + 0.18 * j),
            j % 2 ? key : rim,
            1.17,
            pitch(j * 1.1).multiply(yaw(d * 0.39 * (s + 1))),
          );
        part(gem, at(0, 3.77, 0), V(0.159, 0.31, 0.159), key, 1.64);
        spark(at(0, 3.75, 0.06), 1.6, key, 1.22);
      } else if (w === 4) {
        for (let j = 0; j < 9 + s * 2; j++) {
          const a = j * 2.43,
            h = 1.38 + rand() * 1.89;
          const point = (r, h, off = 0) =>
            at(m * r * cos(a + off), h, m * r * sin(a + off));
          const root = point(0.38, 1.15),
            branch = point(0.23, 1.1 + h * 0.46, 0.65),
            bud = point(0.86, 1.14 + h);
          line(root, branch, 0.13, shell, 0, drum);
          line(branch, bud, 0.098, ceramic, 0, cone);
          for (let k = 0; k < 5; k++) {
            const pt = bud
              .clone()
              .add(
                V(
                  0.25 * cos(a + k * 2.4),
                  0.116 * k - 0.21,
                  0.25 * sin(a + k * 2.4),
                ),
              );
            part(
              gem,
              pt,
              V(0.12, 0.39, 0.106),
              k % 4 ? key : rim,
              k % 2 ? 1.06 : 0,
              roll(k * 1.26 + a),
            );
          }
          if (j % 3 === 0) spark(bud, 1.12, key, 0.58);
        }
      } else {
        for (let j = 0; j < 12; j++) {
          const h = 1.18 + rand() * 2.3,
            x1 = 0.52 * cos(j * 2.4),
            z1 = 0.52 * sin(j * 2.4);
          box(at(x1, 1.2 + h * 0.5, z1), V(0.21, h, 0.19), alloy);
          box(
            at(x1, 1.29 + h, z1),
            V(0.191, 0.16, 0.18),
            j % 2 ? key : rim,
            1.21,
          );
          for (let k = 0; k < 4; k++)
            box(
              at(x1, 1.09 + h - k * 0.13, z1),
              V(0.24, 0.05, 0.21),
              j % 2 ? rim : key,
              0.94,
            );
        }
        for (let j = 0; j < 3; j++)
          ring(at(0, 1.47 + j * 1.17, 0), 0.99 * m, key, 1.22, pitch(1.57));
      }
    }
  }

  // A different ceiling assembly for each family, with a different plan
  // and span for each of its three rooms. All fittings sit above head height.
  for (const d of [-1, 1]) {
    const ax = d * (2.71 + s * 0.32),
      az = -2.16 + s * 0.38;
    const focus = V(ax, roof - 0.48, az);
    if (w === 0) {
      // Copper bus bars, insulated ceramic clamps and cast steel crown.
      for (let k = 0; k < 4; k++) {
        const x = d * (2.25 + k * 0.27);
        line(
          V(x, roof - 0.43, -5.87),
          V(x, roof - 0.43, 7.3),
          0.115,
          k === s ? key : copper,
          k === s ? 0.87 : 0,
          drum,
        );
        for (let n = 0; n < 8; n++) {
          const z = -5 + n * 1.65;
          cyl(
            V(x, roof - 0.43, z),
            0.165,
            0.23,
            n % 2 ? black : ceramic,
            0,
            pitch(Math.PI / 2),
          );
        }
      }
      for (let n = 0; n < 3; n++) {
        const z = n * 2.48 - 3.1;
        box(V(d * 3.68, roof - 0.76, z), V(3.22, 0.37, 0.4), black);
        for (let j = 0; j < 12; j++) {
          box(
            V(d * (2.29 + j * 0.25), roof - 0.76, z + 0.216),
            V(0.124, 0.281, 0.045),
            j % 2 ? key : alloy,
            j % 2 ? 0.89 : 0,
            roll(-0.42),
          );
        }
        line(
          V(d * 5.1, roof - 0.86, z),
          V(d * 6.76, roof - 2.22, z),
          0.24,
          alloy,
        );
      }
    } else if (w === 1) {
      // A suspended field of faceted ice crystals.
      for (let k = 0; k < 27; k++) {
        const x = d * (1.81 + rand() * 3.93),
          z = rand() * 7.7 - 5.4;
        const h = 0.24 + rand() ** 2 * (1.7 + 0.22 * s);
        part(
          gem,
          V(x, roof - h * 0.43, z),
          V(0.24, h * 0.61, 0.31),
          k % 3 ? ceramic : key,
          k % 3 ? 0 : 1.04,
          roll(rand() * 0.47 - 0.24),
        );
        if (k % 5 === 1) spark(V(x, roof - h, z), 1.29, key, 0.56);
      }
      for (let k = 0; k < 3; k++) {
        const z = k * 2.41 - 4.42;
        for (const t of [0, 0.153]) {
          line(
            V(d * 1.72, roof - 0.68 + t, z),
            V(d * 5.69, roof - 1.36 + t, z),
            t ? 0.146 : 0.048,
            t ? alloy : key,
            t ? 0 : 1.36,
          );
          line(
            V(d * 5.69, roof - 1.36 + t, z),
            V(d * 6.57, roof - 2.44 + t, z),
            t ? 0.146 : 0.048,
            t ? alloy : key,
            t ? 0 : 1.36,
          );
        }
        box(V(d * 5.69, roof - 1.3, z), V(0.274, 0.31, 0.29), ceramic);
        spark(V(d * 5.69, roof - 1.36, z + 0.23), 0.74, key, 0.55);
      }
    } else if (w === 2) {
      // Twin mechanical orreries.
      const centre = focus.clone().add(V(0, -0.87, 0));
      cyl(focus, 0.063, 1.72, ceramic);
      const moon = add(
        new T.SphereGeometry(0.45, 20, 12),
        material(
          `
       varying vec3 pn;
       void main(){
         vec3 eye=normalize(cameraPosition-wp);
         float phase=pow(1.-abs(dot(eye,normalize(pn))),2.);
         float light=max(.0,dot(normalize(pn),normalize(vec3(.67,.48,.31))));
         gl_FragColor=vec4(mix(vec3(.08,.046,.19),key,light*.55+phase),1.);
       }
     `,
          `
       varying vec3 wp,pn;
       void main(){
         pn=normal;
         wp=position+modelMatrix[3].xyz;
         gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
       }
     `,
        ),
      );
      moon.position.copy(centre);
      for (let k = 0; k < 4; k++) {
        const orbit = add(
          new T.TorusGeometry(0.65 + 0.14 * k, 0.014, 4, 48),
          new T.MeshBasicMaterial({ color: k % 2 ? key : rim }),
        );
        orbit.position.copy(centre);
        orbit.rotation.x = 0.49 + k * 0.28;
        tasks.push((t) => {
          orbit.rotation.y = 0.17 * t + d * 0.6 * k;
        });
      }
    } else if (w === 3) {
      // Brass astrolabe and radial vanes.
      for (let k = 0; k < 3; k++) {
        const p = V(ax, roof - 0.38 - k * 0.31, az);
        ring(
          p,
          1.46 - 0.26 * k,
          k % 2 ? ceramic : key,
          k % 2 ? 0 : 1.21,
          pitch(Math.PI / 2),
        );
      }
      for (let k = 0; k < 18; k++) {
        const angle = (tau * k) / 18;
        line(
          V(ax + 1.43 * cos(angle), roof - 0.36, az + 1.43 * sin(angle)),
          V(ax + 0.95 * cos(angle), roof - 1.03, az + 0.95 * sin(angle)),
          0.062,
          k % 2 ? ceramic : copper,
        );
      }
      cyl(V(ax, roof - 0.62, az), 0.41, 0.66, alloy);
      cyl(V(ax, roof - 1.01, az), 0.34, 0.092, rim, 1.45);
      spark(V(ax, roof - 1.15, az), 1.51, rim, 0.92);
      rays.push([V(ax, roof - 1.12, az), 1.67, 3.45, rim]);
    } else if (w === 4) {
      // The canopy grows inward from the dark perimeter.
      for (let k = 0; k < 8; k++) {
        const angle = (k * tau) / 8;
        const z = -3.45 + k * 0.99;
        let tip = V(d * 6.74, roof - 1.82, z);
        for (let j = 0; j < 8; j++) {
          const pt = V(
            d * (6.23 - j * 0.61),
            roof - 0.52 - 0.49 * cos(angle + j * 0.64),
            z + 0.58 * sin(j * 1.19),
          );
          line(tip, pt, 0.138 - j * 0.012, shell, 0, drum);
          for (let n = 0; n < 4; n++) {
            const p = pt
              .clone()
              .add(
                V(rand() * 0.42 - 0.21, -rand() * 0.46, rand() * 0.68 - 0.34),
              );
            part(
              gem,
              p,
              V(0.18, 0.48, 0.096),
              n === 1 ? key : shell,
              n === 1 ? 0.71 : 0,
              roll(angle + rand() * 2.21),
            );
          }
          if (j === s + 3) {
            const bud = pt.clone().add(V(0, -0.38, 0));
            part(gem, bud, V(0.14, 0.32, 0.14), rim, 1.21);
            spark(bud, 1.29, rim, 0.76);
          }
          tip = pt;
        }
      }
    } else {
      // Parallel waves of hanging fibre emitters.
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 28; j++) {
          const x = d * (1.94 + 0.142 * j),
            z = k * 1.44 - 3.94;
          const h =
            0.55 + 0.84 * (0.5 + 0.5 * sin(0.29 * j + 0.85 * k + s)) + 0.26 * s;
          box(V(x, roof - h * 0.5, z), V(0.071, h, 0.069), alloy);
          box(
            V(x, roof - h, z),
            V(0.078, 0.28, 0.078),
            k % 2 ? key : rim,
            1.24,
          );
          if (j % 9 === 0) spark(V(x, roof - h - 0.14, z), 0.73, key, 0.61);
        }
    }
    // Shelf consoles alongside the exit pods.
    const deskX = d * (width - 1.08),
      deskZ = 0.08 + 0.36 * s;
    blocks.push([deskX, deskZ, 1.08]);
    const pos = frame(V(deskX, 0, deskZ), yaw((-d * Math.PI) / 2));
    const q = yaw((-d * Math.PI) / 2);
    box(pos(0, 0.52, 0), V(1.63, 1.04, 0.77), black, 0, q);
    box(pos(0, 1.02, 0), V(1.86, 0.21, 0.97), shell, 0, q);
    box(pos(0, 1.17, 0), V(1.62, 0.08, 0.87), alloy, 0, q);
    for (let j = -4; j <= 4; j++) {
      box(
        pos(j * 0.17, 0.51, 0.398),
        V(0.083, 0.64, 0.07),
        j % 3 ? alloy : rim,
        j % 3 ? 0 : 0.87,
        q,
      );
      box(
        pos(j * 0.17, 1.23, 0.29),
        V(0.117, 0.035, 0.078),
        j % 2 ? key : black,
        j % 2 ? 1 : 0,
        q,
      );
    }
    cyl(pos(0, 1.24, -0.07), 0.31, 0.06, key, 1.16);
    const concept =
      s === 0
        ? new T.IcosahedronGeometry(0.35, 0)
        : s === 1
          ? new T.TorusKnotGeometry(0.243, 0.061, 40, 5)
          : new T.OctahedronGeometry(0.41, 1);
    const diagram = add(
      concept,
      new T.MeshBasicMaterial({ color: key, wireframe: true }),
    );
    diagram.position.copy(pos(0, 1.77, -0.07));
    spark(pos(0, 1.64, -0.07), 1.06, key, 0.59);
    tasks.push((t) => {
      diagram.rotation.y = t * 0.58;
      diagram.rotation.x = 0.41 * t;
    });
  }
  // Exterior relief beyond the windows changes with orientation and distance.
  const count = low ? 72 : 126;
  for (let j = 0; j < count; j++) {
    const a = (tau * j) / count,
      rad = 12 + rand() * 19,
      x = rad * cos(a),
      z = rad * sin(a);
    const h = rand() ** 2 * 6 - 1.24,
      b = 0.62 + rand() * 1.37;
    if (w === 0 || w === 2 || w === 5) {
      box(V(x, h - 5, z), V(b, 10, b), shell);
      box(
        V(x, h - 0.16, z),
        V(b + 0.062, 0.117, b + 0.062),
        j % 2 ? key : rim,
        1.16,
      );
      cyl(V(x, h + 0.32, z), 0.094, 1.2, ceramic);
      for (let k = 0; k < 4; k++)
        box(
          V(x, h - 0.6 - k * 0.27, z),
          V(b + 0.04, 0.062, b + 0.046),
          k % 2 ? alloy : key,
          k % 2 ? 0 : 0.9,
        );
    } else if (w === 3) {
      cyl(V(x, h - 2.4, z), b, 0.39, alloy);
      cyl(V(x, h - 2.2, z), b, 0.069, key, 1.19);
      part(cone, V(x, h - 4.11, z), V(b, 3.54, b), ceramic, 0, pitch(Math.PI));
      for (let k = -1; k <= 1; k++)
        box(
          V(x + k * 0.33, h - 1.08, z),
          V(0.23, 2.34 + rand(), 0.28),
          ceramic,
        );
    } else if (w === 1) {
      part(
        gem,
        V(x, h - 6, z),
        V(b * 1.3, 7.18, b),
        alloy,
        0,
        roll(rand() * 0.48 - 0.24),
      );
    } else {
      cyl(V(x, h - 3, z), 0.25, 8, shell);
      for (let k = 0; k < 5; k++)
        part(
          gem,
          V(x + rand() * 2 - 1, h + rand(), z + rand() * 2 - 1),
          V(b, 0.66, b),
          k % 2 ? shell : key,
          k === 0 ? 0.78 : 0,
          roll(k * 0.34),
        );
    }
  }
  complete();
  const dustG = new T.BufferGeometry(),
    dust = [];
  for (let i = 0; i < (low ? 230 : 550); i++)
    dust.push((rand() - 0.5) * 13, rand() * (roof - 0.28), rand() * 12 - 5);
  dustG.setAttribute("position", new T.Float32BufferAttribute(dust, 3));
  shapes.add(dustG);
  const dustM = material(
    `varying float intensity;void main(){
   vec2 uv=gl_PointCoord-.5;
   gl_FragColor=vec4(mix(key,rim,.41)*exp(-dot(uv,uv)*17.)*intensity,1.);
 }`,
    `uniform float tick;varying vec3 wp;varying float intensity;
   void main(){
     wp=position+.29*sin(position.zyx*2.+tick*vec3(.26,.49,.15));
     vec4 p=viewMatrix*vec4(wp,1.);intensity=(.44+.32*sin(tick+wp.z))*smoothstep(.63,1.42,-p.z);
     gl_Position=projectionMatrix*p;gl_PointSize=clamp(17./max(.1,-p.z),1.,9.);
   }`,
    { blending: T.AdditiveBlending, transparent: true, depthWrite: false },
  );
  scene.add(new T.Points(dustG, dustM));
  return {
    scene,
    screens,
    maps: [...maps],
    blocks,
    min: [-clearX, -4.78],
    max: [clearX, 6.87],
    update(time, activeScreenIndex = -1) {
      tick.value = time;
      tasks.forEach((fn) => fn(time));
      for (let i = 0; i < 3; i++)
        panels[i].uniforms.focused.value = activeScreenIndex === i ? 1 : 0;
    },
    dispose() {
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      for (const g of shapes) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of maps) {
        t.dispose();
        t.image.width = t.image.height = 1;
      }
      scene.clear();
    },
  };
}
