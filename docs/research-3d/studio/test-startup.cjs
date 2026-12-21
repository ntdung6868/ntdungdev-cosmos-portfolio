// URL must point at the production build with a split WebGL engine.
// Each run starts in an isolated browser context without cache or service workers.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const url = process.env.URL || "http://localhost:3000/";
const engine = /\/engine-[^/?]+\.js(?:\?.*)?$/;

// Sample the composited satellite and Earth, including every child of #space.
// Mask the sibling UI only for the screenshot. Title erasure, shade and the
// progress indicator must never be mistaken for movement of the camera.
async function frame(page, mobile) {
  const { width, height } = await page.locator("#space").boundingBox();
  const crop = mobile ? [0.09, 0.53, 0.84, 0.29] : [0.49, 0.17, 0.5, 0.61];
  const [x, y, w, h] = crop.map((v, i) =>
    Math.round(v * (i % 2 ? height : width)),
  );
  const shot = await page.screenshot({
    clip: { x, y, width: w, height: h },
    style:
      "#stage > :not(#space), #stage::before, #stage::after { visibility:hidden !important }",
  });
  const pixels = await sharp(shot).resize(320).greyscale().raw().toBuffer();
  assert.ok(
    pixels.some((v) => v > 120),
    "No lit satellite or Earth on screen",
  );
  return { pixels, progress: Number(await page.inputValue("#seek")) / 10000 };
}

// Percent of samples that move by more than 10 luma levels. Ignore small
// compression, antialiasing and compositing differences.
function difference(a, b) {
  assert.equal(a.pixels.length, b.pixels.length);
  let n = 0;
  for (let i = 0; i < a.pixels.length; i++)
    if (Math.abs(a.pixels[i] - b.pixels[i]) > 10) n++;
  return +((100 * n) / a.pixels.length).toFixed(2);
}

async function gesture(page, cdp, mobile, delta) {
  const startY = await page.evaluate(() => scrollY);
  if (!mobile) await page.mouse.wheel(0, delta);
  else {
    // The contact slows to a stop before lifting so inertial scrolling doesn't
    // carry the phone past the satellite. Allow for Chrome's initial touch slop.
    const start = delta > 0 ? 635 : 245;
    const send = (type, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          y === undefined ? [] : [{ x: 194, y: Math.round(y), id: 1 }],
      });
    await send("touchStart", start);
    for (let i = 1; i <= 10; i++) {
      const reach = 1 - (1 - i / 10) ** 2;
      await send("touchMove", start - (delta + Math.sign(delta) * 15) * reach);
      await page.waitForTimeout(18);
    }
    await page.waitForTimeout(140);
    await send("touchEnd");
  }
  await page.waitForFunction(
    ({ startY, delta }) => {
      const distance = document.documentElement.scrollHeight - innerHeight;
      const value = document.querySelector("#seek").valueAsNumber / 10000;
      return (
        (delta > 0 ? scrollY > startY + delta * 0.75 : value === 0) &&
        Math.abs(scrollY / distance - value) < 0.00015
      );
    },
    { startY, delta },
  );
}

