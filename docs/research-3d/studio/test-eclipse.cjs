const { chromium } = require("playwright-core");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const base =
  process.env.URL ||
  pathToFileURL(path.join(__dirname, "../eclipse/index.html")).href;
const log = [];
async function open(browser, width, height, settings = {}) {
  const p = await browser.newPage({ viewport: { width, height }, ...settings });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => log.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("favicon"))
      log.push(m.text().slice(0, 270));
  });
  await p.goto(base);
  await p.waitForSelector("body[data-ready]", { timeout: 20000 });
  return p;
}
const pos = (p, v) =>
  p.waitForFunction(
    (n) => Math.abs(+document.getElementById("seek").value - n) < 8,
    v,
  );
const at = async (p, v) => {
  await p.evaluate(
    (n) =>
      scrollTo(0, n * (document.documentElement.scrollHeight - innerHeight)),
    v,
  );
  await pos(p, v * 10000);
};
async function skip(p) {
  await p.click("#skipFlight");
  await p.waitForSelector("#landscape.arrived");
}
async function ascend(p, esc = false) {
  if (esc) await p.keyboard.press("Escape");
  else await p.click("#toMap");
  await p.click("#skipFlight");
  await p.waitForSelector("#landscape", { state: "hidden" });
}
async function run() {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await open(b, 1440, 900);
    assert.equal(await p.getAttribute("body", "data-ready"), "true");
    await p.click("#inspect");
    await p.waitForTimeout(850);
    await p.locator(".pin").first().click({ force: true });
    await p.click('[data-part="2"]');
    assert.equal(await p.innerText("#focusName"), "Solar array");
    await p.mouse.move(750, 470);
    await p.mouse.down();
    await p.mouse.move(870, 510, { steps: 7 });
    await p.mouse.up();
    await p.mouse.wheel(0, -70);
    await p.click('[data-part="3"]');
    await p.keyboard.press("Escape");
    await p.click("#clean");
    await p.click("#clean");
    await p.click("#sound");
    assert.equal(await p.getAttribute("#sound", "aria-pressed"), "true");
    await p.click("#sound");
    console.log("Inspector, drag, zoom, clean, sound toggle OK");
    await at(p, 0.15);
    await at(p, 0.455);
    for (const [n, t] of ["native", "cliproxy", "9router"].entries()) {
      await p.locator("#routes button").nth(n).click();
      assert.equal(await p.innerText("#route"), t);
    }
    await at(p, 0.66);
    await at(p, 1);
    await p.mouse.move(990, 440);
    await p.mouse.down();
    await p.mouse.move(895, 445, { steps: 6 });
    await p.mouse.up();
    assert.equal(await p.innerText("#ordinal"), "02 / 06");
    await p.click("#prev");
    await p.click("#sound");
    for (const i of [1, 2, 3, 4, 5, 0]) {
      await p.locator("#worlds button").nth(i).focus();
      await p.keyboard.press("Enter");
      await p.waitForSelector("#landscape");
      if (i === 1) {
        await p.click("#pauseFlight");
        const n = await p.innerText("#entryCount");
        await p.waitForTimeout(350);
        assert.equal(await p.innerText("#entryCount"), n);
        await p.click("#pauseFlight");
        await p.waitForSelector("#landscape.arrived");
        await p.mouse.move(936, 480);
        await p.mouse.down();
        await p.mouse.move(740, 600, { steps: 6 });
        await p.mouse.up();
        await p.click("#reframe");
        assert.equal(await p.isVisible("#moveGuide"), true);
        await p.keyboard.press("h");
        assert.equal(await p.isVisible("#skill"), false);
        await p.keyboard.press("h");
      } else await skip(p);
      assert.equal(
        await p.innerText("#projectName"),
        await p.textContent("#workName"),
      );
      assert.equal(await p.textContent("#ordinal"), "0" + (i + 1) + " / 06");
      await p.click("#skill");
      assert.equal(await p.getAttribute("#skill", "aria-pressed"), "true");
      await p.click("#case");
      await p.waitForSelector("dialog[open]");
      await p.click('dialog [data-planet="' + i + '"]');
      await p.waitForSelector("#landscape.arrived");
      console.log("Landed", i, await p.innerText("#projectName"));
      await ascend(p, i === 5);
    }
    await p.click("#nextWork");
    await p.click("#prev");
    await p.click("#details");
    await skip(p);
    await p.click("#adjacent");
    await p.waitForSelector('#landscape[data-phase="descent"]');
    await skip(p);
    assert.equal(await p.innerText("#projectName"), "CLIProxyAPI");
    await p.click("#redo");
    await p.waitForSelector('#landscape[data-phase="descent"]');
    await skip(p);
    assert.equal(await p.innerText("#projectName"), "CLIProxyAPI");
    await ascend(p);
    await p.click('nav [data-panel="work"]');
    assert.equal(await p.locator("dialog .row").count(), 6);
    await p.click('dialog [data-detail="3"]');
    assert.equal(await p.innerText("#panelTitle"), "9router");
    await p.click('dialog [data-planet="3"]');
    await skip(p);
    assert.equal(await p.innerText("#projectName"), "9router");
    await ascend(p);
    await p.click("header .contact");
    assert(await p.isVisible("#copy"));
    await p.keyboard.press("Escape");
    console.log(
      "All routes, six worlds, project panels, case navigation and contact OK",
    );
    await at(p, 0);
    for (const [width, height] of [
      [951, 985],
      [535, 707],
      [390, 844],
      [320, 568],
      [844, 390],
      [1280, 720],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(180);
      if (width === 390) {
        await p.click("#menu");
        await p.click('#panel[open] [data-panel="about"]');
        assert.equal(await p.innerText("#panelTitle"), "About me");
        await p.click("#close");
      }
      for (const v of [0, 0.455, 1]) {
        await p.evaluate((value) => {
          const range = document.getElementById("seek");
          range.value = value;
          range.dispatchEvent(new Event("input"));
        }, v * 10000);
        await pos(p, v * 10000);
        await p.waitForTimeout(90);
        const outside = await p.evaluate(() =>
          [...document.querySelectorAll("button,a")]
            .filter((x) => {
              if (
                x.closest("[inert]") ||
                !x.checkVisibility({ visibilityProperty: true })
              )
                return false;
              const r = x.getBoundingClientRect();
              return (
                r.left < -2 ||
                r.right > innerWidth + 2 ||
                r.bottom > innerHeight + 2 ||
                r.top < -2
              );
            })
            .map((x) => x.id || x.innerText),
        );
        assert.deepEqual(
          outside,
          [],
          "Controls beyond viewport at " +
            width +
            "×" +
            height +
            " step " +
            v +
            ": " +
            outside,
        );
      }
    }
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.click(".logo");
    await pos(p, 0);
    await p.click("#intro .primary");
    await pos(p, 4550);
    await p.click("#enter");
    await pos(p, 10000);
    await p.click("#details");
    await p.waitForSelector("#landscape.arrived");
    await p.click("#toMap");
    await p.waitForSelector("#landscape", { state: "hidden" });
    console.log("Responsive checks and reduced motion OK");
    await p.close();
  } finally {
    await b.close();
  }
  assert.deepEqual(log, []);
}
run().catch((e) => {
  console.error(e, log.slice(0, 3));
  process.exit(1);
});
