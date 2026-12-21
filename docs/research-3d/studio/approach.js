import { orbitPose, smooth } from "./camera-path.js";

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const add = (a, b, f = 1) => [
  a[0] + b[0] * f,
  a[1] + b[1] * f,
  a[2] + b[2] * f,
];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const d = Math.hypot(...a);
  return a.map((v) => v / d);
};
const Y = [0, 1, 0],
  Z = [0, 0, -1];
const axis = unit([-0.263, 0.932, -0.249]),
  base = [0, 1.22, 0];
const wing = [0, 0.981627, 0.190809],
  edge = [0, 0.190809, -0.981627];
const eye = [-0.68, 0.39, 0.65];

// Orthographic bakes of the original GLB. Atlas rect (px), surface centre,
// normal, up and size (metres). Back to front on the approach from port.
const surfaces = [
  [1, 894, 562, 126, [3.24, 0.04, 0], wing, edge, 4.56, 1.05],
  [494, 1, 254, 291, [-0.92, -0.075, 0], [-1, 0, 0], Y, 1.93, 2.2],
  [1, 1, 488, 504, [0, -0.075, 0.871], [0, 0, 1], Y, 2.12, 2.2],
  [752, 1, 268, 240, [0, 0.72, 0], Y, Z, 2.12, 1.9],
  [1, 764, 562, 126, [-3.24, 0.04, 0], wing, edge, 4.56, 1.05],
  [250, 514, 196, 172, [0, 1.08, 0], unit([-0.71, 0, 0.7]), Y, 1.34, 1.06],
  [494, 296, 464, 464, add(base, axis, 0.43), axis, Z, 3.76, 3.76],
  [
    569,
    768,
    118,
    244,
    add(base, axis, 0.916),
    unit(add(eye, axis, -dot(eye, axis))),
    axis,
    0.63,
    1.19,
  ],
  [1, 510, 240, 240, add(base, axis, 0.43), axis.map((v) => -v), Z, 3.76, 3.76],
];

function face(parent, [u, v, w, h, centre, n, up, width, height], density) {
  // Avoid allocating a 3x backing layer for every face on small screens.
  u *= density;
  v *= density;
  w *= density;
  h *= density;
  const el = document.createElement("div");
  el.className = "relay-face";
  el.style.cssText = `width:${w}px;height:${h}px;background-size:${1024 * density}px ${1024 * density}px;background-position:-${u}px -${v}px`;
  parent.append(el);
  const right = unit(cross(up, n)),
    vertical = cross(n, right);
  const origin = add(add(centre, right, -width / 2), vertical, height / 2);
  return {
    el,
    origin,
    dx: right.map((k) => (k * width) / w),
    dy: vertical.map((k) => (-k * height) / h),
    centre,
    n,
  };
}

// Project the actual 3D basis of each plane. Homogeneous w preserves the
// perspective along both solar wings. No canvas, context or per-pixel JS.
function project(faces, pose, w, h) {
  const { target, heading, x, y, roll } = pose;
  const eye = add(target, heading),
    N = unit(heading);
  const R = unit(cross(Y, N)),
    U = cross(N, R);
  const c = Math.cos(roll),
    s = Math.sin(roll),
    focal = (w * 42) / 36;
  const right = R.map((r, i) => focal * (r * c + U[i] * s) - N[i] * w * x);
  const down = U.map((u, i) => focal * (R[i] * s - u * c) - N[i] * h * y);
  const column = (v) => [dot(right, v), dot(down, v), 0, -dot(N, v)];
  for (const { el, origin, dx, dy, centre, n } of faces) {
    const hidden = dot(n, add(eye, centre, -1)) <= 0;
    if (el.hidden !== hidden) el.hidden = hidden;
    if (hidden) continue;
    const mat = [
      ...column(dx),
      ...column(dy),
      0,
      0,
      1,
      0,
      ...column(add(origin, eye, -1)),
    ];
    el.style.transform = "matrix3d(" + mat.join(",") + ")";
  }
}

export function approach(root) {
  const sky = root.querySelector(".limb");
  const sunrise = root.querySelector(".sunrise");
  const fibre = document.getElementById("fibre");
  const map = document.getElementById("mapPreview");
  let faces, width, height;
  function size() {
    width = root.parentElement.clientWidth;
    height = root.parentElement.clientHeight;
  }
  function draw(state) {
    const { p } = state;
    // A fast flick can reach the tunnel before the engine. Keep both
    // transitions reversible and only load these textures on approach.
    const tunnel = p >= 0.49 && p < 0.73;
    if (fibre.hidden === tunnel) fibre.hidden = !tunnel;
    const showMap = p >= 0.64;
    if (map.hidden === showMap) map.hidden = !showMap;
    if (!map.hidden) {
      const open = smooth(p, 0.69, 0.985);
      map.style.transform = "scale(" + (1 + 0.52 * (1 - open)) + ")";
    }
    if (!fibre.hidden) {
      const fly = smooth(p, 0.536, 0.73);
      fibre.style.transform =
        "scale(" + (1.04 + fly * 0.56) + ") rotate(" + -fly * 9 + "deg)";
      fibre.style.opacity = 1 - smooth(p, 0.685, 0.73);
    }
    if (p >= 0.59) {
      if (!root.hidden) root.hidden = true;
      return;
    }
    if (root.hidden) root.hidden = false;
    if (!faces) {
      const compact = width / height <= 1.1;
      const density = compact && devicePixelRatio >= 1.5 ? 0.5 : 1;
      faces = surfaces.map((spec) => face(root, spec, density));
      const atlas = new Image();
      atlas.src = compact ? "./relay-eco.webp" : "./relay-lite.webp";
      atlas
        .decode()
        .then(() => {
          root.style.setProperty("--atlas", "url(" + atlas.src + ")");
          root.classList.add("detailed");
        })
        .catch(() => {});
    }
    const ratio = width / height,
      compact = ratio <= 1.1;
    const pose = orbitPose(state, ratio);
    // Same horizon equation as orbit-sky.js in screen coordinates.
    const phase = smooth(0.9 * smooth(pose.t, 0, 1), 0, 0.78);
    const shear = (-(compact ? 0.2392 : 0.52) * phase) / ratio;
    const offset = (compact ? 0.135 : 0.23) * phase * height;
    sky.style.transform = `matrix(1,${shear},0,1,0,${offset})`;
    // The sun moves along the limb in the sky shader. Keep its disc
    // independent of the planet so only one highlight crosses the horizon.
    const sunX = 0.88 + 0.27 * phase,
      dx = sunX - 0.7;
    const sunY =
      (compact ? 0.3245 : 0.508) +
      dx *
        ((compact ? 0.18 : 0.43) -
          dx * (compact ? 0.078 : 0.204) -
          shear * ratio) -
      offset / height;
    sunrise.style.transform =
      "translate3d(" +
      sunX * width +
      "px," +
      (1 - sunY) * height +
      "px,0) translate(-50%,-50%)";
    project(faces, pose, width, height);
    root.style.opacity = 1 - smooth(p, 0.535, 0.585);
  }
  return {
    size,
    draw,
    hide() {
      root.hidden = fibre.hidden = map.hidden = true;
    },
  };
}
