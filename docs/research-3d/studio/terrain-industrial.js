import { economy } from "./quality.js";
import * as T from "three";

const V = (x, y, z) => new T.Vector3(x, y, z);
const { sin, cos, PI, abs, max } = Math,
  tau = 2 * PI;
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (p) => p * p * (3 - 2 * p);

// Colours are authored in display space, including the analytical sky.
const common = `
uniform float t,trigger;
uniform vec3 sun;
varying vec3 wp;
float hash(vec2 p) {
  vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),
             mix(hash(i+vec2(0.,1)),hash(i+1.),f.x),f.y);
}
float fbm(vec2 p){
  float n=0., k=.5;
  for(int i=0;i<5;i++){
    n+=k*noise(p);
    p=mat2(1.63,1.22,-1.22,1.63)*p+17.5;
    k*=.50;
  }
  return n;
}
float sq(float x){return x*x;}
vec3 mist(vec3 rgb){
  float d=length(wp-cameraPosition);
  float facing=max(0.,dot(normalize(wp-cameraPosition),sun));
  vec3 haze=CLOUD ? mix(vec3(.47,.68,.85),vec3(1.,.87,.66),pow(facing,4.)):
                    mix(vec3(.68,.31,.24),vec3(1.,.62,.33),pow(facing,6.));
  float fog=1.-exp(-pow(max(0.,d-12.)*(CLOUD?.012:.0145),1.62));
  if(!CLOUD){
    vec3 ray=normalize(wp-cameraPosition)-sun;
    float scattering=exp(-length(ray)*3.)*smoothstep(9.,60.,d);
    fog+=(1.-fog)*scattering*.46;
    rgb+=vec3(1.,.47,.16)*scattering*.14;
  }
  fog+=.085*(1.-fog)*exp(-max(0.,wp.y)*.22);
  return mix(rgb,haze,fog);
}
`;

const skyFS = `
void main(){
  vec3 rd=normalize(wp-cameraPosition);
  float height=max(0.,rd.y);
  float a=length(rd-sun);
  vec3 horizon=CLOUD?vec3(.99,.83,.63):vec3(1.,.44,.18);
  vec3 top=CLOUD?vec3(.018,.12,.27):vec3(.075,.037,.16);
  vec3 mid=CLOUD?vec3(.21,.53,.79):vec3(.60,.18,.18);
  vec3 sky=mix(horizon,mid,smoothstep(0.,.33,height));
  sky=mix(sky,top,smoothstep(.22,.79,height));
  vec2 pane=rd.xz/(max(-.12,rd.y)+.22);
  vec2 drift=vec2(.005*t,0.);
  float cloud=fbm(pane*vec2(2.2,4.6)+drift);
  float veins=fbm(pane*vec2(4.8,16.)+cloud*1.8+drift);
  float strands=smoothstep(.4,.7,.6*cloud+.4*veins);
  sky=mix(sky,mid*.64+vec3(1.,.67,.38)*smoothstep(.6,.84,cloud),strands*.64);
  vec3 moon=normalize(CLOUD?vec3(.78,.29,-1.):vec3(.16,.335,-1.));
  float r=length(rd-moon)/(CLOUD?.22:.155);
  if(r<1.) {
    vec3 normal=normalize((rd-moon)*6.-moon*sqrt(1.-r*r));
    float shine=pow(max(0.,dot(normal,sun)),.7);
    float dust=fbm(rd.xy*36.);
    sky=mix(sky,sky*.76+vec3(.99,.79,.53)*(shine+.17)*(dust+.5),.77*(1.-strands));
    sky+=vec3(.75,.6,.42)*exp(-abs(1.-r)*86.)*(.3+shine);
  }
  sky+=vec3(1.,.63,.31)*(.52*exp(-a*4.)+.74*exp(-a*13.));
  sky+=vec3(1.,.91,.67)*(1.-smoothstep(.056,.059,a));
  sky+=vec3(1.,.71,.48)*.2*exp(-abs(rd.y-sun.y)*220.-a*4.);
  sky=mix(sky,mist(horizon),1.-smoothstep(-.09,.02,rd.y));
  if(CLOUD){
    float arc=abs(rd.y-.54*rd.x-.16);
    sky+=vec3(.89,.74,.51)*(.14*exp(-arc*32.)+.31*exp(-arc*500.));
  }
  gl_FragColor=vec4(sky+.011*(hash(gl_FragCoord.xy)-.5),1.);
}
`;

const groundFS = `
uniform sampler2D shadows;
varying vec3 vn;
void main(){
  vec3 n=normalize(vn);
  vec2 st=wp.xz+wp.y*vec2(.16,.87);
  vec3 rgb;
  #if IS_CLOUD
    float a=fbm(st*.214+t*.017);
    float b=fbm(st*.97+vec2(a*1.8,t*.008));
    float k=smoothstep(-9.,.65,wp.y+a*3.+b*3.2);
    float thick=fbm(st*.35+vec2(1.1*b,t*.013));
    float occ=fbm(st*.35+vec2(1.1*b,t*.013)+sun.xz*.37);
    float light=clamp(dot(n,sun)*.4+.45+(thick-occ)*3.5+.61*(a+b-1.),0.,1.);
    rgb=mix(vec3(.17,.29,.49),vec3(.73,.84,.97),k);
    rgb=mix(rgb,vec3(1.,.87,.68),light*(.26+.74*k));
    rgb+=(a+b-.96)*.11;
    rgb=mix(rgb,vec3(1.,.92,.81),smoothstep(.99,1.71,a+thick)*.52);
  #else
    float a=fbm(st*.26), b=fbm(st*4.1);
    float strata=.5+.5*sin(wp.y*8.+a*1.9+sin(a*5.)+b*.7);
    n=normalize(n+vec3(a*.35-.19,b*.39-.14,.14-a*.36));
    float ndl=max(0.,dot(n,sun));
    float height=smoothstep(.24,7.,wp.y);
    vec3 dust=mix(vec3(.39,.117,.065),vec3(.92,.445,.18),a);
    vec3 rock=mix(vec3(.19,.068,.061),vec3(.69,.245,.125),a*.72+.28*strata);
    rgb=mix(dust,rock,max(height,1.-n.y))*(.68+.47*b);
    rgb*=vec3(.34,.36,.52)+vec3(1.25,.96,.67)*ndl;
    rgb+=vec3(.063,.035,.057)*max(0.,n.y);
    vec2 delta=wp.xz-vec2(0.,0.);
    float shade=exp(-.017*dot(delta,delta));
    rgb*=1.-.73*shade;
    float trackShadow=exp(-abs(wp.x+.93+sin(wp.z*.16))*.76);
    rgb*=1.-trackShadow*.57*smoothstep(.2,6.,wp.z);
    rgb*=1.-.62*exp(-abs(abs(wp.x)-6.38)*1.22-abs(wp.z+.1)*.39);
    rgb*=1.-.59*exp(-abs(abs(wp.x)-12.14)*.37-abs(wp.z+7.)*.29);
    rgb+=vec3(.68,.275,.078)*exp(-.055*length(wp-cameraPosition))*.23;
    rgb*=1.-smoothstep(.015,.78,texture2D(shadows,wp.xz*.01+.5).r)*.62;
    rgb+=.021*(hash(gl_FragCoord.xy)-.5);

  #endif
  gl_FragColor=vec4(mist(rgb),1.);
}
`;

