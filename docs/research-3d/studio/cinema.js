import { economy } from "./quality.js";
import * as T from "three";
// Soft optical scatter at 1/5 resolution, followed by close-focus blur and a final grade.
export function cinema(gl, camera) {
  const atlas = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: economy ? 0 : 4,
    generateMipmaps: false,
  });
  // The high-speed flyover needs neither MSAA nor a depth texture for focus.
  // A separate target keeps the full-resolution orbital view resident.
  const approach = new T.WebGLRenderTarget(1, 1, { generateMipmaps: false });
  const opening = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const halo = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const uniforms = {
    portal: { value: opening.texture },
    iris: { value: 0 },
    image: { value: atlas.texture },
    distances: { value: atlas.depthTexture },
    glowMap: { value: halo.texture },
    px: { value: new T.Vector2() },
    clipZ: { value: new T.Vector2(camera.near, camera.far) },
    focal: { value: 1 },
    blur: { value: 0 },
    cross: { value: 0 },
    tint: { value: new T.Color() },
  };
  const pass = (code) => {
    const p = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms,
        vertexShader:
          "varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader:
          "varying vec2 v; uniform vec2 px; uniform sampler2D image;" + code,
      }),
    );
    p.frustumCulled = false;
    return p;
  };
  const soft = pass(`
     void main(){
       vec3 acc=vec3(0.);
       for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
         vec3 a=texture2D(image,v+vec2(float(x),float(y))*px*1.56).rgb;
         acc+=a*smoothstep(.65,.96,dot(a,vec3(.3,.52,.18)));
       }
       gl_FragColor=vec4(acc/9.,1.);
     }
  `);
  const grade = pass(`
    uniform sampler2D distances,glowMap;
    uniform sampler2D portal; uniform float iris,cross,focal,blur;
    uniform vec3 tint;uniform vec2 clipZ;
    void main(){
       vec3 c=texture2D(image,v).rgb;
       if(blur>.02){
         float z=texture2D(distances,v).r;
         float dist=clipZ.x*clipZ.y/(clipZ.y-z*(clipZ.y-clipZ.x));
         float radius=clamp((abs((dist-focal)/dist)-.045)*17.,0.,5.5)*blur;
         if(radius>.28){
           vec3 acc=c*c;
           vec2 d=vec2(0.,1.);
           for(int i=0;i<13;i++){
             d=mat2(-.73737,-.67549,.67549,-.73737)*d;
             vec3 a=texture2D(image,v+sqrt((float(i)+.5)/13.)*d*px*radius).rgb;
             acc+=a*a;
           }
           c=mix(c,sqrt(acc/14.),smoothstep(.28,.81,radius));
         }
       }
       vec3 g=vec3(0.);
       vec2 r=vec2(1.,0.);
       for(int i=0;i<${economy ? 4 : 10};i++){
         r=mat2(-.73737,-.67549,.67549,-.73737)*r;
         g+=texture2D(glowMap,v+px*r*(4.+float(i)*1.7)).rgb;
       }
       c+=g*${economy ? ".065" : ".027"};
       c*=1.022-.25*dot(v-.5,v-.5);
       c=pow(c,vec3(1.04,1.026,1.006));
       if(cross>0.){
         // The projected aperture of the connector is a window onto the next scene.
         vec2 uv=(v-.5)*vec2(1.,px.x/px.y);
         float d=length(uv);
         float width=iris*mix(.095,.28,cross)+.001;
         float edge=1.-smoothstep(iris-width,iris+width,d);
         vec3 other=texture2D(portal,v).rgb;
         float fade=smoothstep(.79,1.,cross);
         c=mix(c,other,mix(edge,1.,fade)*smoothstep(0.,.20,cross));
         c+=tint*exp(-abs(iris-d)/(width*.53))*.31*sin(cross*3.14159);
       }
       gl_FragColor=vec4(c,1.);
    }
  `);
  return {
    async prepare(scene, cam) {
      // Link with the same framebuffer colour space as the first live draw.
      const prior = gl.getRenderTarget();
      gl.setRenderTarget(atlas);
      const lit = gl.compileAsync(scene, cam);
      gl.setRenderTarget(halo);
      gl.compile(soft, cam);
      gl.setRenderTarget(prior);
      gl.compile(grade, cam);
      await lit;
    },
    size(w, h) {
      atlas.setSize(w, h);
      const k = Math.min(1, Math.sqrt(1050000 / (w * h)));
      approach.setSize(Math.round(w * k), Math.round(h * k));
      opening.setSize(w, h);
      halo.setSize(Math.ceil(w / 5), Math.ceil(h / 5));
      uniforms.px.value.set(1 / w, 1 / h);
    },
    render(
      scene,
      cam,
      focal,
      blur,
      cross,
      tint,
      destination,
      iris,
      flying = false,
    ) {
      if (destination) {
        gl.setRenderTarget(opening);
        gl.render(destination.scene, destination.camera);
      }
      uniforms.iris.value = iris;
      uniforms.clipZ.value.set(camera.near, camera.far);
      uniforms.focal.value = focal;
      uniforms.blur.value = economy ? 0 : blur;
      uniforms.cross.value = cross;
      uniforms.tint.value = tint;
      const target = flying ? approach : atlas;
      uniforms.image.value = target.texture;
      uniforms.px.value.set(1 / target.width, 1 / target.height);
      gl.setRenderTarget(target);
      gl.render(scene, cam);
      gl.setRenderTarget(halo);
      gl.render(soft, cam);
      gl.setRenderTarget(null);
      gl.render(grade, cam);
    },
  };
}
