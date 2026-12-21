import * as T from "three";
import { economy } from "./quality.js";

// Sample actual letterforms once per layout. All travel is analytic in scroll
// position so reversing direction or jumping to a frame needs no simulation.
async function sampleText(w, h, count, pause) {
  const pixels = document.createElement("canvas");
  const ctx = pixels.getContext("2d", { willReadFrequently: true });
  const samples = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 4);
  let state = 17173;
  const rand = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const spans = [...document.querySelectorAll("#intro h1 span")];
  let n = 0;
  for (const [row, line] of spans.entries()) {
    if (pause && row) await pause(0);
    const box = line.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const css = getComputedStyle(line);
    const width = box.width - parseFloat(css.paddingRight);
    const height = parseFloat(css.lineHeight);
    const scale = economy
      ? Math.min(1.25, 480 / box.width)
      : Math.min(2, 840 / box.width);
    const cols = (pixels.width = Math.ceil(box.width * scale));
    const rows = (pixels.height = Math.ceil(box.height * scale));
    ctx.scale(scale, scale);
    ctx.font = css.fontWeight + " " + css.fontSize + " " + css.fontFamily;
    if ("fontStretch" in ctx && parseFloat(css.fontStretch) > 108)
      ctx.fontStretch = "semi-expanded";
    if ("letterSpacing" in ctx) ctx.letterSpacing = css.letterSpacing;
    const metrics = ctx.measureText(line.textContent);
    const asc =
      metrics.fontBoundingBoxAscent ?? metrics.actualBoundingBoxAscent;
    const desc = metrics.fontBoundingBoxDescent ?? 0;
    ctx.scale(width / metrics.width, 1);
    ctx.fillText(line.textContent, 0, (height + asc - desc) * 0.5);
    const data = ctx.getImageData(0, 0, cols, rows).data;
    if (pause) await pause(0);
    const end = Math.round(((row + 1) * count) / spans.length);
    for (let tries = 0; tries < count * 14 && n < end; tries++) {
      const u = rand(),
        v = rand();
      const index = Math.floor(v * rows) * cols + Math.floor(u * cols);
      if (data[index * 4 + 3] < 112) continue;
      samples[n * 3] = (box.left + u * box.width) / w;
      samples[n * 3 + 1] = (box.top + v * box.height) / h;
      // Inverse smoothstep for an eraser travelling from right to left.
      samples[n * 3 + 2] =
        0.052 + 0.131 * (0.5 - Math.sin(Math.asin(2 * u - 1) / 3));
      seeds[n * 4] = rand();
      seeds[n * 4 + 1] = rand();
      seeds[n * 4 + 2] = rand();
      seeds[n * 4 + 3] = rand();
      n++;
      if (pause && n % 1024 === 0) await pause(0);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(samples, 3));
  geometry.setAttribute("seed", new T.BufferAttribute(seeds, 4));
  geometry.setDrawRange(0, n);
  return geometry;
}

