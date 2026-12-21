import { navigator3D } from "./navigation.js";
import { instruments } from "./instruments-flight.js";
import { walk } from "./walk.js";
const $ = (id) => document.getElementById(id);
const keys = new Set([
  "KeyW",
  "KeyS",
  "KeyD",
  "KeyA",
  "KeyE",
  "KeyQ",
  "ArrowUp",
  "ArrowRight",
  "ArrowLeft",
  "ArrowDown",
  "ShiftLeft",
  "ShiftRight",
]);
export function createPilot(state, { audio, paint, power }) {
  const canvas = $("viewport"),
    strip = $("landscape"),
    cockpit = $("cockpit");
  const hud = instruments(inspect);
  const visited = new Map(),
    held = new Set(),
    stick = $("stick");
  let active = false,
    returning = false,
    reading = null,
    menu = null,
    nav,
    camera,
    index,
    seen,
    stickId = null;
  let grip = null,
    joystickX = 0,
    joystickY = 0,
    aim = -1,
    hover = -1;
  const ready = () =>
    state.journey?.value === 1 &&
    state.journey.dir === 1 &&
    !!nav &&
    !$("panel").open &&
    !$("terminal").open;
  const focus = () => strip.focus({ preventScroll: true });
  const stickKnob = stick.firstElementChild;
  const quickStart = new URLSearchParams(location.search).has("fly");
  let startOnArrival = quickStart;
  const room = walk(state, {
    paint,
    controls,
    stopInput,
    focus,
    audio,
    arrived(id) {
      seen.add(id);
      hud.count();
    },
    departed() {
      clearCard();
      nav.release();
      focus();
      paint();
    },
  });
  function stopInput() {
    room.brake();
    held.clear();
    grip = null;
    stickId = null;
    joystickX = joystickY = 0;
    stickKnob.style.transform = "";
    document
      .querySelectorAll("[data-thrust]")
      .forEach((el) => el.classList.remove("pressed"));
    nav?.brake();
  }
  function setMenu(id = null) {
    menu = id;
    for (const [panel, button] of [
      ["controlList", "controlsToggle"],
      ["siteIndex", "sitesToggle"],
    ]) {
      $(panel).hidden = panel !== menu;
      $(button).setAttribute("aria-expanded", String(panel === menu));
    }
    if (id) stopInput();
    paint();
  }
  function clearCard() {
    reading = null;
    room.clear();
    cockpit.classList.remove("reading");
    if (menu) setMenu();
  }
  function reset() {
    stopInput();
    clearCard();
    setMenu();
    active = false;
    returning = false;
    aim = hover = -1;
    cockpit.hidden = true;
    $("beacons").hidden = true;
    strip.classList.remove("piloting", "recentering");
    document.body.classList.remove("flying", "siteHover");
    $("returnLabel").textContent = "All planets";
    if (state.journey) state.journey.speed = 0;
    nav = null;
    camera = null;
  }
  function mount(id, world) {
    reset();
    index = id;
    nav = navigator3D(world.flight);
    camera = world.camera;
    if (!visited.has(id)) visited.set(id, new Set());
    seen = visited.get(id);
    hud.mount(nav.sites, seen);
    syncPower();
  }
  function syncPower() {
    const label = $("skill").querySelector("span").textContent;
    $("powerLabel").textContent = label;
    $("pilotPower").textContent = label;
  }
  function start(home = true) {
    if (!ready() || returning || active) return;
    active = true;
    nav.capture(camera);
    if (home) {
      $("beacons").hidden = true;
      nav.moveHome(state.motion);
    }
    cockpit.hidden = false;
    strip.classList.add("piloting");
    document.body.classList.add("flying");
    $("returnLabel").textContent = "Exit flight";
    stopInput();
    focus();
    paint();
    audio.select(1);
  }
  function exit() {
    if (room.pending) return room.leave();
    if (!active || returning) return;
    stopInput();
    clearCard();
    nav.returnToBase(state.motion);
    returning = true;
    cockpit.hidden = true;
    strip.classList.add("recentering");
    strip.classList.remove("piloting");
    document.body.classList.remove("flying", "siteHover");
    $("returnLabel").textContent = "All planets";
    focus();
    paint();
  }
  function cancelAutomatic() {
    if (room.pending) return;
    if (menu) setMenu();

    nav.release();
  }
  function home() {
    if (room.pending) return room.reset();
    if (!active || returning) return;
    stopInput();
    clearCard();
    $("beacons").hidden = true;
    nav.moveHome(state.motion);
    focus();
    paint();
  }
  function inspect(i, demo = false) {
    if (!ready() || returning || !nav.sites[i]) return;
    if (!active) start(false);
    stopInput();
    clearCard();
    $("beacons").hidden = true;
    reading = i;
    aim = hover = -1;
    document.body.classList.remove("siteHover");
    cockpit.classList.add("reading");
    room.prime(index, i, nav.sites[i], demo);
    nav.inspect(i, state.motion);
    focus();
    audio.select(i);
    paint();
  }
  function openDemo() {
    if (room.free) room.use(0);
    else if (ready() && !returning) inspect(0, true);
    else if (state.journey) state.journey.entry = { site: 0, demo: true };
  }
  function hit(e) {
    if (room.pending) return room.hit(e);
    const r = canvas.getBoundingClientRect();
    return nav.hit(
      camera,
      (2 * (e.clientX - r.left)) / r.width - 1,
      1 - (2 * (e.clientY - r.top)) / r.height,
    );
  }
  function controls() {
    const isHeld = (code) => Number(held.has(code));
    return {
      strafe: isHeld("KeyD") - isHeld("KeyA") + joystickX,
      forward: isHeld("KeyW") - isHeld("KeyS") + joystickY,
      lift: isHeld("KeyE") - isHeld("KeyQ"),
      turn: isHeld("ArrowRight") - isHeld("ArrowLeft"),
      tilt: isHeld("ArrowDown") - isHeld("ArrowUp"),
      boost: held.has("ShiftLeft") || held.has("ShiftRight"),
    };
  }
  let nextHud = 0;
  function frame(world, dt, w, h) {
    const j = state.journey;
    if (!j || j.value !== 1 || j.dir !== 1 || !nav) {
      $("beacons").hidden = true;
      return;
    }
    const cam = world.camera;
    if (!active) cam.updateMatrixWorld();
    if (startOnArrival) {
      startOnArrival = false;
      start();
    }
    if (j.entry && !returning) {
      const { site, demo } = j.entry;
      j.entry = null;
      inspect(site, demo);
    }
    const control = controls();
    if (active) {
      nav.tick(cam, dt, control, state.motion, reading, returning);
      if (returning && !nav.gliding) {
        active = false;
        returning = false;
        strip.classList.remove("recentering");
        j.speed = 0;
      } else if (reading !== null && !nav.gliding) {
        room.exterior(cam, nav.sites[reading], dt);
      }
    }
    const live = active && !returning && reading === null;
    if (live) {
      const { min, max } = nav.plan;
      const atEdge = [nav.p.pos.x, nav.p.pos.y, nav.p.pos.z].some(
        (n, i) => n <= min[i] + 0.005 || n >= max[i] - 0.005,
      );
      const pushed = control.strafe || control.forward || control.lift;
      aim = nav.gliding ? -1 : nav.hit(cam, 0, 0);
      j.speed = Math.min(1, nav.vel.length() / (nav.plan.speed * 2.4));
      nextHud -= dt;
      if (nextHud <= 0) {
        nextHud = 1 / 28;
        hud.hud(
          nav,
          cam,
          aim,
          control.boost && j.speed > 0.5,
          atEdge && !!pushed,
        );
      }
    } else {
      aim = -1;
      j.speed = 0;
    }
    hud.markersOn(
      nav,
      cam,
      w,
      h,
      live,
      !returning && reading === null && !menu && !nav.gliding,
      aim,
    );
  }
  function key(e) {
    if (!ready()) return false;
    const code = e.code;
    if (code === "Escape" && active) {
      if (document.body.classList.contains("clean")) $("clean").click();
      else if (menu) {
        setMenu();
        focus();
      } else if (reading !== null) room.leave();
      else exit();
      return true;
    }
    if (returning) return true;
    if (room.pending) {
      if (room.free) {
        if (keys.has(code)) {
          e.preventDefault();
          held.add(code);
          paint();
        }
        if (!e.repeat && code === "KeyR") room.reset();
        if (!e.repeat && code === "KeyF") room.use();
        if (!e.repeat && /^Digit[123]$/.test(code))
          room.use(Number(code.slice(-1)) - 1);
      }
      return true;
    }
    if (code === "KeyF" && !e.repeat) {
      if (active) {
        if (aim >= 0) inspect(aim);
      } else start();
      return true;
    }
    if (/^Digit[123]$/.test(code)) {
      if (!e.repeat) inspect(Number(code.slice(-1)) - 1);
      return true;
    }
    if (!active && /^Key[WASDQE]$/.test(code)) start(false);
    if (!active) return false;
    if (keys.has(code)) {
      e.preventDefault();
      if (code !== "ShiftLeft" && code !== "ShiftRight") cancelAutomatic();
      held.add(code);
      paint();
      return true;
    }
    if (!e.repeat && code === "KeyR") home();
    if (!e.repeat && code === "KeyM")
      setMenu(menu === "siteIndex" ? null : "siteIndex");
    if (!e.repeat && code === "Slash")
      setMenu(menu === "controlList" ? null : "controlList");
    if (!e.repeat && code === "Space" && !e.target.closest("button,a")) {
      e.preventDefault();
      power();
    }
    return true;
  }
  window.addEventListener("keyup", (e) => held.delete(e.code));
  window.addEventListener("blur", stopInput);
  document.addEventListener("visibilitychange", stopInput);
  canvas.addEventListener("pointerdown", (e) => {
    if (!ready() || returning || e.button !== 0 || grip) return;
    if (menu) {
      setMenu();
      return;
    }
    if (room.pending && !room.free) return;
    grip = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      cx: e.clientX,
      cy: e.clientY,
      moved: false,
    };
    canvas.setPointerCapture(e.pointerId);
    if (active) focus();
  });
  // Capture a drag even if it starts on the centre of a target. A release
  // without motion remains the native button click, including keyboard access.
  const layer = $("beacons");
  let draggedBeacon = false;
  layer.addEventListener("pointerdown", (e) => {
    if (!active || !ready() || e.button !== 0 || grip) return;
    const beacon = e.target.closest(".beacon");
    if (!beacon) return;
    draggedBeacon = false;
    grip = {
      id: e.pointerId,
      cx: e.clientX,
      cy: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    beacon.setPointerCapture(e.pointerId);
  });
  layer.addEventListener("lostpointercapture", (e) => {
    if (e.pointerId === grip?.id) {
      draggedBeacon = grip.moved;
      grip = null;
    }
  });
  layer.addEventListener(
    "click",
    (e) => {
      if (draggedBeacon && e.detail) {
        e.stopPropagation();
        draggedBeacon = false;
      }
    },
    true,
  );
  function dragLook(e) {
    if (!ready() || returning || (room.pending && !room.free) || menu) return;
    if (!grip && e.pointerType === "mouse" && e.currentTarget === canvas) {
      const i = hit(e);
      if (i !== hover) {
        hover = i;
        document.body.classList.toggle("siteHover", i !== -1);
        if (room.pending) room.hover(i);
        else
          Array.from($("beacons").children).forEach((el, id) =>
            el.classList.toggle("hoverSite", id === i),
          );
      }
    }
    if (!grip || grip.id !== e.pointerId) return;
    if (!grip.moved && Math.hypot(e.clientX - grip.x, e.clientY - grip.y) > 4)
      grip.moved = true;
    if (grip.moved && active) {
      if (room.pending) {
        room.hover(-1);
        hover = -1;
        document.body.classList.remove("siteHover");
      }
      const scale = 2.7 / Math.min(Math.max(innerWidth * 0.73, 420), 1000);
      (room.pending ? room : nav).look(
        (e.clientX - grip.cx) * scale,
        (e.clientY - grip.cy) * scale,
      );
      grip.cx = e.clientX;
      grip.cy = e.clientY;
      paint();
    }
  }
  layer.addEventListener("pointermove", dragLook);
  canvas.addEventListener("pointermove", dragLook);
  canvas.addEventListener("pointerup", (e) => {
    if (!grip || grip.id !== e.pointerId) return;
    const click = !grip.moved;
    grip = null;
    if (!click || !ready() || returning) return;
    const i = hit(e);
    if (i !== -1) room.pending ? room.use(i) : inspect(i);
  });
  canvas.addEventListener("lostpointercapture", (e) => {
    if (e.pointerId === grip?.id) grip = null;
  });
  canvas.addEventListener(
    "wheel",
    (e) => {
      if (!ready() || returning || e.ctrlKey) return;
      e.preventDefault();
      if (room.pending) return;
      if (!active) start(false);
      cancelAutomatic();
      nav.wheel(
        -Math.sign(e.deltaY) * Math.min(0.95, Math.abs(e.deltaY) * 0.012),
      );
      paint();
    },
    { passive: false },
  );
  function steer(e) {
    if (e.pointerId !== stickId) return;
    const r = stick.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    const max = r.width * 0.327,
      len = Math.max(max, Math.hypot(dx, dy));
    joystickX = dx / len;
    joystickY = -dy / len;
    stickKnob.style.transform =
      "translate(" + joystickX * max + "px," + -joystickY * max + "px)";
    paint();
  }
  stick.onpointerdown = (e) => {
    if (stickId !== null) return;
    stickId = e.pointerId;
    stick.setPointerCapture(stickId);
    cancelAutomatic();
    steer(e);
  };
  stick.onpointermove = steer;
  stick.onlostpointercapture = () => {
    joystickX = joystickY = 0;
    stickId = null;
    stickKnob.style.transform = "";
  };
  for (const b of document.querySelectorAll("[data-thrust]")) {
    const code = b.dataset.thrust;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      cancelAutomatic();
      held.add(code);
      b.classList.add("pressed");
      paint();
    };
    b.onlostpointercapture = () => {
      held.delete(code);
      b.classList.remove("pressed");
    };
  }
  const sound = $("sound"),
    localSound = $("flightSound");
  function soundStatus() {
    localSound.setAttribute("aria-pressed", sound.getAttribute("aria-pressed"));
    localSound.disabled = sound.disabled;
  }
  new MutationObserver(soundStatus).observe(sound, {
    attributes: true,
    attributeFilter: ["aria-pressed", "disabled"],
  });
  localSound.onclick = () => sound.click();
  soundStatus();
  $("sitesToggle").onclick = () =>
    setMenu(menu === "siteIndex" ? null : "siteIndex");
  $("controlsToggle").onclick = () =>
    setMenu(menu === "controlList" ? null : "controlList");
  $("homeFlight").onclick = home;
  $("launch").onclick = () => start();
  $("pilotPower").onclick = () => {
    power();
    setMenu();
    focus();
  };
  return {
    get inside() {
      return room.inside;
    },
    prepareRoom: room.prepare,
    renderInside: room.renderInside,
    openDemo,
    frame,
    key,
    mount,
    reset,
    exit,
    syncPower,
    stopInput,
    get navigation() {
      return active && nav;
    },
    get active() {
      return active;
    },
  };
}
