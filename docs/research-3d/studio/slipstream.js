import * as T from "three";

// Seed one repeating volume per world. Stretch the motes along the actual
// camera-relative velocity, so strafing and reversing change their trails.
export function slipstream(id) {
  const geometry = new T.InstancedBufferGeometry();
  geometry.setAttribute(
    "position",
    new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3),
  );
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  let seed = 931 + 147 * id;
  const data = Float32Array.from(
    { length: 4 * 480 },
    () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
  );
  geometry.setAttribute("seed", new T.InstancedBufferAttribute(data, 4));
  const uniforms = {
    clock: { value: 0 },
    speed: { value: 0 },
    wind: { value: new T.Vector3() },
    size: { value: new T.Vector2(1, 1) },
    hue: {
      value: new T.Color(
        [0xffb963, 0xb9efff, 0xdec5ff, 0xffeecc, 0x94ffd2, 0x8cdcfa][id],
      ).convertLinearToSRGB(),
    },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `
   attribute vec4 seed;
   uniform float speed,clock;
   uniform vec3 wind;
   uniform vec2 size;
   varying vec2 uv0;
   varying float power;
   void main(){
     vec3 flow=vec3(.1*sin(seed.x*97.),-.18+seed.w*.24,.13*cos(seed.y*93.));
     vec3 delta=mod(seed.xyz*22.-cameraPosition+flow*clock+11.,22.)-11.;
     vec3 mv=mat3(viewMatrix)*delta;
     vec3 motion=mat3(viewMatrix)*(wind-flow);
     float depth=-mv.z;
     power=smoothstep(.36,1.35,depth)*(1.-smoothstep(6.,10.9,length(delta)))*(.22+.74*seed.w)*smoothstep(.014,.45,speed);
     vec4 front=projectionMatrix*vec4(mv,1.);
     vec4 back=projectionMatrix*vec4(mv+motion*(.004+.037*speed),1.);
     vec2 span=(back.xy/max(.1,back.w)-front.xy/max(.1,front.w))*size;
     vec2 across=normalize(vec2(span.y,-span.x)+.00001);
     uv0=position.xy;
     vec4 vertex=mix(front,back,position.y);
     vertex.xy+=across*position.x*(.88+1.35*seed.w)*vertex.w/size;
     gl_Position=vertex;
   }`,
    fragmentShader: `
   uniform vec3 hue;
   varying float power;
   varying vec2 uv0;
   void main(){
     float a=power*(1.-abs(uv0.x))*pow(1.-uv0.y,1.4);
     gl_FragColor=vec4(hue,a);
   }`,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 19;
  mesh.drive = (t, w, h, nav) => {
    mesh.visible = !!nav && nav.vel.lengthSq() > 0.06;
    if (!mesh.visible) return;
    uniforms.size.value.set(w, h);
    uniforms.clock.value = t;
    uniforms.wind.value.copy(nav.vel);
    uniforms.speed.value = Math.min(
      1,
      nav.vel.length() / (nav.plan.speed * 2.2),
    );
  };
  return mesh;
}
