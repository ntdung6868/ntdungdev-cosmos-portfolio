import * as T from "three";

// Inverse perspective of nested, twisting optical waveguides. Depth is in
// radii of the fibre bundle. Each shell has its own bend, pitch and phase.
export function transit() {
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const uniforms = {
    travel: { value: 0 },
    clock: { value: 0 },
    aspect: { value: 1 },
    tint: { value: new T.Color(1, 0.5, 0.17) },
  };
  const surface = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float travel, clock, aspect;
      uniform vec3 tint;
      const float TAU=6.28318530718;
      const vec3 blue=vec3(.035,.40,1.);
      const vec3 ice=vec3(.25,.79,1.);
      float hash(vec2 p) {
        vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float noise(vec2 p) {
        vec2 a=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
                   mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
      float gauss(float d) {return exp2(-d*d);}
      float line(float x,float width,float aa) {
        float s=sqrt(width*width+aa*aa);
        return gauss(x/s)*width/s;
      }
      // Distant light runs along the axis. Spiral sheets are lit from
      // different angles, retaining areas of unlit cladding in the foreground.
      vec3 strands(vec2 q,float count,float seed,float spin,float phase,vec3 hot) {
        float r=length(q)+.0002;
        float z=.55/(r+.023);
        float depth=log(1.+z);
        float phi=atan(q.y,q.x);
        float shaft=phi+spin*depth+phase;
        shaft+=.135*sin(shaft*3.+seed+depth*3.2+travel*2.);
        float bend=shaft+.22*sin(2.*depth+seed+travel*4.);
        float f=bend*count/TAU;
        // Keep the seam of atan outside derivatives used for antialiasing.
        float aa=min(.5,length(fwidth(vec2(cos(bend),sin(bend))))*count*.077);
        float id=mod(floor(f),count);
        float a=hash(vec2(id,seed)), b=hash(vec2(seed,id+2.));
        float c=hash(vec2(id+14.,seed));
        float local=fract(f)-.5;
        float x=local+.25*(a-.5)+.13*sin(5.*depth+TAU*b+travel*3.);
        float group=.5+.5*cos(3.*bend+seed+.9*depth);
        float ray=smoothstep(.31,.89,a*.62+group*.55);
        float w=mix(.008,.07,b*b)*mix(.65,1.15,group);
        float centre=line(x,w,aa);
        float rim=line(abs(x)-w*1.84,w*.24,aa);
        float aura=line(x,w*4.2,aa);
        float wall=.32*gauss(x/.31)+.68*gauss(x/.44);
        float speed=(.71+1.1*c);
        float arc=z*.43+speed*travel*6.+clock*.08+b*27.;
        float burst=gauss((fract(arc)-.5)/.11);
        float head=gauss((fract(arc)-.51)/.034);
        float fade=1.-smoothstep(.11,.85,fwidth(z));
        float glint=(.28+.72*burst*fade)*(.53+.47*sin(phi*2.+z*.21+seed));
        float flux=(.13+.87*ray)*(.24+.76*glint);
        float colour=smoothstep(.30,.72,.5+.52*sin(2.*bend+seed*.7)+.5*(c-.5));
        vec3 spectrum=mix(mix(blue,ice,a*.74),hot,colour);
        vec3 beam=spectrum*(.036*wall+.24*aura+.86*centre+.68*rim);
        beam+=mix(spectrum,vec3(1.),.68)*line(x,w*.28,aa)*1.55;
        beam+=spectrum*(head*fade*.9)*aura;
        // Hairline glass filaments flanking a luminous core.
        float micro=abs(fract((x+.5)*8.)-.5);
        beam+=spectrum*line(micro,.048,aa*8.)*.36*gauss(x/.254);
        float taper=1.-smoothstep(.292,.5,abs(local));
        return beam*flux*taper*smoothstep(.021,.11,r)*(1.-smoothstep(.29,.55,aa));
      }
      vec3 dust(vec2 q, float cells,float seed,vec3 hot) {
        float r=length(q)+.002;
        float z=.47/(r+.023);
        float phi=atan(q.y,q.x);
        float f=(phi+.17*log(z+1.)+seed)*cells/TAU;
        float id=mod(floor(f),cells);
        float h=hash(vec2(seed,id));
        float x=fract(f)-.19-h*.62;
        float dz=z*.46+travel*(4.5+seed*.14)+h*31.+clock*.062;
        float k=hash(vec2(floor(dz),id));
        float y=fract(dz)-.5;
        float ay=length(fwidth(q))*cells/(TAU*r);
        float lens=.012+.101*k*k;
        float streak=gauss(y/lens);
        float sparkle=gauss((y+lens*.38)/(.012+lens*.28));
        float core=line(x,.036,ay*.5);
        float glow=line(x,.147,ay*.5);
        float weight=smoothstep(.035,.159,r)*smoothstep(.48,.95,k);
        vec3 c=mix(ice,hot,smoothstep(.36,.65,h));
        float taper=1.-smoothstep(.32,.5,abs(fract(f)-.5));
        return weight*taper*(streak*(c*core*2.+c*glow*.34)+sparkle*core*vec3(1.8));
      }
      void main(){
        float p=travel, bank=sin(p*3.14159265);
        vec2 uv=(vUv-.5)*vec2(aspect,1.);
        vec2 center=bank*vec2(.218*min(aspect,1.)*sin(6.*p-1.55),.115*sin(7.3*p+.58));
        vec2 rel=uv-center;
        float d=length(rel);
        float g=log(1.+.53/(d+.021));
        // Bend the optical axis into an S trajectory. The gate lands on
        // the central pixel at entry and exit, including portrait framing.
        vec2 axis=rel+bank*(1.-exp(-d*2.25))*vec2(.152*cos(p*6.+g),.107*sin(p*7.-g));
        float a=atan(axis.y,axis.x);
        float phase=p*1.99+clock*.047;
        vec3 hot=pow(max(tint,vec3(.004)),vec3(1.33));
        vec3 col=vec3(.0012,.0025,.009);
        float az=a+g*1.38+phase;
        vec2 swirl=vec2(sin(az),cos(az));
        vec2 field=swirl*3.+g+vec2(1.7*p,-2.1*p);
        float clouds=.58*noise(field)+.28*noise(field*2.5)+.14*noise(field*7.3);
        float band=.5+.5*sin(az*3.+g*.4);
        vec3 gas=mix(blue,hot,.5+.5*cos(az*2.+g*.7));
        col+=gas*(.07+.45*band)*pow(clouds,3.)*(.4+.6*exp(-d*2.));
        col+=strands(axis,42.,1.,1.58,phase,hot)*1.05;
        col+=strands(axis*1.23,23.,7.,1.02,phase*.51-.7,hot)*1.36;
        col+=strands(axis*.86,16.,2.,.72,phase*.63+.32,hot)*.64;
        col+=dust(rel,122.,1.,hot)+dust(axis,68.,8.,hot);
        vec3 lens=mix(ice,hot,.71);
        col+=lens*(.37*exp(-15.*d)+1.5*exp(-67.*d));
        col+=vec3(1.,.94,.84)*3.4*gauss(d/.011);
        col+=lens*exp(-abs(rel.x)*9.)*(.36*gauss(rel.y/.0025)+.10*gauss(rel.y/.015));
        col*=1.-.38*dot(vUv-.5,vUv-.5);
        col=pow(1.-exp(-col*2.05),vec3(.74));
        col+=(hash(gl_FragCoord.xy)-.5)*.015;
        gl_FragColor=vec4(col,1.);
      }
    `,
  });
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), surface);
  plane.frustumCulled = false;
  scene.add(plane);
  return {
    scene,
    camera,
    update(p, time, aspect, color) {
      uniforms.travel.value = T.MathUtils.clamp(p, 0, 1);
      uniforms.clock.value = time;
      uniforms.aspect.value = aspect;
      uniforms.tint.value.copy(color);
    },
  };
}
