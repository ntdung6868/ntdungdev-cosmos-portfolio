const $ = (id) => document.getElementById(id);
const markers = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const format = (n) => String(n).padStart(2, "0");
const put = (element, text) => {
  if (element.textContent !== text) element.textContent = text;
};
export function instruments(onVisit) {
  const dots = [];
  const radar = $("radar").getContext("2d"),
    tape = $("tape"),
    index = $("siteIndex"),
    layer = $("beacons");
  let pins = [],
    rows = [],
    accent,
    seen,
    oldTarget = -1;
  for (let i = -12; i <= 12; i++) {
    const el = document.createElement("b");
    el.style.left = i * 117 + "px";
    el.textContent = markers[(i + 16) % 8];
    tape.append(el);
  }
  function mount(sites, visited) {
    pins = [];
    rows = [];
    seen = visited;
    oldTarget = -1;
    layer.replaceChildren();
    index.replaceChildren();
    accent = $("landscape").style.getPropertyValue("--world");
    sites.forEach((site, id) => {
      const button = document.createElement("button"),
        row = document.createElement("button");
      button.type = row.type = "button";
      button.className = "beacon";
      button.setAttribute("aria-label", "Explore " + site.name);
      button.innerHTML = "<i><b></b></i><span></span>";
      button.querySelector("span").textContent = site.name;
      row.innerHTML =
        "<i>" + format(id + 1) + "</i><strong></strong><span></span>";
      row.querySelector("strong").textContent = site.name;
      button.onclick = row.onclick = () => onVisit(id);
      pins.push(button);
      rows.push(row);
      layer.append(button);
      index.append(row);
    });
    count();
  }
  function count() {
    put($("collected"), seen.size + " / " + pins.length);
    pins.forEach((b, i) => {
      b.classList.toggle("visited", seen.has(i));
      rows[i].classList.toggle("visited", seen.has(i));
      rows[i].lastChild.textContent = seen.has(i) ? "✓" : "→";
    });
  }
  function markersOn(nav, cam, w, h, flying, enabled, target) {
    layer.hidden = !enabled;
    if (!enabled) return;
    const occupied = [];
    nav.sites.forEach((site, i) => {
      const b = pins[i],
        xy = nav.screen(cam, site, w, h);
      b.hidden = !xy;
      if (!xy) return;
      const [x, y] = xy;
      const compact = w / h <= 1.1;
      if (
        x < 19 ||
        x > w - 19 ||
        y < Math.min(88, h * 0.15) ||
        y > h - 78 ||
        (!flying && (compact ? y > h * 0.635 : x < w * 0.376)) ||
        occupied.some(([u, v]) => Math.hypot(u - x, v - y) < 37)
      ) {
        b.hidden = true;
        return;
      }
      occupied.push(xy);
      b.style.transform =
        "translate3d(" +
        Math.round(x - 22) +
        "px," +
        Math.round(y - 22) +
        "px,0)";
      b.classList.toggle(
        "aimed",
        target === i && Math.hypot(x - w / 2, y - h / 2) < 40,
      );
      const labelX = Math.min(w - 70, Math.max(70, x)) - x;
      b.querySelector("span").style.translate = Math.round(labelX) + "px 0";
      b.classList.toggle(
        "tagged",
        flying &&
          w > 790 &&
          nav.vel.length() < 1 &&
          !nav.gliding &&
          x > 90 &&
          x < w - 90 &&
          Math.abs(x - w / 2) > 70,
      );
    });
  }
  $("radar").onclick = (e) => {
    const r = $("radar").getBoundingClientRect(),
      x = ((e.clientX - r.left) * 156) / r.width - 78,
      y = ((e.clientY - r.top) * 156) / r.height - 78;
    let best = 16,
      site = -1;
    dots.forEach(([u, v], i) => {
      const d = Math.hypot(u - x, v - y);
      if (d < best) {
        best = d;
        site = i;
      }
    });
    if (site !== -1) onVisit(site);
  };
  function radarView(nav, theta) {
    const ctx = radar,
      pos = nav.p.pos;
    ctx.setTransform(2, 0, 0, 2, 156, 156);
    ctx.clearRect(-78, -78, 156, 156);
    ctx.lineWidth = 0.8;
    function circle(x, y, r, stroke, fill) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    }
    circle(0, 0, 65, "#ffffff75", "#030d1c70");
    circle(0, 0, 43, "#ffffff3d");
    circle(0, 0, 22, "#ffffff32");
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 65, -2.2, -0.94);
    ctx.closePath();
    ctx.fillStyle = accent + "25";
    ctx.fill();
    ctx.save();
    ctx.rotate(-theta);
    ctx.strokeStyle = "#ffffff85";
    ctx.beginPath();
    for (let i = 0; i < 36; i++) {
      ctx.moveTo(0, -65);
      ctx.lineTo(0, i % 9 ? -62 : -58);
      ctx.rotate(Math.PI / 18);
    }
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "10px Mono";
    ctx.textAlign = "center";
    ctx.fillText("N", 0, -68);
    nav.sites.forEach(({ at }, i) => {
      const dx = at.x - pos.x,
        dz = at.z - pos.z,
        d = Math.hypot(dx, dz);
      const k = Math.min(56 / Math.max(0.01, d), 1.75);
      dots[i] = [
        k * (Math.cos(theta) * dx + Math.sin(theta) * dz),
        k * (-Math.sin(theta) * dx + Math.cos(theta) * dz),
      ];
      circle(k * dx, k * dz, 4, accent, seen.has(i) ? "#0a182c" : "#fff");
    });
    ctx.restore();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-5, 6);
    ctx.lineTo(0, 3);
    ctx.lineTo(5, 6);
    ctx.fill();
  }
  function hud(nav, cam, target, boosting, blocked) {
    const theta = nav.heading(),
      deg = (theta * 180) / Math.PI;
    tape.style.transform = "translateX(" + -deg * 2.6 + "px)";
    put(
      $("degrees"),
      String((Math.round(deg) + 360) % 360).padStart(3, "0") + "°",
    );
    put($("spd"), String(Math.round(nav.vel.length())).padStart(2, "0"));
    put($("alt"), String(Math.round(nav.p.pos.y)));
    const label = blocked
      ? "Flight boundary"
      : target >= 0
        ? nav.sites[target].name
        : boosting
          ? "Boost"
          : "";
    if (oldTarget !== label) {
      $("aimText").textContent = label;
      $("aimText").classList.toggle("locked", target >= 0 && !blocked);
      oldTarget = label;
    }
    $("cockpit").classList.toggle("aiming", target >= 0);
    $("cockpit").style.setProperty("--burn", Math.min(1, nav.boost));
    radarView(nav, theta);
  }
  return { mount, markersOn, hud, count };
}
