// Constrain the actual backing store, not just CSS width. Reassess only after
// sustained slow frames so navigation and shader startup won't toggle quality.
const options = new URLSearchParams(location.search);
const movie = options.has("frame");
const manual = options.get("quality");
const limited =
  (navigator.deviceMemory || 8) <= 4 ||
  (navigator.hardwareConcurrency || 8) <= 4 ||
  navigator.connection?.saveData ||
  (matchMedia("(pointer: coarse)").matches && innerWidth <= 850);
export const economy =
  !movie && (manual === "eco" || (manual !== "high" && limited));
// Leave the input frame to the lightweight camera. Wait for a short gap
// before each upload, with a deadline so a long swipe cannot starve WebGL.
let inputAt = -Infinity;
export function noteInput() {
  inputAt = performance.now();
}
export function nextSlice() {
  if (movie) return Promise.resolve();
  const end = performance.now() + (economy ? 420 : 250);
  return new Promise((resolve) => {
    function resume(now) {
      if (now < end && now - inputAt < (economy ? 145 : 90))
        requestAnimationFrame(resume);
      else resolve();
    }
    requestAnimationFrame(resume);
  });
}
export function budget(resize) {
  const ceiling = movie ? 2550000 : economy ? 460000 : 1760000;
  let cap = ceiling,
    elapsed = 0,
    slow = 0,
    samples = 0,
    lock = 1;
  function factor(w, h) {
    let density = Math.min(
      devicePixelRatio,
      economy ? 1.05 : 1.75,
      Math.sqrt(cap / (w * h)),
    );
    document.body.dataset.quality =
      cap < ceiling ? "adaptive" : economy ? "eco" : "high";
    return density;
  }
  function measure(dt) {
    if (movie || manual === "high" || document.hidden || dt <= 0 || dt > 0.2)
      return;
    if (lock > 0) {
      lock -= dt;
      return;
    }
    elapsed += dt;
    samples++;
    if (dt > 0.026) slow++;
    if (elapsed < 1.75) return;
    if (slow > samples * 0.39 && cap > 235000) {
      cap = Math.max(
        235000,
        Math.min(cap, innerWidth * innerHeight * devicePixelRatio ** 2) * 0.69,
      );
      resize();
      lock = 3;
    }
    elapsed = slow = samples = 0;
  }
  return { factor, measure };
}

export function releaseScene(scene) {
  const meshes = new Set(),
    materials = new Set(),
    textures = new Set();
  scene.traverse((o) => {
    if (o.geometry) meshes.add(o.geometry);
    if (o.material)
      for (const m of [].concat(o.material)) {
        materials.add(m);
        for (const obj of Object.values(m.uniforms || {}))
          if (obj.value?.isTexture) textures.add(obj.value);
        for (const obj of Object.values(m))
          if (obj?.isTexture) textures.add(obj);
      }
    if (o.isInstancedMesh) o.dispose();
  });
  for (const set of [meshes, materials, textures])
    set.forEach((item) => item.dispose());
  scene.clear();
}
export async function loadOrbitAssets(loader, makeSky, noise, nextSlice) {
  if (location.protocol === "file:") {
    if (!window.relayData)
      await new Promise((resolve, reject) => {
        const el = document.createElement("script");
        el.src = "./resources.js";
        el.onload = resolve;
        el.onerror = reject;
        document.head.append(el);
      });
    const data = window.relayData;
    const bytes = Uint8Array.from(atob(data.ship), (x) => x.charCodeAt(0));
    return Promise.all([
      loader.parseAsync(bytes.buffer, ""),
      makeSky(data, noise, economy),
    ]);
  }
  return Promise.all([
    fetch("./relay.glb").then(async (response) => {
      if (!response.ok) throw Error("Missing satellite");
      const bytes = await response.arrayBuffer();
      await nextSlice();
      return loader.parseAsync(bytes, "./");
    }),
    makeSky(null, noise, economy),
  ]);
}
