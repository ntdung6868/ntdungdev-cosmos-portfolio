import { createPilot } from "./pilot.js";
import { MathUtils as math } from "three";
import { list, titles, summaries } from "./panels.js";

const spaces = [
  ["Solar Forge", "#ffb26e", "Switch route", "Restore route"],
  ["Frost Gate", "#8ce7ff", "Open gateway", "Seal gateway"],
  ["Twin Moons", "#d9a4ff", "Swap identities", "Swap back"],
  ["Cloudway", "#ffd28e", "Relay pulse", "End pulse"],
  ["Echo Grove", "#82ffd3", "Awaken grove", "Quiet grove"],
  ["Neon Tide", "#ff879e", "Release the shoal", "Recall shoal"],
];
const $ = (id) => document.getElementById(id);
const { smoothstep: s, clamp, lerp } = math;
const num = (i) => String(i + 1).padStart(2, "0");

export function expedition(state, ui, { halt, paint, renderer, audio, place }) {
  const strip = $("landscape"),
    info = $("landingInfo"),
    canvas = $("viewport");
  const pilot = createPilot(state, { audio, paint, power: toggleAction });
  let queued = null,
    drag = null;
  function decorate(i) {
    $("moveGuide").hidden = false;
    $("reframe").hidden = true;
    const [name, color, skill] = spaces[i],
      project = list[i];
    strip.hidden = false;
    strip.dataset.phase = "start";
    strip.style.setProperty("--world", color);
    strip.classList.remove("paused", "arrived");
    $("placeName").textContent = num(i) + "  /  " + name;
    $("projectType").textContent =
      project.language +
      "   /   " +
      (project.role === "contributor" ? "Contributor" : "Author");
    $("projectName").textContent = titles[i];
    $("projectName").dataset.length = titles[i].length > 8 ? "wide" : "short";
    $("projectCopy").textContent = summaries[i];
    $("case").dataset.detail = i;
    $("skill").querySelector("span").textContent = skill;
    $("skill").setAttribute("aria-pressed", "false");

    $("adjacent").querySelector("span").textContent =
      "Next · " + spaces[(i + 1) % 6][0];
    $("pauseFlight").setAttribute("aria-label", "Pause flight");
    $("pauseFlight").querySelector("path").setAttribute("d", "M8 5V19M16 5V19");
    document.body.classList.add("travelling");
    document.querySelector("main").inert = true;
    $("worlds").inert = true;
  }
  function visit(id, demo = false) {
    if (!renderer()) return ui.show("detail", id);
    if (state.journey) {
      if (state.journey.id === id) {
        if (demo) pilot.openDemo();
        return;
      }
      return leave({ id, demo });
    }
    queued = null;
    halt();
    // Do not revolve the selected planet into the old highlighted slot before flying.
    state.journey = {
      id,
      entry: demo ? { site: 0, demo: true } : null,
      value: state.motion ? 0 : 1,
      dir: 1,
      paused: false,
      action: 0,
      on: false,
      dx: 0,
      dy: 0,
      targetX: 0,
      targetY: 0,
    };
    state.p = 1;
    place(1);
    ui.select(id);
    decorate(id);
    audio.select(id % 3);
    const world = renderer().prepare(id);
    if (!new URLSearchParams(location.search).has("frame")) {
      pilot.mount(id, world);
      state.journey.pilot = pilot;
    }
    update(0);
    strip.focus({ preventScroll: true });
    paint();
  }
  function leave(next = null) {
    const j = state.journey;
    if (!j) return;
    pilot.reset();
    j.pilot = null;
    queued = next;
    j.dir = -1;
    j.paused = false;
    strip.classList.remove("paused", "arrived");
    $("pauseFlight").setAttribute("aria-label", "Pause flight");
    $("pauseFlight").querySelector("path").setAttribute("d", "M8 5V19M16 5V19");
    strip.focus({ preventScroll: true });
    if (!state.motion) j.value = 0;
    paint();
  }
  function finish() {
    const i = state.journey.id;
    pilot.reset();
    state.journey = null;
    strip.hidden = true;
    drag = null;
    document.body.classList.remove("travelling");
    document.querySelector("main").inert = false;
    $("worlds").inert = false;
    place(1);
    paint();
    document
      .querySelectorAll("#worlds button")
      [i]?.focus({ preventScroll: true });
    const next = queued;
    queued = null;
    if (typeof next === "number") visit(next);
    else if (next) visit(next.id, next.demo);
  }
  function update(dt) {
    const j = state.journey;
    if (!j) return;
    if (!state.motion) j.value = j.dir > 0 ? 1 : 0;
    else if (!j.paused)
      j.value = clamp(
        j.value +
          dt * (j.dir === 1 ? 1 / 5.85 : queued === null ? -0.3 : -0.53),
        0,
        1,
      );
    if (j.value <= 0 && j.dir < 0) return finish();
    const k = state.motion ? 1 - Math.exp(-dt * 6) : 1;
    j.action = lerp(
      j.action,
      Number(j.on),
      state.motion ? 1 - Math.exp(-dt * 3.5) : 1,
    );
    j.dx = lerp(j.dx, j.targetX, k);
    j.dy = lerp(j.dy, j.targetY, k);
    if (j.value === 1 && j.dir === 1 && strip.dataset.phase === "landed")
      return;
    const f = j.value,
      land = s(f, 0.831, 0.982);
    const arrived = f === 1 && j.dir > 0;
    strip.classList.toggle("arrived", arrived);
    strip.dataset.phase = arrived ? "landed" : j.dir < 0 ? "ascent" : "descent";
    strip.style.setProperty("--info", land);
    strip.style.setProperty("--route", f * 100 + "%");
    strip.style.setProperty("--lift", (1 - land) * 42 + "px");
    strip.style.setProperty(
      "--enroute",
      s(f, 0, 0.077) * (1 - s(f, 0.74, 0.864)),
    );
    info.inert = !arrived;
    $("entryCount").textContent = String(Math.round(f * 100)).padStart(2, "0");
    $("entryPhase").textContent =
      j.dir < 0
        ? "Ascending"
        : f < 0.286
          ? "Approach"
          : f < 0.576
            ? "Atmosphere"
            : "Descent";
    if (j.paused) strip.style.setProperty("--enroute", 1);
  }
  function toggleAction() {
    const j = state.journey;
    if (!j || j.value < 1 || j.dir < 0) return;
    j.on = !j.on;
    $("skill").setAttribute("aria-pressed", String(j.on));
    $("skill").querySelector("span").textContent = spaces[j.id][j.on ? 3 : 2];
    pilot.syncPower();
    audio.select(j.on ? 2 : 0);
    paint();
  }
  function pause() {
    const j = state.journey;
    if (!j) return;
    if (j.value === 1 && j.dir > 0) return toggleAction();
    j.paused = !j.paused;
    strip.classList.toggle("paused", j.paused);
    $("pauseFlight").setAttribute(
      "aria-label",
      j.paused ? "Resume flight" : "Pause flight",
    );
    $("pauseFlight")
      .querySelector("path")
      .setAttribute("d", j.paused ? "M7 4L20 12 7 20Z" : "M8 5V19M16 5V19");
    paint();
  }
  $("toMap").onclick = () => (pilot.active ? pilot.exit() : leave());
  $("pauseFlight").onclick = pause;
  $("skipFlight").onclick = () => {
    const j = state.journey;
    j.value = j.dir > 0 ? 1 : 0;
    j.paused = false;
    strip.classList.remove("paused");
    paint();
  };
  $("skill").onclick = toggleAction;
  $("adjacent").onclick = () => leave((state.journey.id + 1) % 6);
  $("redo").onclick = () => leave(state.journey.id);
  canvas.addEventListener("pointerdown", (event) => {
    const j = state.journey;
    if (j?.value !== 1 || pilot.active || j.dir < 0) return;
    if (drag) return;
    canvas.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dx: j.targetX,
      dy: j.targetY,
    };
  });
  canvas.addEventListener("pointermove", (event) => {
    const j = state.journey;
    if (j && !pilot.active && drag && event.pointerId === drag.id) {
      if (Math.hypot(drag.x - event.clientX, drag.y - event.clientY) > 5) {
        $("moveGuide").hidden = true;
        $("reframe").hidden = false;
      }
      j.targetX = clamp(
        drag.dx + ((drag.x - event.clientX) * 3) / innerWidth,
        -1,
        1,
      );
      j.targetY = clamp(
        drag.dy + ((drag.y - event.clientY) * 3) / innerHeight,
        -1,
        1,
      );
      paint();
    }
  });
  canvas.addEventListener("lostpointercapture", () => (drag = null));
  function center() {
    if (pilot.active) return;
    const j = state.journey;
    if (!j || j.value !== 1) return;
    j.targetX = j.targetY = 0;
    $("reframe").hidden = true;
    $("moveGuide").hidden = false;
    strip.focus({ preventScroll: true });
    paint();
  }
  $("reframe").onclick = center;
  canvas.addEventListener("dblclick", center);
  function key(e) {
    if (pilot.key(e)) return;
    const j = state.journey;
    if (e.key.toLowerCase() === "r") center();
    if (e.key === "Escape") {
      if (document.body.classList.contains("clean")) $("clean").click();
      leave();
    }
    if (e.code === "Space" && !e.target.closest("button")) {
      e.preventDefault();
      pause();
    }
    if (j.value === 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft"))
      leave((j.id + (e.key === "ArrowRight" ? 1 : 5)) % 6);
  }
  function reset() {
    queued = null;
    if (state.journey) finish();
  }
  return { visit, leave, update, key, reset };
}
