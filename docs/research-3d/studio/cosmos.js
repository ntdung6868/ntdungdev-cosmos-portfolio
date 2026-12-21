import * as T from "three";
import { globe } from "./aerobrake.js";
import { singularity } from "./singularity.js";

export async function cosmos(grain, pause) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.00002, 24);
  camera.position.z = 12;
  const hole = await singularity(grain, pause);
  await pause(0);
  scene.add(hole);
  const un = hole.material.uniforms;
  const buttons = [...document.querySelectorAll("#worlds button")];

  const colors = [0xff9649, 0x66d8ff, 0xbc93ff, 0xffc889, 0x63ebc4, 0xdb6265];
  const bodies = colors.map((color, k) => {
    const body = globe(grain, new T.Color(color).convertLinearToSRGB(), k);
    scene.add(body);
    if (k === 2 || k === 3) {
      const ring = new T.Mesh(
        new T.RingGeometry(1.2, 1.85, 96, 4),
        new T.ShaderMaterial({
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
          vertexShader: `varying vec2 local;void main(){local=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `varying vec2 local;void main(){float r=length(local);
       gl_FragColor=vec4(.95,.8,.69,(.49+.25*cos(r*64.))*(1.-smoothstep(1.63,1.85,r))*smoothstep(1.2,1.32,r));}`,
        }),
      );
      ring.rotation.order = "ZXY";
      ring.rotation.x = 1.26;
      ring.rotation.z = 0.38 - k * 0.29;
      body.add(ring);
    }
    return body;
  });
  let orbit = 0;
  const { lerp, smoothstep: s } = T.MathUtils;
  const look = new T.Vector3(),
    off = new T.Vector3(),
    sun = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    axis = new T.Vector3(1, 0, 0);
  const azimuths = [-0.32, 0.44, -0.62, 0.28, -0.45, 0.36];
  function update(t, time, w, h, px, py, index, tint, dt, animate, journey) {
    const entry = journey?.value || 0;
    let dif = ((index * Math.PI) / 3 - orbit) % (2 * Math.PI);
    dif = Math.atan2(Math.sin(dif), Math.cos(dif));
    if (!journey) orbit += dif * (animate ? 1 - Math.exp(-dt * 5.7) : 1);
    const ratio = w / h,
      small = ratio <= 1.1,
      narrow = ratio < 0.64;
    const cx = T.MathUtils.lerp(0.5, (small ? 0.5 : 0.683) + px * 0.012, t);
    const cy = T.MathUtils.lerp(
      0.5,
      (narrow ? (h < 650 ? 0.365 : 0.348) : small ? 0.355 : 0.517) - py * 0.012,
      t,
    );
    const size = small
      ? Math.min(0.158, 0.127 / ratio)
      : Math.min(0.103, 0.19 / ratio);
    const radius = size * Math.exp(2.24 * (1 - t));
    const focus = Math.max(1.2, 1.03 / ratio);
    camera.aspect = ratio;
    camera.fov =
      T.MathUtils.radToDeg(2 * Math.atan(0.5 / (focus * ratio))) +
      24 * s(entry, 0.145, 0.445);
    camera.position.set(0.5, 0.5 / ratio, focus);
    camera.rotation.set(0, 0, 0);
    camera.updateProjectionMatrix();
    un.uTime.value = time + t * 3;
    un.ratio.value = ratio;
    un.center.value.set(cx, cy);
    un.radius.value = radius;
    un.color.value.copy(tint);
    bodies.forEach((body, k) => {
      const theta =
        (k * Math.PI) / 3 -
        orbit -
        1.86 +
        0.08 * Math.sin(time * 0.209) +
        1.48 * (1 - t);
      const rx = (small ? 0.395 : 0.257) * (1 + 6.2 * (1 - t) ** 2);
      const ry =
        (small ? Math.min((h < 650 ? 0.345 : 0.38) * ratio, 0.212) : 0.289) *
        (1 + 6.2 * (1 - t) ** 2);
      const dx = Math.cos(theta) * rx,
        dy = Math.sin(theta) * ry + dx * ratio * 0.11;
      const u = cx + dx,
        v = cy + dy;
      const r =
        (small ? 0.037 : 0.024) *
        (0.99 - 0.21 * Math.sin(theta)) *
        (1.0 + T.MathUtils.smoothstep(-Math.sin(theta + 0.29), 0.8, 1) * 0.42) *
        (1 + (1 - t) * 1.8);
      body.position.set(u, v / ratio, 0);
      body.material.uniforms.entry.value = entry;
      body.visible = !journey || journey.id === k || entry < 0.212;
      body.scale.setScalar(r);
      body.material.uniforms.clock.value = time + k * 14;
      body.material.uniforms.lightVec.value
        .set(-dx, -dy / ratio, 0.049)
        .normalize();
      if (journey && entry > 0.002) return;
      const btn = buttons[k];
      const diameter = Math.max(42, w * r * 2 + 12);
      btn.style.width = btn.style.height = diameter + "px";
      btn.style.transform =
        "translate3d(" +
        (u * w - diameter / 2) +
        "px," +
        ((1 - v) * h - diameter / 2) +
        "px,0)";
    });
    if (journey) {
      const body = bodies[journey.id],
        r = body.scale.x;
      const approach = s(entry, 0, 0.55);
      const lock = s(entry, 0, 0.19);
      const angle = azimuths[journey.id] * s(entry, 0.08, 0.56);
      const elevation = 0.53 * s(entry, 0.18, 0.54);
      const d = r + (focus - r) * Math.pow((0.009 * r) / (focus - r), approach);
      look.set(0.5, 0.5 / ratio, 0).lerp(body.position, lock);
      off
        .set(0, 0, d)
        .applyAxisAngle(axis, -elevation)
        .applyAxisAngle(up, angle);
      camera.position.copy(look).add(off);
      camera.lookAt(look);
      const limb = Math.asin(r / d),
        halfFov = T.MathUtils.degToRad(camera.fov) * 0.5;
      camera.rotateX(
        s(entry, 0.145, 0.32) * Math.max(0, limb - halfFov * 0.47),
      );
      camera.rotateZ(Math.sin(entry * 12) * 0.19 * s(entry, 0.01, 0.19));
      const shade = body.material.uniforms.lightVec.value;
      sun.set(0.66, 0.63, 0.21).normalize().applyAxisAngle(up, angle);
      shade.lerp(sun, s(entry, 0, 0.26)).normalize();
      const parallax = s(entry, 0, 0.38);
      un.center.value.x -= (look.x - 0.5) * 0.68 + angle * 0.58;
      un.center.value.y -= (look.y * ratio - 0.5) * 0.68 + parallax * 0.43;
      un.radius.value *= 1 + parallax * 0.48;
    }
  }
  return { scene, camera, update, bodies };
}
