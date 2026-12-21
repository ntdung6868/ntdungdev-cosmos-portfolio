// All sound is synthesized locally. Only the audio button can create a context.
export function soundscape(button) {
  let context, score, suspendTimer;
  let enabled = false;
  let position = 0,
    currentJourney;
  let generation = 0;
  const Audio = window.AudioContext || window.webkitAudioContext;
  button.setAttribute("aria-pressed", "false");
  if (!Audio) button.disabled = true;

  function sync() {
    const revision = ++generation;
    clearTimeout(suspendTimer);
    button.setAttribute("aria-pressed", String(enabled));
    if (!context) return;
    const t = context.currentTime;
    const master = score.master;
    if (document.hidden) {
      master.setValueAtTime(0, t);
      context.suspend().catch(() => {});
    } else if (enabled) {
      // Resume within the gesture, even if the user has previously muted audio.
      context
        .resume()
        .then(() => {
          if (revision !== generation) return;
          score.move(position, 0, true, context.currentTime, currentJourney);
          master.setTargetAtTime(0.35, context.currentTime, 0.2);
        })
        .catch(() => {
          if (revision === generation) {
            enabled = false;
            sync();
          }
        });
    } else {
      master.setTargetAtTime(0, t, 0.038);
      suspendTimer = setTimeout(() => {
        if (revision === generation) context.suspend().catch(() => {});
      }, 270);
    }
  }

  button.addEventListener("click", () => {
    if (!context) {
      try {
        context = new Audio();
        score = createScore(context);
      } catch {
        context?.close().catch(() => {});
        context = null;
        button.disabled = true;
        return;
      }
    }
    enabled = !enabled;
    sync();
  });
  document.addEventListener("visibilitychange", sync);

  return {
    tick(progress, velocity = 0, journey) {
      currentJourney = journey;
      position = progress;
      if (enabled && !document.hidden)
        score.move(position, velocity, false, context.currentTime, journey);
    },
    select(index) {
      if (enabled && !document.hidden) score.chime(index);
    },
  };
}

