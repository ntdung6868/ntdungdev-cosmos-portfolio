// Run with URL pointing to the production build. Hold back the entire WebGL
// bundle so a warm cache cannot hide a blocked UI or a lost early scroll.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const url = process.env.URL || "http://localhost:3000/";

async function check(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 900 },
    isMobile: mobile,
    hasTouch: mobile,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()]);
  });
  let release;
  const held = new Promise((resolve) => (release = resolve));
  await page.route("**/engine-*.js", async (route) => {
    await held;
    await route.continue();
  });
  try {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForSelector('body[data-ui="ready"]');
    assert.equal(await page.getAttribute("body", "data-ready"), null);
    assert.equal(await page.textContent("#status"), "");
    assert.ok(await page.isVisible("#intro h1"));
    assert.match(
      await page
        .locator("#space")
        .evaluate((el) => getComputedStyle(el).backgroundImage),
      /orbit-start\.webp/,
    );
    if (mobile) await page.tap("#menu");
    await page.click((mobile ? "#panel" : "nav") + ' [data-panel="about"]');
    await page.waitForSelector("#panel [download]");
    await page.click("#close");
    if (!mobile) {
      await page.mouse.wheel(0, 270);
      await page.waitForFunction(
        () => document.getElementById("seek").valueAsNumber > 200,
      );
    }
    release();
    await page.waitForSelector("body[data-ready=true] #viewport.present");
    if (!mobile) assert.ok(Number(await page.inputValue("#seek")) > 200);
    assert.deepEqual(errors, []);
    console.log(
      mobile ? "Mobile" : "Desktop",
      "early navigation and 3D handoff OK",
    );
  } finally {
    release();
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    await check(browser, false);
    await check(browser, true);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