const alloyFS = `
varying vec3 vn,paint;
varying float light;
void main(){
  vec3 eye=normalize(cameraPosition-wp);
  vec3 n=normalize(vn);
  float sheen=pow(1.-abs(dot(eye,n)),3.);
  float ndl=max(0.,dot(n,sun));
  vec3 fill=CLOUD?vec3(.29,.39,.55):vec3(.23,.23,.30);
  vec3 base=paint*(fill+max(0.,n.y)*.27+vec3(.98,.7,.37)*ndl);
  float spec=pow(max(0.,dot(n,normalize(eye+sun))),19.);
  base+=vec3(1.,.77,.53)*(.68*spec+sheen*(.18+.45*ndl));
  vec2 st=wp.xz*(abs(n.y))+wp.xy*abs(n.z)+wp.zy*abs(n.x);
  vec2 uv=st*vec2(1.21,1.64);
  float tile=hash(floor(uv));
  vec2 edge=min(fract(uv),1.-fract(uv));
  float detail=1.-smoothstep(.04,.14,length(fwidth(uv)));
  float seam=1.-smoothstep(.003,.019,min(edge.x,edge.y));
  float panel=.91+tile*.14-.41*seam;
  base*=mix(1.,panel,detail);
  base+=sheen*vec3(.21,.12,.058);
  if(light>0.)base=paint*light;
  if(!CLOUD) {
    float reflected=exp(-.21*abs(wp.z))*exp(-.12*abs(wp.x));
    base+=vec3(.045,.215,.25)*reflected*(1.-.44*trigger);
    base+=vec3(.9,.23,.033)*max(0.,n.y)*.14;
    if(wp.y<1.6)base*=.66+.21*wp.y;
    if(abs(wp.x)>14.) {
      // Rubbed metal breaks up the cast shadows high on the cooling stacks.
      float grime=noise(st*vec2(8.,1.4));
      base*=.82+grime*.31;
      base+=vec3(.29,.13,.06)*max(0.,n.y)*grime;
    }
  }

  gl_FragColor=vec4(mist(base),1.);
}
`;

