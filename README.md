# Inside the Signal

Tri Dung Nguyen’s interactive portfolio at [www.ntdungdev.id.vn](https://www.ntdungdev.id.vn/). Six project worlds contain eighteen walkable rooms. Each has a working local simulation, project notes and technical details. The simulations use sample data and run in the browser.

## Run locally

```sh
npm ci
npm run dev
```

Open [the homepage](http://localhost:3000/), [the map](http://localhost:3000/?map) or [Memory Bloom](http://localhost:3000/?planet=5&room=2&quality=eco). Use `npm run eclipse` to refresh the generated assets after changing the viewer, then reload. Restart the development server after adding asset paths.

## Explore

- Scroll to follow the satellite or select **Planets**. **Work**, **About** and **Get in touch** also work without flying.
- Click a planet and choose **Free flight**. Drag to look, use WASD to move, E/Q to climb or descend and Shift to boost. Use the stick and altitude controls on a touchscreen.
- Click a building or a beacon. In the room, walk with WASD or the stick. Drag to turn. Click a screen or choose **Project**, **Try demo** or **Specs**. F interacts, R resets the view and Esc steps back.
- `?planet=1&room=1&demo` opens the first demo. Planet and room numbers start at 1. `?quality=eco` forces the lighter mode. Shorter transitions follow the operating system's reduced motion preference.

## Source and deployment

The standalone Three.js entry point is `docs/research-3d/studio/eclipse.js`. The HTML, CSS, satellite mesh, WebP textures, stills, CV and notices are under `docs/research-3d/eclipse/`. The viewer uses the project registry in `lib/projects.ts`. Update profile and project notes in `studio/panels.js`, site descriptions in `studio/landmarks.js`, and sample interactions in `studio/console-demo.js` under the research directory.

`npm run build` runs `scripts/build-eclipse.mjs` before Next.js. It bundles the viewer and copies a fixed list of assets into the generated `public/eclipse/` directory. Next.js rewrites the root and viewer asset requests there. The existing CV, articles, logs and API routes stay available. Vercel builds the production branch `main` through the GitHub integration.

## Checks

```sh
npm test
npm run build
npm start
```

For the browser checks, install Chrome and playwright-core, then run these in a second terminal with the production server running.

```sh
URL=http://localhost:3000/ node docs/research-3d/studio/test-startup.cjs
URL=http://localhost:3000/ node docs/research-3d/studio/test-eclipse.cjs
URL=http://localhost:3000/ node docs/research-3d/studio/test-pilot.cjs
```

## Credits

Earth surface and clouds are derived from [Blue Marble](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/) and night lights from [Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/), NASA Earth Observatory. See the font licenses under `docs/research-3d/fonts/` and the [Three.js and Meshoptimizer notices](docs/research-3d/eclipse/NOTICE.txt).