export function fragments() {
  const scene = new T.Scene(),
    camera = new T.Camera();
  const uniforms = {
    screen: { value: new T.Vector2() },
    sink: { value: new T.Vector2() },
    progress: { value: 0 },
    clock: { value: 0 },
    scale: { value: 1 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    blending: T.AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      uniform vec2 screen, sink;
      uniform float progress, clock, scale;
      attribute vec4 seed;
      varying vec4 light;
      varying vec3 tail;

      vec2 fly(float u, vec2 start, vec2 end, vec2 axis, float radius, float phi) {
        // Spiral lanes tighten onto the electrical contact.
        float travel = u*u*(1.9-.9*u);
        float curve = sin(u*3.14159);
        float angle = phi + u*6.48;
        vec2 normal = vec2(-axis.y, axis.x);
        float compact = step(screen.x,1.1*screen.y);
        vec2 origin = screen*mix(vec2(.236,.42),vec2(.275,.24),compact);
        vec2 emitter = mix(start,origin,.84*smoothstep(.03,.62,u));
        vec2 bend = mix(vec2(.027,.147),vec2(.276,-.05),compact)*screen;
        vec2 orbit = normal*sin(angle) + axis*cos(angle)*.26;
        return mix(emitter,end,travel) + curve*(bend+orbit*radius);
      }
      void main() {
        float t = (progress-position.z + .006*(seed.x-.5))/(.088+.043*seed.y);
        if (t < -.035 || t >= 1.) {
          gl_Position=vec4(-3.,-3.,0.,1.);gl_PointSize=1.;return;
        }
        float u = max(t,0.);
        vec2 start = position.xy*screen;
        vec2 end = sink*screen;
        vec2 axis = normalize(end - screen*vec2(.22,.32));
        float phi = floor(seed.z*3.)*2.0944 + .16*seed.x + .27*position.y
          + .35*sin(clock*.86) + (seed.w-.5)*mix(.25,5.,step(.87,seed.x));
        float radius = min(screen.x,screen.y)*.073*(.74+.37*seed.y);
        vec2 now = fly(u,start,end,axis,radius,phi);
        vec2 next = fly(u+.01,start,end,axis,radius,phi);
        vec2 point = now;
        float mist = sin(u*3.14159);
        point += vec2(sin(seed.w*164.+u*12.+clock),cos(seed.y*75.+u*10.+clock))
          * (1.+seed.x*seed.x*radius*.17)*mist;
        gl_Position=vec4(point/screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
        float bright = pow(seed.w,6.);
        float ray = 1.+mist*(1.1+5.*bright);
        float size = (1.65+seed.x*1.45+bright*2.15)*scale;
        gl_PointSize=max(1.,size*ray);
        tail=vec3(normalize(next-now+vec2(.0001)),ray);
        vec3 tint = mix(vec3(.06,.63,1.),vec3(1.,.47,.055),step(.3333,seed.z));
        tint = mix(tint,vec3(1.,.937,.817),step(.6667,seed.z));
        tint = mix(vec3(.90,.955,1.),tint,smoothstep(.025,.25,u));
        float glow=smoothstep(-.035,.025,t)*(1.-smoothstep(.84,1.,t));
        float flicker=.82+.18*sin(6.*clock+seed.x*76.+u*19.);
        light=vec4(tint,glow*flicker*(.48+.48*bright)*(1.-.75*u));
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 light;
      varying vec3 tail;
      void main(){
        vec2 uv=2.*gl_PointCoord-1.;
        vec2 q=vec2(dot(uv,tail.xy),dot(uv,vec2(-tail.y,tail.x))*tail.z);
        float r=dot(q,q);
        float lum=exp(-3.8*r)+.115*exp(-.75*r);
        gl_FragColor=vec4(light.rgb,light.a*lum);
      }`,
  });
  const cloud = new T.Points(new T.BufferGeometry(), material);
  cloud.frustumCulled = false;
  scene.add(cloud);
  let bounds = "";
  return {
    prepare: (gl) => gl.compileAsync(scene, camera),
    async resize(w, h, dpr, pause) {
      if (!w || !h) return;
      uniforms.screen.value.set(w, h);
      uniforms.scale.value =
        dpr * T.MathUtils.clamp(Math.sqrt((w * h) / 1300000), 0.56, 1.46);
      // Mobile browser chrome changes viewport height during a scroll.
      // Only resample the text mask if its actual layout changed.
      const box = document.querySelector("#intro h1").getBoundingClientRect();
      const key = [
        w,
        Math.round(box.top),
        Math.round(box.height),
        document.fonts.status,
      ].join("/");
      if (bounds === key) return;
      bounds = key;
      const next = await sampleText(
        w,
        h,
        economy ? 4200 : w < 650 ? 7800 : 14800,
        pause,
      );
      if (bounds !== key) {
        next.dispose();
        return;
      }
      cloud.geometry.dispose();
      cloud.geometry = next;
    },
    update(p, x, y, time) {
      uniforms.progress.value = p;
      uniforms.sink.value.set(x, y);
      uniforms.clock.value = time;
    },
    render(gl) {
      const clear = gl.autoClear;
      gl.autoClear = false;
      gl.setRenderTarget(null);
      gl.render(scene, camera);
      gl.autoClear = clear;
    },
  };
}
