import * as T from "three";
export { environment } from "./sky.js";

// NASA Earth Observatory, Black Marble 2016, 3 km. See the area bounds below.
// https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
export async function makeSky(resources, noise, low = false) {
  const loader = new T.TextureLoader();
  // Decode from response blobs away from the UI thread. Passing an HTMLImage
  // to createImageBitmap can force a full synchronous copy on mobile.
  const bitmaps =
    !resources && typeof createImageBitmap === "function"
      ? new T.ImageBitmapLoader().setOptions({
          imageOrientation: "flipY",
          premultiplyAlpha: "none",
        })
      : null;
  async function loadMap(key) {
    if (resources)
      return loader.loadAsync("data:image/jpeg;base64," + resources[key]);
    const url = key + (low ? "-eco" : "") + ".webp";
    if (bitmaps)
      try {
        const texture = new T.Texture(await bitmaps.loadAsync(url));
        texture.flipY = false;
        texture.needsUpdate = true;
        return texture;
      } catch {
        /* A browser without WebP bitmap decoding can use the image loader. */
      }
    return loader.loadAsync(url);
  }
  const [clouds, ocean, night] = await Promise.all(
    ["clouds", "ocean", "night"].map(loadMap),
  );
  for (const map of [clouds, ocean, night]) {
    map.anisotropy = low ? 2 : 4;
    if (map !== night) map.wrapS = T.RepeatWrapping;
  }
  const uniforms = {
    cloudMap: { value: clouds },
    earthMap: { value: ocean },
    nightMap: { value: night },
    grain: { value: noise },
    uProgress: { value: 0 },
    uTime: { value: 0 },
    ratio: { value: 1.78 },
    compact: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    uniforms,
    vertexShader: `
      varying vec2 uv0;
      void main() { uv0 = uv; gl_Position = vec4(position.xy,1.,1.); }
    `,
    fragmentShader: `
      varying vec2 uv0;
      uniform float uProgress, uTime, ratio, compact;
      uniform sampler2D cloudMap, earthMap, nightMap, grain;
      vec3 rnd(vec2 p) {
        vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
        a+=dot(a,a.yxz+33.33);
        return fract((a.xxy+a.yxx)*a.zyx);
      }
      vec3 stars(vec2 p, float n, float rarity, float width) {
        vec2 xy=p*n;
        vec3 r=rnd(floor(xy));
        vec2 q=(fract(xy)-.15-.7*r.xy) / (width*n);
        float core=dot(q,q);
        vec3 tint=mix(vec3(.54,.79,1.),vec3(1.,.83,.64),r.y);
        return smoothstep(rarity,1.,r.z)*tint*(exp(-core)+.108*exp(-.09*core));
      }
      // Smooth noise in texel centres, with no time-varying phase in the grain.
      float dust(vec2 p){
        vec2 f=fract(p);
        return texture2D(grain,(floor(p)+f*f*(3.-2.*f)+.5)/512.).g;
      }
      vec3 space(vec2 field, float px){
        vec2 b=field*mat2(.82,.572,-.572,.82);
        float clouds=dust(b*3.)*.52+dust(b*7.)*.24+dust(b*17.)*.14+
                     dust(b*43.)*.07+dust(b*120.)*.03;
        float lane=abs(b.y+.025+.22*(clouds-.5));
        float glow=exp(-lane*5.5);
        float nebula=pow(max(.01,clouds),2.3)*glow;
        vec3 c=vec3(.005,.013,.037)+vec3(.018,.052,.101)*glow;
        c+=nebula*mix(vec3(.055,.109,.192),vec3(.29,.235,.19),dust(b*5.));
        c*=.76+.24*smoothstep(.01,.064,lane);
        float w=max(.00076,px*${low ? ".91" : ".73"});
        c+=stars(field,24.,.936,w*1.56)*.87;
        c+=stars(field-.235,57.,.90,w)*.77;
        c+=stars(field+.14,119.,.92,w*.75)*(.28+.47*glow)*${low ? ".61" : "1."};
        return c;
      }
      // Signed vertical distance from the limb, in viewport heights.
      float horizon(float sx,float t){
        float x=sx-.70;
        float tilt=mix(.43,.18,compact);
        float curve=mix(.204,.078,compact);
        return mix(.50,.32,compact) + x*(tilt-curve*x+.52*t*(1.-.54*compact)) - t*(.23-.095*compact);
      }
      vec3 ground(vec2 uv,float d,float t,float sunrise){
        // Ortho approximation of a shallow orbit: latitude foreshortens
        // towards the limb, while the near side spreads out in longitude.
        float depth=max(0.,-d);
        float nearSide=sqrt(depth+.0001);
        float x=(uv.x-.70)*mix(1.,.61,compact);
        float lon=121.5+x*(51.-6.*nearSide)+9.*t+.62*sin(.075*uTime);
        float lat=46.3-37.*nearSide-3.*x-3.6*t;
        vec2 st=vec2((lon+180.)/360.,(lat+90.)/180.);
        vec2 atlas=(vec2(lon,lat)-vec2(72.,-4.))/vec2(108.,68.);
        vec3 night=texture2D(nightMap,atlas,${low ? ".18" : "-.4"}).rgb;
        float glow=texture2D(nightMap,atlas,2.6).r;
        vec3 terrain=texture2D(earthMap,st).rgb;
        float water=smoothstep(.015,.18,terrain.b-terrain.g);
        float radiance=max(0.,night.r-.57*night.b-.015);
        float district=smoothstep(.07,.56,glow);
        float scatter=exp(-depth*5.9);

        vec2 q=(st-vec2(.84,.68))*vec2(2.42,1.85)+vec2(.363,.47);
        q.x+=.00085*sin(uTime*.054);
        float mass=texture2D(cloudMap,q,${low ? ".12" : "-.57"}).r;
        float fine=texture2D(cloudMap,q*vec2(2.85,1.7)+vec2(.31,-.31)).r;
        float wisp=texture2D(cloudMap,q*vec2(6.19,2.3)+vec2(.611,-.535)).r;
        float shadow=texture2D(cloudMap,q+vec2(.0019,.0027)).r;
        float cumulus=smoothstep(.095,.855,mass*.67+fine*.28+wisp*.23);
        float relief=clamp(.42+1.37*(mass-shadow)+.26*wisp,0.,1.);
        vec3 c=mix(vec3(.012,.048,.102),vec3(.008,.033,.074),water);
        c+=night.b*vec3(.094,.182,.335)+terrain*.047;
        c+=scatter*vec3(.018,.128,.255);
        c+=sunrise*sunrise*vec3(.7,.54,.33)*(.15+.85*water)*scatter;
        c*=1.-shadow*.49;
        vec3 cloudLight=mix(vec3(.045,.092,.192),vec3(.285,.48,.695),relief);
        cloudLight+=(vec3(.11,.22,.37)+vec3(.72,.49,.33)*sunrise)*scatter;
        c=mix(c,cloudLight,cumulus*.89);
        vec3 lamps=mix(vec3(1.,.49,.155),vec3(1.,.88,.56),smoothstep(.21,.9,radiance));
        float sparkle=.955+.045*sin(uTime*1.25+${low ? "13." : "260."}*night.g);
        c+=(lamps*pow(radiance,1.16)*1.88*sparkle+district*vec3(.32,.142,.044))
           *(1.-.89*cumulus)*(1.-.83*exp(-depth*22.));
        return c;
      }
      void main(){
        vec2 uv=uv0;
        float t=smoothstep(.0,.78,uProgress);
        float dx=uv.x-.70;
        float slope=mix(.43-.408*dx,.18-.156*dx,compact)+.52*t*(1.-.54*compact);
        float d=(uv.y-horizon(uv.x,t))*inversesqrt(1.+slope*slope/(ratio*ratio));
        float px=fwidth(uv.y);
        float sunX=.88+.27*t+.002*sin(uTime*.19);
        float sunY=horizon(sunX,t)+.008-.0035*compact;
        vec2 beam=(uv-vec2(sunX,sunY))*vec2(ratio,1.);
        beam*=1.+.65*compact;
        float distanceSun=length(beam);
        float sunrise=exp(-abs(beam.x)*5.4);
        vec3 c;
        if(d<0.){
          c=ground(uv,d,t,sunrise);
        }else{
          vec2 field=(uv-vec2(.46,.82))*vec2(ratio,1.);
          field+=vec2(-.026,.061)*t+vec2(.0018,.0007)*sin(uTime*.073);
          c=space(field,px);
          c+=vec3(.017,.055,.098)*exp(-d*8.);
        }

        // Atmospheric density above the limb, shallow backlit mist below.
        float h=abs(d);
        float air=exp(-h*(d>0.?52.:15.));
        vec3 cyan=mix(vec3(.019,.342,.784),vec3(.128,.21,.37),sunrise);
        c+=air*cyan*.60+exp(-h*170.)*vec3(.068,.486,.92);
        c=mix(c,vec3(.84,.96,1.),.94*exp(-h*554.));
        c+=vec3(.25,.165,.075)*sunrise*exp(-h*19.);
        // Refraction flattens the rising Sun. A thin white core remains
        // above the limb, while only scattered light reaches the surface.
        float r=distanceSun;
        float above=smoothstep(-.022,.004,d);
        float warmth=exp(-r*5.8)*.22+exp(-r*17.4)*.55+exp(-r*52.)*.95;
        c+=vec3(1.,.61,.268)*warmth*mix(.61,1.,above);
        float disc=length(beam*vec2(.86,1.17));
        c+=vec3(1.,.91,.63)*(exp(-disc*81.)*1.69+1.15*exp(-disc*217.))*above;
        c+=vec3(1.,.72,.4)*exp(-abs(beam.y)*528.-abs(beam.x)*8.)*.55;
        c+=vec3(.39,.54,.78)*exp(-abs(beam.y)*1068.-abs(beam.x)*4.)*.18;
        c+=(texture2D(grain,gl_FragCoord.xy/512.).r-.5)*.013;
        gl_FragColor=vec4(c,1.);
      }
    `,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  plane.frustumCulled = false;
  plane.renderOrder = -100;
  return { uniforms, plane };
}

// Generated by bake-reflections.cjs. Load the exact prefiltered HDR values
// instead of running the PMREM generator and its shaders on every visit.
export async function loadReflections(low) {
  if (location.protocol === "file:" || !globalThis.DecompressionStream) return;
  const height = low ? 128 : 256,
    width = 336;
  try {
    const response = await fetch("./lighting-" + height + ".bin");
    if (!response.ok) return;
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    const bytes = await new Response(stream).arrayBuffer();
    if (bytes.byteLength !== width * height * 8) return;
    const map = new T.DataTexture(
      new Uint16Array(bytes),
      width,
      height,
      T.RGBAFormat,
      T.HalfFloatType,
    );
    map.mapping = T.CubeUVReflectionMapping;
    map.minFilter = map.magFilter = T.LinearFilter;
    map.needsUpdate = true;
    return map;
  } catch {
    // Offline viewers, older browsers and interrupted requests can still
    // generate the reflection probe from the original scene.
    return;
  }
}
