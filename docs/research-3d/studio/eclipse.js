import { approach } from "./approach.js";
import { economy, nextSlice, noteInput } from "./quality.js";
import { panels } from "./panels.js";
import { soundscape, createScore } from "./soundscape.js";

const $ = (id) => document.getElementById(id),
  $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
function s(v, min, max) {
  const t = clamp((v - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
}
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const query = new URLSearchParams(location.search),
  movie = query.has("frame");
const stops = [0, 0.455, 0.66, 1];
const start = movie
  ? clamp(+query.get("frame"), 0, 1)
  : query.has("map") || query.has("planet")
    ? 1
    : 0;
const state = {
  p: start,
  time: 0,
  dt: 0.016,
  motion: !reduce.matches || movie,
  px: 0,
  py: 0,
  look: 0,
  part: 0,
  yaw: -0.71,
  pitch: 0.4,
  zoom: 13.6,
  route: 1,
  reroute: 1,
  index: 0,
};
const preview = approach($("approach"));
const audio = soundscape($("sound"));
let renderer,
  request = 0,
  manual = false,
  last = 0,
  auto = null,
  distance = 0,
  goal = start,
  priorY = 0,
  velocity = 0,
  orbit = false,
  dirty = true,
  failure = false;
let mouseX = 0,
  mouseY = 0,
  yaw = state.yaw,
  pitch = state.pitch,
  zoom = state.zoom;
const positions = new Map();
let trip, queuedVisit;
const ui = panels(state, go, halt, paint, (i, demo) => {
  if (failure) return ui.show("detail", i);
  if (renderer) return trip.visit(i, demo);
  queuedVisit = { i, demo };
  ui.select(i);
  go(1);
});
$("system").onclick = () => {
  go(1);
  if (auto) auto.duration = 1600;
};
let systemDrag = null;
const intro = $("intro"),
  circuit = $("circuit"),
  galaxy = $("galaxy"),
  stage = $("stage"),
  canvas = $("viewport");
const title = $$("h1 span"),
  fade = $$(".fade"),
  names = ["Orbit", "Signal", "Transit", "Gravity"];
const areas = ["Relay 01", "Antenna", "Solar array", "Signal switch"];
const keys = [
  [-0.71, 0.4, 13.6],
  [-0.3, 0.72, 5.45],
  [-0.31, 1.05, 5.5],
  [-0.25, 0.09, 2.7],
];
const isStill = () => !state.motion || failure;
history.scrollRestoration = "manual";
function paint() {
  dirty = true;
  if (!request && !movie && !document.hidden)
    request = requestAnimationFrame(tick);
}
function place(p) {
  if (distance <= 0) return;
  scrollTo(0, p * distance);
  priorY = scrollY;
}
function layout() {
  document.body.classList.toggle("static", movie || isStill());
  distance =
    movie || isStill()
      ? 0
      : document.documentElement.scrollHeight - innerHeight;
  // Mobile browser chrome can resize the viewport in the middle of a
  // fling. Keep the native destination, not the lagging animated position.
  place(manual ? goal : state.p);
  preview.size();
  renderer?.size();
  paint();
}
function halt() {
  queuedVisit = null;
  auto = null;
  goal = state.p;
  velocity = 0;
  manual = false;
  place(goal);
  paint();
}
function go(to) {
  if (to !== 1) queuedVisit = null;
  if (orbit) inspect(false);
  if (isStill()) {
    state.p = goal = to;
    auto = null;
    manual = false;
    velocity = 0;
    paint();
    return;
  }
  goal = to;
  auto = {
    from: state.p,
    to,
    elapsed: 0,
    duration: Math.max(
      800,
      Math.abs(to - state.p) * (to < state.p ? 6800 : 13400),
    ),
  };
  manual = false;
  paint();
}
function toggle() {
  if (auto) return halt();
  if (isStill()) return go(jump(1));
  if (state.p > 0.998) {
    state.p = 0;
    place(0);
  }
  go(1);
}
function setInert(el, inactive) {
  if (el.inert !== inactive) el.inert = inactive;
}
function section(el, alpha, delta) {
  el.style.opacity = alpha;
  el.style.transform =
    "translateY(calc(" +
    (innerWidth / innerHeight > 1.1 ? "-50%" : "0%") +
    " + " +
    delta +
    "px))";
  setInert(el, alpha < 0.06);
  el.style.pointerEvents = "none";
}
let lastState = "";
let lastMask, lastFade, lastPanel, lastEnd;
let lastAspect;

function draw() {
  const p = state.p;
  const erased = s(p, 0.052, 0.183),
    leave = s(p, 0.031, 0.122),
    panel = s(p, 0.333, 0.408) * (1 - s(p, 0.506, 0.544)),
    end = s(p, 0.849, 0.959);
  // Skip whole UI groups outside their animation interval. Reassigning
  // inert and gradient masks otherwise invalidates styles on every scroll.
  const wide = innerWidth / innerHeight > 1.1;
  setInert(intro, p > 0.19);
  intro.style.pointerEvents = "none";
  if (lastMask !== erased)
    for (const span of title)
      span.style.maskImage =
        erased === 0
          ? "none"
          : "linear-gradient(90deg,#000 " +
            (97 - 104 * erased) +
            "%, transparent " +
            (103 - 104 * erased) +
            "%)";
  if (lastFade !== leave)
    for (const el of fade) {
      el.style.opacity = 1 - leave;
      el.style.transform = "translateY(" + -18 * leave + "px)";
      setInert(el, leave > 0.68);
    }
  if (lastPanel !== panel || lastAspect !== wide)
    section(circuit, panel, (1 - panel) * 27);
  if (lastEnd !== end || lastAspect !== wide)
    section(galaxy, end, (1 - end) * 25);
  lastMask = erased;
  lastFade = leave;
  lastAspect = wide;
  lastPanel = panel;
  lastEnd = end;
  setInert($("worlds"), end < 0.3 || failure || !!state.journey);
  $("worlds").style.opacity = end;
  canvas.classList.toggle("spinning", end > 0.8 && !failure);
  $("shade").style.setProperty(
    "--shadow",
    Math.max(1 - erased, panel, end * 0.79),
  );
  stage.style.setProperty("--on-board", panel);
  stage.style.setProperty(
    "--in-flight",
    s(p, 0.523, 0.56) * (1 - s(p, 0.84, 0.89)),
  );
  const chapter = p < 0.287 ? 0 : p < 0.569 ? 1 : p < 0.802 ? 2 : 3;
  const isDone = p >= 0.998;
  const status = [chapter, isDone, !!auto, isStill(), p > 0.509].join();
  if (status !== lastState) {
    $("play").className = auto
      ? "round playing"
      : isDone
        ? "round done"
        : "round";
    $("play").setAttribute(
      "aria-label",
      auto ? "Pause journey" : isDone ? "Replay journey" : "Play journey",
    );
    $("chapterName").textContent = names[chapter];
    $("number").textContent = "0" + (chapter + 1);
    $("cue").querySelector("span").textContent = isDone
      ? "Back to orbit"
      : isStill()
        ? "Next scene"
        : chapter === 1
          ? "Scroll into the core"
          : chapter === 2
            ? "Follow the signal"
            : "Scroll to explore";
    $("cue").classList.toggle("up", isDone);
    $("cue").setAttribute(
      "aria-label",
      isDone ? "Back to orbit" : "Next scene",
    );
    $("routes").inert = p > 0.509;
    lastState = status;
  }
  $("seek").value = Math.round(10000 * p);
  $("seek").style.setProperty("--pos", p * 100 + "%");
  if (!renderer && !movie) spacePoster();
}
const jump = (dir) =>
  dir > 0
    ? (stops.find((t) => t > state.p + 0.018) ?? 0)
    : ([...stops].reverse().find((t) => t < state.p - 0.018) ?? 0);
function tick(now) {
  request = 0;
  const dt = (state.dt = clamp(
    (now - last) * 0.001,
    0.001,
    manual ? 0.034 : 0.06,
  ));
  last = now;
  const before = state.p;
  const follow = (rate) => (state.motion ? 1 - Math.exp(-dt * rate) : 1);
  if (renderer && !document.hidden && state.motion && !state.journey?.paused)
    state.time += dt;
  if (auto) {
    // Never jump past a section if the GPU was occupied uploading assets.
    auto.elapsed += dt * 1000;
    const f = clamp(auto.elapsed / auto.duration, 0, 1);
    const t = f - 0.085 * Math.sin(f * 2 * Math.PI);
    state.p = lerp(auto.from, auto.to, t);
    if (f >= 1) {
      state.p = goal = auto.to;
      auto = null;
    }
    place(state.p);
  } else if (manual) {
    // Critical damping keeps position and velocity continuous on direction changes.
    const w = 16,
      delta = state.p - goal,
      impulse = velocity + w * delta,
      decay = Math.exp(-dt * w);
    velocity = (velocity - impulse * w * dt) * decay;
    state.p = clamp(goal + (delta + impulse * dt) * decay, 0, 1);
    if (Math.abs(goal - state.p) < 0.00008 && Math.abs(velocity) < 0.001) {
      state.p = goal;
      manual = false;
      velocity = 0;
    }
  }
  state.px = lerp(state.px, state.motion ? mouseX : 0, follow(4.4));
  state.py = lerp(state.py, state.motion ? mouseY : 0, follow(4.4));
  state.look = lerp(state.look, +orbit, follow(6.7));
  if (Math.abs(state.look - Number(orbit)) < 0.001) state.look = Number(orbit);
  state.yaw = lerp(state.yaw, yaw, follow(10));
  state.pitch = lerp(state.pitch, pitch, follow(10));
  state.zoom = lerp(state.zoom, zoom, follow(9));
  state.reroute = clamp(state.reroute + dt * 1.45, 0, 1);
  if (state.journey) trip.update(dt);
  if (before !== state.p || (dirty && !state.journey?.pilot?.active)) {
    draw();
  }
  dirty = false;
  audio.tick(state.p, (state.p - before) / dt, state.journey);
  if (!$("panel").open && !$("terminal").open) present();
  if (
    ((state.motion && (renderer || auto || manual) && !state.journey?.paused) ||
      state.journey?.pilot?.active) &&
    !request &&
    !document.hidden &&
    !$("panel").open &&
    !$("terminal").open &&
    !failure
  )
    request = requestAnimationFrame(tick);
}
function setPart(i) {
  state.part = i;
  [yaw, pitch, zoom] = keys[i];
  $("focusName").textContent = areas[i];
  $$("#parts button").forEach((el, j) =>
    el.setAttribute("aria-pressed", i === j),
  );
  paint();
}
for (let i = 1; i <= 3; i++) {
  const btn = document.createElement("button");
  btn.className = "pin";
  btn.setAttribute("aria-label", areas[i]);
  btn.title = areas[i];
  btn.innerHTML = '<svg><use href="#plus"/></svg>';
  btn.onclick = () => setPart(i);
  $("targeting").appendChild(btn);
}
function inspect(on) {
  orbit = on;
  if (on) window.addEventListener("wheel", orbitWheel, { passive: false });
  else window.removeEventListener("wheel", orbitWheel);
  halt();
  setPart(0);
  document.body.classList.toggle("inspecting", on);
  $("explorer").hidden = $("targeting").hidden = !on;
  positions.clear();
  if (on) {
    $("out").focus({ preventScroll: true });
    $("hint").textContent = matchMedia("(pointer:coarse)").matches
      ? "Drag to orbit · Pinch to zoom"
      : "Drag to orbit · Scroll to zoom";
  } else $("inspect").focus({ preventScroll: true });
}
$("targeting").hidden = true;
$("inspect").onclick = () => inspect(true);
$("out").onclick = () => inspect(false);
$$("[data-go]").forEach((el) => (el.onclick = () => go(+el.dataset.go)));
$$("[data-part]").forEach(
  (el) => (el.onclick = () => setPart(+el.dataset.part)),
);
$$("#routes button").forEach(
  (el, j) =>
    (el.onclick = () => {
      halt();
      state.route = j;
      state.reroute = state.motion ? 0 : 1;
      $("route").textContent = el.textContent;
      $$("#routes button").forEach((b, k) =>
        b.setAttribute("aria-pressed", k === j),
      );
      document.documentElement.style.setProperty(
        "--accent",
        ["#70dfff", "#ffab63", "#d1a1ff"][j],
      );
      audio.select(j);
      if (state.p < 0.442) go(0.455);
      paint();
    }),
);
$("sound").addEventListener("click", () => {
  $("sound").querySelector(".slabel span").textContent =
    $("sound").getAttribute("aria-pressed") === "true" ? "on" : "off";
});
$("panel").addEventListener("close", paint);
$("cue").onclick = () =>
  go(isStill() ? jump(1) : state.p < 0.332 ? 0.455 : state.p > 0.975 ? 0 : 1);
$("play").onclick = toggle;
$("seek").oninput = (e) => {
  auto = null;
  manual = false;
  velocity = 0;
  const p = e.target.valueAsNumber / 10000;
  goal = state.p = isStill()
    ? stops.reduce((a, b) => (Math.abs(p - a) < Math.abs(p - b) ? a : b))
    : p;
  // Invalidate the previous hit targets immediately, even on a slow GPU.
  // The next animation frame projects them again for the new camera.
  if (goal < 0.94) $("worlds").inert = true;
  place(goal);
  paint();
};
function clean() {
  const on = document.body.classList.toggle("clean");
  $("clean").setAttribute(
    "aria-label",
    on ? "Show interface" : "Hide interface",
  );
}
$("clean").onclick = clean;
window.addEventListener("keydown", (e) => {
  if (
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    $("panel").open ||
    $("terminal").open
  )
    return;
  if (e.key === "Escape" && queuedVisit) {
    halt();
    return;
  }
  if (state.journey) {
    if (e.key.toLowerCase() === "h") clean();
    else trip.key(e);
    return;
  }
  if (orbit) {
    if (e.key === "Escape") inspect(false);
    if (e.key === "ArrowRight") yaw += 0.19;
    if (e.key === "ArrowLeft") yaw -= 0.19;
    if (e.key === "ArrowUp") pitch = Math.min(1.45, pitch + 0.13);
    if (e.key === "ArrowDown") pitch = Math.max(-1.45, pitch - 0.13);
    if (e.key === "+" || e.key === "=") zoom = Math.max(1.9, zoom * 0.88);
    if (e.key === "-") zoom = Math.min(29, zoom * 1.15);
    paint();
    return;
  }
  if (e.key.toLowerCase() === "h") clean();
  if (e.key === "Escape" && document.body.classList.contains("clean")) clean();
  if (e.code === "Space" && !e.target.matches("button,a,input")) {
    e.preventDefault();
    toggle();
  }
  if (
    !e.target.matches("input") &&
    (e.key === "ArrowRight" || e.key === "ArrowLeft")
  ) {
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    if (state.p > 0.94) ui.select(state.index + dir);
    else go(jump(dir));
  }
});
function orbitWheel(e) {
  if ($("panel").open) return;
  e.preventDefault();
  zoom = clamp(zoom * Math.exp(e.deltaY * 0.0018), 1.85, 29);
  paint();
}
window.addEventListener(
  "wheel",
  () => {
    if ($("panel").open) return;
    noteInput();
    if (auto) halt();
  },
  { passive: true },
);
window.addEventListener(
  "touchmove",
  () => {
    noteInput();
    if (auto) halt();
  },
  { passive: true },
);
window.addEventListener(
  "scroll",
  () => {
    if (
      !distance ||
      scrollY === priorY ||
      orbit ||
      state.journey ||
      $("panel").open
    )
      return;
    noteInput();
    priorY = scrollY;
    auto = null;
    goal = clamp(scrollY / distance, 0, 1);
    manual = true;
    paint();
  },
  { passive: true },
);
window.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "touch") {
    mouseX = e.clientX / innerWidth - 0.5;
    mouseY = e.clientY / innerHeight - 0.5;
  }
});
canvas.addEventListener("pointerdown", (e) => {
  if (state.journey) return;
  if (!orbit && state.p > 0.94) {
    canvas.setPointerCapture(e.pointerId);
    systemDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    return;
  }
  if (!orbit) return;
  canvas.setPointerCapture(e.pointerId);
  positions.set(e.pointerId, [e.clientX, e.clientY]);
});
canvas.addEventListener("pointermove", (e) => {
  const prior = positions.get(e.pointerId);
  if (!prior || !orbit) return;
  const old = [...positions.values()];
  positions.set(e.pointerId, [e.clientX, e.clientY]);
  if (positions.size === 2) {
    const dist = ([a, b]) => Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1]));
    zoom = clamp((zoom * dist(old)) / dist([...positions.values()]), 1.85, 29);
  } else {
    yaw -= (e.clientX - prior[0]) * 0.009;
    pitch = clamp(pitch + (e.clientY - prior[1]) * 0.008, -1.48, 1.48);
  }
  paint();
});
canvas.addEventListener("pointerup", (e) => {
  if (systemDrag?.id !== e.pointerId) return;
  const dx = e.clientX - systemDrag.x,
    dy = e.clientY - systemDrag.y;
  if (Math.abs(dx) > Math.max(35, Math.abs(dy)))
    ui.select(state.index + (dx < 0 ? 1 : -1));
});
canvas.addEventListener("lostpointercapture", (e) => {
  positions.delete(e.pointerId);
  if (e.pointerId === systemDrag?.id) systemDrag = null;
});
window.addEventListener("resize", layout);
reduce.addEventListener("change", (e) => {
  state.motion = !e.matches;
  halt();
  if (!state.motion)
    state.p = stops.reduce((a, b) =>
      Math.abs(state.p - a) < Math.abs(state.p - b) ? a : b,
    );
  layout();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelAnimationFrame(request);
    request = 0;
    halt();
  } else paint();
});
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  fallback();
});
canvas.addEventListener("webglcontextrestored", () => location.reload());
function spacePoster() {
  if (failure) preview.hide();
  else preview.draw(state);
  const scene =
    state.p < (failure ? 0.33 : 0.51)
      ? "orbit"
      : failure && state.p < 0.59
        ? "signal"
        : state.p < 0.72
          ? "transit"
          : "gravity";
  if (document.documentElement.dataset.preview !== scene)
    document.documentElement.dataset.preview = scene;
}
// Drive the dissolve from the same frames as the two cameras. A busy GPU,
// hidden tab or late compositor callback must not skip the entire transition.
let blending = false,
  blendTime = 0,
  blendDuration = 0;
