// Browser integration check against the local build or an optional URL.
const { chromium } = require("playwright-core");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");
const url =
  process.env.URL ||
  pathToFileURL(path.join(__dirname, "../eclipse/index.html")).href;
const errors = [];
const open = async (browser, viewport, mobile = false) => {
  const p = await browser.newPage({
    viewport,
    isMobile: mobile,
    hasTouch: mobile,
  });
  p.setDefaultTimeout(16000);
  p.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text().slice(0, 290));
  });
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
};
async function ready(p) {
  await p.waitForSelector("#cockpit");
  await p.waitForFunction(
    () =>
      document.querySelectorAll("#beacons:not([hidden]) .beacon:not([hidden])")
        .length === 3,
  );
}
// Each landmark initializes its own scenario. Match the final result so a
// loading label, a stale screen or a wrong selection cannot pass this check.
const outcomes = [
  [/→ Native/, /Switch blocked/, /→ 9Router/],
  [/Codex · A handled/, /Gemini CLI · A skipped/, /Claude Code · A handled/],
  [/using Signal Lab/, /using Orbit Studio/, /Restored 3 conversations/],
  [/Aurora served Codex/, /Cursor connected/, /Orion served Copilot/],
  [/guide · Installation/, /guide · Site knowledge/, /guide · Streaming/],
  [/Complete · 7 matching rows/, /1 retry/, /CSV preview · 7 matching rows/],
];
async function inRoom(p) {
  await p.waitForSelector("#roomDeck");
  await p.waitForSelector('#roomDeck [data-screen="0"]');
  assert.equal(await p.locator("#terminal[open]").count(), 0);
}
async function demo(p, id, site, touch = false) {
  const activate = (selector) => (touch ? p.tap(selector) : p.click(selector));
  await inRoom(p);
  await activate('#roomDeck [data-screen="0"]');
  await p.waitForSelector("#terminal[open]");
  const result = p.locator("#terminal [data-demo-result]");
  const original = await result.innerText();
  await activate("#terminal [data-demo-action]");
  await result.filter({ hasText: outcomes[id][site] }).waitFor();
  assert.notEqual(await result.innerText(), original);
}
async function leaveRoom(p, touch = false) {
  if (touch) await p.tap("#toMap");
  else await p.click("#toMap");
  await p.waitForSelector("#roomDeck", { state: "hidden" });
  await p.waitForSelector("#homeFlight");
  if (touch) await p.tap("#homeFlight");
  else await p.click("#homeFlight");
  await ready(p);
}
async function checkDoors(p) {
  const unique = new Set();
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto(url + "?map");
  await p.waitForSelector('body[data-ready="true"]');
  for (let id = 0; id < 6; id++) {
    const world = p.locator("#worlds button").nth(id);
    await world.focus();
    await p.keyboard.press("Enter");
    await p.waitForSelector("#landscape.arrived");
    await p.click("#launch");
    await ready(p);
    const names = await p.locator(".beacon").allTextContents();
    for (let i = 0; i < 3; i++) {
      const b = p.locator(".beacon").nth(i);
      await b.click();
      await demo(p, id, i);
      await p.click('[data-page="1"]');
      await p.waitForSelector("#siteTitle");
      assert.ok((await p.textContent("#siteName")).includes(names[i]));
      const title = (await p.textContent("#siteTitle")).trim();
      assert.ok(title);
      unique.add(title);
      assert.equal(await p.textContent("#collected"), i + 1 + " / 3");
      await p.click('[data-page="2"]');
      await p.waitForSelector("#siteStack");
      assert.ok((await p.textContent("#siteStack")).trim());
      assert.ok((await p.textContent("#siteRole")).trim());
      if (i === 1) {
        await p.click('[data-page="1"]');
        await p.click("#fullProject");
        await p.waitForSelector("#panel[open]");
        assert.equal(
          await p.getAttribute("#panel [data-planet]", "data-planet"),
          String(id),
        );
        await p.click("#close");
        await p.waitForSelector("#panel", { state: "hidden" });
      }
      if (i !== 1 || (await p.isVisible("#terminal[open]")))
        await p.click("#closeSite");
      await p.waitForSelector("#terminal", { state: "hidden" });
      await inRoom(p);
      await leaveRoom(p);
    }
    console.log(id + 1, names.join(", "));
    await p.keyboard.press("Escape");
    await p.waitForSelector("#launch");
    await p.click("#toMap");
    await p.waitForSelector("#landscape", { state: "hidden" });
  }
  assert.equal(unique.size, 18);
}
async function keys(p) {
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await p.goto(url + "?planet=5");
  await p.waitForSelector("#landscape.arrived");
  await p.keyboard.down("w");
  await p.waitForSelector("#cockpit");
  await p.waitForFunction(
    () => Number(document.querySelector("#spd").textContent) > 3,
  );
  await p.keyboard.down("Shift");
  await p.waitForFunction(
    () => Number(document.querySelector("#spd").textContent) > 9,
  );
  await p.keyboard.up("Shift");
  await p.keyboard.up("w");
  const start = Number(await p.innerText("#alt"));
  await p.keyboard.down("e");
  await p.waitForFunction(
    (alt) => Number(document.querySelector("#alt").textContent) > alt + 1,
    start,
  );
  await p.keyboard.up("e");
  await p.keyboard.press("r");
  await ready(p);
  const bearing = await p.innerText("#degrees");
  const crosshair = await p.locator(".beacon").first().boundingBox();
  await p.mouse.move(crosshair.x + 22, crosshair.y + 22);
  await p.mouse.down();
  await p.mouse.move(355, 286, { steps: 8 });
  await p.mouse.up();
  await p.waitForFunction(
    (old) => document.querySelector("#degrees").textContent !== old,
    bearing,
  );
  await p.waitForTimeout(200);
  assert.equal(await p.isVisible("#roomDeck"), false);
  await p.keyboard.press("r");
  await ready(p);
  // A direct canvas click outside the beacon's 44px hitbox must also open the tree.
  const b = await p.locator(".beacon").first().boundingBox();
  await p.mouse.click(b.x + 22, b.y - 18);
  await inRoom(p);
  await p.waitForSelector("#roomDeck[data-z][data-x]");
  const origin = await p
    .locator("#roomDeck")
    .evaluate(({ dataset }) => [+dataset.x, +dataset.z]);
  await p.keyboard.down("w");
  await p.waitForFunction(([x, z]) => {
    const pose = document.querySelector("#roomDeck").dataset;
    return Math.hypot(pose.x - x, pose.z - z) > 0.15;
  }, origin);
  await p.keyboard.up("w");
  await p.keyboard.press("f");
  await p.waitForSelector("#terminal[open]");
  await p.click('[data-page="1"]');
  assert.match(await p.textContent("#siteName"), /Echo Tree/);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#terminal", { state: "hidden" });
  await inRoom(p);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#roomDeck", { state: "hidden" });
  await p.click("#homeFlight");
  await ready(p);
  await p.keyboard.press("2");
  await demo(p, 4, 1);
  await p.click('[data-page="1"]');
  assert.match(await p.textContent("#siteName"), /Memory Bloom/);
  await p.click("#closeSite");
  await leaveRoom(p);
  await p.click("#flightSound");
  assert.equal(await p.getAttribute("#sound", "aria-pressed"), "true");
  await p.click("#flightSound");
  await p.click("#controlsToggle");
  await p.click("#pilotPower");
  assert.equal(await p.getAttribute("#skill", "aria-pressed"), "true");
  await p.click("#sitesToggle");
  await p.locator("#siteIndex button").nth(2).click();
  await inRoom(p);
  assert.equal(await p.textContent("#collected"), "3 / 3");
  await p.keyboard.press("Escape");
  await p.waitForSelector("#roomDeck", { state: "hidden" });
  await p.waitForSelector("#homeFlight");
  await p.keyboard.press("Escape");
  await p.waitForSelector("#launch");
  await p.click("#toMap");
  await p.waitForSelector("#landscape", { state: "hidden" });
  console.log(
    "Continuous landing, movement, boost, altitude, drag, direct 3D hit, walking, F, Escape, menus, return OK",
  );
}
async function touch(p) {
  await p.goto(url + "?planet=2&fly");
  await ready(p);
  const rect = await p.locator("#stick").boundingBox();
  assert.ok(rect);
  await p.mouse.move(rect.x + rect.width * 0.5, rect.y + rect.height * 0.12);
  await p.mouse.down();
  await p.waitForFunction(
    () => Number(document.querySelector("#spd").textContent) > 1,
  );
  await p.mouse.up();
  await p.tap("#homeFlight");
  await ready(p);
  await p.locator(".beacon").nth(2).tap();
  await demo(p, 1, 2, true);
  await p.tap('[data-page="1"]');
  assert.match(await p.textContent("#siteName"), /Prism Vault/);
  await p.tap("#closeSite");
  await inRoom(p);
  await leaveRoom(p, true);
  await p.tap("#toMap");
  await p.waitForSelector("#launch");
  await p.tap("#launch");
  await ready(p);
  await p.tap("#sitesToggle");
  await p.locator("#siteIndex button").first().tap();
  await inRoom(p);
  await p.tap('[data-screen="1"]');
  await p.waitForSelector("#terminal[open]");
  await p.tap('[data-page="1"]');
  assert.match(await p.textContent("#siteName"), /Frost Gate/);
  console.log("Phone layout, joystick, tap, demo, reset and site list OK");
}
(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await open(b, { width: 1440, height: 900 });
    await checkDoors(p);
    await keys(p);
    await p.close();
    const phone = await open(b, { width: 390, height: 844 }, true);
    await touch(phone);
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e, errors.slice(0, 3));
  process.exitCode = 1;
});
