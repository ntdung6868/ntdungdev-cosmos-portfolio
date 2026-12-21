import {
  Vector3,
  Quaternion,
  Matrix4,
  Euler,
  MathUtils,
  Raycaster,
  Sphere,
} from "three";

const { clamp, lerp, radToDeg } = MathUtils;
const point = (a) => new Vector3(...a),
  up = new Vector3(0, 1, 0);
const ease = (x) => x * x * x * (10 + x * (-15 + 6 * x));
const direction = (pos, target) =>
  new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(pos, target, up));
const smooth = (dt, rate) => 1 - Math.exp(-rate * dt);
const pose = (pos, rotation, fov, sx = 0, sy = 0) => ({
  pos,
  rotation,
  fov,
  sx,
  sy,
});
const copy = (p) => pose(p.pos.clone(), p.rotation.clone(), p.fov, p.sx, p.sy);

// The landing camera uses an off-axis projection to make room for the title.
// Preserve both offsets when taking the controls, then damp them back to centre.
export function navigator3D(plan) {
  const min = point(plan.min),
    max = point(plan.max);
  const sites = plan.sites.map((site) => {
    const at = point(site.at);
    return {
      ...site,
      at,
      view: point(site.view),
      hit: new Sphere(at, site.radius),
    };
  });
  const vel = new Vector3(),
    move = new Vector3(),
    ahead = new Vector3(),
    side = new Vector3(),
    euler = new Euler(0, 0, 0, "YXZ");
  const projected = new Vector3(),
    caster = new Raycaster(),
    intersection = new Vector3();
  const p = pose(new Vector3(), new Quaternion(), 58);
  let yaw = 0,
    pitch = 0,
    yawAim = 0,
    pitchAim = 0,
    bank = 0,
    route = null,
    lens = 0,
    dolly = 0;
  let ratio = 1,
    baseFov = 58;
  function read(cam) {
    return pose(
      cam.position.clone(),
      cam.quaternion.clone(),
      cam.fov,
      cam.projectionMatrix.elements[8],
      cam.projectionMatrix.elements[9],
    );
  }
  function align() {
    euler.setFromQuaternion(p.rotation, "YXZ");
    yaw = yawAim = euler.y;
    pitch = pitchAim = euler.x;
    bank = euler.z;
  }
  function capture(cam) {
    Object.assign(p, read(cam));
    ratio = cam.aspect;
    home();
    vel.setScalar(0);
    dolly = lens = 0;
    route = null;
    align();
  }
  function home() {
    const pos = point(plan.start),
      look = point(plan.look);
    // Preserve enough horizontal field of view for the lateral sites on phones.
    const z = clamp(0.77 / ratio, 1, 1.53);
    pos.sub(look).multiplyScalar(z).add(look).clamp(min, max);
    const spread = Math.max(
      ...sites.map(
        ({ at }) => Math.abs(at.x - pos.x) / Math.max(1, pos.z - at.z),
      ),
    );
    baseFov = clamp(
      Math.max(
        58 + (0.95 - ratio) * 41,
        2 * radToDeg(Math.atan(spread / (ratio * 0.755))),
      ),
      58,
      112,
    );
    return pose(pos, direction(pos, look), baseFov);
  }
  function destination(index) {
    const site = sites[index],
      portrait = ratio <= 1.1;
    const pos = site.view.clone();
    return pose(pos, direction(pos, site.at), portrait ? 67 : 55);
  }
  function glide(target, duration, animated) {
    const start = copy(p);
    vel.setScalar(0);
    dolly = lens = 0;
    const distance = p.pos.distanceTo(target.pos);
    const rise = Math.min(distance * 0.153, plan.speed * 0.91);
    // Move up and over a structure if a straight route to its front
    // passes through a solid. This also covers approaching it from behind.
    let arc = rise;
    const dx = target.pos.x - p.pos.x,
      dz = target.pos.z - p.pos.z;
    for (const [x, z, r, y0, y1] of plan.blocks) {
      const f = clamp(
        ((x - p.pos.x) * dx + (z - p.pos.z) * dz) /
          Math.max(0.001, dx * dx + dz * dz),
        0.03,
        0.97,
      );
      const ox = p.pos.x + dx * f - x,
        oz = p.pos.z + dz * f - z;
      if (ox * ox + oz * oz > r * r) continue;
      const mid = lerp(p.pos.y, target.pos.y, f),
        weight = 4 * f * (1 - f);
      if (mid + weight * arc > y1 || mid + weight * arc < y0) continue;
      arc = Math.min(
        max.y - Math.max(p.pos.y, target.pos.y),
        Math.max(arc, (y1 + 0.85 - mid) / weight),
      );
    }
    route = {
      start,
      elapsed: 0,
      duration: animated
        ? duration + Math.min(0.74, Math.max(0, arc - rise) * 0.062)
        : 0,
      rise: arc,
    };
  }
  function moveHome(animated) {
    glide(home(), 0.97, animated);
  }
  function inspect(index, animated) {
    const end = destination(index);
    glide(
      end,
      clamp(0.64 + end.pos.distanceTo(p.pos) / (plan.speed * 4.3), 0.88, 2.25),
      animated,
    );
  }
  function release() {
    if (route) {
      route = null;
      align();
    }
  }
  function look(x, y) {
    release();
    yawAim -= x;
    pitchAim = clamp(pitchAim - y, -1.48, 1.48);
  }
  function wheel(amount) {
    release();
    dolly = clamp(dolly + amount, -2.1, 2.1);
  }
  // Sweep the motion in short substeps. Keep the tangent component at a wall so
  // the pilot can slide past a pillar instead of getting stuck on a corner.
  function integrate(dt) {
    const steps = Math.max(1, Math.ceil((vel.length() * dt) / 0.22));
    for (let k = 0; k < steps; k++) {
      const oldY = p.pos.y;
      p.pos.addScaledVector(vel, dt / steps);
      for (const [x, z, r, y0, y1] of plan.blocks) {
        if (p.pos.y < y0 || p.pos.y > y1) continue;
        const dx = p.pos.x - x,
          dz = p.pos.z - z,
          dd = dx * dx + dz * dz;
        if (dd >= r * r) continue;
        if (oldY >= y1 || oldY <= y0) {
          p.pos.y = oldY >= y1 ? y1 + 0.002 : y0 - 0.002;
          vel.y = 0;
          continue;
        }
        const dist = Math.sqrt(dd) || 0.001,
          nx = dx / dist,
          nz = dz / dist;
        p.pos.x = x + nx * (r + 0.001);
        p.pos.z = z + nz * (r + 0.001);
        const inward = Math.min(0, nx * vel.x + nz * vel.z);
        vel.x -= nx * inward;
        vel.z -= nz * inward;
      }
      for (const axis of ["x", "y", "z"]) {
        if (p.pos[axis] < min[axis] || p.pos[axis] > max[axis]) {
          const edge = clamp(p.pos[axis], min[axis], max[axis]);
          const diff = p.pos[axis] - edge;
          p.pos[axis] =
            Math.abs(diff) > 0.45
              ? lerp(p.pos[axis], edge, smooth(dt / steps, 4))
              : edge;
          if (diff * vel[axis] > 0) vel[axis] = 0;
        }
      }
    }
  }
  function drive(dt, control, animated) {
    const { strafe, forward, lift, boost, turn, tilt } = control;
    yawAim -= turn * dt * 1.76;
    pitchAim = clamp(pitchAim - tilt * dt * 1.31, -1.48, 1.48);
    const blend = animated ? smooth(dt, 17) : 1;
    pitch = lerp(pitch, pitchAim, blend);
    yaw = lerp(yaw, yawAim, blend);
    bank = lerp(
      bank,
      animated
        ? clamp((yawAim - yaw) * 0.29 - strafe * 0.047, -0.102, 0.102)
        : 0,
      blend,
    );
    p.rotation.setFromEuler(euler.set(pitch, yaw, bank, "YXZ"));
    ahead.set(0, 0, -1).applyQuaternion(p.rotation);
    side.set(Math.cos(yaw), 0, -Math.sin(yaw));
    move
      .copy(ahead)
      .multiplyScalar(forward)
      .addScaledVector(side, strafe)
      .addScaledVector(up, lift)
      .clampLength(0, 1);
    move
      .multiplyScalar(boost ? 2.45 : 1)
      .addScaledVector(ahead, dolly)
      .multiplyScalar(plan.speed);
    dolly *= Math.exp(-dt * 7.6);
    vel.lerp(
      move,
      animated ? smooth(dt, move.lengthSq() > 0.001 ? 6.5 : 10) : 1,
    );
    if (vel.lengthSq() < 0.00001) vel.setScalar(0);
    if (vel.lengthSq() > 0) integrate(dt);
    const k = animated ? smooth(dt, 6) : 1;
    lens = lerp(
      lens,
      animated ? clamp(vel.length() / plan.speed - 1, 0, 1.4) : 0,
      k,
    );
    p.fov = lerp(p.fov, baseFov + lens * 6, k);
    p.sx = lerp(p.sx, 0, k);
    p.sy = lerp(p.sy, 0, k);
  }
  function tick(cam, dt, control, animated, reading, returning) {
    if (ratio !== cam.aspect) {
      ratio = cam.aspect;
      home();
    }
    if (route) {
      const a = route.start,
        b = returning
          ? read(cam)
          : reading !== null
            ? destination(reading)
            : home();
      route.elapsed += dt;
      const f =
        route.duration && animated
          ? ease(Math.min(1, route.elapsed / route.duration))
          : 1;
      p.pos.lerpVectors(a.pos, b.pos, f);
      p.pos.y += 4 * f * (1 - f) * route.rise;
      p.rotation.slerpQuaternions(a.rotation, b.rotation, f);
      p.fov = lerp(a.fov, b.fov, f);
      p.sx = lerp(a.sx, b.sx, f);
      p.sy = lerp(a.sy, b.sy, f);
      if (f === 1) {
        route = null;
        align();
      }
    } else if (reading !== null) {
      Object.assign(p, destination(reading));
    } else drive(dt, control, animated);
    cam.clearViewOffset();
    cam.position.copy(p.pos);
    cam.quaternion.copy(p.rotation);
    cam.fov = p.fov;
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] = p.sx;
    cam.projectionMatrix.elements[9] = p.sy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
    plan.sync?.();
  }
  function hit(cam, x, y) {
    caster.setFromCamera({ x, y }, cam);
    let id = -1,
      nearest = Infinity;
    for (let i = 0; i < sites.length; i++) {
      const site = sites[i];
      if (!caster.ray.intersectSphere(site.hit, intersection)) continue;
      const d = intersection.distanceTo(cam.position);
      if (d < nearest) {
        nearest = d;
        id = i;
      }
    }
    return id;
  }
  function screen(cam, site, w, h) {
    projected.copy(site.at).project(cam);
    if (projected.z <= -1 || projected.z >= 1) return null;
    return [(projected.x + 1) * 0.5 * w, (1 - projected.y) * 0.5 * h];
  }
  function heading() {
    ahead.set(0, 0, -1).applyQuaternion(p.rotation);
    return Math.atan2(ahead.x, -ahead.z);
  }
  return {
    p,
    sites,
    plan,
    vel,
    capture,
    inspect,
    moveHome,
    release,
    look,
    wheel,
    tick,
    hit,
    screen,
    heading,
    get gliding() {
      return !!route;
    },
    get boost() {
      return lens;
    },
    returnToBase(animated) {
      glide(pose(point(plan.start), p.rotation, 58), 1.06, animated);
    },
    brake() {
      vel.setScalar(0);
      dolly = 0;
    },
  };
}