export function industrial(index) {
  const cloud = index === 3;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(53, 1, 0.08, 600);
  let seed = cloud ? 51535 : 917;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const sun = V(cloud ? -0.074 : -0.52, cloud ? 0.156 : 0.172, -1).normalize();
  const size = 384,
    shadowData = new Uint8Array(size * size);
  const shadowMap = new T.DataTexture(shadowData, size, size, T.RedFormat);
  shadowMap.magFilter = shadowMap.minFilter = T.LinearFilter;
  shadowMap.needsUpdate = true;
  function occlude(x, z, r, strength = 0.8) {
    x = (x * 0.01 + 0.5) * size;
    z = (z * 0.01 + 0.5) * size;
    r *= size * 0.01;
    for (let j = max(0, Math.floor(z - r)); j <= z + r && j < size; j++)
      for (let i = max(0, Math.floor(x - r)); i <= x + r && i < size; i++) {
        const k = i + j * size;
        const falloff = clamp(1 - ((i - x) ** 2 + (j - z) ** 2) / (r * r));
        shadowData[k] = max(shadowData[k], 255 * strength * falloff);
      }
  }
  const uniforms = {
    t: { value: 0 },
    trigger: { value: 0 },
    sun: { value: sun },
    shadows: { value: shadowMap },
  };
  const shader = (frag, vert = "", opts = {}) =>
    new T.ShaderMaterial({
      uniforms: { ...uniforms },
      toneMapped: false,
      defines: { CLOUD: cloud ? "true" : "false", IS_CLOUD: cloud ? 1 : 0 },
      fragmentShader: common + frag,
      vertexShader:
        vert ||
        `varying vec3 wp;void main(){
      wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`,
      ...opts,
    });
  const put = (geo, mat) => {
    const obj = new T.Mesh(geo, mat);
    scene.add(obj);
    return obj;
  };
  const sky = put(
    new T.SphereGeometry(380, 32, 20),
    shader(skyFS, "", { side: T.BackSide, depthWrite: false }),
  );
  sky.renderOrder = -10;
  // Flight coordinates are generated alongside the structures, so the visual
  // centre, approach and solid envelopes stay in the same reference frame.
  const sites = [],
    blocks = [];
  const flight = {
    start: cloud ? [0.45, 12.55, 35.5] : [0.8, 8.25, 26],
    look: cloud ? [0, 7.1, 0] : [0, 6.4, 0],
    min: cloud ? [-35, 0.45, -33] : [-17.8, 2.25, -19],
    max: cloud ? [35, 23, 58] : [17.8, 24, 39],
    speed: cloud ? 8.6 : 7.6,
    sites,
    blocks,
    sync: () => sky.position.copy(camera.position),
  };
  const waves = Array.from({ length: 7 }, () => [
    random() * 15,
    random() * 15,
    random() * 15,
  ]);
  function terrain(x, z) {
    let a = 0,
      amp = 1;
    for (const [dx, dz, angle] of waves) {
      let u = ((x * cos(angle) + z * sin(angle)) * 0.116) / amp + dx;
      let v = ((z * cos(angle) - x * sin(angle)) * 0.129) / amp + dz;
      a += amp * (sin(u + 0.6 * sin(v)) * cos(v + 0.8 * sin(u * 0.6)));
      amp *= 0.509;
    }
    if (cloud) return -6 + a * 1.82;
    const k = clamp((abs(x + sin(z * 0.116) * 3) - 11) / 16);
    const wall = max(clamp((-z - 14) / 34), clamp((z - 57) / 18));
    // A navigable basin surrounded by high rock shelves. The walkable
    // interior remains below the lowest accepted flight altitude.
    const rim = ease(clamp((abs(x) - 18.8) / 5));
    const peaks = 0.73 + 0.28 * sin(x * 0.237 + z * 0.228) + 0.24 * a;
    return (
      -0.35 +
      a * 0.52 +
      max(k * (0.52 + 10 * rim), wall * 13) *
        (peaks + 0.14 * ease(clamp((peaks - 0.73) * 10)))
    );
  }
  const groundGeo = new T.PlaneGeometry(220, 214, 248, 226);
  const pos = groundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / 110,
      v = pos.getY(i) / 107;
    const x = 74 * u + 212 * u ** 7,
      z = 69 * v + 192 * v ** 7 - 14;
    pos.setXYZ(i, x, terrain(x, z), z);
  }
  groundGeo.computeVertexNormals();
  put(
    groundGeo,
    shader(
      groundFS,
      `varying vec3 vn,wp;void main(){
    vn=-normal;wp=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }`,
      { side: T.DoubleSide },
    ),
  );
  // Composite the mechanical parts into one instanced batch per primitive.
  const batches = new Map();
  const rotated = new T.Object3D(),
    up = V(0, 1, 0);
  const boxG = new T.BoxGeometry(),
    cylG = new T.CylinderGeometry(1, 1, 1, 12);

  const stoneG = new T.DodecahedronGeometry(1, 0);
  function piece(geo, p, s, col, light = 0, q = null) {
    if (!batches.has(geo)) batches.set(geo, []);
    rotated.position.copy(p);
    rotated.scale.copy(s);
    if (q) rotated.quaternion.copy(q);
    else rotated.quaternion.identity();
    rotated.updateMatrix();
    batches
      .get(geo)
      .push([
        rotated.matrix.clone(),
        new T.Color(col).convertLinearToSRGB(),
        light,
      ]);
  }
  const box = (p, s, c, l = 0, q = null) => piece(boxG, p, s, c, l, q);
  const cyl = (p, r, h, c, l = 0, q = null) =>
    piece(cylG, p, V(r, h, r), c, l, q);
  const rot = (axis, angle) => new T.Quaternion().setFromAxisAngle(axis, angle);
  const segment = (a, b, r, c, l = 0) => {
    const vec = b.clone().sub(a);
    box(
      a.clone().lerp(b, 0.5),
      V(r, vec.length() + 0.012, r),
      c,
      l,
      new T.Quaternion().setFromUnitVectors(up, vec.normalize()),
    );
  };
  const flush = () => {
    const mat = shader(
      alloyFS,
      `
      attribute float emissive;
      varying float light;
      varying vec3 wp,vn,paint;
      void main(){
        wp=(instanceMatrix*vec4(position,1.)).xyz;
        mat3 m=mat3(instanceMatrix);
        vn=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
        paint=instanceColor;light=emissive;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }
    `,
    );
    for (const [geo, list] of batches) {
      const obj = new T.InstancedMesh(geo, mat, list.length);
      const glow = new Float32Array(list.length);
      list.forEach(([matrix, color, light], i) => {
        obj.setMatrixAt(i, matrix);
        obj.setColorAt(i, color);
        glow[i] = light;
      });
      geo.setAttribute("emissive", new T.InstancedBufferAttribute(glow, 1));
      obj.frustumCulled = false;
      scene.add(obj);
    }
    batches.clear();
  };
  const anim = [];
  const ink = 0x252934,
    steel = 0x727786,
    ivory = 0xf4f4e4,
    copper = 0xc7793f;
  const ice = 0x55eaff,
    flame = 0xff8f31;
  const plane = new T.PlaneGeometry(2, 2);
  function halo(p, r, c, level) {
    const mat = shader(
      `
      varying vec2 st;
      uniform vec3 hue;uniform float strength;
      void main(){
        float a=length(st);
        float f=(exp(-a*5.)*.8+exp(-a*17.)*.83)*(1.-smoothstep(.75,1.,a));
        gl_FragColor=vec4(hue*f*strength,1.);
      }
    `,
      `
      varying vec3 wp;varying vec2 st;
      void main(){
        st=position.xy;
        wp=modelMatrix[3].xyz;
        vec4 pos=viewMatrix*vec4(wp,1.);
        pos.xy+=position.xy*length(modelMatrix[0].xyz);
        gl_Position=projectionMatrix*pos;
      }`,
      { transparent: true, blending: T.AdditiveBlending, depthWrite: false },
    );
    mat.uniforms.hue = { value: new T.Color(c).convertLinearToSRGB() };
    mat.uniforms.strength = { value: level };
    const obj = put(plane, mat);
    obj.position.copy(p);
    obj.scale.setScalar(r);
    return obj;
  }
  // A curved track with a moving luminous packet and a highlight along its rails.
  function route(path, side, id) {
    const arc = new T.CatmullRomCurve3(path);
    const hue = side ? flame : ice;
    // Short overlapping clearance cylinders follow the rail bends.
    const steps = Math.ceil(arc.getLength() / (cloud ? 1.23 : 1.6));
    for (let i = 1; i < steps; i++) {
      const p = arc.getPointAt(i / steps);
      if (p.z > flight.max[2] + 1 || p.y + 0.65 < flight.min[1]) continue;
      blocks.push([
        p.x,
        p.z,
        cloud ? 0.77 : 1.09,
        cloud ? p.y - 0.86 : -1,
        p.y + 0.52,
      ]);
    }
    const mat = shader(
      `
      varying vec2 tex;
      uniform vec3 hue;
      uniform float order;
      void main(){
        float u=fract(tex.x-t*.18-order*.387);
        float a=smoothstep(.001,.23,u)*(1.-smoothstep(.23,.248,u));
        float b=exp(-abs(.248-u)*97.);
        float on=CLOUD ? (.65+trigger*(.65+.45*sin(tex.x*14.-t*6.))):
                         (order==0.?1.-.68*trigger:.29+trigger);
        gl_FragColor=vec4(mist((hue*(.55+1.4*a)+vec3(.85*b))*on),1.);
      }`,
      `
      varying vec2 tex;varying vec3 wp;
      void main(){wp=position;tex=uv;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
    `,
    );
    mat.uniforms.hue = { value: new T.Color(hue).convertLinearToSRGB() };
    mat.uniforms.order = { value: id };
    put(new T.TubeGeometry(arc, 54, cloud ? 0.057 : 0.084, 5), mat);
    const pkt = halo(path[0], cloud ? 1.5 : 2.2, hue, 1);
    anim.push((t, action) => {
      const v = (((t * 0.18 + id * 0.387 + 0.248) % 1) + 1) % 1;
      pkt.position.copy(arc.getPointAt(v));
      pkt.material.uniforms.strength.value =
        Math.min(v * 10, (1 - v) * 10, 1) *
        (cloud ? 0.7 + action : side ? 0.4 + action : 1.2 - action);
    });
    const span = cloud ? 28 : 78;
    if (!cloud) {
      // The cross-section follows the tangent of the track. Geometric edge
      // lights are carried by the same frame as the bridge deck.
      const verts = [],
        normals = [],
        faces = [],
        colors = [];
      let prev;
      const profile = [
        [-0.58, -0.023],
        [-0.48, 0.063],
        [-0.34, 0.063],
        [-0.29, -0.023],
        [0.29, -0.023],
        [0.34, 0.063],
        [0.48, 0.063],
        [0.58, -0.023],
        [0.58, -0.13],
        [0.58, -0.166],
        [0.58, -0.26],
        [0.48, -0.29],
        [0.32, -0.7],
        [-0.32, -0.7],
        [-0.48, -0.29],
        [-0.58, -0.26],
        [-0.58, -0.166],
        [-0.58, -0.13],
        [-0.58, -0.023],
      ];
      for (let i = 0; i <= 96; i++) {
        const point = arc.getPoint(i / 96),
          tangent = arc.getTangent(i / 96);
        const across = tangent.clone().cross(up).normalize(),
          normal = across.clone().cross(tangent);
        const row = profile.map(([u, v]) =>
          point.clone().addScaledVector(across, u).addScaledVector(normal, v),
        );
        if (prev) {
          for (let j = 1; j < row.length; j++) {
            const v = verts.length / 3;
            const n = row[j]
              .clone()
              .sub(row[j - 1])
              .cross(tangent)
              .normalize();
            const stripe = j === 9 || j === 17;
            const m = stripe
              ? new T.Color(hue).convertLinearToSRGB()
              : new T.Color(
                  j === 4 ? 0x232434 : j % 2 ? 0x737688 : 0x383746,
                ).convertLinearToSRGB();
            for (const point of [row[j - 1], row[j], prev[j], prev[j - 1]]) {
              verts.push(...point.toArray());
              normals.push(...n.toArray());
              colors.push(m.r, m.g, m.b, stripe ? 1.3 : 0);
            }
            faces.push(v, v + 1, v + 2, v, v + 2, v + 3);
          }
        }
        prev = row;
      }
      const deck = new T.BufferGeometry();
      deck.setIndex(faces);
      deck.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
      deck.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
      deck.setAttribute("alloy", new T.Float32BufferAttribute(colors, 4));
      put(
        deck,
        shader(
          alloyFS,
          `attribute vec4 alloy; varying vec3 wp,vn,paint; varying float light;
        void main(){ wp=position;vn=normal;paint=alloy.rgb;light=alloy.a;
          gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
          { side: T.DoubleSide },
        ),
      );
    }
    for (let k = 0; k < span; k++) {
      const a = arc.getPoint(k / span),
        b = arc.getPoint((k + 1) / span);
      if (!cloud) {
        occlude(a.x + 1.5, a.z + 3, 1.25, 0.54);
        if (k % 7 === 0) {
          occlude(a.x, a.z, 1.54);
          box(
            V(a.x, (a.y - 2.72) * 0.5, a.z),
            V(0.48, a.y + 1.28, 0.57),
            steel,
          );
          box(V(a.x, a.y - 0.78, a.z), V(0.79, 0.3, 0.74), ink);
          box(V(a.x, 0.11, a.z), V(0.89, 1.43, 0.91), ink);
          box(V(a.x, 0.77, a.z), V(0.92, 0.087, 0.94), copper);
          for (const v of [-1, 1])
            cyl(V(a.x + v * 0.37, a.y * 0.4, a.z), 0.079, a.y * 0.77, steel);
        }
      } else {
        segment(
          a.clone().add(V(0, -0.2, 0)),
          b.clone().add(V(0, -0.2, 0)),
          0.28,
          ivory,
        );
        segment(
          a.clone().add(V(0, -0.48, 0)),
          b.clone().add(V(0, -0.48, 0)),
          0.087,
          ink,
        );
        if (k % 2 === 0)
          segment(a.clone().add(V(0, -0.46, 0)), b, 0.04, copper);
      }
    }
  }

  if (!cloud) {
    for (let i = 0; i < (economy ? 620 : 1580); i++) {
      const x = random() * 104 - 52,
        z = random() * 96 - 61;
      const y = terrain(x, z),
        r = 0.057 + random() ** 4 * (abs(x) > 14 ? 0.97 : 0.43);
      occlude(x + r * 0.26, z + r * 0.34, r * 1.75, 0.9);
      piece(
        stoneG,
        V(x, y - r * 0.24, z),
        V(r, r * (0.37 + random() * 0.6), r * 0.83),
        random() > 0.56 ? 0x974538 : 0xc3714e,
        0,
        rot(up, i),
      );
    }
    for (let i = 0; i < 145; i++) {
      const sign = random() > 0.5 ? 1 : -1;
      const distance = 14 + random() * 42,
        z = random() * 50 - 34;
      // Keep the approaches to both smaller gates clear from the valley.
      const x = sign * max(distance, z > -9 && z < 14 ? 19.6 : distance);
      const r = random() * 1.4 + 0.6,
        h = random() * 15 + 2;
      if (abs(x) < 21 && z > -22)
        blocks.push([x, z, r * 1.08 + 0.28, -2, h + 2.25]);
      for (let step = 0; step <= h; step += 0.7)
        occlude(
          x + step * 0.72,
          z + step * 1.51,
          r * 2.3,
          0.91 - (0.51 * step) / h,
        );
      for (let j = 0; j < 5; j++)
        box(
          V(x, h - 0.93 - j * 0.51, z + 0.82 * r),
          V(0.38 * r, 0.068, 0.042),
          j === 0 ? ivory : flame,
          0.8,
        );
      box(
        V(x - 0.38 * r, h * 0.5, z + 0.84 * r),
        V(0.12, 0.83 * h, 0.13),
        steel,
      );
      box(V(x, h * 0.5, z), V(r, h, r * 1.6), ink);
      cyl(V(x, h, z), r * 0.18, random() * 4, steel);
      cyl(V(x, h + 0.245, z), r * 0.49, 0.36, steel);
      for (const sign of [-1, 1]) {
        box(
          V(x + 0.39 * r * sign, h - 0.18, z - 0.62 * r),
          V(0.22, 0.61, 0.22),
          copper,
        );
        box(
          V(x + 0.39 * r * sign, h * 0.41, z + 0.81 * r),
          V(0.065, h * 0.67, 0.06),
          steel,
        );
      }
      if (i % 3 === 0) {
        cyl(V(x + r * 0.85, h * 0.39, z), r * 0.38, h * 0.78, steel);
        cyl(V(x + r * 0.85, h * 0.78, z), r * 0.41, 0.28, copper);
      }
      box(V(x, h - 0.3, z), V(r * 1.06, 0.11, r * 1.66), flame, 1);
      if (i % 4 === 0) {
        // Exhaust chimneys with split heat shields.
        for (let j = 0; j < 3; j++) {
          const pz = z + (j - 1) * 0.42 * r;
          const H = (0.56 + 0.07 * j) * h;
          cyl(V(x - 0.63 * r, H * 0.5, pz), 0.143 * r, H, steel);
          for (let k = 0; k < 3; k++)
            cyl(
              V(x - 0.63 * r, H - k * 0.27, pz),
              0.18 * r,
              0.11,
              k === 1 ? flame : copper,
              k === 1 ? 0.98 : 0,
            );
        }
      } else {
        const count = Math.floor(h / 1.22);
        for (let j = 1; j <= count; j++) {
          const y = j * 1.08;
          box(
            V(x + 0.25 * r, y, z + 0.815 * r),
            V(0.19 * r, 0.57, 0.06),
            steel,
          );
          box(
            V(x + 0.25 * r, y, z + 0.824 * r),
            V(0.08 * r, 0.4, 0.12),
            j % 3 ? ink : ivory,
            j % 3 ? 0 : 0.79,
          );
          if (j % 3 === 1) {
            box(V(x - 0.54 * r, y, z), V(0.14, 0.073, r * 1.26), copper);
            box(V(x + 0.53 * r, y, z), V(0.14, 0.073, r * 1.26), copper);
          }
        }
      }
      if (i % 5 === 1) {
        const px = x + 0.32 * r,
          pz = z - 0.32 * r;
        cyl(V(px, h + 0.67, pz), 0.07, 1.45, steel);
        cyl(V(px, h + 1.42, pz), 0.066, 0.12, ivory, 1.3);
        segment(V(px, 1.2 + h, pz), V(x - 0.42 * r, h, z), 0.046, steel);
        segment(V(px, 1.2 + h, pz), V(x, h, z + 0.65 * r), 0.046, steel);
      }
    }
    // Return terminal for the three tracks, beyond the free-flight valley.
    for (let span = 0; span < 5; span++) {
      const x = -12 + span * 0.45,
        z = 56 - span * 1.78;
      for (const m of [-1, 1]) {
        box(V(x + m * 3.14, 2.96, z), V(0.72, 8.55, 1.02), steel);
        box(V(x + m * 3.14, 4.21, z - 0.55), V(0.47, 4.05, 0.11), ink);
        box(V(x + m * 3.14, 4.21, z - 0.64), V(0.13, 3.7, 0.07), flame, 1.5);
        segment(V(x + m * 3.1, 4.3, z), V(x + m * 1.22, 7, z), 0.31, copper);
      }
      box(V(x, 7, z), V(7.8, 0.69, 1.36), ink);
      box(V(x, 7, z - 0.7), V(6, 0.074, 0.09), ice, 1.1);
    }
    box(V(-12.5, 3, 57.7), V(8.2, 10, 4.5), ink);
    for (let lane = -1; lane <= 1; lane++) {
      const x = -12 + 1.4 * lane;
      box(V(x, 2.9, 55.36), V(1.34, 4.7, 0.26), steel);
      for (let n = 0; n < 12; n++) {
        box(
          V(x, 2.31 + n * 0.21, 55.18),
          V(1.2, 0.164, 0.11),
          n === 10 ? (lane ? flame : ice) : ink,
          n === 10 ? 1.4 : 0,
        );
      }
    }
    for (let i = 0; i < 48; i++) {
      const x = cos(i * 2.4) * 32;
      const z = 43.6 + 8 * sin(i * 1.71) + 0.16 * i;
      if (abs(x + 10) < 5.75 || (z < 42 && abs(x) < 20)) continue;
      const r = 0.83 + 0.43 * (1 + sin(13.5 * i)),
        h = 11 + 6 * sin(0.7 * i) + 2 * cos(i);
      cyl(V(x, h * 0.5, z), r, h, i % 2 ? 0x3b3d4d : steel);
      for (let j = 1; j < 5; j++) {
        const y = h * j * 0.18;
        cyl(V(x, y, z), r + 0.09, 0.21, ink);
        if (j === 3) cyl(V(x, y + 0.15, z), r + 0.05, 0.068, flame, 1.36);
        box(V(x, y, z - r - 0.08), V(0.35 * r, 0.77, 0.11), ink);
        box(
          V(x, y + 0.11, z - r - 0.152),
          V(0.19 * r, 0.094, 0.07),
          j === 2 ? ivory : copper,
          j === 2 ? 0.97 : 0,
        );
      }
      box(V(x, 1.04, z), V(r * 2.48, 2.73, r * 2.25), ink);
      box(V(x, 2.23, z), V(r * 2.5, 0.11, r * 2.32), copper);
      cyl(V(x, h - 0.55, z), r + 0.14, 0.34, copper);
      cyl(V(x, h, z), r * 0.92, 0.38, ink);
      cyl(V(x, h + 0.5, z), r * 0.75, 0.69, steel);
      for (const j of [-1, 1]) {
        box(V(x + j * r * 0.86, h * 0.5, z), V(0.6, h * 1.03, 1.2), ink);
        box(
          V(x + j * r * 0.86, h * 0.64, z - 0.64),
          V(0.15, h * 0.45, 0.08),
          flame,
          0.95,
        );
      }
      if (i % 2 === 0) {
        cyl(V(x, h + 1.96, z), 0.13, 3.12, copper);
        cyl(V(x, h + 3.53, z), 0.17, 0.21, flame, 1.5);
      }
      occlude(x, z, r * 2.4);
    }
    for (let id = 0; id < 3; id++) {
      const m = id === 1 ? -1 : id === 2 ? 1 : 0;
      const base = V(m * 11.93, m ? 5.5 : 7, m ? -5.4 : 0);
      const R = m ? 4.45 : 6.24;
      sites.push({
        name: ["Native Gate", "Proxy Gate", "Router Gate"][id],
        at: base.toArray(),
        radius: R * 1.05,
        view: m ? [m * 12.85, 7.62, 8.65] : [-3.9, 9.1, 18.95],
      });
      // Narrow slices prevent clipping the portal faces while leaving
      // open space above and beside their circular rims.
      for (let n = -5; n <= 5; n++) {
        const u = n * 0.224,
          halfHeight = R * Math.sqrt(1.66 - u * u);
        blocks.push([
          base.x + u * R,
          base.z,
          2.12,
          n === 0 ? base.y - halfHeight : -1,
          base.y + halfHeight + 0.44,
        ]);
      }
      for (let step = -R; step <= R; step += 0.42)
        occlude(base.x + step, base.z + 1.94, R * 0.55);
      const spot = (a, r, z) =>
        base.clone().add(V(cos(a) * R * r, sin(a) * R * r, z));
      const hue = m < 0 ? 0xff6529 : m > 0 ? 0xffbb4e : ice;
      // Each switching assembly has a different set of alignment vanes.
      const vanes = [3, 6, 9][id];
      for (let i = 0; i < vanes; i++) {
        const a = PI * 0.5 + (tau * i) / vanes;
        const q = rot(V(0, 0, 1), a);
        box(spot(a, 1.168, 1.25), V(1.24, 0.62, 0.39), steel, 0, q);
        box(spot(a, 1.152, 1.5), V(1.15, 0.43, 0.23), ink, 0, q);
        for (let j = -1; j <= 1; j++) {
          box(
            spot(a, 1.15 + j * 0.057, 1.64),
            V(0.118, 0.27, 0.04),
            hue,
            1.5,
            q,
          );
        }
      }
      for (let j = 0; j < 80; j++) {
        const a = (j * tau) / 80,
          q = rot(V(0, 0, 1), a);
        const unit = (r, len, d, w, z, col, l = 0) =>
          box(spot(a, r, z), V(R * len, R * d, R * w), col, l, q);
        unit(1, 0.29, 0.081, 0.31, 0, ink);
        unit(1.016, 0.197, 0.073, 0.046, -1.02, j % 4 ? steel : copper);
        unit(0.9, 0.014, 0.079, 0.032, -1.1, hue, 1.3);
        if (j % 4 === 0) {
          unit(1.14, 0.27, 0.035, 0.081, -1.05, steel);
          unit(1.17, 0.085, 0.025, 0.044, -1.23, ivory, 1.15);
        }
        unit(1.014, 0.196, 0.074, 0.083, 0.96, j % 5 ? steel : copper);
        unit(0.89, 0.012, 0.078, 0.036, 1.1, hue, 1.4);
        unit(
          0.971,
          0.015,
          0.079,
          0.029,
          1.3,
          j % 4 === 0 ? ivory : ink,
          j % 4 === 0 ? 1 : 0,
        );
        unit(1.08, 0.06, 0.052, 0.04, 1.28, j % 2 ? steel : 0xaba896);
        if (j % 5 === 0) {
          unit(1.28, 0.056, 0.035, 0.24, 0, steel);
          unit(1.28, 0.036, 0.025, 0.14, 1.05, ivory, 0.84);
          unit(1.146, 0.265, 0.099, 0.41, 0, copper);
          unit(1.172, 0.133, 0.074, 0.056, 1.37, ink);
          unit(1.177, 0.066, 0.036, 0.018, 1.58, hue, 1.1);
        } else {
          unit(1.132, 0.013, 0.057, 0.23, 0, copper);
          unit(
            0.919,
            0.018,
            0.036,
            0.023,
            1.19,
            j % 3 ? hue : ivory,
            j % 3 ? 0.59 : 1.3,
          );
          if (j % 2 === 0) unit(1.042, 0.009, 0.069, 0.026, 1.27, ink);
        }
      }
      for (const s of [-1, 1]) {
        const x = base.x + R * 0.88 * s;
        box(V(x, base.y * 0.31, base.z), V(1.85, base.y * 0.95, 2.81), steel);
        for (let i = 0; i < 10; i++) {
          const h = 0.51 + i * 0.59;
          box(V(x + s * 0.696, h, base.z + 1.45), V(0.31, 0.14, 0.14), copper);
          box(V(x - s * 0.696, h, base.z + 1.45), V(0.31, 0.14, 0.14), ink);
        }
        box(V(x, 0.64, base.z), V(2.62, 1.82, 3.66), ink);
        box(V(x, 1.13, base.z), V(2.76, 0.13, 3.72), copper);
        cyl(V(x, base.y, base.z), 0.045, 4.21, steel);
        cyl(V(x, base.y + 2, base.z), 0.062, 0.19, flame, 1.7);
        box(
          V(x, base.y * 0.45, base.z + 1.48),
          V(0.78, base.y * 0.8, 0.18),
          ink,
        );
        for (let i = 0; i < 9; i++)
          box(
            V(x, base.y * 0.24 + 0.24 * i, base.z + 1.6),
            V(0.52, 0.059, 0.04),
            hue,
            0.94,
          );
        segment(
          V(x + s * 2.33, -0.45, base.z + 2.2),
          V(x, base.y * 0.96, base.z),
          0.78,
          steel,
        );
      }
      const mat = shader(
        `
        varying vec2 st;uniform vec3 tint;uniform float auxiliary;
        void main(){
          float r=length(st);
          if(r>1.)discard;
          float u=atan(st.y,st.x);
          float on=mix(1.-trigger*.83,.27+trigger*.73,auxiliary);
          float swirl=u+r*3.-t*.29;
          vec2 uv=vec2(cos(swirl),sin(swirl))*r;
          float f=fbm(uv*3.8+t*.08);
          float ray=sq(.5+.5*sin(23.*r+f*5.-t*1.5));
          float edge=exp(-abs(r-.991)*25.);
          float gate=exp(-r*6.)+exp(-abs(r-.77)*160.)*.4+edge;
          vec3 rgb=vec3(.015,.033,.053)+tint*(gate*1.85+f*(.3+ray*.34))*(.09+on);
          rgb+=tint*on*.52*exp(-r*3.);
          float fringe=smoothstep(.79,.98,r)*(.25+.75*sq(sin(u*20.+t*1.8)));
          rgb+=tint*fringe*(.08+.27*on);
          rgb+=vec3(.8)*on*(exp(-r*18.)+edge*.94+exp(-abs(st.y)*88.)*exp(-r*3.));
          gl_FragColor=vec4(mist(rgb),1.);
        }`,
        `varying vec2 st;varying vec3 wp;void main(){
          st=position.xy;wp=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
        }`,
      );
      mat.uniforms.tint = { value: new T.Color(hue).convertLinearToSRGB() };
      mat.uniforms.auxiliary = { value: m ? 1 : 0 };
      mat.side = T.DoubleSide;
      const disc = put(plane, mat);
      disc.position.copy(base);
      disc.scale.setScalar(R * 0.87);
      const beam = halo(base.clone().add(V(0, 0, 1.6)), R * 0.87, hue, 1);
      anim.push((_, action) => {
        beam.material.uniforms.strength.value = m
          ? 0.11 + 0.92 * action
          : 1 - 0.9 * action;
      });
      route(
        [
          V(-12 + m * 1.4, 2, 55),
          V(-4 + m * 1.4, 1.68, 25),
          V(1 + m * 1.4, 2.3, 16),
          V(m * 8.8, 3.35, 8),
          base,
        ],
        m,
        id,
      );
    }
  } else {
    // Outer cloud break. Dispersed habitable shelves and suspended
    // observatories give the return view its own skyline.
    for (let i = 0; i < 21; i++) {
      const a = PI * ((i / 20) * 1.34 - 0.17);
      const x = (69 + 8 * sin(i * 11)) * cos(a),
        z = (84 + 9 * cos(i * 4.2)) * sin(a);
      const h = 5 + 5.6 * sin(5.7 * i),
        w = 3.2 + 1.44 * cos(7.2 * i);
      for (let j = 0; j < 6; j++) {
        cyl(V(x, h - j * 0.94, z), w * (1 - j * 0.14), 1, j % 2 ? steel : ink);
      }
      cyl(V(x, h + 0.63, z), w * 1.05, 0.21, ivory);
      cyl(V(x, h + 0.8, z), w * 1.04, 0.12, ice, 1.46);
      for (let j = 0; j < 18; j++) {
        const a = (tau * j) / 18;
        const dx = cos(a),
          dz = sin(a);
        const top = V(x + w * dx, h + 0.34, z + w * dz);
        const bottom = V(x + w * 0.28 * dx, h - 4.9, z + w * 0.28 * dz);
        segment(top, bottom, 0.12, j % 3 ? steel : copper);
        box(top, V(0.53, 0.61, 0.53), j % 3 ? ink : copper);
        box(
          V(x + (w + 0.26) * dx, h + 0.35, z + (w + 0.26) * dz),
          V(0.14, 0.09, 0.14),
          ice,
          1.25,
        );
      }
      for (let j = 0; j < 18; j++) {
        const r = w * 0.71 * (j % 2 ? 1 : 0.45),
          angle = 2.4 * j;
        const u = x + r * cos(angle),
          v = z + r * sin(angle);
        const hh =
          w * (0.4 + 1.85 * (1 + cos(7 * i + 2 * j)) * 0.5) * (j % 2 ? 0.7 : 1);
        box(
          V(u, h + 0.8 + hh * 0.5, v),
          V(0.67, hh, 0.68),
          j % 3 ? ivory : steel,
        );
        if (j % 3 === 0) {
          cyl(V(u, h + 0.95 + hh, v), 0.13, 0.91, steel);
          for (let k = 0; k < 4; k++)
            box(
              V(u, h + 0.32 + hh - 0.24 * k, v),
              V(0.69, 0.07, 0.69),
              k === 0 ? ivory : ink,
              k === 0 ? 0.94 : 0,
            );
        }
        box(
          V(u, h + 0.65 + hh, v),
          V(0.71, 0.14, 0.72),
          j % 3 ? ice : flame,
          0.92,
        );
      }
      for (let j = 0; j < 6; j++) {
        const p = V(
          x + w * 0.55 * cos((j * tau) / 6),
          h - 5,
          z + w * 0.55 * sin((j * tau) / 6),
        );
        segment(p, V(x, h - 8, z), 0.15, copper);
      }
      cyl(V(x, h - 7, z), 0.14, 4, ice, 1.2);
      if (i % 3 === 0) {
        const ring = put(
          new T.TorusGeometry(w * 1.83, 0.09, 4, 48),
          new T.MeshBasicMaterial({ color: ivory }),
        );
        ring.position.set(x, h + 1, z);
        ring.rotation.x = 0.7 + 0.21 * i;
      }
    }
    const reflector = shader(
      `
      varying vec3 local;
      void main(){
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 v=normalize(cameraPosition-wp);
        float radius=length(local.xz);
        float sector=atan(local.z,local.x);
        float seam=pow(abs(cos(sector*8.)),36.)*smoothstep(.14,.8,radius);
        float shade=.48+.24*(1.-radius)+.23*n.y+.17*dot(n,sun);
        vec3 alloy=mix(vec3(.4,.58,.81),vec3(1.,.922,.816),shade);
        alloy*=.93+.13*dot(n,v)-.11*seam-.14*pow(abs(sin(radius*7.9)),36.);
        alloy+=.28*pow(max(dot(reflect(-v,n),sun),0.),8.);
        gl_FragColor=vec4(mist(alloy),1.);
      }`,
      `
      varying vec3 local,wp;
      void main(){
        local=position;
        wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
      { side: T.DoubleSide },
    );
    const hubs = [V(0, 8, 0)];
    for (let i = 0; i < 8; i++) {
      const a = (tau * (i + 0.58)) / 8;
      hubs.push(V(cos(a) * 18, 4 + 4 * sin(a * 3), sin(a) * 13 - 4));
    }
    // Stagger the far relay so its beacon remains visible behind the hub.
    hubs[7].add(V(6, 3.8, -1.2));
    for (const [id, name, view] of [
      [0, "Relay Core", [4.15, 11.9, 13.65]],
      [4, "Client Dock", [-12.3, 11, 10.25]],
      [1, "Failover Array", [11.25, 11.86, 11.8]],
    ]) {
      const hub = hubs[id];
      sites.push({
        name,
        at: [hub.x, hub.y + (id ? 0.7 : 1.35), hub.z],
        radius: id ? 2.85 : 4.6,
        view,
      });
    }
    for (const [id, base] of hubs.entries()) {
      const s = id === 1 || id === 4 ? 0.685 : id ? 0.475 : 1;
      for (const [r, bottom, top] of [
        [1.52, -8.5, -3.1],
        [3.85, -3.1, 0.46],
        [2.05, 0.46, 6.97],
      ]) {
        blocks.push([
          base.x,
          base.z,
          r * s + 0.32,
          base.y + bottom * s - 0.3,
          base.y + top * s + 0.35,
        ]);
      }
      const point = (x, y, z) => base.clone().add(V(x * s, y * s, z * s));
      const tower = (h, r, d, c, l = 0) =>
        cyl(point(0, h, 0), r * s, d * s, c, l);
      for (const [h, r, d, c] of [
        [-5, 0.37, 7, copper],
        [-3, 1.27, 4, steel],
        [-1, 2.08, 2, ink],
        [-0.36, 3.19, 0.42, ivory],
        [0, 3.75, 0.29, steel],
        [0.22, 3.47, 0.16, ivory],
        [0.77, 1.64, 0.94, ink],
        [1.37, 1.95, 0.19, copper],
        [2.22, 0.83, 1.58, steel],
        [3.93, 0.32, 3.46, copper],
        [6, 0.084, 2, ivory],
      ]) {
        tower(h, r, d, c);
      }
      for (let j = 0; j < 8; j++)
        tower(-1.16 - j * 0.58, 2.06 - 0.154 * j, 0.13, j % 2 ? steel : ivory);
      tower(0.08, 3.785, 0.094, ice, 1.5);
      tower(1.04, 1.68, 0.16, flame, 1.4);
      for (let i = 0; i < 12; i++) {
        const a = (tau * i) / 12,
          q = rot(up, -a);
        let h = 4 + 1.82 * cos(a * 3);
        const x = cos(a),
          z = sin(a);
        box(
          point(x * 1.43, h * 0.5, z * 1.43),
          V(0.47, h, 0.39).multiplyScalar(s),
          ivory,
          0,
          q,
        );
        box(
          point(x * 1.68, h * 0.5, z * 1.68),
          V(0.034, h * 0.78, 0.055).multiplyScalar(s),
          ice,
          1.38,
          q,
        );
        segment(
          point(1.62 * x, -3, 1.62 * z),
          point(3.48 * x, 0, 3.48 * z),
          0.15 * s,
          copper,
        );
        segment(
          point(1 * x, h, 1 * z),
          point(1.43 * x, 0.42, 1.43 * z),
          0.1 * s,
          steel,
        );
      }
      for (let i = 0; i < 42; i++) {
        const a = (tau * i) / 42,
          q = rot(up, -a);
        const x = cos(a),
          z = sin(a);
        box(
          point(3.35 * x, -0.27, 3.35 * z),
          V(0.81, 0.42, 0.37).multiplyScalar(s),
          i % 3 ? ivory : copper,
          0,
          q,
        );
        box(
          point(3.79 * x, -0.27, 3.79 * z),
          V(0.06, 0.14, 0.29).multiplyScalar(s),
          ink,
          0,
          q,
        );
      }
      if (id === 0) {
        for (let i = 0; i < 24; i++) {
          const a = (tau * i) / 24,
            q = rot(up, -a),
            x = cos(a),
            z = sin(a);
          box(
            point(2.71 * x, 0.318, 2.71 * z),
            V(1.27, 0.085, 0.36),
            i % 3 ? steel : copper,
            0,
            q,
          );
          box(
            point(0.94 * x, -4.6, 0.94 * z),
            V(0.71, 1.09, 0.18),
            ivory,
            0,
            q,
          );
          box(
            point(1.32 * x, -4.6, 1.32 * z),
            V(0.05, 0.64, 0.061),
            ice,
            1.42,
            q,
          );
          if (i % 3 === 0) {
            segment(
              point(2.3 * x, 0.31, 2.3 * z),
              point(1.37 * x, 2, 1.37 * z),
              0.09,
              copper,
            );
            segment(
              point(0.43 * x, 2, 0.43 * z),
              point(0.57 * x, 6, 0.57 * z),
              0.065,
              ivory,
            );
            segment(
              point(0.57 * x, 6, 0.57 * z),
              point(0, 6.7, 0),
              0.045,
              copper,
            );
          }
        }
        tower(5.51, 0.66, 0.085, copper);
        tower(5.9, 0.69, 0.112, ivory, 1.2);
      }
      if (id === 4 || id === 1) {
        // Two landmark stations share the core's truss detailing. The
        // arrivals dock has landing pads, the failover node backup dishes.
        for (let i = 0; i < 32; i++) {
          const a = (tau * i) / 32,
            x = cos(a),
            z = sin(a),
            q = rot(up, -a);
          box(
            point(2.68 * x, 0.32, 2.68 * z),
            V(0.89, 0.037, 0.19),
            i % 4 ? steel : copper,
            0,
            q,
          );
          if (i % 4 === 0) {
            box(
              point(2.95 * x, 0.352, 2.95 * z),
              V(0.27, 0.046, 0.073),
              ice,
              1.36,
              q,
            );
            box(
              point(1.43 * x, -4, 1.43 * z),
              V(0.21, 0.85, 0.16),
              ivory,
              0,
              q,
            );
          }
        }
        tower(2.15, 1.91, 0.18, steel);
        tower(2.31, 1.85, 0.12, id === 4 ? ice : flame, 1.45);
        tower(4.17, 1.82, 0.14, copper);
        for (const m of [-1, 1]) {
          const x = m * 3.68;
          if (id === 4) {
            const z = 1.21;
            blocks.push([
              base.x + x * s,
              base.z + z * s,
              1.42,
              base.y - 1.5,
              base.y + 1.5,
            ]);
            for (const j of [-1, 1])
              segment(
                point(m, -2.71, j),
                point(x, 0.21, z + j * 0.58),
                0.11,
                copper,
              );
            cyl(point(x, 0.18, z), 1.16, 0.24, steel);
            cyl(point(x, 0.43, z), 1.1, 0.18, ink);
            cyl(point(x, 0.55, z), 0.97, 0.075, ivory);
            cyl(point(x, 0.61, z), 0.85, 0.051, steel);
            for (let j = 0; j < 14; j++) {
              const a = (tau * j) / 14;
              box(
                point(x + 1.5 * cos(a), 0.55, z + 1.51 * sin(a)),
                V(0.12, 0.076, 0.22),
                ice,
                1.48,
                rot(up, -a),
              );
            }
            for (let j = -1; j <= 1; j++)
              box(
                point(x + j * 0.37, 0.66, z),
                V(0.094, 0.037, 0.82),
                ivory,
                1,
              );
            segment(
              point(m * 1.25, 3.74, 0),
              point(x, 2.96, -0.45),
              0.113,
              steel,
            );
            segment(point(x, 2.96, -0.45), point(x, 0.36, -0.45), 0.12, copper);
            cyl(point(x, 3, -0.45), 0.093, 0.17, flame, 1.65);
          } else {
            const h = m < 0 ? 3.3 : 4.43;
            const origin = point(x, h, 0.2);
            blocks.push([
              origin.x,
              origin.z,
              1.55,
              base.y - 0.5,
              origin.y + 1.8,
            ]);
            const normal = V(0.31 * m, 0.56, 1).normalize();
            const hinge = origin.clone().addScaledVector(normal, -0.3);
            segment(point(m * 1.35, 0.14, 0), hinge, 0.18, steel);
            segment(point(m * 2.94, 0.28, 0), hinge, 0.13, copper);
            segment(hinge, origin, 0.25, steel);
            const q = new T.Quaternion().setFromUnitVectors(up, normal);
            const bowl = new T.LatheGeometry(
              Array.from(
                { length: 12 },
                (_, k) => new T.Vector2(k * 0.109, 0.49 * (k / 11) ** 2),
              ),
              32,
            );
            // Both sides of each dish remain visible from behind the mast.
            const dish = put(bowl, reflector);
            dish.quaternion.copy(q);
            dish.position.copy(origin);
            const rim = put(
              new T.TorusGeometry(1.2, 0.055, 5, 36),
              new T.MeshBasicMaterial({ color: copper }),
            );
            rim.position.copy(origin).addScaledVector(normal, 0.49);
            rim.quaternion.setFromUnitVectors(V(0, 0, 1), normal);
            const feed = origin.clone().addScaledVector(normal, 1.13);
            cyl(feed, 0.138, 0.33, copper, 0, q);
            cyl(
              feed.clone().addScaledVector(normal, 0.17),
              0.141,
              0.042,
              flame,
              1.6,
              q,
            );
            cyl(
              feed.clone().addScaledVector(normal, 0.22),
              0.074,
              0.092,
              ink,
              0,
              q,
            );
            for (let j = 0; j < 3; j++) {
              const a = (tau * j) / 3;
              segment(
                V(1.19 * cos(a), 0.48, 1.19 * sin(a))
                  .applyQuaternion(q)
                  .add(origin),
                feed,
                0.045,
                steel,
              );
            }
          }
        }
      }
      for (let i = 0; i < (id === 1 ? 1 : id === 4 ? 2 : 3); i++) {
        const r = (2.8 + i * 0.51) * s;
        const orbit = put(
          new T.TorusGeometry(r, 0.057 * s, 6, 64),
          new T.MeshBasicMaterial({ color: i === 1 ? ice : ivory }),
        );
        orbit.position.copy(point(0, 3.5, 0));
        orbit.rotation.x = 1.25;
        anim.push((t, act) => {
          orbit.rotation.y = t * 0.21 + i * 2.094 + act * 1.6;
        });
      }
      const lamp = halo(point(0, 7, 0), 5 * s, 0xffdd91, 1.7);
      const glow = halo(point(0, -5.7, 0), 5 * s, ice, 1.16);
      anim.push((t, k) => {
        glow.material.uniforms.strength.value =
          1 + k * (1 + 0.6 * sin(t * 6 - id * 0.86));
        lamp.material.uniforms.strength.value =
          1.1 + k * (1.1 + 0.86 * sin(t * 5 - id * 1.4));
      });
      if (id > 0) {
        const b = hubs[1 + (id % 8)];
        route(
          [
            base,
            base
              .clone()
              .lerp(b, 0.5)
              .add(V(0, 2.6, 0)),
            b,
          ],
          id % 2,
          id,
        );
        route(
          [
            hubs[0],
            base
              .clone()
              .lerp(hubs[0], 0.47)
              .add(V(0, -2.8, 0)),
            base,
          ],
          false,
          id,
        );
      }
    }
    const glider = new T.BufferGeometry();
    glider.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          0, 0, 1.46, 0.19, 0, -0.82, 0, 0.3, -0.4, -0.19, 0, -0.82, 0, -0.14,
          -0.48, 1.37, 0.23, -1.05, 0, 0, 0.41, -1.37, 0.23, -1.05, 0, 0.54,
          -0.99,
        ],
        3,
      ),
    );
    glider.setIndex([
      0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 1, 1, 3, 2, 1, 4, 3, 6, 5, 1, 6, 3, 7, 2,
      8, 1, 2, 3, 8,
    ]);
    const sail = shader(
      `
      varying vec3 local;
      void main(){
        vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
        vec3 color=abs(local.x)>.21?vec3(.98,.74,.35):vec3(.30,.37,.51);
        color*=.67+.52*n.y+.45*max(0.,dot(n,sun));
        if(abs(local.x)>.99)color=vec3(.98,.96,.77);
        gl_FragColor=vec4(mist(color),1.);
      }`,
      `varying vec3 wp,local;void main(){
        local=position;wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
      { side: T.DoubleSide },
    );
    for (let i = 0; i < 7; i++) {
      const ship = put(glider, sail);
      anim.push((t) => {
        const a = t * 0.12 + i * 2.14;
        ship.position.set(
          23 * cos(a),
          8 + i * 1.13 + 1.4 * sin(2 * a),
          17 * sin(a) - 7,
        );
        ship.lookAt(
          23 * cos(a + 0.02),
          ship.position.y,
          17 * sin(a + 0.02) - 7,
        );
        ship.rotation.z = -0.32;
      });
    }
  }
  flush();

  // Windswept dust and wisps break the silhouette of the valley floor and
  // the cloud field. A single instanced draw keeps parallax local to each.
  const veil = shader(
    `
    varying vec2 st;
    varying float seed;
    void main(){
      vec2 uv=st*vec2(2.9,1.6)+seed*8.;
      float density=fbm(uv-vec2(t*.06,0.));
      float profile=1.-smoothstep(.13,1.,length(st));
      float alpha=profile*smoothstep(.23,.76,density)*smoothstep(3.,15.,distance(cameraPosition,wp));
      vec3 color=CLOUD ? mix(vec3(.72,.84,.95),vec3(1.,.95,.86),density+.4*st.y)
                        : mix(vec3(.71,.31,.18),vec3(1.,.61,.26),density);
      gl_FragColor=vec4(color,alpha*(CLOUD?.77:.24));
    }`,
    `
    uniform float t;
    varying vec3 wp;
    varying vec2 st;
    varying float seed;
    void main(){
      wp=instanceMatrix[3].xyz;
      seed=wp.z;
      wp.x+=3.*sin(t*.11+seed);
      vec4 p=viewMatrix*vec4(wp,1.);
      p.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
      st=position.xy;
      gl_Position=projectionMatrix*p;
    }`,
    { transparent: true, depthWrite: false },
  );
  const wisps = new T.InstancedMesh(plane, veil, cloud ? 96 : 76);
  wisps.frustumCulled = false;
  wisps.renderOrder = -2;
  for (let i = 0; i < wisps.count; i++) {
    const x = random() * 96 - 48,
      z = random() * 76 - 48;
    const y = cloud
      ? -4.3 + random() * 2.3
      : max(0.35, terrain(x, z)) + 0.62 + random() * 1.9;
    const scale = random() * 7 + 6;
    wisps.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(scale, scale * (cloud ? 0.42 : 0.15), 1)
        .setPosition(x, y, z),
    );
  }
  scene.add(wisps);

  if (cloud) {
    // Routing pulses expand from the hub through the entire network.
    const wave = shader(
      `
      void main(){
        float radius=length(wp.xz);
        float delta=radius-24.*fract(t*.31);
        float front=exp(-abs(delta)*6.)+.38*exp(-abs(delta)*1.7)+.37*exp(-abs(delta+1.2)*16.);
        float fade=smoothstep(1.,4.,radius)*(1.-smoothstep(18.,24.,radius));
        gl_FragColor=vec4(vec3(.29,.92,1.)*front*trigger*fade,1.);
      }`,
      "",
      {
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
      },
    );
    const pulse = put(new T.CylinderGeometry(24, 0, 6, 96, 1, true), wave);
    pulse.position.y = 5.18;
    pulse.rotation.x = PI;
    wave.forceSinglePass = true;
    anim.push((_, a) => {
      pulse.visible = a > 0.001;
    });
  } else {
    const motes = new T.BufferGeometry();
    const dust = [];
    for (let i = 0; i < (economy ? 850 : 2200); i++)
      dust.push(random() * 64 - 32, random() ** 1.6 * 17, random() * 68 - 24);
    motes.setAttribute("position", new T.Float32BufferAttribute(dust, 3));
    scene.add(
      new T.Points(
        motes,
        shader(
          `
      varying float strength;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        float mote=exp(-dot(uv,uv)*15.);
        gl_FragColor=vec4(vec3(1.,.62,.34)*mote*strength,1.);
      }`,
          `
      varying float strength;
      varying vec3 wp;
      uniform float t;
      void main(){
        wp=position+vec3(4.*sin(t*.28+position.y),.44*sin(t*.51+position.x),.66*cos(t*.25+position.z));
        vec4 p=viewMatrix*vec4(wp,1.);
        strength=smoothstep(1.,6.,-p.z)*(1.-smoothstep(9.,38.,-p.z))*.61;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(44./max(1.,-p.z),1.6,12.);
      }`,
          {
            transparent: true,
            blending: T.AdditiveBlending,
            depthWrite: false,
          },
        ),
      ),
    );
  }
  return {
    scene,
    camera,
    flight,
    update({ progress, time, aspect, px = 0, py = 0, action = 0 }) {
      const p = clamp(progress),
        k = ease(p);
      const small = aspect <= 1.1;
      const target = V(0, cloud ? 8 : 6.5, 0);
      const dist = (cloud ? 27 : 31) * (small ? Math.max(1, 0.87 / aspect) : 1);
      const a =
        (cloud ? -0.37 : 0.093) + (cloud ? 1.3 : -1.12) * (1 - k) + px * 0.19;
      const b = (cloud ? 0.116 : 0.077) + (1 - k) * 1.18 + py * 0.106;
      const r = dist + (1 - k) * (cloud ? 53 : 69);
      camera.position.set(
        r * sin(a) * cos(b),
        target.y + r * sin(b),
        r * cos(a) * cos(b),
      );
      camera.lookAt(target);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8] = small ? 0 : -0.3 * k;
      camera.projectionMatrix.elements[9] = small ? -0.22 * k : 0;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      flight.sync();
      uniforms.t.value = time;
      uniforms.trigger.value = action;
      anim.forEach((fn) => fn(time, action));
    },
  };
}