async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
    serviceWorkers: "block",
    reducedMotion: "no-preference",
  });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (mobile) {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "deviceMemory", { get: () => 3 });
      Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 4 });
    });
  }
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()]);
  });
  let release;
  const held = new Promise((resolve) => (release = resolve));
  // On a slow phone even the full-detail textures may arrive late. The
  // inline geometry and tiny atlas must work with those requests held too.
  if (mobile)
    await page.route(
      /\/(?:relay-(?:lite|eco)|(?:portrait-)?limb)\.webp$/,
      async (route) => {
        await held;
        await route.continue();
      },
    );
  await page.route(engine, async (route) => {
    await held;
    await route.continue();
  });
  try {
    const [request] = await Promise.all([
      page.waitForRequest(engine),
      page.goto(url, { waitUntil: "domcontentloaded" }),
    ]);
    await page.waitForSelector('body[data-ui="ready"]');
    await page.waitForSelector(
      mobile ? "#approach .relay-face" : "#approach.detailed",
    );
    assert.equal(await page.getAttribute("body", "data-ready"), null);
    assert.equal(await page.textContent("#status"), "");
    assert.ok(await page.isVisible("#intro h1"));

    const snapshot = () => frame(page, mobile);
    const scroll = (delta) => gesture(page, cdp, mobile, delta);
    const origin = await snapshot();
    await scroll(106);
    const first = await snapshot();
    await scroll(164);
    const second = await snapshot();
    await scroll(-330);
    const back = await snapshot();
    await scroll(270);
    const before = await snapshot();
    assert.equal(await page.getAttribute("body", "data-ready"), null);
    const firstMove = difference(origin, first);
    const secondMove = difference(first, second);
    const total = difference(origin, second);
    const undo = difference(origin, back);
    const repeat = difference(second, before);
    const device = mobile ? "Mobile touch" : "Desktop wheel";
    console.log(
      device,
      new URL(request.url()).pathname,
      "p",
      [origin, first, second, back, before].map((f) => f.progress),
      "changed pixels (%)",
      { firstMove, secondMove, total, undo, repeat },
    );

    // Keep the existing check for unrelated navigation while WebGL is blocked.
    if (mobile) await page.tap("#menu");
    await page.click((mobile ? "#panel" : "nav") + ' [data-panel="about"]');
    await page.waitForSelector("#panel [download]");
    await page.click("#close");
    await page.waitForSelector("#panel", { state: "hidden" });
    release();
    await page.waitForSelector("body[data-ready=true] #viewport.present");
    await page.waitForFunction(
      () =>
        +getComputedStyle(document.querySelector("#viewport")).opacity > 0.99,
    );
    await page.waitForSelector("#approach", { state: "hidden" });
    if (mobile)
      assert.equal(await page.getAttribute("body", "data-quality"), "eco");
    const live = await snapshot();
    // The preview and the WebGL renderer can differ in shading and detail.
    // Compare the initial live pose to a fresh replay in that same renderer.
    // A reset of the camera alone must fail even if #seek never changes.
    await scroll(-330);
    const home = await snapshot();
    await scroll(270);
    const replay = await snapshot();
    const afterMove = difference(live, home);
    const afterReplay = difference(live, replay);
    console.log(device, "WebGL p", live.progress, "changed pixels (%)", {
      handoff: difference(before, live),
      afterMove,
      afterReplay,
    });
    assert.deepEqual(errors, []);
    assert.ok(
      first.progress > 0 &&
        second.progress > first.progress &&
        back.progress === 0,
    );
    assert.ok(
      Math.abs(second.progress - before.progress) < 0.003,
      "Scroll replay diverged",
    );
    assert.ok(
      Math.abs(live.progress - before.progress) < 0.001,
      "3D reset an early scroll",
    );
    assert.ok(afterMove > 1, "WebGL scene did not reverse");
    assert.ok(
      afterReplay < afterMove * 0.85,
      "WebGL handoff showed a different pose from a live replay",
    );
    assert.ok(
      firstMove > 0.5 && secondMove > 1 && total > 2,
      device + " did not move the satellite before the engine loaded",
    );
    assert.ok(
      undo < total * 0.45,
      "Reverse scroll did not return to the opening view",
    );
    assert.ok(
      repeat < total * 0.55,
      "Repeated scroll did not restore the earlier camera",
    );
  } finally {
    release();
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const failures = [];
    for (const mobile of [false, true]) {
      try {
        await check(browser, mobile);
      } catch (e) {
        failures.push(e);
      }
    }
    if (failures.length)
      throw new AggregateError(failures, "Startup regression");
    console.log("Early wheel, touch, reverse, navigation and 3D handoff OK");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
