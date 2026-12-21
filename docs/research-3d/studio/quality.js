// Constrain the actual backing store, not just CSS width. Reassess only after
// sustained slow frames so navigation and shader startup won't toggle quality.
const options = new URLSearchParams(location.search);
const movie = options.has("frame");
const manual = options.get("quality");
const constrained =
  (navigator.deviceMemory || 8) <= 4 ||
  (navigator.hardwareConcurrency || 8) <= 4 ||
  navigator.connection?.saveData;
const limited =
  constrained || (matchMedia("(pointer: coarse)").matches && innerWidth <= 850);
export const economy =
  !movie && (manual === "eco" || (manual !== "high" && limited));
// Leave the input frame to the lightweight camera. Wait for a short gap
// before each upload, with a deadline so a long swipe cannot starve WebGL.
let inputAt = -Infinity;
export function noteInput() {
  inputAt = performance.now();
}
export function nextSlice(maxWait = economy ? 210 : 120) {
  if (movie) return Promise.resolve();
  const end = performance.now() + maxWait;
  return new Promise((resolve) => {
    function resume(now) {
      if (maxWait && now < end && now - inputAt < (economy ? 185 : 100))
        requestAnimationFrame(resume);
      // Do not run decode, shader creation and uploads as microtasks inside
      // the rAF callback that just moved the lightweight camera.
      else if (globalThis.scheduler?.postTask)
        scheduler.postTask(resolve, { priority: "background" });
      else setTimeout(resolve, 0);
    }
    requestAnimationFrame(resume);
  });
}
export function budget(resize) {
  const ceiling = movie
    ? 2550000
    : economy
      ? constrained
        ? 575000
        : 830000
      : 1760000;
  const densityLimit = economy ? (constrained ? 1.27 : 1.55) : 1.75;
  let stable = 0,
    pixels = 0;
  let cap = ceiling,
    elapsed = 0,
    slow = 0,
    samples = 0,
    lock = 1.7;
  function factor(w, h) {
    const native = Math.min(devicePixelRatio, densityLimit);
    pixels = w * h * native * native;
    const density = Math.min(native, Math.sqrt(cap / (w * h)));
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
    // Reclaim detail only after several healthy samples. Never resize the
    // drawing buffer repeatedly at the top or bottom of its effective range.
    const maximum = Math.min(pixels, ceiling);
    const minimum = Math.min(maximum, 260000);
    stable =
      slow < samples * 0.05 && elapsed / samples < 0.021 ? stable + elapsed : 0;
    if (slow > samples * 0.39 && Math.min(cap, maximum) > minimum) {
      cap = Math.max(minimum, Math.min(cap, maximum) * 0.77);
      resize();
      lock = 3;
    } else if (
      stable > 6 &&
      cap < ceiling &&
      performance.now() - inputAt > 650
    ) {
      const prior = cap;
      cap = cap * 1.2 >= maximum ? ceiling : cap * 1.2;
      if (prior < maximum) resize();
      lock = 3;
      stable = 0;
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
