import * as T from "three";

// A near-orbital limb. Sphere normal determines the texture coordinates and
// incidence of light. The moving satellite uses its own much smaller depth range.
export async function makeSky(resources, noise) {
  const loader = new T.TextureLoader();
  const textures = await Promise.all(
    ["clouds", "ocean"].map((k) =>
      loader.loadAsync("data:image/jpeg;base64," + resources[k]),
    ),
  );
  textures.forEach((tex) => {
    tex.wrapS = T.RepeatWrapping;
    tex.anisotropy = 4;
  });
  const uniforms = {
    cloudMap: { value: textures[0] },
    earthMap: { value: textures[1] },
    grain: { value: noise },
    uProgress: { value: 0 },
    ratio: { value: 1.78 },
    compact: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    uniforms,
    vertexShader: `
      varying vec2 point;
      void main(){point=uv;gl_Position=vec4(position.xy,1.,1.);}
    `,
    fragmentShader: `
      varying vec2 point;
      uniform float uProgress,ratio,compact;
      uniform sampler2D cloudMap, earthMap, grain;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
      }
      float stars(vec2 uv,float n,float threshold){
        vec2 tile=uv*n;
        vec2 cell=floor(tile);
        float k=hash(cell);
        vec2 offset=fract(tile)-.18-.64*vec2(hash(cell+.3),hash(cell+.9));
        float d=dot(offset,offset);
        return smoothstep(threshold,1.,k)*(.68*exp(-d*1800.)+.1*exp(-d*84.));
      }
      void main(){
        float t=uProgress;
        vec2 uv=point;
        float aspect=mix(clamp(ratio,1.35,2.1),1.38,compact);
        vec2 field=uv*vec2(ratio,1.)+vec2(.023,-.042)*t;
        vec3 color=mix(vec3(.004,.015,.038),vec3(.021,.049,.094),uv.x*uv.y);
        color+=vec3(.84,.90,1.)*(stars(field,32.,.957)+stars(field,63.,.96)*.64);
        // The horizon stays underneath the subject during the dolly.
        float horizon=mix(.465,.347,compact)-.195*t;
        vec2 c=vec2(1.52,horizon/aspect-2.0346);
        vec2 r=vec2(uv.x,uv.y/aspect)-c;
        float radius=2.10;
        float d=length(r)-radius;
        float sunX=.986-.073*t;
        float glint=length(vec2(uv.x-sunX,d*1.27));
        vec3 warm=vec3(1.,.65,.32);
        vec3 haze=vec3(.13,.52,1.);
        if (d<0.){
          vec3 n=normalize(vec3(r.x,r.y,sqrt(max(0.,radius*radius-dot(r,r)))));
          vec2 st=vec2(.556+atan(n.x,n.z)*.15915,.33+asin(n.y)*.31831);
          st.x+=.043*t;
          // Fine and coarse fields are sampled at different scales to retain
          // cloud detail on grazing rays. Offset the cloud shadow toward night.
          vec2 tc=vec2(st.x*1.68+.19,(st.y-.68)*2.9+.38);
          float high=texture2D(cloudMap,tc).r;
          float low=texture2D(cloudMap,st*vec2(1.1,1.)+vec2(.18,-.15)).r;
          float thin=texture2D(cloudMap,vec2(tc.x*3.2,tc.y*1.4-.18)).r;
          float shadow=texture2D(cloudMap,tc+vec2(.0015,.002)).r;
          float clouds=smoothstep(.106,.81,high*.64+low*.29+thin*.30);
          vec3 land=texture2D(earthMap,st+vec2(.28,-.21)).rgb;
          float continents=smoothstep(.0,.24,land.g-land.b+.05);
          float sun=exp(-abs(uv.x-sunX)*4.2);
          float scatter=exp(6.5*d);
          vec3 ocean=mix(vec3(.02,.062,.137),vec3(.054,.186,.335),scatter);
          ocean=mix(ocean,land*vec3(.39,.45,.55),continents*.65);
          ocean+=vec3(.47,.35,.235)*pow(sun,2.)*scatter*(.7+thin*.42);
          ocean*=1.-shadow*.43;
          vec3 ice=mix(vec3(.26,.38,.55),vec3(.89,.925,.99),scatter*.8+sun*.25);
          ice+=warm*sun*.26;
          color=mix(ocean,ice,clouds*.93);
          color*=.65+.35*uv.x;
          color=mix(color,vec3(.265,.49,.74),.60*exp(27.*d));
          color+=haze*exp(d*170.)*.49;
        }else{
          color+=haze*(exp(-d*42.)*.18+exp(-d*152.)*.72);
          color+=warm*.084*exp(-glint*5.);
        }
        color+=vec3(.49,.74,1.)*exp(-abs(d)*602.);
        color+=vec3(1.,.63,.35)*(.46*exp(-glint*13.)+1.11*exp(-glint*94.));
        color+=warm*1.65*exp(-length(vec2(uv.x-sunX,d-.003))*265.);
        color+=(texture2D(grain,gl_FragCoord.xy/512.).r-.5)*.013;
        gl_FragColor=vec4(color,1.);
      }
    `,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  plane.frustumCulled = false;
  plane.renderOrder = -100;
  return { uniforms, plane };
}

// Rectangular reflected light banks with a blue lower hemisphere, in linear HDR.
export function environment(renderer, width = 512) {
  const w = width,
    h = width / 2,
    pixels = new Float32Array(w * h * 4);
  const { sin, cos, PI, max, pow, exp } = Math;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = (i / w - 0.5) * 2 * PI,
        b = (j / h - 0.5) * PI;
      const x = cos(a) * cos(b),
        z = sin(a) * cos(b),
        y = sin(b);
      const top = 0.28 * max(0, y),
        earth = 0.52 * max(0, -y);
      const bright = pow(max(0, 0.792 * x + 0.21 * y + 0.573 * z), 22) * 2.65;
      const rim = pow(max(0, 0.83 * x + 0.4 * y - 0.388 * z), 170) * 35;
      const left = pow(max(0, -0.73 * x + 0.634 * y + 0.246 * z), 25) * 1.67;
      const strip = exp(-Math.abs(y - 0.28) * 28) * max(0, z) * 2.1;
      const horizon = exp(-Math.abs(y + 0.34) * 31) * 1.6;
      const k = 4 * (i + w * j);
      pixels[k] =
        0.025 +
        top +
        earth * 0.34 +
        bright +
        rim +
        left * 0.84 +
        strip +
        horizon * 0.43;
      pixels[k + 1] =
        0.032 +
        top +
        earth * 0.61 +
        bright * 0.83 +
        rim * 0.62 +
        left * 0.92 +
        strip * 0.95 +
        horizon * 0.72;
      pixels[k + 2] =
        0.05 +
        top +
        earth +
        bright * 0.63 +
        rim * 0.32 +
        left +
        strip * 0.83 +
        horizon;
      pixels[k + 3] = 1;
    }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType);
  map.mapping = T.EquirectangularReflectionMapping;
  map.needsUpdate = true;
  const gen = new T.PMREMGenerator(renderer);
  const env = gen.fromEquirectangular(map);
  gen.dispose();
  map.dispose();
  return env.texture;
}
