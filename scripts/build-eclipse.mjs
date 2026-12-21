import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The viewer and its CSS use document-relative URLs. Next also imports this
// manifest to serve those exact URLs at / without shadowing other app routes.
const posters = ["orbit", "signal", "transit", "gravity"].flatMap((name) => [
  name + ".jpg",
  "portrait-" + name + ".jpg",
]);
const textures = ["clouds", "ocean", "night"].flatMap((name) => [
  name + ".webp",
  name + "-eco.webp",
]);
const fonts = [
  "archivo-latin-standard-normal.woff2",
  "archivo-OFL.txt",
  "ibm-plex-mono-latin-400-normal.woff2",
  "ibm-plex-mono-OFL.txt",
  "michroma-latin-400-normal.woff2",
  "michroma-OFL.txt",
].map((name) => "fonts/" + name);
const assets = [
  "style.css",
  "landing.css",
  "pilot.css",
  "profile.css",
  "interior.css",
  "console-demo.css",
  "relay-lite.webp",
  "relay-eco.webp",
  "fibre.webp",
  "portrait-fibre.webp",
  "limb.webp",
  "portrait-limb.webp",
  "orbit-start.webp",
  "desktop-orbit-start.webp",
  "tablet-orbit-start.webp",
  "portrait-orbit-start.webp",
  "gravity-start.webp",
  "portrait-gravity-start.webp",
  "lighting-128.bin",
  "lighting-256.bin",
  "relay.glb",
  "track.json",
  "Tri-Dung-Nguyen-CV.pdf",
  "NOTICE.txt",
  ...posters,
  ...textures,
  ...fonts,
];
export const eclipsePaths = ["player.js", ...assets];

const script = fileURLToPath(import.meta.url);
const root = resolve(dirname(script), "..");
const source = join(root, "docs/research-3d");
const output = join(root, "public/eclipse");

// lib/projects.ts is shared with the original case-study routes. Their private
// product deployments are not part of the offline demos in this viewer.
const localDemos = {
  name: "eclipse-local-demos",
  setup(builder) {
    builder.onLoad(
      { filter: /[/\\]lib[/\\]projects\.ts$/ },
      async ({ path }) => {
        const projectData = await readFile(path, "utf8");
        return {
          loader: "ts",
          contents: projectData.replace(
            /\bdemo:\s*["']https?:\/\/[^"'\n]+["']\s*,?/g,
            "",
          ),
        };
      },
    );
  },
};

async function buildEclipse() {
  const { build } = await import("esbuild");
  // Studio may contain separate Blender tooling. Always use the app's pinned
  // Three.js package, including its GLTF loader and bundled Meshopt decoder.
  // Position and aim are smooth Blender curves. Use the same 81 samples in
  // both players. The original quaternions are replaced by lookAt + roll.
  const cameraTrack = {
    name: "camera-track",
    setup(builder) {
      builder.onLoad(
        { filter: /[\\/]eclipse[\\/]track\.json$/ },
        async ({ path }) => {
          const frames = JSON.parse(await readFile(path, "utf8"));
          const step =
            (frames.length - 1) % 80 === 0 ? (frames.length - 1) / 80 : 1;
          const keys = frames
            .filter((_, i) => i % step === 0)
            .map((row) =>
              row.map((v, i) => (i >= 3 && i <= 6 ? 0 : +v.toFixed(5))),
            );
          return { loader: "json", contents: JSON.stringify(keys) };
        },
      );
    },
  };
  const options = {
    absWorkingDir: root,
    alias: { three: "three" },
    bundle: true,
    minify: true,
    target: "es2022",
    format: "esm",
    legalComments: "inline",
    plugins: [localDemos, cameraTrack],
    write: false,
  };
  // The shell must not wait for a shared module request to handle the first
  // scroll. Keep its dynamic import external and hashed for CDN invalidation.
  const engine = await build({
    ...options,
    entryPoints: ["docs/research-3d/studio/engine.js"],
    entryNames: "chunks/[name]-[hash]",
    outdir: output,
  });
  const enginePath =
    "/eclipse/" + engine.outputFiles[0].path.slice(output.length + 1);
  const player = await build({
    ...options,
    entryPoints: ["docs/research-3d/studio/eclipse.js"],
    outfile: join(output, "player.js"),
    define: { ENGINE_URL: JSON.stringify(enginePath) },
    plugins: [
      ...options.plugins,
      {
        name: "defer-engine",
        setup(builder) {
          builder.onResolve({ filter: /^\.\/engine\.js$/ }, () => ({
            path: enginePath,
            external: true,
          }));
        },
      },
    ],
  });
  const files = [...engine.outputFiles, ...player.outputFiles];

  await rm(output, { recursive: true, force: true });
  await mkdir(join(output, "fonts"), { recursive: true });
  await mkdir(join(output, "chunks"), { recursive: true });
  await Promise.all(
    assets.map((name) => {
      const from = name.startsWith("fonts/") ? source : join(source, "eclipse");
      return copyFile(join(from, name), join(output, name));
    }),
  );
  await Promise.all(files.map((file) => writeFile(file.path, file.contents)));
  // Keep the entry and styles in the first response. The profile and controls
  // remain usable while the separate WebGL module is still downloading.
  const viewer = join(source, "eclipse");
  const styles = await Promise.all(
    assets
      .filter((name) => name.endsWith(".css"))
      .map((name) => readFile(join(viewer, name), "utf8")),
  );
  let css = styles.join("\n");
  for (const name of ["relay-lite", "limb", "portrait-limb"]) {
    const file = name + "-tiny.webp";
    const data = await readFile(join(viewer, file));
    css = css.replace(
      "url(" + file + ")",
      "url(data:image/webp;base64," + data.toString("base64") + ")",
    );
  }
  const entry = player.outputFiles[0];
  const html = (await readFile(join(viewer, "index.html"), "utf8"))
    .replace(/<link rel="stylesheet" href="[^"]+\.css" \/>/g, "")
    .replace("</head>", () => "<style>" + css + "</style></head>")
    .replace(
      '<script src="./player.js"></script>',
      () =>
        '<script type="module">' +
        entry.text.replaceAll("</script", "<\\/script") +
        "</script>",
    );
  await writeFile(join(output, "index.html"), html);
  console.log(`Eclipse: built player.js and copied ${assets.length + 1} files`);
}

if (process.argv[1] && resolve(process.argv[1]) === script) {
  await buildEclipse();
}
