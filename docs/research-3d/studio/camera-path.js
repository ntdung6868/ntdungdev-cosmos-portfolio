import track from "../eclipse/track.json";

const mix = (a, b, t) => a + (b - a) * t;
export function smooth(v, a, b) {
  const f = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return f * f * (3 - 2 * f);
}

// Both renderers use Blender's position, point of interest and lens shift.
// Ease out of the nearly still first keys on input, rejoin the original
// timing before the signal panel. Never start a new clock at WebGL handoff.
export function orbitPose(state, ratio) {
  const { p, px, py, time, motion, look } = state;
  const lead = 0.042 * (1 - Math.exp(-45 * p)) * (1 - smooth(p, 0.06, 0.265));
  const t = Math.min(1, (p + lead) / 0.431) * (1 - look);
  const k = t * (track.length - 1),
    i = Math.min(track.length - 2, Math.floor(k));
  const at = (n) => mix(track[i][n], track[i + 1][n], k - i);
  const close = smooth(t, 0.21, 0.95),
    mid = Math.sin(t * Math.PI);
  const compact = ratio <= 1.1;
  const scale = compact
    ? mix(0.77, 0.687, close) * Math.max(1, ratio / 0.99)
    : Math.min(1.74, Math.max(1, ratio / 1.86));
  const slide = smooth(p, 0.508, 0.602),
    drift = (1 - slide) * (1 - look);
  const idle = motion ? Math.sin(time * 0.39) * 0.012 : 0;
  const yaw = (px * 0.055 + idle) * drift,
    pitch = (py * 0.036 + idle * 0.6) * drift;
  const target = [at(9), at(10), at(11)];
  const dx = (at(0) - target[0]) * scale,
    dy = (at(1) - target[1]) * scale,
    dz = (at(2) - target[2]) * scale;
  const z = dz * Math.cos(yaw) - dx * Math.sin(yaw);
  const heading = [
    dx * Math.cos(yaw) + dz * Math.sin(yaw),
    dy * Math.cos(pitch) - z * Math.sin(pitch),
    z * Math.cos(pitch) + dy * Math.sin(pitch),
  ];
  const roll =
    -(
      6.7 +
      5 * Math.sin(smooth(t, 0, 1) * Math.PI) -
      3.5 * smooth(t, 0.21, 0.93)
    ) *
    (Math.PI / 180);
  let x = compact ? mix(0.59, 0.524, close) - 0.055 * mid : at(7);
  let y = compact
    ? (ratio < 0.63 ? 0.651 : 0.644) + 0.048 * close - 0.152 * mid
    : at(8);
  // Push through the selected connector towards the fibre.
  if (slide > 0) {
    const aim = smooth(p, 0.508, 0.552);
    const socket = [0.38, -0.076 + 0.154 * (1 - state.route), 0.923];
    const length = Math.hypot(...heading);
    for (let j = 0; j < 3; j++) {
      target[j] = mix(target[j], socket[j], aim);
      heading[j] =
        mix(heading[j], j === 2 ? length : 0, aim) * Math.pow(0.0076, slide);
    }
    x = mix(x, 0.5, aim);
    y = mix(y, 0.5, aim);
  }
  return {
    t,
    close,
    slide,
    target,
    heading,
    x: x + (0.007 * px + 0.44 * idle) * drift,
    y: y + (0.005 * py + 0.37 * idle) * drift,
    roll: (roll * (1 - look) + idle * 0.34) * (1 - slide) + slide * 0.52,
  };
}
