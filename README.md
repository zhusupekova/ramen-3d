# Sezim’s Ramen

Interactive 3D ramen shop with camera controls, exploration and a playable arcade game.

[Live demo](https://zhusupekova.github.io/Sezim-s-ramen/) · [Portfolio](https://zhusupekova.github.io/) · [Browser test](tests/preview.test.mjs)

![Sezim’s Ramen desktop preview](docs/preview.jpg)

## Walkthrough

Explore a ramen shop by rotating the camera or selecting a station from the dock. Switch between English and Russian or open the arcade.

## Code guide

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

The browser test starts a local preview of the production build and checks a user interaction in Chrome. Install Google Chrome before running it.

```sh
npm run lint
npm run build
npm test
```

The same steps run in [GitHub Actions](.github/workflows/verify.yml).
