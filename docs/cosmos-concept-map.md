# Cosmos Concept Map

## North Star

Tri Dung Nguyen's portfolio is a stylized cinematic personal solar system: deep navy void, cyan/magenta neon data streams, short galaxy zoom intro, and a small spaceship/reticle cursor. The 3D layer is expressive, but all core content must remain available through SSR routes and the 2D classic mode.

## Design Approval Gate Before 3D Code

Before implementation of the React Three Fiber scene begins, approve:

1. Mood board with 3 references:
   - Bruno Simon style reference for playful 3D interaction.
   - Interstellar-style nebula color reference, interpreted in a stylized way.
   - Cyberpunk/data-stream UI reference for subtle AI-tooling accents.
2. Color palette and typography:
   - Void: `#020617`, `#050816`, `#0B1026`
   - Cyan: `#26F3FF`
   - Magenta: `#FF3DF2`
   - Warm identity gold: `#F6D76B`
   - Soft green: `#A7F3D0`
3. Planet style sheet:
   - Identity core / sun
   - Primary section planets
   - Personal project planets/stations
   - Contribution asteroid belt

## Solar System Layout

Coordinate convention:

- `x`: left/right across the screen
- `y`: vertical height
- `z`: depth from the identity core
- Personal projects orbit near the projects hub and identity core.
- Contributions are intentionally placed in a farther asteroid belt to avoid overstating authorship.

```text
                                   [Contact Beacon]
                                      (0, 2.35, -8.3)

                [CLIProxyAPI]                                  [9router]
             contribution asteroid                         contribution asteroid
              (-15.2, .9, -9.1)                              (14.5, .2, -8.2)


       [Experience Ringed Planet]                         [Blog Comet Field]
            (-7.3, 1.1, -2.4)                               (6.1, -.45, -5.4)


                           [Tri Dung Identity Core / Sun]
                                      (0, 0, 0)

          [About Planet]                                  [Skills Cluster]
          (-4.2, .45, 3.1)                                (4.7, .9, 2.4)


                               [Projects Station]
                                  (0, -.1, 7.1)

        [Claude Switcher]    [codex-cli-switcher]    [TeleCloud]    [AI Chatbot WP]
          (-6.6, .8, 6.1)     (-2.8, .25, 8.9)     (3.5, -.2, 9.4)   (7, .35, 5.2)

                    [InteractiveGlobe]       [Social Comment Scraper]       [Expense Tracker]
                    (-5.1, -.45, 10.8)          (.2, 1.05, 12.2)             (8.4, -.65, .2)
```

## Mermaid Scene Graph

```mermaid
graph TD
  Universe["Cosmos Universe"]
  Background["Parallax Stars + Nebula"]
  Core["Identity Core / Sun"]
  Sections["Primary Section Orbit"]
  Personal["Personal Projects: close orbit"]
  Contributions["Open Source Contributions: outer asteroid belt"]

  Universe --> Background
  Universe --> Core
  Core --> Sections
  Core --> Personal
  Core --> Contributions

  Sections --> About["About Planet"]
  Sections --> Skills["Skills Star Cluster"]
  Sections --> ProjectsHub["Projects Space Station"]
  Sections --> Experience["Experience Ringed Planet"]
  Sections --> Blog["Blog Comet Field"]
  Sections --> Contact["Contact Beacon"]

  Personal --> Codex["codex-cli-switcher"]
  Personal --> Claude["claude-account-switcher"]
  Personal --> TeleCloud["TeleCloud"]
  Personal --> Chatbot["AI Chatbot Plugin for WordPress"]
  Personal --> Expense["Quản lý chi tiêu"]
  Personal --> Globe["InteractiveGlobe"]
  Personal --> Scraper["Web Social Comment Scraper"]

  Contributions --> Router["9router"]
  Contributions --> Proxy["CLIProxyAPI"]
```

## Camera Tour Path

Default first-visit intro:

```text
Distant galaxy
  -> nebula parallax
  -> identity core reveal
  -> about
  -> skills
  -> projects hub
  -> codex-cli-switcher
  -> TeleCloud
  -> experience
  -> blog
  -> contact
```

Rules:

- First visit starts with a short intro, maximum 4 seconds.
- Show `Skip intro` and `Press any key to skip` during the intro.
- Subsequent visits skip the intro using a localStorage flag.
- Deep links skip the intro and fly directly to the target planet/station.
- `/projects` focuses the projects station.
- `/projects/[slug]` focuses the matching project object.
- Contribution objects show an authorship note in the overlay: "Contribution / active fork work".

## Route To Focus Behavior

| Route | Initial Focus |
|---|---|
| `/` | Identity core |
| `/about` | About planet |
| `/skills` | Skills star cluster |
| `/projects` | Projects station |
| `/projects/codex-cli-switcher` | codex-cli-switcher station |
| `/projects/claude-account-switcher` | claude-account-switcher station |
| `/projects/telecloud` | TeleCloud planet |
| `/projects/ai-chatbot-plugin-for-wordpress` | AI Chatbot WordPress planet |
| `/projects/quan-ly-chi-tieu` | Expense Tracker planet |
| `/projects/interactiveglobe` | InteractiveGlobe easter egg planet |
| `/projects/web-social-comment-scraper` | Social Comment Scraper station |
| `/projects/9router` | Outer contribution asteroid |
| `/projects/cliproxyapi` | Outer contribution asteroid |
| `/experience` | Experience ringed planet |
| `/blog` | Blog comet field |
| `/blog/[slug]` | Blog comet field, overlay opens article preview/link |
| `/contact` | Contact beacon |

## Interaction Notes

- Desktop controls: mouse look, wheel/pinch zoom where appropriate, WASD movement, click or keyboard select.
- Mobile controls: touch orbit/free-fly controls, gyroscope only when available and explicitly permitted.
- Cursor: small spaceship/reticle, with normal pointer fallback.
- Accessibility: 2D classic mode is complete, installable as the offline PWA shell, and available when WebGL2 is missing.
- Animation ownership: use `framer-motion` for HTML overlays and route transitions; use React Three Fiber `useFrame` for camera, orbit, stars, hover states, and tour interpolation.
- GSAP is intentionally excluded from v1.
- Locale behavior: default EN/VN from browser locale, expose a visible language toggle, and persist the choice in a `portfolio_locale` cookie.
