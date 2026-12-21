import { orbitPose } from "./camera-path.js";
import { economy, budget, releaseScene, loadOrbitAssets } from "./quality.js";
import { slipstream } from "./slipstream.js";
import { industrial } from "./terrain-industrial.js";
import { wild } from "./terrain-wild.js";
import { city } from "./terrain-city.js";
import { cloudPass } from "./aerobrake.js";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { makeSky, environment, loadReflections } from "./orbit-sky.js";
import { cinema } from "./cinema.js";
import { transit } from "./transit.js";
import { cosmos } from "./cosmos.js";
import { fragments } from "./fragments.js";
const $ = (id) => document.getElementById(id),
  canvas = $("viewport"),
  space = $("space");
const { smoothstep: s, clamp, lerp } = T.MathUtils,
  pulse = { value: 0 },
  port = { value: 0 },
  spark = { value: new T.Color(1, 0.53, 0.21) };
const movie = new URLSearchParams(location.search).has("frame");
async function makeGrain(pause) {
  const size = 512;
  const noise = new Uint8Array(size * size * 4);
  let seed = 42;
  let since = performance.now();
  for (let row = 0; row < size; row += 32) {
    const end = (row + 32) * size * 4;
    for (let i = row * size * 4; i < end; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) | 0;
      noise[i] = seed >>> 24;
    }
    if (performance.now() - since > 3) {
      await pause(0);
      since = performance.now();
    }
  }
  const grain = new T.DataTexture(noise, size, size, T.RGBAFormat);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.minFilter = T.LinearMipMapLinearFilter;
  grain.magFilter = T.LinearFilter;
  grain.generateMipmaps = true;
  grain.needsUpdate = true;

  return grain;
}