function finishBlend() {
  blending = false;
  canvas.style.removeProperty("opacity");
  preview.hide();
  renderer.warmMap();
}
function present() {
  if (!renderer) return;
  // A cold return from a direct map URL may still need the orbit assets.
  const drawn = renderer.render(state) !== false;
  if (canvas.classList.contains("present") !== drawn) {
    canvas.classList.toggle("present", drawn);
    blending = drawn;
    blendTime = 0;
    blendDuration = state.p < 0.59 ? 0.74 : 0.44;
    if (!drawn) canvas.style.removeProperty("opacity");
  } else if (blending) {
    blendTime += Math.min(state.dt, 1 / 30);
  }
  if (blending) {
    if (isStill() || blendTime >= blendDuration) finishBlend();
    else canvas.style.opacity = s(blendTime, 0, blendDuration);
  }
  if (!drawn || blending) spacePoster();
}
function fallback() {
  if (state.journey) trip.reset();
  failure = true;
  renderer = null;
  canvas.hidden = true;
  auto = null;
  if (orbit) inspect(false);
  $("details").firstChild.textContent = "View project ";
  $("mapHint").hidden = true;
  $("inspect").hidden = true;
  $("routes").hidden = true;
  document.querySelector(".code").hidden = true;
  state.p = state.p > 0.72 || query.has("planet") || query.has("map") ? 1 : 0;
  layout();
  draw();
  const watch = document.createElement("button");
  watch.dataset.panel = "work";
  watch.textContent = "Still view · Explore projects";
  $("status").replaceChildren(watch);
  document.body.dataset.ready = "stills";
  if (queuedVisit) {
    ui.show("detail", queuedVisit.i);
    queuedVisit = null;
  } else if (query.has("planet") && !$("panel").open) {
    ui.select(clamp(Math.floor(+query.get("planet") || 1), 1, 6) - 1);
    ui.show("detail", state.index);
  }
}
async function boot() {
  const initialScroll = scrollY;
  layout();
  if (initialScroll > 0 && start === 0 && distance > 0) {
    state.p = goal = clamp(initialScroll / distance, 0, 1);
    place(state.p);
  }
  ui.select(0);
  draw();
  document.body.dataset.ui = "ready";
  window.connectUI?.();
  if (!movie)
    await new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    );
  // Fetch and parse in the background. Schedule module evaluation after
  // input, even if the download completes halfway through a mobile swipe.
  if (!movie && typeof ENGINE_URL !== "undefined") {
    const preload = document.createElement("link");
    if (preload.relList.supports?.("modulepreload")) {
      preload.rel = "modulepreload";
      preload.href = ENGINE_URL;
      await new Promise((resolve) => {
        preload.onload = preload.onerror = resolve;
        document.head.append(preload);
      });
    }
    await nextSlice();
  }
  const { createScene, expedition } = await import("./engine.js");
  trip = expedition(state, ui, {
    halt,
    paint,
    renderer: () => renderer,
    audio,
    place,
  });
  await nextSlice();
  const scene = await createScene(state.p, paint, fallback, nextSlice);
  if (failure) return;
  if (!movie && !isStill()) {
    await nextSlice(0);
    await scene.prime(state);
  }
  await nextSlice(0);
  if (failure) return;
  scene.size();
  renderer = scene;
  // A deliberate hover or keyboard focus is a useful head start on desktop.
  let intent;
  if (!movie && !economy)
    $$("#worlds button").forEach((button, id) => {
      const warm = () => {
        clearTimeout(intent);
        intent = setTimeout(() => {
          if (state.p > 0.935 && !state.journey && !document.hidden) {
            renderer?.prepare(id);
            paint();
          }
        }, 130);
      };
      button.addEventListener("pointerenter", warm);
      button.addEventListener("focus", warm);
      button.addEventListener("pointerleave", () => clearTimeout(intent));
      button.addEventListener("blur", () => clearTimeout(intent));
    });
  draw();
  if (queuedVisit) {
    const { i, demo } = queuedVisit;
    queuedVisit = null;
    trip.visit(i, demo);
  } else if (!movie && query.has("planet") && !$("panel").open) {
    trip.visit(clamp(Math.floor(+query.get("planet") || 1), 1, 6) - 1);
    if (query.has("room"))
      state.journey.entry = {
        site: clamp(Math.floor(+query.get("room") || 1), 1, 3) - 1,
        demo: query.has("demo"),
      };
    if (query.has("fly") || query.has("room")) {
      state.journey.value = 1;
      trip.update(0);
    }
  }
  if (movie) {
    window.previewLanding = (i, t, time = 13.4 + t * 5.85, action = 0) => {
      if (state.journey?.id !== i) {
        if (state.journey) trip.reset();
        state.p = 1;
        ui.select(i);
        draw();
        renderer.render(state);
        trip.visit(i);
      }
      const j = state.journey;
      j.value = t;
      j.on = action > 0;
      j.action = action;
      state.dt = 0;
      state.time = time;
      trip.update(0);
      draw();
      renderer.render(state);
    };
    window.offlineMix = async (frames = null, fps = 30) => {
      const duration = frames ? frames.length / fps : 16;
      const ctx = new OfflineAudioContext(
        2,
        Math.round(48000 * duration),
        48000,
      );
      const score = createScore(ctx);
      score.master.setValueAtTime(0, 0);
      score.master.linearRampToValueAtTime(0.83, 0.8);
      score.master.setTargetAtTime(0, duration - 1.3, 0.27);
      if (frames)
        frames.forEach((j, i) => {
          score.move(1, 0, true, i / fps, j);
          if (j.action > 0 && !frames[i - 1]?.action) score.chime(2, i / fps);
        });
      else
        for (let i = 0; i <= 804; i++)
          score.move(i / 804, 1 / 13.4, true, 1 + i / 60);
      const buffer = await ctx.startRendering();
      const a = buffer.getChannelData(0),
        b = buffer.getChannelData(1);
      const bytes = new Uint8Array(a.length * 4),
        pcm = new DataView(bytes.buffer);
      for (let i = 0; i < a.length; i++) {
        pcm.setInt16(4 * i, 32767 * clamp(a[i], -1, 1), true);
        pcm.setInt16(4 * i + 2, 32767 * clamp(b[i], -1, 1), true);
      }
      let parts = [];
      for (let k = 0; k < bytes.length; k += 16384)
        parts.push(String.fromCharCode(...bytes.subarray(k, k + 16384)));
      return btoa(parts.join(""));
    };
    window.previewFrame = (p) => {
      if (state.journey) trip.reset();
      state.p = p;
      state.time = p * 13.4;
      state.dt = 1;
      draw();
      renderer.render(state);
    };
    window.previewFrame(start);
    canvas.classList.add("present");
  } else {
    present();
    paint();
  }
  document.body.dataset.ready = "true";
}
boot().catch((e) => {
  console.error(e);
  fallback();
});
