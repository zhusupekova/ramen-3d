# Sezim’s Ramen

Interactive 3D ramen shop with camera controls, exploration and a playable arcade game.

[Live demo](https://zhusupekova.github.io/Sezim-s-ramen/) · [Portfolio](https://zhusupekova.github.io/) · [Browser test](tests/preview.test.mjs)

![Sezim’s Ramen desktop preview](docs/preview.jpg)

## Walkthrough

Choose **At the counter** for a close-up of the kitchen, then use **Full view** or Escape to return. Select a row directly on the 3D projects board or use the dock. The highlighted row and the details panel stay in sync. The pink arcade sign opens the game. On GPU-backed screens at least 768 CSS pixels wide, rain enables planar reflections in the overview. Smaller screens retain the baked highlights. Drag to orbit, pinch or scroll to zoom. The compass starts a guided tour. The camera saves the current 3D view as a PNG without the interface. Dragging the scene or using a station stops the tour.

| Shortcut | Action |
|---|---|
| 1–8 | Overview, projects, about, hologram, arcade, vending, articles, credits |
| Escape | Return to the overview |
| H / L / T | Toggle controls, language or tour |
| Left / Right / Space | Move and shoot in the arcade |

The website respects reduced motion. Portfolio content remains accessible via the dock when WebGL2 is unavailable.

![Sezim preparing ramen](docs/counter.jpg)

## Code guide

- [Procedural character, arm motion and noodle animation](src/three/sezim.ts)

- [Interactive scene and camera controls](src/components/RamenViewport.tsx)
- [Station navigation](src/components/BottomDock.tsx)
- [Arcade controls and gameplay](src/components/PlayableArcade.tsx)
- [Localized station content and credits](src/data/portfolioData.ts)

## Run locally

Use Node.js 22.13 or newer and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by the development server.

Use a WebGL-capable browser. The scene is rendered locally. No external 3D service is required.

## Verification

The browser test starts a local preview of the production build and checks navigation, language persistence, tour cancellation, arcade startup, mobile panel placement and fallback behavior in Chrome. Install Google Chrome before running it.

```sh
npm run lint
npm run build
npm test
```

The same steps run in [GitHub Actions](.github/workflows/verify.yml).