function modifySurface(mat, grain) {
  const key = mat.name;
  mat.side = T.FrontSide;
  mat.shadowSide = T.DoubleSide;
  if (key === "ceramic") {
    mat.side = T.DoubleSide;
    mat.color.set("#8f9fb3");
    mat.metalness = 0.64;
    mat.roughness = 0.48;
  }
  if (key === "dishJoint") mat.color.set("#434956");
  if (key === "Brushed titanium") {
    mat.color.set("#656164");
    mat.roughness = 0.34;
    mat.metalness = 0.77;
  }
  if (key === "foil") {
    mat.color.set("#ff971e");
    mat.roughness = economy ? 0.28 : 0.17;
  }
  if (key.startsWith("PV ") && key !== "PV Contact") {
    mat.roughness = 0.26;
    mat.metalness = 0.23;
    mat.envMapIntensity = 0.35;
    mat.color.set(
      {
        "PV Cobalt": "#153865",
        "PV Indigo": "#112b52",
        "PV Sapphire": "#0c3160",
      }[key],
    );
  }
  if (key === "Core" || key === "Signal") {
    mat.emissive.set(key === "Core" ? "#ffeac5" : "#ff7107");
  }
  const special = [
    "Track",
    "Brushed titanium",
    "foil",
    "braid",
    "silver",
    "aluminum",
    "steel",
    "waveguide",
    "Phosphor copper",
    "copper",
  ];
  const surface = special.includes(key);
  // Use one program per shader body. Different material colours, roughness
  // and metalness are uniforms and must not trigger a new program link.
  const pv = key.startsWith("PV ") && key !== "PV Contact";
  const variant = ["ceramic", "dishJoint", "foil", "braid"].includes(key)
    ? key
    : key === "Track" || key === "Phosphor copper"
      ? "circuit"
      : surface
        ? "metal"
        : pv
          ? "pv"
          : "base";
  mat.customProgramCacheKey = () => "relay-" + variant;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.noiseTex = { value: grain };
    shader.uniforms.pulse = pulse;
    shader.uniforms.spark = spark;
    shader.uniforms.port = port;
    shader.uniforms.toneMappingExposure = {
      value: key === "ceramic" ? 0.46 : 1.04,
    };
    shader.vertexShader =
      "varying vec3 objectCoord;\n" +
      shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        "#include <worldpos_vertex>\nobjectCoord=(modelMatrix*vec4(transformed,1.)).xyz;",
      );
    shader.fragmentShader =
      "varying vec3 objectCoord; uniform sampler2D noiseTex; uniform float pulse,port; uniform vec3 spark;\n" +
      shader.fragmentShader;
    const ao =
      key === "ceramic" || key === "dishJoint"
        ? 0.085
        : key === "foil"
          ? 0.73
          : 0.51;
    shader.fragmentShader =
      T.ShaderChunk.tonemapping_pars_fragment +
      shader.fragmentShader
        .replace(
          "#include <tonemapping_fragment>",
          "gl_FragColor.rgb=sRGBTransferOETF(vec4(ACESFilmicToneMapping(gl_FragColor.rgb*" +
            (key === "ceramic" ? "0.34" : "1.") +
            "),1.)).rgb;",
        )
        .replace(
          "#include <color_fragment>",
          `
        #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
          diffuseColor.rgb*=mix(vec3(1.),vColor.rgb,${ao});
        #endif
      `,
        );
    let treatment = "";
    if (key === "foil") {
      treatment = `
        vec3 q=objectCoord;
        vec3 wrinkle=(texture2D(noiseTex,(q.xy+q.z*.5)*.18).rgb-.5)*.185;
        wrinkle+=(texture2D(noiseTex,(q.xy+q.z*.23)*.674).rgb-.5)*.112;
        wrinkle*=${economy ? ".6" : "1."};
        normal=normalize(normal+wrinkle);
        roughnessFactor=clamp(roughnessFactor+wrinkle.g*.57,${economy ? ".24" : ".12"},.36);
      `;
    } else if (key === "braid") {
      treatment = `
        vec3 q=objectCoord;
        vec2 phase=q.xy*vec2(485.,580.);
        vec2 span=fwidth(phase);
        float fine=cos(phase.x)*cos(phase.y)*(1.-smoothstep(1.35,3.1,max(span.x,span.y)));
        diffuseColor.rgb*=.82+.25*fine;normal=normalize(normal+vec3(fine*.09,fine*.06,0.));
      `;
    } else if (surface) {
      treatment = `
        vec2 coord=objectCoord.xy+vec2(.18,.41)*objectCoord.z;
        vec3 metal=texture2D(noiseTex,coord*vec2(.063,2.55)).rgb-.5;
        vec3 grit=texture2D(noiseTex,coord*1.45).rgb-.5;
        float brushed=metal.x*.32+metal.y*.14+grit.g*.12;
        diffuseColor.rgb*=1.+brushed;
        normal=normalize(normal+metal*.052+grit*.037);
        roughnessFactor=clamp(roughnessFactor+brushed*.38,${economy ? ".27" : ".12"},.65);
      `;
    }
    if (key === "Track" || key === "Phosphor copper") {
      treatment += `
        float s=(objectCoord.x+.465)/.845;
        float head=smoothstep(0.,.86,pulse);
        float wave=exp(-1000.*(s-head)*(s-head))*smoothstep(0.,.14,pulse);
        float current=1.-smoothstep(head-.025,head+.025,s);
        float y=-.076+port*.154*smoothstep(-.125,.122,objectCoord.x);
        float inlay=(1.-smoothstep(.009,.014,abs(objectCoord.y-y)))*(1.-smoothstep(.0025,.005,abs(objectCoord.z-.883)));
        totalEmissiveRadiance+=spark*spark*(current*1.12+wave*6.)*inlay*smoothstep(0.,.04,pulse);
      `;
    }
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      "#include <normal_fragment_maps>\n" + treatment,
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <aomap_fragment>",
      `
      #include <aomap_fragment>
      #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
        reflectedLight.indirectSpecular*=mix(vec3(1.),vColor.rgb,${ao});
        reflectedLight.directSpecular*=mix(vec3(1.),vColor.rgb,${ao * 0.46});
      #endif
      ${key.startsWith("PV ") && key !== "PV Contact" ? "reflectedLight.directSpecular*=vec3(.07,.18,.42);reflectedLight.indirectSpecular*=vec3(.10,.23,.48);" : ""}
    `,
    );
  };
}

