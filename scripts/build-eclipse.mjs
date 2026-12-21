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
  "orbit-start.webp",
  "desktop-orbit-start.webp",
  "tablet-orbit-start.webp",
  "portrait-orbit-start.webp",
  "gravity-start.webp",
  "portrait-gravity-start.webp",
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
  const result = await build({
    absWorkingDir: root,
    entryPoints: { player: "docs/research-3d/studio/eclipse.js" },
    outdir: output,
    splitting: true,
    chunkNames: "chunks/[name]-[hash]",
    publicPath: "/eclipse",
    alias: { three: "three" },
    bundle: true,
    minify: true,
    target: "es2022",
    format: "esm",
    legalComments: "inline",
    plugins: [localDemos],
    write: false,
  });

  await rm(output, { recursive: true, force: true });
  await mkdir(join(output, "fonts"), { recursive: true });
  await mkdir(join(output, "chunks"), { recursive: true });
  await Promise.all(
    assets.map((name) => {
      const from = name.startsWith("fonts/") ? source : join(source, "eclipse");
      return copyFile(join(from, name), join(output, name));
    }),
  );
  await Promise.all(
    result.outputFiles.map((file) => writeFile(file.path, file.contents)),
  );
  // Keep the entry and styles in the first response. The profile and controls
  // remain usable while the separate WebGL module is still downloading.
  const viewer = join(source, "eclipse");
  const styles = await Promise.all(
    assets
      .filter((name) => name.endsWith(".css"))
      .map((name) => readFile(join(viewer, name), "utf8")),
  );
  const shared = result.outputFiles.find((file) =>
    file.path.includes("/chunks/chunk-"),
  );
  const entry = result.outputFiles.find(
    (file) => file.path === join(output, "player.js"),
  );
  const html = (await readFile(join(viewer, "index.html"), "utf8"))
    .replace(/<link rel="stylesheet" href="[^"]+\.css" \/>/g, "")
    .replace("</head>", () => "<style>" + styles.join("\n") + "</style></head>")
    .replace(
      '<meta charset="utf-8" />',
      () =>
        '<meta charset="utf-8" />' +
        (shared
          ? '<link rel="modulepreload" href="/eclipse/' +
            shared.path.slice(output.length + 1) +
            '" />'
          : ""),
    )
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