export function createScore(ctx) {
  function gain(destination, amount = 0) {
    const node = ctx.createGain();
    node.gain.value = amount;
    node.connect(destination);
    return node;
  }
  function pan(destination, amount) {
    if (!ctx.createStereoPanner) return destination;
    const node = ctx.createStereoPanner();
    node.pan.value = amount;
    node.connect(destination);
    return node;
  }
  function tone(destination, hz, level, wave) {
    const voice = ctx.createOscillator();
    if (wave) voice.setPeriodicWave(wave);
    voice.frequency.value = hz;
    voice.connect(gain(destination, level));
    voice.start();
    return voice;
  }

  const master = gain(ctx.destination);
  const stage = gain(master, 1);
  // Two quiet, differently timed reflections give the notes a stereo tail.
  for (const side of [-1, 1]) {
    const delay = ctx.createDelay(0.5);
    delay.delayTime.value = side < 0 ? 0.263 : 0.379;
    const soft = ctx.createBiquadFilter();
    soft.frequency.value = 1550;
    stage.connect(delay);
    delay.connect(soft);
    soft.connect(gain(delay, 0.31));
    soft.connect(gain(pan(master, side * 0.8), 0.17));
  }

  const warm = ctx.createPeriodicWave(
    new Float32Array(6),
    new Float32Array([0, 1, 0.23, 0.095, 0.035, 0.012]),
  );
  const orbit = gain(stage);
  const breath = gain(orbit, 0.8);
  tone(breath.gain, 0.097, 0.14);
  // An open fifth and a slowly beating octave. Add the major third on arrival.
  tone(breath, 73.416, 0.12, warm);
  tone(pan(breath, -0.31), 110, 0.075, warm);
  tone(pan(breath, 0.42), 146.832, 0.055, warm);
  tone(pan(breath, -0.4), 146.997, 0.045);
  const contact = gain(stage);
  tone(pan(contact, -0.2), 329.63, 0.045, warm);
  tone(pan(contact, 0.24), 331.21, 0.026);
  const arrival = gain(stage);
  tone(pan(arrival, -0.38), 185, 0.064, warm);
  tone(pan(arrival, 0.43), 220, 0.043, warm);
  tone(pan(arrival, 0.09), 293.66, 0.027);

  // A filtered stereo air rush. Its pitch follows the position in either direction.
  const air = gain(stage);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 0.8;
  filter.connect(air);
  const noise = ctx.createBufferSource();
  noise.buffer = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
  for (let i = 0; i < 2; i++) {
    const channel = noise.buffer.getChannelData(i);
    for (let j = 0; j < channel.length; j++) channel[j] = Math.random() * 2 - 1;
  }
  noise.loop = true;
  noise.connect(filter);
  noise.start();
  const rumble = gain(stage);
  const sweep = tone(rumble, 110, 0.11, warm);
  // A different pair of intervals for each landing. Glide into the second
  // voicing as the player activates the structure in the scene.
  const beds = [
    [110, 164.81],
    [146.83, 220],
    [130.81, 196],
    [164.81, 246.94],
    [98, 146.83],
    [123.47, 185],
  ];
  const surface = gain(stage);
  const base = tone(pan(surface, -0.34), 110, 0.094, warm);
  const fifth = tone(pan(surface, 0.42), 164.81, 0.071, warm);
  const high = tone(pan(surface, -0.06), 330, 0.033);
  const notes = [293.66, 369.99, 440];
  let lastNote = -1;
  let lastUpdate = -1;
  let previousPosition, previousSpeed, previousFlight;
  return {
    master: master.gain,
    move(p, velocity, force = false, t = ctx.currentTime, journey) {
      const f = journey?.value ?? 0;
      const active = journey?.action ?? 0;
      const thrust = journey?.speed ?? 0;
      const flight = journey
        ? [
            journey.id,
            f,
            journey.paused,
            Math.round(active * 1000),
            Math.round(thrust * 100),
          ].join("/")
        : "";
      // Audio time keeps envelopes independent of the display refresh rate.
      const speed = Math.min(1, Math.abs(velocity) * 6);
      if (
        !force &&
        (t - lastUpdate < 0.025 ||
          (p === previousPosition &&
            speed === previousSpeed &&
            flight === previousFlight))
      )
        return;
      lastUpdate = t;
      previousPosition = p;
      previousFlight = flight;
      previousSpeed = speed;
      const rise = (a, b, value = p) => {
        const x = Math.min(1, Math.max(0, (value - a) / (b - a)));
        return x * x * (3 - 2 * x);
      };
      const wire = rise(0.38, 0.57) * (1 - rise(0.57, 0.65));
      const tunnel = rise(0.54, 0.635) * (1 - rise(0.66, 0.755));
      const reveal = rise(0.697, 0.8) * (1 - rise(0.05, 0.38, f));
      const wind =
        rise(0.055, 0.42, f) *
        (1 - rise(0.5, 0.87, f)) *
        (journey?.paused ? 0.12 : 1);
      const land = rise(0.5, 0.87, f);
      const [root, top] = beds[journey?.id ?? 0];
      surface.gain.setTargetAtTime(land * (0.9 + active * 0.3), t, 0.13);
      base.frequency.setTargetAtTime(root, t, 0.05);
      fifth.frequency.setTargetAtTime(top * (1 + active * 0.125), t, 0.12);
      high.frequency.setTargetAtTime(2 * top + 0.24, t, 0.05);

      orbit.gain.setTargetAtTime(0.86 - tunnel * 0.51 - 0.52 * land, t, 0.09);
      contact.gain.setTargetAtTime(wire, t, 0.055);
      air.gain.setTargetAtTime(
        0.013 +
          thrust * 0.29 +
          wind * 0.57 +
          land * 0.022 +
          tunnel * (0.095 + 0.36 * speed),
        t,
        0.048,
      );
      filter.frequency.setTargetAtTime(
        230 + 1160 * rise(0.535, 0.7) + wind * 980 - 960 * land + thrust * 490,
        t,
        0.046,
      );
      rumble.gain.setTargetAtTime(
        tunnel * (0.21 + speed * 0.72) + wind * 0.94 + thrust * 0.69,
        t,
        0.065,
      );
      sweep.frequency.setTargetAtTime(
        110 - 55 * rise(0.56, 0.72) + wind * (54 - 112 * f) + thrust * 42,
        t,
        0.067,
      );
      arrival.gain.setTargetAtTime(reveal, t, 0.17);
    },
    chime(index, t = ctx.currentTime) {
      if (!notes[index] || t - lastNote < 0.09) return;
      lastNote = t;
      const bell = gain(pan(stage, (index - 1) * 0.39));
      bell.gain.setValueAtTime(0, t);
      bell.gain.linearRampToValueAtTime(0.107, t + 0.034);
      bell.gain.exponentialRampToValueAtTime(0.0001, t + 1.61);
      tone(bell, notes[index], 1, warm).stop(t + 1.62);
      tone(bell, notes[index] * 2.007, 0.155).stop(t + 1.62);
    },
  };
}
