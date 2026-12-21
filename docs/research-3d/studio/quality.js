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
export function budget(resize) {
  const ceiling = movie ? 2550000 : economy ? 690000 : 1760000;
  let cap = ceiling,
    elapsed = 0,
    slow = 0,
    samples = 0,
    lock = 1;
  function factor(w, h) {
    let density = Math.min(
      devicePixelRatio,
      economy ? 1.2 : 1.75,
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
    if (slow > samples * 0.39 && cap > 340000) {
      cap = Math.max(
        340000,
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
export async function loadOrbitAssets(loader, makeSky, noise) {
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
      data.track,
    ]);
  }
  return Promise.all([
    loader.loadAsync("./relay.glb"),
    makeSky(null, noise, economy),
    fetch("./track.json").then((r) => {
      if (!r.ok) throw Error("Missing camera path");
      return r.json();
    }),
  ]);
}