export async function createScene(start, paint, fallback, nextSlice) {
  const attributes = {
    antialias: !economy && (movie || devicePixelRatio <= 1.25),
    powerPreference: "high-performance",
    alpha: false,
    preserveDrawingBuffer: movie,
  };
  const context = canvas.getContext("webgl2", attributes);
  if (!context) throw Error("WebGL2 unavailable");
  await nextSlice();
  const gl = new T.WebGLRenderer({ canvas, context, ...attributes });
  await nextSlice();
  // Querying shader logs synchronously serializes GPU and CPU. Keep full
  // diagnostics available for QA without blocking interactive frames.
  gl.debug.checkShaderErrors =
    movie || new URLSearchParams(location.search).has("debug");
  gl.setClearColor(0x020610);
  gl.toneMapping = T.NoToneMapping;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  const grain = await makeGrain(nextSlice);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 1, 0.11, 65);
  const optics = cinema(gl, camera),
    warp = transit();
  await nextSlice(0);
  const galaxy = await cosmos(grain, nextSlice);
  await nextSlice(0);
  const dust = fragments();
  await nextSlice(0);
  const vapor = cloudPass(grain, movie);
  const terrain = new Map();
  function prepare(id) {
    if (terrain.has(id)) {
      const cached = terrain.get(id);
      if (terrain.size > 1 && terrain.keys().next().value === id) {
        terrain.delete(id);
        terrain.set(id, cached);
      }
      return cached;
    }
    const world = [industrial, wild, city][id % 3](id);
    world.motes = slipstream(id);
    world.scene.add(world.motes);
    world.landingFov = world.camera.fov;
    terrain.set(id, world);
    while (terrain.size > (economy ? 1 : 2)) {
      const oldest = terrain.keys().next().value;
      releaseScene(terrain.get(oldest).scene);
      terrain.delete(oldest);
    }
    world.update({
      progress: 0,
      time: 0,
      aspect: camera.aspect,
      px: 0,
      py: 0,
      action: 0,
    });
    // Warm the actual on-screen program and geometry bindings before the dive.
    // A scissored draw only touches the bottom corner, which the map repaints.
    gl.setRenderTarget(null);
    gl.setScissorTest(true);
    gl.setScissor(0, 0, 1, 1);
    gl.render(world.scene, world.camera);
    gl.setScissorTest(false);
    return world;
  }
  let sky = null,
    loading,
    orbitReady = false;
  const materials = {};
  const hairlines = [];
  async function loadOrbit() {
    const reflections = movie ? null : loadReflections(economy);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    // A single decoder worker keeps the compressed buffers off the UI
    // thread. File exports and browsers without blob workers stay synchronous.
    let worker = false;
    if (
      !movie &&
      location.protocol !== "file:" &&
      typeof Worker !== "undefined"
    ) {
      try {
        MeshoptDecoder.useWorkers(1);
        worker = true;
      } catch {
        /* The main-thread decoder remains available. */
      }
    }
    const [model, background] = await loadOrbitAssets(
      loader,
      makeSky,
      grain,
      nextSlice,
    ).finally(() => {
      if (worker) MeshoptDecoder.useWorkers(0);
    });
    sky = background;
    sky.uniforms.ratio.value = ratio;
    sky.uniforms.compact.value = +compact;
    // Decode and upload each texture before drawing the opening view. Large
    // transfers grouped into one frame can block the first scroll.
    for (const texture of [
      grain,
      sky.uniforms.cloudMap.value,
      sky.uniforms.earthMap.value,
      sky.uniforms.nightMap.value,
    ]) {
      await nextSlice(0);
      gl.initTexture(texture);
    }
    const baked = await reflections;
    await nextSlice(0);
    scene.environment =
      baked ?? environment(gl, movie ? 512 : economy ? 128 : 256);
    if (baked) gl.initTexture(baked);
    await nextSlice(0);
    scene.environmentIntensity = 0.33;

    model.scene.traverse((ob) => {
      if (!ob.isMesh) return;
      ob.castShadow = ob.receiveShadow = true;
      if (economy && ["PV Contact", "dishJoint"].includes(ob.material.name)) {
        // Hairline strips project to fractions of a pixel during approach.
        // They remain available in the close-up inspection views.
        ob.castShadow = false;
        hairlines.push(ob);
      }
      if (!materials[ob.material.name]) modifySurface(ob.material, grain);
      materials[ob.material.name] = ob.material;
    });
    scene.add(model.scene, sky.plane);
    materials.Signal.emissiveIntensity = materials.Core.emissiveIntensity = 0;
    materials.Beacon.emissive.set("#5bdcff");
    materials.Beacon.emissiveIntensity = 1.9;
    await nextSlice(0);
    await optics.prepare(scene, camera, nextSlice);
    await nextSlice(0);
    await dust.prepare(gl);
    if (!movie)
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 300)),
      ]);
    await nextSlice(0);
    await dust.resize(w, h, gl.getPixelRatio(), nextSlice);
    await nextSlice();
    orbitReady = true;
    paint();
  }
  function ensureOrbit() {
    return (loading ??= loadOrbit());
  }

  const sun = new T.DirectionalLight(0xffdbb7, 4.1);
  sun.position.set(5.5, 2.8, 1.4);
  sun.castShadow = true;
  const shadowSize = economy ? 768 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, {
    left: -2.95,
    right: 2.95,
    top: 3.25,
    bottom: -1.94,
    near: 1,
    far: 15,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.000085;
  sun.shadow.normalBias = 0.0026;
  sun.shadow.radius = 2.25;
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  const fill = new T.DirectionalLight(0xb3d8ff, 0.24);
  fill.position.set(-4, 2.7, 2.5);
  const bounce = new T.DirectionalLight(0x428afe, 1.36);
  bounce.position.set(-1, -4, 0);
  const rim = new T.DirectionalLight(0xffd9a6, 9.7);
  rim.position.set(4, 2.9, -5.5);
  scene.add(sun, fill, bounce, rim);
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: glowTexture(),
      color: 0xff8216,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      toneMapped: false,
    }),
  );
  glow.position.set(0.38, -0.076, 0.928);
  glow.scale.setScalar(0.37);
  glow.renderOrder = 5;
  scene.add(glow);
  const target = new T.Vector3(),
    other = new T.Vector3();

  const lamp = new T.Mesh(
    new T.CircleGeometry(0.017, 40),
    new T.MeshBasicMaterial({ color: 0xfff3d5, toneMapped: false }),
  );
  scene.add(lamp);
  const anchors = [
    new T.Vector3(0, 1.65, 0),
    new T.Vector3(-2.75, 0, 0),
    new T.Vector3(0.067, -0.086, 0.9),
  ];
  // Internal units are in model space, separate from viewport offsets.
  let w, h, ratio, compact;
  const quality = budget(() => size(true));
  // The browser bars can animate through dozens of intermediate heights.
  // Keep lens and HUD in sync throughout. Reallocate GPU targets once at
  // the end of a height-only gesture rather than discarding them per event.
  let resizeTimer;
  function size(force = false) {
    const width = space.clientWidth,
      height = space.clientHeight;
    if (!force && width === w && height === h) return;
    clearTimeout(resizeTimer);
    const bars =
      economy && !force && w === width && Math.abs(height - h) < height * 0.3;
    w = width;
    h = height;
    ratio = w / h;
    compact = ratio <= 1.1;
    if (bars) {
      resizeTimer = setTimeout(() => {
        size(true);
        paint();
      }, 160);
    } else {
      gl.setDrawingBufferSize(w, h, quality.factor(w, h));
      optics.size(canvas.width, canvas.height);
      vapor.size(canvas.width, canvas.height);
    }
    camera.aspect = ratio;
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(18 / (42 * ratio)));
    if (sky) {
      sky.uniforms.ratio.value = ratio;
      sky.uniforms.compact.value = +compact;
      if (!bars) dust.resize(w, h, gl.getPixelRatio(), nextSlice);
    }
  }
  const focus = new T.Vector3(),
    heading = new T.Vector3();
  const inspectOffset = new T.Vector3(),
    home = new T.Vector3(0, 0.4, 0);
  const palettes = [
    new T.Color(0.25, 0.81, 1),
    new T.Color(1, 0.5, 0.165),
    new T.Color(0.77, 0.43, 1),
  ];
  const project = (a) => {
    other.copy(a).project(camera);
    return [((other.x + 1) * w) / 2, ((1 - other.y) * h) / 2];
  };
  const pinButtons = Array.from($("targeting").children);
  function render(state) {
    let {
      p,
      time,
      px,
      py,
      route,
      reroute,
      look,
      part,
      yaw,
      pitch,
      zoom,
      index,
      dt,
      motion,
    } = state;
    spark.value.lerp(
      palettes[route],
      motion && !movie ? 1 - Math.exp(-dt * 8) : 1,
    );
    const tint = spark.value;
    const j = state.journey;
    if (motion) quality.measure(dt);
    if (!orbitReady && p < 0.965) {
      if (!loading)
        ensureOrbit().catch((e) => {
          console.error(e);
          fallback();
        });
      if (p < 0.596) return false;
    }
    const paintClouds = () =>
      vapor.render(
        gl,
        j.value,
        ratio,
        time,
        galaxy.bodies[j.id].material.uniforms.hue.value,
      );
    // Fully opaque interval of the cloud pass. Both cameras can sleep here.
    if (j && j.value > 0.469 && j.value < 0.56) {
      paintClouds();
      return;
    }
    if (j?.pilot?.inside) {
      gl.setRenderTarget(null);
      j.pilot.renderInside(gl, dt, time, w, h);
      return;
    }
    if (j?.value >= 0.512) {
      const world = prepare(j.id);
      world.camera.fov = world.landingFov;
      const progress = clamp((j.value - 0.512) / 0.488, 0, 1);
      world.update({
        progress,
        time,
        aspect: ratio,
        px: clamp(px * 0.59 + j.dx, -1, 1),
        py: clamp(py * 0.59 + j.dy, -1, 1),
        action: j.action,
      });
      j.pilot?.frame(world, dt, w, h);
      j.pilot?.prepareRoom(gl);
      world.motes.drive(time, w, h, motion && j.pilot?.navigation);
      gl.setRenderTarget(null);
      gl.render(world.scene, world.camera);
      paintClouds();
      return;
    }
    const id = 1 - route;
    const slide = s(p, 0.508, 0.602);
    const open = s(p, 0.72, 0.976);
    let portal = null,
      iris = 0,
      cross = 0;
    if (p > 0.548 && p < 0.718)
      warp.update((p - 0.581) / 0.112, time, ratio, tint);
    if (p >= 0.686)
      galaxy.update(
        open,
        time,
        w,
        h,
        px,
        py,
        index,
        tint,
        dt,
        motion && !movie,
        j,
      );
    let drawScene,
      drawCam,
      focusDist = 1,
      blur = 0;
    if (p < 0.596) {
      drawScene = scene;
      drawCam = camera;
      const pose = orbitPose(state, ratio);
      const { t, close } = pose;
      let { x, y } = pose;
      target.fromArray(pose.target);
      heading.fromArray(pose.heading);
      if (look > 0) {
        const pt = part ? anchors[part - 1] : home;
        focus.lerp(pt, motion ? 1 - Math.exp(-dt * 8) : 1);
        target.lerp(focus, look);
        const distance = zoom * Math.max(1, ratio / 1.42);
        inspectOffset
          .set(
            Math.sin(yaw) * Math.cos(pitch),
            Math.sin(pitch),
            Math.cos(yaw) * Math.cos(pitch),
          )
          .multiplyScalar(distance);
        heading.lerp(inspectOffset, look);
        x = lerp(x, 0.5, look);
        y = lerp(y, 0.525, look);
      } else focus.copy(home);
      camera.near = 0.11 * Math.pow(0.02, slide);
      camera.position.copy(target).add(heading);
      camera.lookAt(target);
      camera.rotateZ(pose.roll);
      camera.setViewOffset(w, h, (0.5 - x) * w, (0.5 - y) * h, w, h);
      camera.updateMatrixWorld();
      if (look > 0.02)
        anchors.forEach((a, j) => {
          const [u, v] = project(a);
          const btn = pinButtons[j];
          btn.style.transform =
            "translate3d(" + (u - 16) + "px," + (v - 16) + "px,0)";
          btn.hidden =
            part !== 0 || u < 22 || u > w - 22 || v < 80 || v > h - 88;
        });
      sky.uniforms.uProgress.value = s(t, 0, 1) * 0.9;
      sky.uniforms.uTime.value = time;
      port.value = id;
      pulse.value = s(p, 0.309, 0.449) * reroute * (1 - look);
      const ignition = s(pulse.value, 0.77, 1);
      materials.Beacon.emissiveIntensity = 1.6 + Math.sin(time * 2.3) * 0.62;
      glow.position.set(0.38, -0.076 + id * 0.154, 0.924);
      lamp.position.copy(glow.position);
      lamp.position.z = 0.922;
      lamp.visible = ignition > 0.1;
      glow.material.color.copy(tint);
      glow.material.opacity = ignition * (0.77 + 0.12 * Math.sin(time * 2.7));
      glow.scale.setScalar(0.31 + 0.16 * slide);
      for (const detail of hairlines) detail.visible = look > 0.55;
      rim.intensity = economy
        ? lerp(4.05, 3.18, close)
        : lerp(5.25, 3.6, close);
      fill.intensity = 0.22 + 0.15 * close + 0.17 * look;
      scene.environmentIntensity = 0.3 + 0.17 * close + 0.18 * look;
      focusDist = heading.length();
      blur =
        ((s(t, 0.28, 0.91) * (1 - slide) * canvas.width) / 1480) * (1 - look);
      if (p > 0.548) {
        portal = warp;
        iris = 0.01983 / (focusDist + 0.001);
        cross = s(p, 0.548, 0.596);
      }
      if (p > 0.042 && p < 0.32 && !look) {
        const [a, b] = project(anchors[2]);
        dust.update(p, a / w, b / h, time);
      }
    } else if (p < 0.718) {
      drawScene = warp.scene;
      drawCam = warp.camera;
      if (p > 0.686) {
        portal = galaxy;
        cross = s(p, 0.686, 0.718);
        iris = (0.005 + 0.78 * cross * cross) * Math.max(1, 1 / ratio);
      }
    } else {
      drawScene = galaxy.scene;
      drawCam = galaxy.camera;
    }
    optics.render(
      drawScene,
      drawCam,
      focusDist,
      blur,
      cross,
      tint,
      portal,
      iris,
      !!j && !movie,
    );
    if (j) paintClouds();
    if (p > 0.042 && p < 0.32 && !look) dust.render(gl);
  }
  size();
  // A direct map or room entry does not require the satellite or its sky.
  if (movie)
    await Promise.all([
      ensureOrbit(),
      gl.compileAsync(warp.scene, warp.camera),
      gl.compileAsync(galaxy.scene, galaxy.camera),
    ]);
  else if (start < 0.596) {
    await ensureOrbit();
  } else if (start >= 0.718) await gl.compileAsync(galaxy.scene, galaxy.camera);
  else await gl.compileAsync(warp.scene, warp.camera);
  // Allocate and draw into the flyover buffer now. Creating it on the
  // first incoming frame can stall the camera on high-DPI displays.
  if (!movie && start >= 0.965 && !economy) {
    galaxy.update(1, 0, w, h, 0, 0, 0, palettes[0], 0, false, null);
    optics.render(
      galaxy.scene,
      galaxy.camera,
      1,
      0,
      0,
      palettes[0],
      null,
      0,
      true,
    );
  }
  if (!economy && start >= 0.965) vapor.render(gl, 0.5, ratio, 0, palettes[0]);
  let mapWarm = start >= 0.596 || movie;
  async function warmMap() {
    if (mapWarm) return;
    mapWarm = true;
    await nextSlice(650);
    await gl.compileAsync(warp.scene, warp.camera);
    await nextSlice();
    await gl.compileAsync(galaxy.scene, galaxy.camera);
  }
  async function prime(state) {
    if (!orbitReady || state.p >= 0.596 || movie) return;
    // Draw behind the projected preview once, at the *current* scroll value.
    // Wait for the GPU without a synchronous readback. Never present a stale
    // pose or reuse the first warm-up frame as the first visible frame.
    render(state);
    const sync = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!sync) return;
    context.flush();
    try {
      while (
        !context.isContextLost() &&
        context.clientWaitSync(sync, 0, 0) === context.TIMEOUT_EXPIRED
      )
        await nextSlice(0);
    } finally {
      context.deleteSync(sync);
    }
  }
  return { render, size, prepare, prime, warmMap };
}
function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, a] of [
    [0, 1],
    [0.08, 0.97],
    [0.19, 0.58],
    [0.365, 0.16],
    [0.66, 0.045],
    [1, 0],
  ])
    g.addColorStop(r, "rgba(255,255,255," + a + ")");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}
