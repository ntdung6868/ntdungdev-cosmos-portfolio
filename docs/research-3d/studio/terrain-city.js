import { economy } from "./quality.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Two self-contained worlds, rendered directly in display space. Geometry is
// seeded so camera reversal, window resizing and revisits preserve landmarks.
const TAU = Math.PI * 2,
  { sin, cos, pow } = Math;
const common = `
uniform float clock, power;
varying vec3 world, norm, tint;
varying vec2 st;
float hsh(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float n2(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hsh(i),hsh(i+vec2(1,0)),f.x),mix(hsh(i+vec2(0,1)),hsh(i+1.),f.x),f.y);
}
float fb(vec2 p){
  mat2 m=mat2(1.6,1.2,-1.2,1.6);
  return n2(p)*.53+n2(m*p)*.266+n2(m*m*p)*.133+n2(m*m*m*p)*.071;
}
float sat(float x){return clamp(x,0.,1.);}
float line(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
float stars(vec2 p){
 vec2 id=floor(p);
 float a=hsh(id);
 vec2 q=fract(p)-(.24+.52*vec2(hsh(id+18.),hsh(id-3.)));
 return smoothstep(.91,1.,a)*exp(-130.*dot(q,q))*(.76+.24*sin(235.*a+clock));
}
`;
function shader(u, fragment, modify = "", opts = {}) {
  return new T.ShaderMaterial({
    uniforms: u,
    vertexShader:
      common +
      `
    void main(){
      vec3 v=position;
      st=uv; tint=vec3(1.);
      vec3 N=normal;
      #ifdef USE_INSTANCING
        tint=instanceColor;
        v=(instanceMatrix*vec4(v,1.)).xyz;
        N=normalize(mat3(instanceMatrix)*N);
      #endif
      ${modify}
      world=(modelMatrix*vec4(v,1.)).xyz;
      norm=normalize(mat3(modelMatrix)*N);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: common + fragment,
    ...opts,
  });
}
const light = {
  forceSinglePass: true,
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
  side: T.DoubleSide,
};
function put(parent, geo, mat, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(geo, mat);
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
function boxes(parent, items, material) {
  const batch = new T.InstancedMesh(
    new T.BoxGeometry(),
    material,
    items.length,
  );
  const helper = new T.Object3D();
  items.forEach(
    ([x, y, z, w, h, d, a = 0, b = 0, c = 0, rot = 0, lean = 0], i) => {
      helper.position.set(x, y, z);
      helper.scale.set(w, h, d);
      helper.rotation.set(0, rot, lean);
      helper.updateMatrix();
      batch.setMatrixAt(i, helper.matrix);
      batch.setColorAt(i, new T.Color(a, b, c));
    },
  );
  parent.add(batch);
  return batch;
}
function geometry(points, uv, idx) {
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function halo(scene, u, rgb) {
  const mat = shader(
    u,
    `void main(){
    vec2 q=st*2.-1.;float d=length(q);
    gl_FragColor=vec4(${rgb},max(0.,exp(-5.*d)-.0068)+.47*exp(-48.*d*d));
  }`,
    "",
    light,
  );
  return (x, y, z, w, h = w) => {
    const mesh = put(scene, new T.PlaneGeometry(w, h), mat, x, y, z);
    mesh.renderOrder = 3;
    return mesh;
  };
}
function sky(scene, u, city) {
  const art = city
    ? `
    vec3 col=mix(vec3(.045,.022,.109),vec3(.67,.092,.27),exp(-2.4*abs(d.y)));
    float vapor=fb(uv*3.+.012*clock);
    col+=vec3(.42,.044,.075)*pow(vapor,2.)*exp(-1.7*abs(d.y));
    float sun=length(uv-vec2(.145,.245))+max(d.z,0.);
    col+=vec3(1.,.13,.09)*exp(-7.*sun);
    col+=vec3(1.,.44,.21)*line(max(0.,sun-.106),.003)*(.73+.27*smoothstep(.05,.11,fract(uv.y*58.)));
    col+=vec3(.092,.29,.59)*pow(fb(uv*2.+6.),3.)*sat(2.*d.y);
    col=mix(col,vec3(.049,.014,.099),smoothstep(-.11,.45,-d.y));`
    : `
    float mist=fb(uv*2.9+vec2(.005*clock,0.));
    float gas=fb(uv*vec2(3.,6.)+.6*mist);
    vec3 col=mix(vec3(.009,.014,.065),vec3(.268,.155,.642),exp(-abs(d.y+.01)*3.4));
    col+=vec3(.175,.034,.244)*gas;
    col+=vec3(.33,.17,.37)*pow(mist,3.)*3.;
    col+=vec3(.14,.36,.54)*smoothstep(.47,.91,gas)*exp(-2.*abs(d.x+.43));
    col+=vec3(.54,.32,.28)*exp(-abs(d.y+.035+mist*.025)*19.);
    col+=vec3(.79,.95,1.)*(stars(uv*86.)+.48*stars(uv*201.));
    float band=d.y+.084+.058*gas;
    col=mix(col,vec3(.42,.31,.71)+vec3(.39,.32,.39)*mist,1.-smoothstep(-.05,.03,band));
    float billow=fb(uv*vec2(8.,24.)+.79*gas+.014*clock);
    col=mix(col,vec3(.019,.027,.136)+vec3(.44,.33,.61)*billow*billow,smoothstep(.09,.69,-d.y));
    col+=vec3(.41,.23,.41)*smoothstep(.47,.84,billow)*exp(-4.7*abs(d.y+.23));
    col+=vec3(.03,.22,.39)*pow(fb(uv*vec2(6.,2.)),3.);`;
  return put(
    scene,
    new T.SphereGeometry(640, 32, 22),
    shader(
      u,
      `void main(){
    vec3 d=normalize(world-cameraPosition);
    // Blend onto a second sky chart across the rear meridian.
    float arc=atan(d.x,-d.z);
    float skyX=mix(arc,d.x*1.28,smoothstep(.18,.82,d.z/max(.001,length(d.xz))));
    vec2 uv=vec2(skyX,asin(clamp(d.y,-1.,1.)));
    ${art}
    gl_FragColor=vec4(col+(hsh(gl_FragCoord.xy)-.5)*.009,1.);
  }`,
      "",
      { side: T.BackSide, depthWrite: false },
    ),
  );
}

function moons(scene, u, rand, obstacles) {
  const mist = halo(scene, u, "vec3(.38,.16,1.)");
  const gold = halo(scene, u, "vec3(.93,.58,.23)");
  const stone = shader(
    u,
    `void main(){
    vec3 n=normalize(norm);
    vec2 p=world.xy+world.z*vec2(.23,.49);
    float grain=fb(.61*p+.4*fb(p*1.51));
    float cloud=fb(p*vec2(.31,.55)+grain);
    float rim=pow(1.-abs(dot(n,normalize(cameraPosition-world))),3.);
    float shade=dot(n,normalize(vec3(-tint.x,.33,-.29)));
    vec3 c=mix(vec3(.16,.082,.36),vec3(.96,.82,1.),smoothstep(-.065,.54,shade));
    c*=.47+.68*grain+.28*cloud;
    c+=vec3(.52,.47,.89)*rim+vec3(.32,.12,.36)*cloud;
    gl_FragColor=vec4(c,1.);
  }`,
    "tint.x=sign(modelMatrix[3].x);",
  );
  const satellites = [];
  for (const [x, y, z, r] of [
    [-55, 38, -128, 23],
    [26, 23, -96, 11],
  ]) {
    satellites.push({
      m: put(scene, new T.SphereGeometry(r, 64, 40), stone, x, y, z),
      g: mist(x, y, z - 1, r * 5.5),
      x,
      y,
    });
  }
  const cliffGeometry = [],
    waterGeometry = [];
  const cliff = shader(
    u,
    `void main(){
    vec3 n=normalize(norm);
    vec2 coord=world.xz*1.12+vec2(world.y*.41,world.y*.29);
    float noise=fb(coord*1.65);
    float crack=fb(world.xz*vec2(6.,3.)+world.y*.21);
    float lit=max(0.,dot(n,normalize(vec3(.75,.7,.4))));
    vec3 c=mix(vec3(.037,.019,.098),vec3(.30,.18,.46),noise*lit+.28*crack);
    float radial=length(world.xz);
    float top=smoothstep(.47,.95,n.y);
    float rivers=pow(max(0.,sin(noise*25.+world.y*4.)),9.);
    c+=top*mix(vec3(.076,.047,.151),vec3(.32,.21,.49),noise);
    c+=vec3(.19,.056,.34)*rivers*top;
    if(radial<8.5){
      float pools=smoothstep(.22,.86,crack)*(.7+.3*sin(radial*11.-clock));
      c+=vec3(.056,.093,.27)*pools;
      c+=vec3(.39,.19,.46)*exp(-radial*.34);
      c*=.58+.42*smoothstep(.4,1.47,abs(abs(world.x)-3.));
    }
    c+=vec3(.22,.26,.68)*pow(1.-abs(dot(n,normalize(cameraPosition-world))),4.);
    c+=vec3(.73,.49,1.)*pow(crack,13.)*2.;
    float fog=1.-exp(-max(0.,distance(world,cameraPosition)-30.)*.012);
    gl_FragColor=vec4(mix(c,vec3(.34,.22,.61),fog),1.);
  }`,
    "",
    { side: T.DoubleSide },
  );
  const falls = shader(
    u,
    `void main(){
    float x=st.x;
    float strand=hsh(floor(vec2(x*90.,0.)));
    float t=st.y*5.+clock*(.27+strand*.44);
    float shimmer=pow(.5+.5*sin(5.*t+strand*39.),7.);
    float glow=exp(-7.*abs(x-.5));
    vec3 col=mix(vec3(.25,.36,1.),vec3(.79,.94,1.),strand);
    float alpha=(.21+1.55*shimmer)*strand+.25*glow;
    gl_FragColor=vec4(col,alpha*pow(st.y,.7)*smoothstep(0.,.16,min(x,1.-x)));
  }`,
    "v.x+=.27*sin(9.*uv.y+clock*.6)*(1.-uv.y);",
    light,
  );
  const shardGeo = [];
  let blocks = [];
  function island(x, y, z, r, main = false) {
    // Stagger the invisible rock cylinders to follow the narrowing underside.
    obstacles.push([x, z, r * 1.1, y - r * 0.72, y + 0.09 * r]);
    obstacles.push([x, z, r * 0.65, y - r * 1.55, y - r * 0.72]);
    const pts = [],
      uv = [],
      faces = [],
      count = main ? 44 : 19;
    const profile = [0.01, 0.54, 0.93, 1, 0.86, 0.66, 0.43, 0.29, 0.085, 0],
      hs = [0.05, 0.03, 0.02, -0.06, -0.28, -0.41, -0.68, -0.95, -1.26, -1.43];
    const shape = Array.from({ length: count }, () => 0.89 + 0.23 * rand());
    for (let a = 0; a < profile.length; a++)
      for (let j = 0; j < count; j++) {
        const angle = (TAU * j) / count;
        const radius = r * profile[a] * shape[j] * (0.92 + 0.16 * rand());
        pts.push(
          cos(angle) * radius,
          (hs[a] + (rand() - 0.5) * (a < 3 ? 0.03 : 0.18)) * r,
          sin(angle) * radius,
        );
        uv.push(j / count, a / profile.length);
        if (a > 0) {
          const i = a * count + j,
            k = a * count + ((j + 1) % count);
          faces.push(i - count, k - count, i, k - count, k, i);
        }
      }
    const surface = geometry(pts, uv, faces).toNonIndexed();
    surface.computeVertexNormals();
    cliffGeometry.push(surface.translate(x, y, z));
    for (let j = 0; j < (main ? 45 : 8); j++) {
      const a = rand() * TAU,
        d = (0.1 + rand() * 0.68) * r;
      const h = rand() * r * (main ? 0.45 : 0.75) + 0.21;
      const k = rand(),
        offsetX = x + d * cos(a),
        offsetZ = z + d * sin(a);
      const tall = main ? h * 0.56 : h * (1.35 - k);
      const spike = new T.CylinderGeometry(
        0.006 * r,
        0.092 * r,
        tall + 0.2 * r,
        5,
        1,
      ).toNonIndexed();
      if (main && (Math.abs(offsetX) < 3.7 || offsetZ > 4.1)) continue;
      shardGeo.push(
        spike
          .rotateZ(k - 0.5)
          .rotateY(a)
          .translate(offsetX, y + tall * 0.35, offsetZ),
      );
    }
    for (let i = 0; i < (main ? 5 : 1); i++) {
      const a = main ? 0.48 + i * 0.55 : 0.45 + 2.2 * rand(),
        length = r * (1.8 + 1.4 * rand());
      const width = r * (0.1 + 0.21 * rand());
      waterGeometry.push(
        new T.PlaneGeometry(width, length, 1, 20).translate(
          x + 0.955 * r * cos(a),
          y - length / 2,
          z + 0.955 * r * sin(a),
        ),
      );
    }
  }
  island(0, -4, 0, 7.7, true);
  for (let i = 0; i < 49; i++) {
    const side = i % 2 ? 1 : -1;
    const z = -8 - rand() * 126;
    island(
      side * (12 + rand() * Math.abs(z) * 0.71),
      -12 + rand() * 21,
      z,
      1.6 + rand() * 6.3,
    );
  }
  for (const s of [-1, 1]) {
    island(s * 15, -5, 10, 4.9);
    island(s * 21, 2, 26, 6.4);
  }
  // A broken crescent of basalt outcrops behind the arrival camera.
  // Keep the descent corridor open where the orbital camera passes overhead.
  for (let i = 0; i < 38; i++) {
    const bearing = ((i + 0.43) * Math.PI) / 38;
    const r = 42 + rand() * 42;
    const x = cos(bearing) * r,
      z = sin(bearing) * r + 6;
    const h = rand() * 28 - 12;
    const width = rand() * 5.9 + 2.8;
    island(x, Math.abs(x) < 22 ? Math.min(h, -3) : h, z, width);
  }
  island(0, -6, 39, 6.6);
  island(13, -3, 26, 3.62);
  island(-12, -3, 29, 4.14);
  put(scene, mergeGeometries(cliffGeometry), cliff);
  put(scene, mergeGeometries(waterGeometry), falls);
  const ice = shader(
    u,
    `void main(){
    vec3 n=normalize(norm);
    float shine=abs(dot(n,normalize(vec3(-.52,.7,.21))));
    vec3 c=mix(vec3(.044,.028,.13),vec3(.46,.14,.87),shine*shine);
    c+=vec3(.19,.08,.31)*pow(st.y,2.);
    c+=vec3(.32,.69,.94)*pow(st.y,9.)*shine;
    c+=vec3(.8,.45,.89)*line(st.y-.62-.21*sin(world.x+clock),.034);
    float fog=1.-exp(-max(0.,distance(world,cameraPosition)-33.)*.017);
    gl_FragColor=vec4(mix(c,vec3(.36,.24,.56),fog),1.);
  }`,
  );
  put(scene, mergeGeometries(shardGeo), ice);
  const jewel = shader(
    u,
    `void main(){
    vec3 n=normalize(norm);
    float side=step(0.,world.x);
    float ivory=mix(side,1.-side,power);
    vec2 p=vec2(dot(world.xz,vec2(.85,.41)),world.y);
    vec2 cell=fract(p*vec2(5.,4.));
    float gleam=.5+.5*dot(n,normalize(vec3(-.35,.4,.62)));
    float border=smoothstep(.45,.5,max(abs(st.x-.5),abs(st.y-.5)));
    float rim=pow(1.-abs(dot(n,normalize(cameraPosition-world))),2.);
    vec3 c=mix(vec3(.028,.019,.083),vec3(.4,.27,.56),gleam*.72);
    if(tint.x>.5) c=mix(c,vec3(.18,.19,.39)+vec3(.58,.63,.5)*gleam,ivory);
    c*=.48+.49*gleam+.11*tint.z;
    c*=.47+.53*smoothstep(-4.,.23,world.y);
    float ribs=line(fract(world.y*2.3)-.46,.071);
    c+=vec3(.13,.069,.023)*ribs;
    c+=vec3(.13,.065,.21)*border+vec3(.18,.092,.35)*rim;
    c+=mix(vec3(.48,.34,.84),vec3(1.,.74,.37),ivory)*step(.89,hsh(floor(p*vec2(5.,4.))))*step(.57,cell.y)*step(.63,cell.x);
    c+=vec3(.83,.43,1.)*(1.-smoothstep(.95,5.,abs(world.x)))*.49;
    if (tint.x>.29 && tint.x<.31 && tint.y<.5) {
      vec2 pos=world.xz*vec2(7.,1.);
      float reflection=pow(max(0.,1.-abs(world.x)),2.);
      c=vec3(.036,.021,.076)+vec3(.083,.049,.17)*fb(pos);
      c+=vec3(.37,.13,.58)*reflection*(.64+.29*sin(world.z*3.1+clock));
      c+=vec3(.47,.28,.086)*smoothstep(.48,.498,abs(st.y-.5));
    }
    if(tint.y>.5)c=vec3(1.,.65,.26)+vec3(.08,.26,.34)*gleam;
    float fog=1.-exp(-max(0.,distance(world,cameraPosition)-33.)*.013);
    gl_FragColor=vec4(mix(c,vec3(.58,.46,.86),fog),1.);
  }`,
  );
  // Cantilevered buttresses surround each half of the mirror gate.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = s * (3.12 + i * 0.45);
      const h = 12.6 - i * 1.27;
      blocks.push([
        x,
        -4 + h * 0.5,
        -0.65,
        0.42,
        h,
        3.3 - i * 0.21,
        1,
        0,
        i / 6,
        0,
        -s * 0.119,
      ]);
      blocks.push([
        x + s * 0.046,
        -4 + h * 0.5,
        1.03 - i * 0.105,
        0.047,
        h + 0.22,
        0.06,
        1,
        1,
        1,
        0,
        -s * 0.119,
      ]);
      blocks.push([
        x + s * 0.5,
        h - 4,
        -0.66,
        0.083,
        1.3,
        0.08,
        1,
        1,
        1,
        0,
        -s * 0.119,
      ]);
      for (let j = 0; j < 7; j++)
        blocks.push([
          s * (2.7 + i * 0.39),
          -3.5 + j * 0.32,
          1.4 + i * 0.07,
          0.35,
          0.28,
          0.42,
          1,
          0,
          rand(),
        ]);
    }
    blocks.push([
      s * 2.41,
      1.41,
      0.01,
      0.12,
      10.84,
      1.34,
      1,
      1,
      1,
      0,
      -s * 0.12,
    ]);
    blocks.push([s * 3.95, -2.1, 2.8, 0.25, 7, 0.31, 1, 0, 0, 0, -s * 0.082]);
  }
  for (let i = 0; i < 37; i++) {
    const y = -2.95 - i * 0.023;
    blocks.push([
      0,
      y,
      -0.68 + i * 0.327,
      3.21 - i * 0.025,
      0.45,
      0.36,
      0.3,
      0,
      0.53,
    ]);
    for (let s of [-1, 1]) {
      blocks.push([
        s * (1.61 - i * 0.012),
        y + 0.08,
        -0.68 + i * 0.327,
        0.047,
        0.42,
        0.3,
        0.3,
        1,
        0.2,
      ]);
      if (i % 4 === 0) {
        blocks.push([
          s * (1.67 - i * 0.012),
          y + 0.39,
          -0.68 + i * 0.327,
          0.17,
          1.19,
          0.17,
          0,
          0,
          0.5,
        ]);
        blocks.push([
          s * (1.67 - i * 0.012),
          y + 1.04,
          -0.68 + i * 0.327,
          0.14,
          0.23,
          0.14,
          0,
          1,
          0.5,
        ]);
      }
    }
  }
  boxes(scene, blocks, jewel);
  const altar = shader(
    u,
    `void main(){
    vec3 c=vec3(.086,.047,.21);
    float ring=line(fract(19.*st.y)-.5,.061);
    c+=vec3(.14,.08,.25)*ring+vec3(.37,.21,.66)*max(0.,norm.y);
    c+=vec3(.36,.21,.096)*step(.89,fract(st.x*48.));
    gl_FragColor=vec4(c,1.);
  }`,
  );
  for (let j = 0; j < 4; j++)
    put(
      scene,
      new T.CylinderGeometry(1.12 + j * 0.3, 1.21 + j * 0.3, 0.34, 60),
      altar,
      0,
      -2.31 - 0.32 * j,
      1.45,
    );

  // Narrow basalt outriggers beneath each island scatter the fall of light.
  const splinters = [];
  const plume = [];
  for (let i = 0; i < cliffGeometry.length; i++) {
    const rock = cliffGeometry[i];
    rock.computeBoundingBox();
    const box = rock.boundingBox;
    const r = (box.max.x - box.min.x) * 0.41;
    const x = (box.min.x + box.max.x) * 0.5,
      z = (box.min.z + box.max.z) * 0.5;
    for (let j = 0; j < 26; j++) {
      const angle = rand() * TAU,
        rad = (0.42 + 0.62 * rand()) * r;
      const height = (0.36 + rand() * 0.95) * r;
      splinters.push([
        x + rad * cos(angle),
        box.max.y - 0.1 * r - height * 0.5,
        z + rad * sin(angle),
        r * (0.033 + 0.195 * rand()),
        height,
        r * (0.054 + 0.17 * rand()),
        0,
        0,
        0,
        angle,
        0.38 * (rand() - 0.5),
      ]);
    }
    for (let j = 0; j < (i === 0 ? 66 : 11); j++) {
      const angle = rand() * TAU,
        rad = (0.33 + 0.64 * rand()) * r;
      const offsetX = x + rad * cos(angle),
        offsetZ = z + rad * sin(angle);
      if (i === 0 && (Math.abs(offsetX) < 2.38 || offsetZ < 1.01)) continue;
      const h = r * (0.035 + 0.14 * rand());
      plume.push([
        offsetX,
        box.max.y + h * 0.15 - 0.26,
        offsetZ,
        0.52 * h,
        h,
        0.46 * h,
        rand(),
        rand(),
        rand(),
        angle,
        0.52 - rand(),
      ]);
    }
  }
  const rocky = shader(
    u,
    `void main(){
    float f=fb(world.xz*1.5+.21*world.y);
    vec3 c=vec3(.033,.018,.087)+vec3(.21,.15,.43)*f*(.36+.48*abs(norm.x));
    c+=vec3(.14,.17,.39)*step(.74,f);
    float fog=1.-exp(-max(0.,distance(world,cameraPosition)-30.)*.012);
    gl_FragColor=vec4(mix(c,vec3(.34,.22,.61),fog),1.);
  }`,
  );
  const basalt = boxes(scene, splinters, rocky);
  basalt.geometry.dispose();
  basalt.geometry = new T.CylinderGeometry(0.7, 0.081, 1, 5, 1);
  const buds = boxes(
    scene,
    plume,
    shader(
      u,
      `void main(){
    float sunlit=.39+.54*abs(norm.y)+.21*norm.x;
    vec3 c=mix(vec3(.23,.025,.13),vec3(.84,.24,.58),tint.x)*sunlit;
    c+=vec3(.26,.12,.056)*tint.z;
    gl_FragColor=vec4(mix(c,vec3(.42,.31,.68),smoothstep(23.,122.,distance(cameraPosition,world))),1.);
  }`,
    ),
  );
  buds.geometry.dispose();
  buds.geometry = new T.IcosahedronGeometry(1, 0);
  const gate = new T.Group();
  scene.add(gate);
  gate.position.set(0, 1.51, 1.6);
  const lit = shader(
    u,
    `void main(){
    vec2 p=st*vec2(59.,4.);
    float strength=smoothstep(.25,.3,fract(p.x));
    gl_FragColor=vec4(vec3(.63,.46,1.)+vec3(.4,.4,.1)*strength,1.);
  }`,
  );
  const rings = [];
  for (let j = 0; j < 5; j++) {
    const ring = put(
      gate,
      new T.TorusGeometry(
        1.96 + j * 0.25,
        j === 0 ? 0.058 : 0.017,
        6,
        128,
        TAU * (j % 2 ? 0.69 : 1),
      ),
      lit,
    );
    rings.push(ring);
  }
  const orbit = shader(
    u,
    `void main(){
    vec3 gold=vec3(.86,.43,.16);
    float d=fract(st.x*52.);
    float mark=step(.36,d);
    gl_FragColor=vec4(mix(gold,vec3(.36,.68,1.),power),.48+mark*.39);
  }`,
    "",
    light,
  );
  for (let i = 0; i < 3; i++) {
    const crown = put(
      scene,
      new T.TorusGeometry(6.9 + i * 0.31, 0.019 + i * 0.011, 5, 168, 3.87),
      orbit,
      0,
      1.51,
      -2.17,
    );
    crown.rotation.z = -0.364;
  }
  const filaments = [];
  for (let i = 0; i < 90; i++) {
    const a = (TAU * i) / 90;
    if (sin(a) < -0.2) continue;
    const h = i % 5 === 0 ? 0.53 : 0.14;
    filaments.push([
      7.48 * cos(a),
      1.51 + 7.48 * sin(a),
      -2.17,
      0.047,
      h,
      0.073,
      1,
      1,
      1,
      0,
      a - Math.PI * 0.5,
    ]);
  }
  boxes(scene, filaments, jewel);
  const heart = put(
    gate,
    new T.OctahedronGeometry(1.05),
    shader(
      u,
      `void main(){
    vec3 n=normalize(norm);float a=abs(dot(n,normalize(cameraPosition-world)));
    vec3 c=mix(vec3(.32,.085,.72),vec3(1.,.95,1.),pow(1.-a,2.));
    c+=vec3(.46,.26,.46)*fb(world.xy*5.+clock*.31);
    gl_FragColor=vec4(c,1.);
  }`,
    ),
  );
  heart.scale.y = 1.64;
  mist(0, 1.51, 2.06, 11, 9);
  const ray = shader(
    u,
    `void main(){
    vec2 uv=st*2.-1.;
    float thread=pow(max(0.,cos(uv.x*39.+sin(4.*uv.y+clock))),6.);
    float alpha=line(uv.x,.95)*(.33+thread)*smoothstep(.0,.37,st.y);
    gl_FragColor=vec4(mix(vec3(.57,.16,.95),vec3(1.,.36,.17),power),alpha*.49);
  }`,
    "",
    light,
  );
  put(scene, new T.PlaneGeometry(1.35, 4.75), ray, 0, -0.56, 1.51);
  mist(0, 1.51, 2.76, 2, 12);
  gold(0, 1.49, 2.85, 11, 0.47);
  mist(0, 1.51, 2.89, 3.2);
  const sparks = [];
  for (let i = 0; i < (economy ? 1900 : 5000); i++)
    sparks.push(rand() * 36 - 18, rand() * 37 - 24, rand() * 19 - 9);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(sparks, 3));
  scene.add(
    new T.Points(
      geo,
      new T.ShaderMaterial({
        ...light,
        uniforms: u,
        vertexShader: `uniform float clock;varying float a;void main(){
      vec3 p=position; p.y=mod(p.y+clock*(.23+.22*sin(position.x*164.)),37.)-24.;
      vec4 v=modelViewMatrix*vec4(p,1.);
      a=.48+.41*sin(clock*2.+position.y*890.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((33.+a*42.)/-v.z,1.,6.);
    }`,
        fragmentShader: `varying float a;void main(){gl_FragColor=vec4(.78,.71,1.,a*exp(-12.*dot(gl_PointCoord-.5,gl_PointCoord-.5)));}`,
      }),
    ),
  );
  return (p, t, a, aspect) => {
    const mobile = T.MathUtils.smoothstep(aspect, 0.45, 1.1);
    for (const { m, g, x, y } of satellites) {
      const mx = T.MathUtils.lerp(x < 0 ? -25 : 14.5, x, mobile);
      m.position.x = g.position.x = mx;
      m.position.y = g.position.y = y - (1 - mobile) * 5;
    }
    heart.rotation.y = t * 0.33 + a * Math.PI;
    gate.rotation.z = 0.09 * sin(0.4 * t) + a * Math.PI;
    rings.forEach((r, i) => {
      r.rotation.z = (i % 2 ? -1 : 1) * (0.13 * t + i);
      r.rotation.y = (i === 0 ? 0 : 0.18 + 0.06 * i) * sin(0.53 * t + i);
      r.rotation.x = 0.13 * cos(0.47 * t + i * 3);
    });
  };
}

export function city(index) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(47, 1, 0.09, 950);
  const u = { clock: { value: 0 }, power: { value: 0 } };
  let seed = 321942;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const neon = index === 5,
    cloud = sky(scene, u, neon);
  const blocks = [];
  const animate = neon
    ? metropolis(scene, u, rand, blocks)
    : moons(scene, u, rand, blocks);
  const flight = neon
    ? canalFlight(scene, u, blocks)
    : palaceFlight(scene, u, blocks);
  flight.sync = () => {
    cloud.position.copy(camera.position);
    camera.updateMatrixWorld();
  };
  function update({
    progress = 1,
    time = 0,
    aspect = 1,
    px = 0,
    py = 0,
    action = 0,
  }) {
    const p = T.MathUtils.clamp(progress, 0, 1);
    const t = T.MathUtils.smoothstep(p, 0, 1);
    const compact = aspect <= 1.1;
    const framing = compact ? T.MathUtils.clamp(0.92 / aspect, 1, 1.68) : 1;
    camera.aspect = aspect;
    camera.fov = neon ? 53 : 46;
    u.clock.value = time;
    u.power.value = action;
    const idle = sin(time * 0.26) * 0.13;
    const wave = sin(Math.PI * t);
    if (neon) {
      camera.position.set(
        1.43 + 1.63 * wave - 3.56 * sin(TAU * t) + px * 2.04,
        5.2 + 35 * pow(1 - t, 1.75) + py * 2 + idle,
        21 * framing + 93 * (1 - t),
      );
      camera.lookAt(0.38 * px, 7.9 + 11 * (1 - t) + 0.3 * py, 1.6);
    } else {
      const radius = 24.5 * framing + 55 * (1 - t);
      const angle = 0.08 + wave * 0.28 - 0.52 * (1 - t) + px * 0.17;
      camera.position.set(
        radius * sin(angle),
        1.28 + 45 * pow(1 - t, 1.78) + 2.34 * py + idle,
        radius * cos(angle),
      );
      camera.lookAt(0, 1.45 + 3.2 * (1 - t) + 0.45 * py, 1.42);
    }
    camera.rotateZ((neon ? 0.081 : -0.049) * sin(t * TAU) + 0.01 * px);
    camera.setViewOffset(
      1000 * aspect,
      1000,
      compact ? 0 : -150 * t * aspect,
      compact ? 110 * t : 0,
      1000 * aspect,
      1000,
    );
    cloud.position.copy(camera.position);
    animate(p, time, action, aspect);
  }
  update({});
  return { scene, camera, update, flight };
}

function metropolis(scene, u, rand, obstacles) {
  // Venetian canals beneath the data exchange. Instances encode facade type,
  // palette and district seed, rather than using a separate mesh per light.
  const structures = [];
  const block = (...spec) => structures.push(spec);
  const architecture = shader(
    u,
    `
    vec3 neon(float x){
      return x<.18 ? vec3(.03,.80,1.) : x<.42 ? vec3(1.,.4,.13) : x<.7 ? vec3(.98,.008,.15) : vec3(1.,.11,.67);
    }
    void main(){
      vec3 n=normalize(norm);
      vec3 view=normalize(cameraPosition-world);
      float far=distance(cameraPosition,world);
      float face=abs(n.x);
      vec2 p=vec2(mix(world.x,world.z,face),world.y);
      vec3 ink=neon(tint.y);
      float rim=pow(1.-abs(dot(view,n)),2.);
      vec3 c=mix(vec3(.014,.015,.054),vec3(.088,.019,.097),.13+.65*rim+.15*face);
      c+=vec3(.096,.03,.071)*max(n.y,0.);
      float fog=1.-exp(-max(0.,far-18.)*.015);
      if(tint.x<.5){
        vec2 grid=vec2(1.7,1.08)*p+31.*tint.z;
        vec2 cell=fract(grid);
        vec2 id=floor(grid);
        float rand=hsh(id);
        float zone=hsh(vec2(floor(id.y*.125),tint.z));
        float frame=smoothstep(.07,.12,cell.x)*smoothstep(.0,.06,1.-cell.x)*smoothstep(.12,.21,cell.y)*smoothstep(.12,.22,1.-cell.y);
        float glass=frame*step(.62,rand+zone*.23);
        vec3 lamp=mix(ink,vec3(.87,.91,1.),rand*.64);
        c+=lamp*glass*(.15+.7*rand)*(.3+zone*.6);
        c+=ink*.17*frame*zone+vec3(.08,.025,.104)*step(.86,cell.y);
        c+=ink*(.42*line(fract(grid.y*.08333)-.91,.021)+.064*pow(cell.x,4.));
        c+=vec3(.56,.013,.12)*pow(1.-abs(n.z),4.)*sat(1.-abs(world.y-8.)*.063)*.24;
        c*=.81+.19*sin(p.y*65.);
      }else if(tint.x<1.5){
        c=ink*(1.13+.34*sin(tint.z*40.+clock*2.))+vec3(.16);
      }else if(tint.x<2.5){
        // Animated led matrix made of strokes in seven-segment cells.
        vec2 g=st*vec2(9.,32.)+vec2(0.,clock*(1.66+tint.z*4.));
        vec2 id=floor(g); vec2 q=fract(g);
        float k=hsh(id);
        float bit=step(.36,hsh(id+floor(q*vec2(3.,5.))*.003));
        float stroke=step(.13,q.x)*step(.2,q.y)*step(q.y,.91)*step(q.x,.86);
        float stream=pow(.5+.5*sin(id.x*72.1+id.y*.21+clock*2.),4.);
        float panel=line(min(st.x,1.-st.x),.016)+line(min(st.y,1.-st.y),.006);
        c=ink*(.16+stroke*bit*(stream*1.34+.29)*(.4+k)+panel);
        c+=vec3(.71,.51,.44)*step(.972,k)*bit*stroke;
        c*=.88+.12*sin(world.y*138.);
      }else if(tint.x<3.5){
        float r=length((st-.5)*vec2(1.,1.35));
        float beams=step(.46,fract((st.y+.41*st.x)*41.+clock*.2));
        c=ink*(.36+.55*beams+step(r,.39)*.51);
        c+=vec3(.82,.48,.12)*(line(r-.39,.025)+line(r-.24,.012));
        c*=.72+.28*sin(st.y*183.);
      }
      vec3 haze=mix(vec3(.12,.025,.184),vec3(.79,.07,.22),smoothstep(0.,72.,far));
      c=mix(c,haze,fog*.81);
      c*=.53+.46*smoothstep(5.,32.,far);
      gl_FragColor=vec4(c,1.);
    }`,
  );
  const pink = halo(scene, u, "vec3(.6,.008,.098)");
  const blue = halo(scene, u, "vec3(.066,.4,.7)");
  for (let i = 0; i < 30; i++) {
    const z = 110 - i * 9.5;
    for (const s of [-1, 1]) {
      for (let lane = 0; lane < 3; lane++) {
        const w = 5 + rand() * 5,
          d = 6 + rand() * 3,
          h = 6 + pow(rand(), 1.6) * 34 + lane * 6;
        const inner = 11.5 + rand() * 3 + lane * 10;
        const x = s * (inner + w * 0.5);
        const color = rand(),
          seed = rand();
        if (Math.abs(z) < 82)
          obstacles.push([x, z, 0.5 * Math.hypot(w, d) + 0.21, -1, h + 2.3]);
        block(x, h * 0.5, z, w, h, d, 0, color, seed);
        block(x, h + 1, z, w * 0.6, 2, d * 0.73, 0, color, seed);
        block(x, h + 2.5, z, 0.14, 5, 0.14, 4, color, seed);
        block(x, h + 5, z, 0.19, 0.29, 0.19, 1, 0.7, seed);
        block(
          x - s * (w * 0.5 + 0.016),
          h * 0.57,
          z + d * 0.39,
          0.11,
          h * 0.68,
          0.11,
          1,
          color,
          seed,
        );
        for (let k = 0; k < 4; k++)
          block(
            x,
            h * (k + 1) * 0.2,
            z,
            w + 0.36,
            0.21,
            d + 0.5,
            4,
            color,
            seed,
          );
        if (lane === 0) {
          const by = rand() * 7 + 7;
          block(
            x - s * w * 0.42,
            by,
            z + d * 0.5 + 0.13,
            w * 0.47,
            11,
            0.26,
            i % 4 === 1 ? 3 : 2,
            color,
            seed,
          );
          block(
            x - s * w * 0.5,
            by,
            z,
            0.14,
            by * 1.02,
            d * 0.72,
            2,
            color,
            seed,
          );
          block(x - s * w * 0.5, 1.42, z, 0.25, 0.19, d + 0.41, 1, seed, color);
          if (z > -80 && z < 50)
            (color < 0.18 ? blue : pink)(
              s * (inner - 0.4),
              by,
              z + d * 0.5 + 0.51,
              10,
              24,
            );
        }
      }
    }
  }
  for (let i = 0; i < 190; i++) {
    const x = (rand() - 0.5) * 142,
      z = -29 - rand() * 151,
      h = 2 + rand() * 37;
    block(x, h * 0.5, z, 2 + rand() * 7, h, 4, 0, rand(), rand());
    if (i % 2 === 0) block(x, h + 0.83, z, 0.1, 3, 0.14, 1, rand(), rand());
  }
  // Elevated train station at the other end of the quay, beyond the free-flight area.
  for (let i = -16; i <= 16; i++) {
    const x = i * 5.55;
    const h = 13 + 15 * (1 + sin(i * 9.8)) * 0.5;
    block(
      x,
      h * 0.5,
      153 + 3 * cos(i),
      5.1,
      h,
      5,
      0,
      0.36 + 0.25 * sin(i),
      i * 0.05,
    );
    block(x, h + 0.44, 151 + 3 * cos(i), 5.44, 0.25, 5.2, 1, 0.1, 0.04 * i);
    block(x, h + 2.45, 151 + 3 * cos(i), 0.16, 3.81, 0.16, 1, 0.57, 0.53);
  }
  for (let section = 0; section < 4; section++) {
    const z = 64 + section * 17;
    block(0, 4.6, z, 24, 1.36, 2.19, 0, 0.75, 0.19);
    for (let side of [-1, 1]) {
      block(
        0,
        5.23,
        z + side * 1.16,
        23,
        0.084,
        0.077,
        1,
        section % 2 ? 0.16 : 0.8,
        0.14,
      );
      block(0, 4.1, z + side * 1.16, 23, 0.053, 0.071, 1, 0.33, 0.14);
      block(side * 8.1, 3.24, z, 0.74, 6.24, 1.7, 4, 0.37, 0.62);
      for (let i = 0; i <= 18; i++) {
        block(
          (i - 9) * 1.12,
          5.68,
          z + side,
          0.052,
          0.81,
          0.053,
          4,
          0.48,
          0.29,
        );
      }
      block(0, 6.05, z + side, 23, 0.066, 0.069, 4, 0.38, 0.68);
      block(
        side * 7.73,
        7.43,
        z,
        1.74,
        4.44,
        1.92,
        2,
        section % 2 ? 0.12 : 0.52,
        0.52,
      );
    }
    for (let x = -11; x <= 11; x += 1.7)
      obstacles.push([x, z, 1.51, 3.61, 6.31]);
  }
  for (const s of [-1, 1]) {
    const x = s * 9;
    block(x, 8, -5.6, 3.4, 16, 3, 0, 0.92, 0.33);
    for (let i = 0; i < 3; i++) {
      block(
        x + s * (0.66 + i * 0.37),
        11,
        -3.91,
        0.145,
        20 - i * 1.32,
        0.23,
        1,
        s === 1 ? 0.8 : 0.1,
        i * 0.2,
      );
      block(s * 8, 1.2 + i * 0.52, 1, 5, 0.27, 20, 0, 0.86, 0.31);
    }
    block(s * 7.23, 8, -3.91, 1.68, 10, 0.15, 2, s === 1 ? 0.8 : 0.1, 0.26);
    block(s * 9.4, 7.1, 5.6, 1.28, 9.3, 0.92, 2, 0.62, 0.1);
    block(s * 7, 0.3, 28, 2.2, 0.6, 202, 4, 0.4, 0.2);
    block(s * 5.88, 0.56, 28, 0.12, 0.096, 202, 1, s > 0 ? 0.9 : 0.1, 0.6);
    for (let i = 0; i < 84; i++) {
      const z = i * 1.7 - 35;
      block(s * 6.39, 1, z, 0.14, 1.52, 0.14, 4, 0, 0.3);
      block(s * 6.39, 1.72, z, 0.18, 0.11, 0.18, 1, 0.39, 0.31);
    }
  }
  for (let i = 0; i < 3; i++)
    block(0, 1.2 + i * 0.47, -6, 17, 0.24, 2.4, 0, 0.93, 0.79);
  // Railings, shuttered stalls and lanterns along the quay.
  const posts = [];
  for (let side of [-1, 1])
    for (let i = 0; i < 45; i++) {
      const z = -9 + i * 2.3;
      block(side * 5.07, 2.63, z, 0.083, 1.42, 0.083, 4, 0, 0);
      block(side * 5.07, 3.33, z, 0.086, 0.07, 2.29, 4, 0, 0);
      block(
        side * 5.07,
        2.94,
        z,
        0.056,
        0.061,
        2.29,
        1,
        side > 0 ? 0.77 : 0.14,
        0.5,
      );
      block(side * 5.07, 2.33, z, 0.061, 0.042, 2.29, 4, 0, 0);
      if (i % 3 === 0) {
        block(side * 7.2, 3.59, z, 0.128, 3.38, 0.128, 4, 0.47, 0.17);
        block(side * 6.5, 5.21, z, 1.66, 0.12, 0.12, 4, 0.52, 0.29);
        block(side * 5.95, 4.99, z, 0.095, 0.45, 0.096, 4, 0.1, 0.29);
        posts.push([side * 5.95, 4.56, z, 0.5, 0.7, 0.5, 1, 0.37, 0.43]);
      }
    }
  const lantern = boxes(
    scene,
    posts,
    shader(
      u,
      `void main(){
    float r=abs(st.y-.5);
    float ribs=line(fract(st.y*10.)-.5,.21);
    vec3 c=mix(vec3(1.,.14,.049),vec3(1.,.77,.33),exp(-r*3.));
    c*=.97-.23*ribs;
    c*=.23+.77*(1.-smoothstep(.414,.439,r));
    gl_FragColor=vec4(c,1.);
  }`,
    ),
  );
  const shine = posts.map(([x, y, z]) => [
    x,
    y,
    z + 0.32,
    3.4,
    4.4,
    0.1,
    0.9,
    0.9,
    0.9,
  ]);
  const lights = boxes(
    scene,
    shine,
    shader(
      u,
      `void main(){
    vec2 q=st*2.-1.;
    gl_FragColor=vec4(1.,.27,.031,max(0.,exp(-5.*length(q))-.009)*.89);
  }`,
      "",
      light,
    ),
  );
  lights.geometry.dispose();
  lights.geometry = new T.PlaneGeometry(1, 1);
  lantern.geometry.dispose();
  lantern.geometry = new T.CylinderGeometry(0.45, 0.45, 1, 9);
  boxes(scene, structures, architecture);
  // Live data interferes with the reflections in the rippled canal.
  const water = put(
    scene,
    new T.PlaneGeometry(330, 460),
    shader(
      u,
      `
    void main(){
      vec2 q=world.xz;
      float grain=fb(q*vec2(.78,5.31)+clock*.9);
      float ripple=fb(q*vec2(1.1,23.)+vec2(-.3,.65)*clock);
      vec3 ray=normalize(world-cameraPosition);
      float rx=q.x+.83*grain+.92*ripple+ray.x*5.;
      vec3 col=vec3(.028,.016,.089);
      col+=vec3(1.,.036,.26)*exp(-.63*abs(rx-1.3));
      col+=vec3(.071,.71,1.)*exp(-.68*abs(rx+5.));
      col+=vec3(1.,.05,.45)*exp(-.71*abs(rx-5.));
      col+=vec3(.67,.21,.087)*smoothstep(.26,.9,grain)*line(rx-.45,4.);
      col+=vec3(.85,.06,.22)*pow(ripple,4.);
      col*=.22+1.42*ripple+.28*grain;
      col+=mix(vec3(.87,.29,.047),vec3(.021,.5,.7),power)
        *exp(-abs(q.y-13.)*.38-abs(rx-1.)*.45)*smoothstep(.39,.82,grain)*1.48;
      gl_FragColor=vec4(col,1.);
    }`,
      "",
      { side: T.DoubleSide },
    ),
  );
  water.rotation.x = -Math.PI * 0.5;
  const arch = shader(
    u,
    `void main(){
    vec3 orange=vec3(1.,.16,.11);
    vec3 cyan=vec3(.01,.72,1.);
    float dash=step(.24,fract(st.x*72.+clock*.42));
    gl_FragColor=vec4(mix(orange,cyan,power)*(.58+dash)+.22*dash,1.);
  }`,
  );
  for (let i = 0; i < 4; i++) {
    const ring = put(
      scene,
      new T.TorusGeometry(5.58 + i * 0.19, i === 1 ? 0.081 : 0.031, 5, 160),
      arch,
      0,
      8,
      -4.9 - i * 0.46,
    );
    ring.rotation.x = -0.056;
  }
  pink(0, 8, -5.65, 17);
  // Suspended service cables between neon towers.
  const cableMat = new T.MeshBasicMaterial({ color: 0x100e25 });
  for (let i = 0; i < 16; i++) {
    const z = -32 + i * 4.7,
      h = 20 + rand() * 5;
    const path = new T.QuadraticBezierCurve3(
      new T.Vector3(-14, h, z),
      new T.Vector3(0, h - 8, z + 1.6),
      new T.Vector3(14, h - 2, z),
    );
    put(scene, new T.TubeGeometry(path, 22, 0.033, 4, false), cableMat);
  }
  const traffic = [];
  for (let j = 0; j < 110; j++) {
    const x = rand() * 86 - 43,
      y = rand() * 15 + 4,
      z = -9 - rand() * 74;
    traffic.push([x, y, z, 1.38, 0.112, 0.23, 0.6, rand(), rand()]);
    traffic.push([x - 2.49, y, z, 3.57, 0.031, 0.06, 0.42, rand(), rand()]);
  }
  boxes(
    scene,
    traffic,
    shader(
      u,
      `void main(){
    gl_FragColor=vec4(mix(vec3(.07,.62,1.),vec3(1.,.33,.09),step(.42,tint.y)),.61);
  }`,
      "v.x=mod(v.x+clock*5.31+43.,86.)-43.;",
      light,
    ),
  );
  const drones = [];
  for (let k = 0; k < 27; k++) {
    const z = ((k * 5.8) % 118) - 10,
      x = k % 2 ? -6.7 : 6.7,
      y = 9.1 + (k % 5) * 1.72;
    drones.push(
      [x, y, z, 1.04, 0.21, 2.21, 1, x, 0.1],
      [x, y + 0.181, z, 0.77, 0.21, 1.28, 0.75, x, 0.39],
    );
    drones.push([x, y + 0.191, z + 0.656, 0.64, 0.118, 0.022, 0.34, x, 0.12]);
    for (const s of [-1, 1])
      drones.push(
        [x + 0.44 * s, y, z + 1.24, 0.23, 0.13, 0.61, 0.13, x, 0.88],
        [x + s * 0.49, y, z + 3.43, 0.041, 0.066, 4.1, 0.01, x, 0.49],
      );
  }
  const fleet = boxes(
    scene,
    drones,
    shader(
      u,
      `void main(){
    vec3 tone=mix(vec3(.19,.72,1.),vec3(1.,.027,.057),step(0.,tint.y));
    if(tint.x>.5)tone=vec3(.065,.038,.139)+.19*abs(norm.y)*tone+.16*abs(norm.x)*vec3(.48,.09,.21);
    if(tint.x<.1)tone*=.63+.2*st.x;
    if(tint.x>.21&&tint.x<.45)tone=vec3(.82,.75,1.);
    gl_FragColor=vec4(tone,smoothstep(6.,19.,distance(cameraPosition,world)));
  }`,
      "v.z=mod(v.z+clock*(tint.y<0.?7.4:-6.7)+24.,164.)-24.;",
      { transparent: true, depthWrite: false },
    ),
  );
  fleet.frustumCulled = false;
  const rain = [];
  for (let i = 0; i < (economy ? 3800 : 11400); i++) {
    const x = rand() * 34 - 17,
      y = rand() * 52,
      z = rand() * 149 - 32;
    rain.push(x, y, z, x, y, z);
  }
  const rainGeo = new T.BufferGeometry();
  rainGeo.setAttribute("position", new T.Float32BufferAttribute(rain, 3));
  const drops = new T.LineSegments(
    rainGeo,
    new T.ShaderMaterial({
      ...light,
      uniforms: u,
      vertexShader: `uniform float clock;varying float bright;
      void main(){
        vec3 p=position;
        float y0=position.y;
        float speed=12.+5.*fract(p.z*231.);
        p.y+=52.*floor((clock*speed-y0)/52.+1.)-clock*speed;
        if(gl_VertexID%2==1) p.xy+=vec2(.024,-.15-.31*fract(y0*247.));
        vec4 v=modelViewMatrix*vec4(p,1.);
        bright=.17*smoothstep(1.,5.,-v.z)*(1.-smoothstep(14.,43.,-v.z));
        gl_Position=projectionMatrix*v;
      }`,
      fragmentShader: `varying float bright;void main(){gl_FragColor=vec4(.77,.64,1.,bright);}`,
    }),
  );
  scene.add(drops);
  return koi(scene, u, rand);
}

function koi(scene, u, rand) {
  const fin = shader(
    u,
    `void main(){
    float s=st.x,f=st.y;
    float edge=line(f,.05)+line(f-1.,.044);
    float hair=pow(.5+.5*cos(f*111.+s*2.),5.);
    vec3 col=mix(vec3(1.,.085,.057),vec3(1.,.7,.14),.26+.46*hair+.28*f);
    col=mix(col,vec3(.12,.82,1.),power*.51);
    col+=vec3(.54,.36,.25)*edge;
    float ray=.65+.35*sin(s*21.-clock*2.42);
    col+=vec3(.09,.36,.57)*pow(s,3.);
    float opacity=min(1.,(.73+hair+.59*edge+.19*ray)*pow(1.-s,.28));
    gl_FragColor=vec4(col,opacity);
  }`,
    "",
    light,
  );
  fin.blending = T.NormalBlending;
  const schoolmat = shader(
    u,
    `void main(){
    vec3 n=normalize(norm);
    vec3 v=normalize(cameraPosition-world);
    float rim=pow(1.-abs(dot(n,v)),1.84);
    float s=st.x,f=st.y;
    vec2 grid=vec2(s*27.,f*29.);
    grid.x+=.5*mod(floor(grid.y),2.);
    vec2 cell=fract(grid)-.5;
    float scale=line(length(cell*vec2(.9,.83))-.35,.078)*step(cell.x,.12);
    float blotch=fb(st*vec2(7.,12.)+.46*fb(st*12.));
    float cheek=1.-smoothstep(.14,.28,s);
    float blush=smoothstep(.41,.54,blotch+cheek*.09);
    float sheen=sat(dot(normalize(vec3(-.72,.66,.6)),n));
    vec3 red=vec3(1.,.074,.025);
    vec3 icy=vec3(.083,.82,1.);
    vec3 col=mix(vec3(.63,.046,.103),vec3(1.,.94,.71),blush);
    col=mix(col,red,.67*cheek);
    col=mix(col,icy,power*(1.-blush)*.96);
    col*=.71+.5*sheen;
    col+=vec3(.98,.45,.17)*(rim+.47*scale*smoothstep(.13,.36,s));
    float gill=pow(max(0.,sin((s-.026*sin(6.2831*f))*122.)),5.)*smoothstep(.12,.19,s)*(1.-smoothstep(.2,.32,s));
    col+=vec3(.89,.46,.083)*gill;
    col+=vec3(.91,.32,.17)*(.5+.5*sin(s*62.-clock*2.1))*.064;
    col+=vec3(.22,.19,.17)*smoothstep(.86,.98,fract(s*84.-.63*clock));
    col*=.74+.26*smoothstep(.02,.34,fract(world.y*24.));
    gl_FragColor=vec4(col,1.);
  }`,
  );
  function grid(n, m, point) {
    const pos = [],
      uv = [],
      idx = [];
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const s = i / n,
          f = j / m;
        pos.push(...point(s, f));
        uv.push(s, f);
        if (i && j) {
          let a = i * (m + 1) + j;
          idx.push(a - m - 2, a - 1, a, a - m - 2, a, a - m - 1);
        }
      }
    return geometry(pos, uv, idx);
  }
  const shape = (s, f) => {
    const r =
      pow(Math.max(0, sin(s * Math.PI)), 0.59) * (1.24 - 0.86 * s) + s * 0.116;
    return [
      s * 8.32 - 4.98,
      1.8 * r * cos(f * TAU) + 0.44 * cos(s * 4.81),
      1.49 * r * sin(f * TAU),
    ];
  };
  const hero = new T.Group();
  scene.add(hero);
  schoolmat.side = T.DoubleSide;
  put(hero, grid(75, 36, shape), schoolmat);
  // A split silk tail, streamer fins and translucent barbels.
  for (const side of [-1, 1]) {
    put(
      hero,
      grid(60, 15, (s, f) => [
        3.12 + s * (2.73 + f * 2.16) + s * 0.37 * sin(8 * f),
        side *
          (0.16 * f +
            pow(s, 1.13) * (0.92 + f * 2.75) +
            0.38 * sin(s * 8) * s) -
          0.43 * s,
        -0.19 + sin(s * 5.42) * (1.1 + f * 0.19) * s,
      ]),
      fin,
    );
    put(
      hero,
      grid(38, 14, (s, f) => [
        -1.79 + 3.9 * s + f * s * 2.34,
        -(s * 2.84 + 0.38) + s * (0.48 + f * 1.83) + 0.31 * sin(5.2 * s),
        side * (1.38 + sin(s * 2.1) * 0.91),
      ]),
      fin,
    );
    put(
      hero,
      grid(36, 6, (s, f) => [
        -4.78 + 5.71 * s - 0.6 * sin(4 * s),
        0.24 - 1.08 * sin(s * 3.64) - s * 1.47 + f * 0.085,
        side * (0.22 + 1.87 * sin(s * 2.68)),
      ]),
      fin,
    );
  }
  put(
    hero,
    grid(32, 9, (s, f) => [
      -3.7 + 6.42 * s,
      0.81 + 0.43 * sin(4.28 * s) + f * 1.41 * sin(3.18 * s) - 0.13 * s,
      0.12,
    ]),
    fin,
  );
  hero.children.slice(1).forEach((f) => (f.renderOrder = 7));
  const dark = new T.MeshBasicMaterial({ color: 0x170520 });
  const pearl = new T.MeshBasicMaterial({ color: 0xffeda6 });
  for (const side of [-1, 1]) {
    put(
      hero,
      new T.SphereGeometry(0.244, 18, 12),
      pearl,
      -3.73,
      0.77,
      side * 1.163,
    );
    put(
      hero,
      new T.SphereGeometry(0.181, 18, 12),
      dark,
      -3.767,
      0.785,
      side * 1.274,
    );
    put(
      hero,
      new T.SphereGeometry(0.051, 10, 7),
      pearl,
      -3.826,
      0.838,
      side * 1.449,
    );
  }
  // A pair of flocks sharing one merged body + tail surface.
  const young = grid(22, 12, (s, f) => {
    if (s < 0.74) return shape(s / 0.74, f);
    const a = (s - 0.74) / 0.26;
    return [
      3.29 + a * (2.16 + 1.62 * Math.abs(cos(TAU * f))),
      cos(TAU * f) * (a * 2.13 + 0.14),
      0.18 * sin(f * TAU),
    ];
  });
  const swarm = new T.InstancedMesh(young, schoolmat, 29);
  swarm.frustumCulled = false;
  for (let i = 0; i < swarm.count; i++)
    swarm.setColorAt(i, new T.Color(0.7, 0.88, 1));
  scene.add(swarm);
  const helper = new T.Object3D();
  const haloLight = halo(scene, u, "vec3(.52,.045,.005)");
  const glow = haloLight(-0.96, 8.3, 0.1, 25, 12);
  const specs = Array.from({ length: swarm.count }, () => [
    rand() * TAU,
    0.48 + rand() * 0.66,
    rand() * 10.5 + 3.6,
    rand() * 0.123 + 0.046,
  ]);
  const whisker = new T.MeshBasicMaterial({
    color: 0xffd296,
    transparent: true,
    opacity: 0.85,
  });
  for (const side of [-1, 1]) {
    const lip = new T.CatmullRomCurve3([
      new T.Vector3(-4.86, 0.31, side * 0.36),
      new T.Vector3(-4.35, 0.068, side * 0.69),
      new T.Vector3(-3.84, -0.32, side * 1.19),
      new T.Vector3(-3.18, -1.08, side * 1.36),
      new T.Vector3(-1.91, -1.68, side * 1.51),
      new T.Vector3(-0.82, -1.76, side * 1.45),
    ]);
    put(hero, new T.TubeGeometry(lip, 29, 0.023, 5, false), whisker);
  }
  const body = hero.children[0];
  const mesh = body.geometry,
    points = mesh.attributes.position;
  const original = new Float32Array(points.array);
  const tails = hero.children
    .slice(1, 8)
    .map((m) => [
      m.geometry.attributes.position,
      new Float32Array(m.geometry.attributes.position.array),
    ]);
  tails.push([points, original]);
  return (p, t, a) => {
    for (const [att, source] of tails) {
      for (let i = 0; i < att.count; i++) {
        const x = source[3 * i],
          wave = (x + 4.98) / 12;
        att.array[3 * i + 2] =
          source[3 * i + 2] + wave * wave * 1.8 * sin(1.61 * t - x * 0.73);
        att.array[3 * i + 1] =
          source[3 * i + 1] + 0.31 * wave * sin(x * 0.83 - t * 1.8);
      }
      att.needsUpdate = true;
    }
    hero.position.set(
      -0.24 + 0.34 * sin(t * 0.51),
      8.04 + 0.5 * cos(t * 0.61) + 0.69 * a,
      1.18 + 0.4 * sin(t * 0.8),
    );
    hero.rotation.set(
      0.05 + 0.064 * sin(t * 0.49),
      0.09 + 0.16 * sin(t * 0.63) + 0.26 * a,
      -0.17 + 0.14 * sin(t * 0.59),
    );
    glow.position.y = hero.position.y;
    swarm.visible = a > 0.002;
    if (swarm.visible)
      specs.forEach(([phase, speed, r, size], i) => {
        const theta = phase + t * 0.38 * speed + a * 2;
        helper.position.set(
          r * cos(theta) * a,
          7.98 + (0.48 * r * sin(theta) + 1.8 * sin(theta * 3)) * a,
          a * sin(theta) * 4.6 + 2,
        );
        helper.rotation.set(
          0.061,
          -Math.atan2(0.44 * cos(theta), sin(theta)),
          0.4 * cos(theta),
        );
        helper.scale.setScalar(size * a);
        helper.updateMatrix();
        swarm.setMatrixAt(i, helper.matrix);
      });
    swarm.instanceMatrix.needsUpdate = swarm.visible;
  };
}

// The waypoints are specified in scene units and stay independent of the
// scripted camera and view offsets. Colliders stop just outside the masonry.
function palaceFlight(scene, u, blocks) {
  const sites = [
    {
      name: "Profile Vault",
      at: [-4.41, 1.09, 3],
      radius: 1.71,
      view: [-3.54, 1.68, 9.41],
    },
    {
      name: "Mirror Gate",
      at: [0, 1.51, 1.6],
      radius: 2.24,
      view: [0.14, 1.36, 10.08],
    },
    {
      name: "Memory Spire",
      at: [4.38, 2.18, 3],
      radius: 1.61,
      view: [3.4, 1.73, 9.45],
    },
  ];
  const dark = shader(
    u,
    `void main(){
    vec3 n=normalize(norm);
    vec3 eye=normalize(cameraPosition-world);
    float gloss=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.4,1.,.6)))),8.);
    vec3 stone=vec3(.08,.036,.17)+vec3(.16,.1,.28)*fb(world.xz*2.+world.y*.54);
    vec3 plated=vec3(.67,.39,.17)+vec3(.25,.33,.22)*max(0.,n.y);
    float grout=smoothstep(.43,.49,max(abs(st.y-.5),abs(st.x-.5)));
    vec3 c=mix(stone,plated,tint.y)+vec3(.31,.21,.17)*grout;
    c*=.59+.31*max(0.,n.y)+.12*max(0.,n.z);
    c+=vec3(.39,.29,.29)*gloss;
    c+=vec3(.41,.32,.76)*pow(1.-abs(dot(n,eye)),3.);
    if (tint.z>.5)c=mix(vec3(.24,.87,1.),vec3(1.,.71,.27),tint.y)*(1.+.21*sin(3.*clock+tint.x));
    gl_FragColor=vec4(c,1.);
  }`,
  );
  const gold = shader(
    u,
    `void main(){
    vec3 n=normalize(norm);
    vec3 v=normalize(cameraPosition-world);
    float rim=pow(1.-abs(dot(n,v)),2.);
    float glint=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.45,.49,.72)))),5.);
    vec3 c=mix(vec3(.95,.41,.11),vec3(1.,.94,.59),.54+.39*n.y);
    gl_FragColor=vec4(c*.81+glint*.7+vec3(.4,.21,.024)*rim,1.);
  }`,
  );
  const cyan = new T.MeshBasicMaterial({ color: 0x81e8ff });
  const vaultStone = shader(
    u,
    `void main(){
    vec3 c=vec3(.098,.067,.18);
    vec2 q=world.xy-vec2(-4.41,1.09);
    float a=atan(q.y,q.x);
    float rays=.38+.46*sin(20.*a+clock*.86);
    float ticks=line(length(q)-1.17,.11)*step(.53,fract(47.*a));
    c+=vec3(.047,.226,.294)*(rays*.55+ticks);
    c+=vec3(.16,.17,.25)*pow(max(0.,norm.y),2.);
    c+=vec3(.1,.04,.12)*fb(world.yz*22.);
    gl_FragColor=vec4(c,1.);
  }`,
  );
  const parts = [];
  const bar = (...v) => parts.push(v);
  for (const side of [-1, 1]) {
    const x = 4.4 * side,
      z = 2.62;
    blocks.push(
      [x, z, 1.64, -3.8, side < 0 ? 3.31 : 5.42],
      [side * 3.72, -0.33, 2.27, -4.2, 8.71],
    );
    for (let i = 0; i < 6; i++) {
      const y = -3.72 + 0.22 * i;
      bar(x, y, z, 3.76 - 0.17 * i, 0.23, 3.75 - 0.22 * i, 0, 0, 0);
      bar(x, y + 0.122, z, 3.77 - 0.17 * i, 0.029, 3.76 - 0.22 * i, 0, 1, 0);
    }
    for (let j = 0; j < 12; j++) {
      const a = (j * TAU) / 12;
      const r = side < 0 ? 1.18 : 1.07;
      const h = side < 0 ? 2.11 + cos(a) * 0.09 : 3.17 + 0.32 * sin(a);
      const px = x + r * cos(a),
        pz = z + r * sin(a);
      bar(px, -2.55 + h * 0.5, pz, 0.27, h, 0.27, 0, 0, 0, a);
      bar(px, -2.55 + h * 0.5, pz, 0.288, h * 0.73, 0.052, j, 1, 1, a);
      for (const y of [-2.4, -2.5 + h])
        bar(px, y, pz, 0.38, 0.134, 0.38, j, 1, 0, a);
    }
  }
  // Vault dial with twenty rotating-looking radial tumblers, a key aperture
  // and three nested hoops of luminous enamel.
  const [x, y, z] = sites[0].at;
  const drum = put(
    scene,
    new T.CylinderGeometry(1.51, 1.66, 1.01, 48),
    vaultStone,
    x,
    y,
    z - 0.42,
  );
  drum.rotation.x = Math.PI / 2;
  for (let i = 0; i < 4; i++)
    put(
      scene,
      new T.TorusGeometry(
        [1.53, 1.24, 0.88, 0.61][i],
        i === 0 ? 0.077 : 0.032,
        8,
        72,
      ),
      i % 2 ? cyan : gold,
      x,
      y,
      z + 0.116,
    );
  for (let j = 0; j < 30; j++) {
    const a = (j * TAU) / 30;
    bar(
      x + 1.31 * cos(a),
      y + 1.31 * sin(a),
      z + 0.175,
      0.112,
      j % 5 ? 0.18 : 0.44,
      0.168,
      j,
      1,
      j % 5 ? 0 : 1,
      0,
      a - Math.PI / 2,
    );
    if (j % 3 === 0)
      bar(
        x + 1.01 * cos(a),
        y + 1.01 * sin(a),
        z + 0.11,
        0.061,
        0.139,
        0.095,
        j,
        0,
        1,
        0,
        a - Math.PI / 2,
      );
  }
  put(scene, new T.SphereGeometry(0.277, 20, 16), cyan, x, y + 0.13, z + 0.171);
  bar(x, y - 0.22, z + 0.17, 0.23, 0.52, 0.15, 0, 0, 1);
  halo(scene, u, "vec3(.12,.63,1.)")(x, y, z + 0.54, 4.4);
  // A stack of open gold rings encircles the luminous memory crystal.
  const [mx, my, mz] = sites[2].at;
  const core = put(
    scene,
    new T.OctahedronGeometry(0.86),
    shader(
      u,
      `void main(){
    vec3 c=mix(vec3(.81,.23,.012),vec3(1.,.96,.56),.51+.49*sin(clock*2.7-world.y*4.+norm.z));
    float streak=fb(world.xy*vec2(13.,2.)+vec2(.0,-.74*clock));
    c*=.54+.87*streak+.21*norm.y;
    c+=vec3(.64,.28,.18)*pow(1.-abs(dot(normalize(norm),normalize(cameraPosition-world))),2.);
    gl_FragColor=vec4(c,1.);
  }`,
    ),
    mx,
    my,
    mz,
  );
  core.scale.y = 2.13;
  for (let i = 0; i < 7; i++) {
    const hoop = put(
      scene,
      new T.TorusGeometry(
        1.33 - 0.11 * Math.abs(i - 3),
        i % 2 === 0 ? 0.052 : 0.032,
        7,
        63,
      ),
      gold,
      mx,
      my + (i - 3) * 0.522,
      mz,
    );
    hoop.rotation.x = Math.PI * 0.5 + 0.17 * sin(i);
    hoop.rotation.y = 0.11;
  }
  for (let j = 0; j < 5; j++) {
    const a = (TAU * j) / 5;
    const h = 3.77 + 0.36 * sin(j * 1.71);
    bar(
      mx + 1.07 * cos(a),
      h * 0.5 + 0.14,
      mz + 1.07 * sin(a),
      0.066,
      h,
      0.066,
      0,
      1,
      0,
      a,
    );
    bar(
      mx + 1.07 * cos(a),
      h + 0.25,
      mz + 1.07 * sin(a),
      0.075,
      0.31,
      0.075,
      j,
      1,
      1,
      a,
    );
  }
  halo(scene, u, "vec3(.83,.4,.037)")(mx, my, mz + 0.93, 4, 6);
  // A return route spans the three rear rocks and frames the central gate
  // when circling back from the southern side.
  for (const side of [-1, 1]) {
    const end = side < 0 ? [-12, -2.82, 29] : [13, -2.83, 26];
    const dx = end[0],
      dz = end[2] - 39,
      length = Math.hypot(dx, dz),
      a = Math.atan2(dx, dz);
    for (let j = 0; j < 32; j++) {
      const q = j / 31,
        h = -5.75 + (end[1] + 5.75) * q - 1.03 * sin(Math.PI * q);
      const x = dx * q,
        z = 39 + dz * q;
      bar(x, h, z, 2.1, 0.31, length / 29, 0, 0, 0, a);
      if (j % 3 === 0) {
        blocks.push([x, z, 1.31, h - 0.43, h + 0.61]);
        for (const rail of [-1, 1]) {
          const px = x + rail * cos(a),
            pz = z - rail * sin(a);
          bar(px, h + 0.46, pz, 0.136, 0.83, 0.136, 0, 1, 0, a);
          bar(px, h + 0.94, pz, 0.142, 0.19, 0.142, q, 0, 1, a);
        }
      }
    }
  }
  for (let j = 0; j < 14; j++) {
    const a = (TAU * j) / 14;
    const h = 5.18 + 0.73 * sin(a * 5);
    const x = 4.43 * cos(a),
      z = 39 + 4.43 * sin(a);
    bar(x, -5.8 + h * 0.5, z, 0.37, h, 0.37, 0, 0, 0, a);
    bar(x, -5.76 + h, z, 0.52, 0.236, 0.52, 0, 1, 0, a);
    bar(x, -5.41 + h, z, 0.124, 0.61, 0.124, j, 0, 1, a);
    blocks.push([x, z, 0.46, -6, -4.94 + h]);
  }
  put(
    scene,
    new T.TorusGeometry(4.74, 0.073, 6, 84),
    gold,
    0,
    0.98,
    39,
  ).rotation.x = 1.57;
  put(
    scene,
    new T.TorusGeometry(4.13, 0.051, 6, 84),
    cyan,
    0,
    1.58,
    39,
  ).rotation.x = 1.57;
  boxes(scene, parts, dark);
  // A gold astrolabe in the southern colonnade gives a bearing toward home.
  put(
    scene,
    new T.SphereGeometry(1.57, 48, 30),
    shader(
      u,
      `void main(){
    vec3 n=normalize(norm);
    float glow=pow(1.-abs(dot(n,normalize(cameraPosition-world))),2.);
    vec2 grid=st*vec2(21.,12.);
    float belt=step(.948,max(fract(grid.x),fract(grid.y)));
    float detail=fb(n.xy*3.2+n.z+clock*.025);
    vec3 c=vec3(.11,.037,.31)+vec3(.14,.39,.66)*detail;
    c+=vec3(.44,.67,.95)*glow+vec3(.4,.52,.63)*belt;
    gl_FragColor=vec4(c,1.);
  }`,
    ),
    0,
    3.12,
    39,
  );
  for (let i = 0; i < 3; i++) {
    const r = put(
      scene,
      new T.TorusGeometry(1.91 + 0.21 * i, 0.032, 6, 96),
      i ? gold : cyan,
      0,
      3.12,
      39,
    );
    r.rotation.x = i * 0.59;
    r.rotation.y = -i * 0.73;
  }
  blocks.push([0, 39, 2.17, 0.97, 5.43]);
  blocks.push([0, 1.6, 2.34, -1.33, 4.38], [0, 1.45, 2.44, -4.5, -1.85]);
  for (let z = 3; z < 12; z += 1.33) blocks.push([0, z, 1.8, -4.37, -2.31]);
  return {
    start: [0, 1.83, 22.54],
    look: [0, 1.4, 1.58],
    min: [-32, -16, -24],
    max: [32, 24, 49],
    speed: 8.2,
    sites,
    blocks,
  };
}

function canalFlight(scene, u, blocks) {
  const sites = [
    {
      name: "Launch Dock",
      at: [-6.92, 6.88, 0.68],
      radius: 1.91,
      view: [-3.96, 6.98, 8.8],
    },
    {
      name: "Stream Gate",
      at: [0, 8, 0.78],
      radius: 3.61,
      view: [0.18, 6.84, 15.1],
    },
    {
      name: "Export Tower",
      at: [6.92, 7.37, 0.68],
      radius: 2.07,
      view: [3.65, 7.57, 9.2],
    },
  ];
  const metal = shader(
    u,
    `void main(){
    vec2 q=fract(st*vec2(3.,7.));
    float frame=smoothstep(.45,.493,max(abs(q.x-.5),abs(q.y-.5)));
    float ice=1.-step(0.,world.x);
    vec3 pigment=mix(vec3(1.,.098,.35),vec3(.01,.75,1.),ice);
    vec3 c=vec3(.056,.033,.115)+.19*pigment*abs(norm.x)+.11*abs(norm.y);
    c+=vec3(.07,.039,.031)*frame;
    c+=pigment*(.066+.11*fb(world.xy*2.37));
    if(tint.y>.5)c=pigment*(1.03+.26*sin(clock*2.5+tint.x))+.15;
    if(tint.z>.5)c=vec3(1.,.72,.34);
    if(tint.x>10.){
      float frame=line(min(min(st.x,1.-st.x),min(st.y,1.-st.y)),.048);
      vec2 p=st*vec2(2.7,1.7);
      float arrows=line(abs(fract(p.x-.21*clock)-.5)-abs(st.y-.5)*.86,.129)*line(max(0.,abs(st.y-.5)-.31),.062);
      c*=.095+.82*arrows+frame+.13*step(.54,fract(st.y*33.));
    }
    gl_FragColor=vec4(c,1.);
  }`,
  );
  const parts = [];
  const bar = (...args) => parts.push(args);
  for (const side of [-1, 1]) {
    const x = side * 6.92;
    blocks.push(
      [x, -0.53, 2.27, 0, 10.18],
      [side * 9, -5.6, 2.56, 0, 19.54],
      [side * 9.4, 5.6, 1.13, 0, 12.8],
    );
    const height = side < 0 ? 8.86 : 11.28;
    bar(x, height * 0.5, -0.89, 3.28, height, 2.43, 0);
    for (let i = 0; i < 5; i++) {
      const y = 2.77 + i * 0.416;
      bar(x, y, -0.69, 3.88, 0.283, 3.08, 0);
      bar(x, y + 0.159, 0.82, 3.89, 0.044, 0.048, i, 1);
      bar(x, y, -2.15, 3.89, 0.052, 0.081, i, 1);
    }
    for (const a of [-1, 1]) {
      bar(x + a * 1.57, height * 0.5, 0.43, 0.119, height, 0.16, 0, 1);
      bar(x + a * 1.42, height * 0.53, 0.54, 0.066, height * 0.76, 0.146, 3, 1);
      bar(x + a * 1.55, height + 0.68, -0.98, 0.078, 1.8, 0.078, 0);
      bar(x + a * 1.55, height + 1.71, -0.98, 0.106, 0.26, 0.106, 0, 0, 1);
    }
    bar(x, height, 0.02, 3.73, 0.61, 1.85, 0);
    bar(x, height + 0.33, 0.83, 3.88, 0.086, 0.146, 0, 1);
    for (let j = 0; j < 8; j++)
      bar(x - 1.26 + 0.36 * j, height - 0.57, 0.56, 0.14, 0.21, 0.1, j, 1);
    for (let z = 0; z < 71; z += 2.4)
      blocks.push([side * 6.91, z, 2.32, -1, 3.46]);
    for (let j = 0; j < 12; j++)
      blocks.push([side * 6.48, -9 + j * 6.9, 1.02, 2.37, 5.53]);
  }
  // The dock is identified by two chevrons inside a cyan launch circle.
  const x = -6.92,
    y = 6.88;
  const aqua = new T.MeshBasicMaterial({ color: 0x5dfaff });
  put(scene, new T.TorusGeometry(1.18, 0.066, 7, 64), aqua, x, y, 0.74);
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++) {
      bar(
        x + s * 0.331,
        y + i * 0.55 - 0.29,
        0.84,
        0.857,
        0.144,
        0.19,
        0,
        1,
        0,
        0,
        -s * 0.68,
      );
    }
  halo(scene, u, "vec3(.15,.63,1.)")(x, y, 1.04, 5.1);
  put(
    scene,
    new T.CylinderGeometry(1.85, 1.62, 0.39, 36),
    new T.MeshBasicMaterial({ color: 0x191433 }),
    x,
    4.69,
    0.67,
  );
  put(
    scene,
    new T.TorusGeometry(1.77, 0.064, 8, 52),
    aqua,
    x,
    4.89,
    0.67,
  ).rotation.x = Math.PI * 0.5;
  // Repeating magenta trays and an illuminated down-arrow for the export hub.
  const tx = 6.92,
    ty = 7.37;
  for (let j = 0; j < 8; j++) {
    const x = tx + 1.23 * cos((TAU * j) / 8),
      z = -0.74 + 1.23 * sin((TAU * j) / 8);
    bar(x, 10.64, z, 0.094, 5.13, 0.094, 0);
    bar(x, 13.47, z, 0.051, 0.48, 0.051, j, 1);
  }
  for (let i = 0; i < 6; i++) {
    bar(
      tx,
      11.56 + i * 0.303,
      -0.73,
      2.3 - 0.26 * i,
      0.16,
      2.28 - 0.26 * i,
      i,
      i % 2,
    );
  }
  for (let j = 0; j < 4; j++)
    bar(tx, ty - 1.09 - 0.25 * j, 0.81, 2.21 - j * 0.19, 0.113, 0.21, j, 1);
  bar(tx, ty + 0.55, 0.85, 0.237, 1.61, 0.19, 0, 0, 1);
  for (let s of [-1, 1])
    bar(
      tx + s * 0.366,
      ty - 0.115,
      0.85,
      1.12,
      0.2,
      0.17,
      0,
      0,
      1,
      0,
      s * 0.803,
    );
  halo(scene, u, "vec3(.97,.064,.22)")(tx, ty, 1.03, 5.41);
  // The streamed fish is a light projection. Only the brass ring's frame
  // and raised bridge beneath it should stop an approaching pilot.
  for (let i = 0; i < 18; i++) {
    const angle = (i * Math.PI) / 18,
      x = 5.88 * cos(angle),
      y = 5.88 * sin(angle);
    blocks.push(
      [x, -5.53, 1.14, 7.27 + y, 8.73 + y],
      [x, -5.53, 1.14, 7.27 - y, 8.73 - y],
    );
  }
  for (let x = -7.5; x <= 7.5; x += 1.5) blocks.push([x, -6, 1.49, 0.01, 2.72]);
  for (const side of [-1, 1])
    blocks.push([side * 5.9, -5.47, 0.69, 4.38, 11.62]);
  // Near-field reflections and illuminated transit signs frame the reverse flight.
  for (let i = 0; i < 7; i++) {
    const z = 22 + i * 7.71;
    for (const side of [-1, 1]) {
      bar(side * 10.3, 4.12, z, 0.21, 8.24, 0.23, 0);
      bar(side * 10.3, 8.2, z, 3.38, 0.39, 0.31, 0, 1);
      bar(side * 10.3, 7.33, z, 2.3, 1.54, 0.31, 11, 1);
      bar(side * 10.3, 6.61, z, 2.46, 0.054, 0.39, 0, 0, 1);
    }
  }
  boxes(scene, parts, metal);
  return {
    start: [0, 7.27, 30.41],
    look: [0, 7.42, 0],
    min: [-28, 1.12, -22],
    max: [28, 29, 72],
    speed: 9.6,
    sites,
    blocks,
  };
}
