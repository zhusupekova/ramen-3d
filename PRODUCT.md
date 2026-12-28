# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Inferred from the user's brief and the existing portfolio content: visitors exploring Sezim's creative-development work in a browser on desktop or mobile.

## Product Purpose

Confirmed by the user's brief: present Sezim's portfolio as an interactive ramen shop where visitors can explore her projects, profile, articles, and creative experiments.

## Positioning

Inferred from the existing implementation: portfolio content and playful interactions live inside a navigable, real-time 3D ramen-shop scene rather than a conventional portfolio page.

## Operating Context

The site runs in a web browser. Visitors can switch between Russian and English, navigate the shop by camera controls or stations, and interact with portfolio and arcade content.

## Capabilities and Constraints

The existing app uses React, TypeScript, Vite, Tailwind CSS, and Three.js, with procedural scene assets, shaders, and audio. Preserve the interactive portfolio, the Sezim character preparing ramen, and the existing station behaviors. The user requests an interactive ramen-order experience. The repository has no ordering backend or payment flow; treat orders as an in-world demonstration, not a real purchase or fulfillment request.

## Brand Commitments

The existing name is Sezim's Ramen, with Russian and English UI. The user identifies the character preparing ramen as herself. Jesse Zhou's site is a visual and interaction reference, not a source for copied code, branding, or unique assets.

## Evidence on Hand

Portfolio data and localized copy: `src/data/portfolioData.ts`. The procedural ramen-shop scene, including the chef, bowl, steam, and interactive stations: `src/three/`. No external 3D asset library is required by the current implementation.

## Product Principles

- Keep portfolio information accessible through the interactive shop.
- Make the ramen-shop interactions tangible in the 3D scene.
- Preserve bilingual content and responsive browser access.
- Keep simulated ordering distinct from real commerce.
