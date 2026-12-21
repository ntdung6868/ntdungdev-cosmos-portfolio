import {
  PerspectiveCamera,
  MathUtils,
  Raycaster,
  Vector3,
  Quaternion,
  Euler,
} from "three";
import { interior } from "./interiors.js";
import { economy } from "./quality.js";
import { mountDemo } from "./console-demo.js";
import { chapters } from "./landmarks.js";
import { list, summaries, titles } from "./panels.js";

const $ = (id) => document.getElementById(id);
const { clamp, lerp, smootherstep } = MathUtils;
const height = 1.7,
  startZ = 4.9;
const pages = ["demoContent", "projectContent", "specContent"];

export function walk(
  state,
  { paint, stopInput, controls, focus, audio, arrived, departed },
) {
  const deck = $("roomDeck"),
    door = $("airlock"),
    dialog = $("terminal"),
    cockpit = $("cockpit");
  const cam = new PerspectiveCamera(63, 1, 0.046, 140),
    ray = new Raycaster(),
    toward = new Vector3(),
    look = new Euler(0, 0, 0, "YXZ");
  const buttons = [...deck.querySelectorAll("[data-screen]")].sort(
    (a, b) => a.dataset.screen - b.dataset.screen,
  );
  const tabs = [...dialog.querySelectorAll("[data-page]")];
  let room = null,
    meshes,
    world,
    id,
    name,
    oldTitle,
    cleanup;
  let uploaded = -1;
  let progress = 0,
    leaving = false,
    demo = false,
    aim = -1,
    hover = -1,
    route = null;
  let vx = 0,
    vz = 0,
    phase = 0,
    yaw = 0,
    pitch = 0,
    turn = 0,
    tilt = 0,
    screenTime = 0;
  const active = () => !!room && progress === 1 && !leaving;
  const free = () => active() && !route && !dialog.open;
  function brake() {
    vx = vz = 0;
  }
  function stand() {
    if (!room) return;
    stopInput();
    brake();
    yaw = pitch = turn = tilt = phase = 0;
    cam.position.set(0, height, startZ);
    cam.quaternion.identity();
    cam.updateMatrixWorld();
    focus();
    paint();
  }
  function clear() {
    if (!room) return;
    if (dialog.open) dialog.close();
    cleanup?.();
    cleanup = null;
    room.dispose();
    room = null;
    meshes = null;
    route = null;
    deck.hidden = door.hidden = true;
    cockpit.classList.remove("walking");
    document.body.classList.remove("siteHover");
    $("placeName").textContent = oldTitle;
    $("returnLabel").textContent = "Exit flight";
    progress = 0;
    leaving = false;
    hover = aim = -1;
    buttons.forEach((b) => b.classList.remove("target"));
  }
  function prime(w, i, site, autoplay) {
    clear();
    world = w;
    id = i;
    name = site.name;
    demo = autoplay;
    oldTitle = $("placeName").textContent;
    $("placeName").textContent = titles[w] + "  /  " + name;
    $("returnLabel").textContent = "Cancel entry";
    room = interior(w, i, economy);
    uploaded = -1;
    meshes = room.screens.map((s) => s.mesh);
    room.scene.updateMatrixWorld();
    const [category, title, copy, stack] = chapters[w][i];
    $("siteName").textContent = String(i + 1).padStart(2, "0") + " / " + name;
    $("siteProject").textContent = titles[w] + "  ·  " + category;
    $("siteTitle").textContent = title;
    $("siteText").textContent = copy;
    $("siteStack").textContent = stack;
    $("specTitle").textContent = list[w].title;
    $("siteRole").textContent =
      list[w].role === "contributor" ? "Open-source contributor" : "Author";
    $("specSummary").textContent = summaries[w];
    $("fullProject").dataset.detail = w;
    dialog.style.setProperty(
      "--world",
      $("landscape").style.getPropertyValue("--world"),
    );
    stand();
  }
  function page(i) {
    tabs.forEach((b, j) => {
      b.setAttribute("aria-pressed", String(j === i));
      $(pages[j]).hidden = j !== i;
    });
    if (i === 0 && !cleanup) cleanup = mountDemo($("demoContent"), world, id);
    dialog.querySelector(".roomContent").scrollTop = 0;
  }
  tabs.forEach((el, i) => (el.onclick = () => page(i)));
  $("closeSite").onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => {
    if (e.target.closest("[data-detail],[data-panel]")) dialog.close();
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (room && !$("panel").open) focus();
    paint();
  });
  function use(i = aim) {
    if (!free()) return;
    if (i < 0) i = 0;
    stopInput();
    const screen = room.screens[i];
    const to = new Vector3(...screen.view);
    const target = new PerspectiveCamera();
    target.position.copy(to);
    target.lookAt(...screen.at);
    route = {
      from: cam.position.clone(),
      q: cam.quaternion.clone(),
      to,
      finish: target.quaternion.clone(),
      t: 0,
      i,
    };
    hover = -1;
    document.body.classList.remove("siteHover");
    deck.hidden = true;
    cockpit.classList.remove("walking");
    audio.select(i);
    paint();
  }
  buttons.forEach((el, i) => (el.onclick = () => use(i)));
  $("walkReset").onclick = () => {
    if (free()) stand();
  };
  function align() {
    look.setFromQuaternion(cam.quaternion, "YXZ");
    yaw = turn = look.y;
    pitch = tilt = look.x;
  }
  function finishUse() {
    const i = route.i;
    route = null;
    align();
    page(i);
    deck.hidden = false;
    cockpit.classList.add("walking");
    dialog.showModal();
    tabs[i].focus({ preventScroll: true });
  }
  function choose(x = 0, y = 0) {
    ray.setFromCamera({ x, y }, cam);
    const hit = ray.intersectObjects(meshes, false)[0];
    return hit ? meshes.indexOf(hit.object) : -1;
  }
  function hit(e) {
    if (!free()) return -1;
    const r = $("viewport").getBoundingClientRect();
    return choose(
      ((e.clientX - r.left) * 2) / r.width - 1,
      1 - ((e.clientY - r.top) * 2) / r.height,
    );
  }
  function toLook(dx, dy) {
    if (!free()) return;
    turn -= dx;
    tilt = clamp(tilt - dy, -1.28, 1.28);
  }
  // Keep full control parallel to cabinets even if the player walks into a corner.
  function drive(dt) {
    const c = controls();
    toLook(c.turn * dt * 1.85, c.tilt * dt * 1.56);
    const k = state.motion ? 1 - Math.exp(-dt * 18) : 1;
    yaw = lerp(yaw, turn, k);
    pitch = lerp(pitch, tilt, k);
    cam.quaternion.setFromEuler(look.set(pitch, yaw, 0, "YXZ"));
    const a = Math.sin(yaw),
      b = Math.cos(yaw),
      scale =
        (c.boost ? 5.55 : 3.25) / Math.max(1, Math.hypot(c.forward, c.strafe));
    vx = lerp(vx, (b * c.strafe - a * c.forward) * scale, k);
    vz = lerp(vz, (-a * c.strafe - b * c.forward) * scale, k);
    const pos = cam.position,
      { min, max, blocks } = room;
    let x = pos.x + vx * dt,
      z = pos.z + vz * dt;
    for (const [cx, cz, r] of blocks) {
      const dx = x - cx,
        dz = z - cz,
        d2 = dx * dx + dz * dz;
      if (d2 >= r * r) continue;
      const f = r / Math.sqrt(Math.max(0.00001, d2));
      x = cx + dx * f;
      z = cz + dz * f;
    }
    x = clamp(x, min[0], max[0]);
    z = clamp(z, min[1], max[1]);
    const step = Math.hypot(x - pos.x, z - pos.z);
    phase += step * 3.2;
    pos.set(
      x,
      height +
        (state.motion
          ? 0.018 * Math.min(1, step / (dt * 3)) * Math.sin(phase)
          : 0),
      z,
    );
  }
  function cross(dt) {
    progress = state.motion
      ? clamp(progress + dt * (leaving ? -1.06 : 0.73), 0, 1)
      : leaving
        ? 0
        : 1;
    const alpha =
      smootherstep(progress, 0.07, 0.43) *
      (1 - smootherstep(progress, 0.54, 0.87));
    door.hidden = alpha <= 0;
    if (alpha > 0) {
      door.style.opacity = String(alpha);
      door.firstElementChild.style.transform =
        "scale(" + (0.1 + Math.pow(progress, 2) * 5.1) + ")";
    }
  }
  // Start linking programs on approach. Stage the four texture uploads across
  // separate frames. A cancelled entry can dispose immediately, without timers.
  function prepare(gl) {
    if (!room || leaving || !state.motion) return;
    if (uploaded === -1) {
      gl.compile(room.scene, cam);
      uploaded = 0;
    } else if (uploaded < room.maps.length)
      gl.initTexture(room.maps[uploaded++]);
  }
  function exterior(camera, site, dt) {
    if (!room) return;
    cross(dt);
    if (!state.motion && !leaving) progress = 0.5;
    if (progress === 0 && leaving) {
      clear();
      departed();
      return;
    }
    const f = clamp(progress / 0.5, 0, 1);
    camera.position.lerp(site.at, f * f * 0.88);
    camera.fov += f * f * 11;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function enter() {
    deck.hidden = false;
    cockpit.classList.add("walking");
    $("returnLabel").textContent = "Exit room";
    arrived(id);
    if (demo) use(0);
  }
  function renderInside(gl, dt, time, w, h) {
    const ratio = w / h;
    if (cam.aspect !== ratio || !cam.userData.sized) {
      cam.userData.sized = true;
      cam.aspect = ratio;
      cam.fov = clamp(63 + (1.18 - ratio) * 35, 63, 92);
      cam.updateProjectionMatrix();
    }
    let open = false;
    if (progress < 1 || leaving) {
      cross(dt);
      const step = clamp((progress - 0.5) * 2, 0, 1);
      if (leaving) {
        const f = smootherstep(1 - step, 0, 1);
        cam.position.lerpVectors(route.from, toward.set(0, height, 7.2), f);
        cam.quaternion.slerpQuaternions(route.q, route.finish, f);
      } else {
        cam.position.set(0, height, startZ + 2.3 * (1 - step) ** 3);
        if (progress === 1) enter();
      }
    } else if (route) {
      route.t = state.motion ? Math.min(1, route.t + dt / 0.64) : 1;
      const k = smootherstep(route.t, 0, 1);
      cam.position.lerpVectors(route.from, route.to, k);
      cam.quaternion.slerpQuaternions(route.q, route.finish, k);
      open = route.t === 1;
    } else drive(dt);
    cam.updateMatrixWorld();
    if (free()) {
      const next = choose();
      if (next !== aim) {
        aim = next;
        buttons.forEach((el, i) => el.classList.toggle("target", aim === i));
        deck.classList.toggle("inSight", aim >= 0);
      }
      screenTime -= dt;
      if (screenTime <= 0) {
        screenTime = 0.085;
        const x = cam.position.x.toFixed(2),
          z = cam.position.z.toFixed(2);
        if (deck.dataset.x !== x) deck.dataset.x = x;
        if (deck.dataset.z !== z) deck.dataset.z = z;
      }
    }
    room.update(time, route?.i ?? (hover >= 0 ? hover : aim));
    gl.render(room.scene, cam);
    if (open) finishUse();
  }
  function leave() {
    if (!room || leaving) return;
    stopInput();
    if (progress === 0) {
      clear();
      departed();
      return;
    }
    leaving = true;
    route = {
      from: cam.position.clone(),
      q: cam.quaternion.clone(),
      finish: new Quaternion(),
    };
    deck.hidden = true;
    cockpit.classList.remove("walking");
    focus();
    paint();
  }
  return {
    prime,
    prepare,
    clear,
    brake,
    leave,
    exterior,
    renderInside,
    use,
    look: toLook,
    hit,
    get inside() {
      return progress >= 0.5;
    },
    get free() {
      return free();
    },
    get pending() {
      return !!room;
    },
    hover(i) {
      hover = i;
    },
    reset() {
      if (free()) stand();
    },
  };
}
