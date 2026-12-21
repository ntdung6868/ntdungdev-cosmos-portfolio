// Offline only. Rebuild the fixed CubeUV lighting after edits to environment()
// or a Three.js upgrade. Requires Chrome, playwright-core and esbuild.
const fs = require("node:fs");
const path = require("node:path");
const { gzipSync } = require("node:zlib");
const { buildSync } = require("esbuild");
const { chromium } = require("playwright-core");

async function bake() {
  const { outputFiles } = buildSync({
    stdin: {
      contents: `
    import * as T from 'three';
    import {environment} from './sky.js';
    const gl = new T.WebGLRenderer();
    window.capture = width => {
      const texture = environment(gl,width);
      const target = texture.renderTarget;
      const {width:w,height:h} = target;
      const pixels = new Uint16Array(w*h*4);
      gl.readRenderTargetPixels(target,0,0,w,h,pixels);
      if(!pixels.some(v=>v>0)) throw Error("Empty lighting capture");
      const bytes = new Uint8Array(pixels.buffer);
      const parts=[];
      for(let i=0;i<bytes.length;i+=8192)parts.push(String.fromCharCode(...bytes.subarray(i,i+8192)));
      target.dispose();
      return [w,h,btoa(parts.join(""))];
    };`,
      resolveDir: __dirname,
    },
    alias: { three: "three" },
    bundle: true,
    write: false,
    format: "iife",
  });
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: outputFiles[0].text });
    for (const n of [128, 256]) {
      const [width, height, bytes] = await page.evaluate(
        (n) => window.capture(n),
        n,
      );
      const data = gzipSync(Buffer.from(bytes, "base64"), { level: 9 });
      fs.writeFileSync(
        path.join(__dirname, "../eclipse/lighting-" + n + ".bin"),
        data,
      );
      console.log(n, width, height, data.length);
    }
  } finally {
    await browser.close();
  }
}
bake().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
