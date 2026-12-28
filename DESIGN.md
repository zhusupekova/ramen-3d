---
name: Sezim's Ramen
description: A nocturnal ramen shop where a living 3D portfolio meets a hands-on bowl builder.
colors:
  ember: "#ed805c"
  night-ink: "#0b0d10"
  shop-black: "#090b0d"
  panel-black: "#111312f7"
  warm-ink: "#17100d"
  rice-paper: "#f3ead7"
  bronze-line: "#6b5742"
  quiet-copy: "#d3c7b4"
  broth-gold: "#d9ab79"
  focus-amber: "#ffd39e"
typography:
  display:
    fontFamily: "Arial Narrow, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(4rem, 9.4vw, 6rem)"
    fontWeight: 850
    lineHeight: 0.82
    letterSpacing: "-0.075em"
  headline:
    fontFamily: "Arial Narrow, Helvetica Neue, Arial, sans-serif"
    fontSize: "27px"
    fontWeight: 760
    lineHeight: 1.05
    letterSpacing: "-0.045em"
  body:
    fontFamily: "Helvetica Neue, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "SFMono-Regular, Consolas, monospace"
    fontSize: "9px"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.1em"
rounded:
  control: "2px"
  surface: "3px"
spacing:
  compact: "8px"
  standard: "16px"
  spacious: "24px"
components:
  opening-cta:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.warm-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "54px"
  order-surface:
    backgroundColor: "{colors.panel-black}"
    textColor: "{colors.rice-paper}"
    rounded: "{rounded.surface}"
    padding: "22px"
---

# Design System: Sezim's Ramen

## Overview

**Creative North Star: "The Night-Shift Noodle Theatre"**

The interface is a quiet, tactile counter set against a living after-dark ramen shop. A full-screen real-time scene carries the atmosphere and narrative; the UI behaves like carefully placed signage and kitchen tools, never like a conventional portfolio template layered over a 3D backdrop. Warm ember and paper tones give the controls a human touch while the shop stays deep, nocturnal, and dimensional.

Typography and geometry keep the interface direct rather than ornamental: compressed display lettering, small monospaced operational labels, and near-square controls. Motion should feel like a deliberate camera cue or a small physical response. Keep the UI sparse enough that the 3D shop, its chef, and the bowl remain the subject.

**Key Characteristics:**
- Real-time 3D is the primary visual, not a decorative background.
- Warm counter-side controls contrast with an ink-dark environment.
- Sharp, compact interface surfaces frame expressive scene depth.
- Interactions have visible consequences in the shop.

## Colors

The palette pairs a restrained ember accent and warm rice-paper text with deep, near-black shop surfaces and aged-bronze separators.

### Primary
- **Ember** (`ember`): The main action color for START, order submission, selected details, and small points of emphasis. Keep it concentrated on actions rather than broad surfaces.

### Neutral
- **Night Ink** (`night-ink`): The deepest interface tone.
- **Shop Black** (`shop-black`): The quiet base behind the app shell and dark controls.
- **Panel Black** (`panel-black`): The near-opaque order surface, keeping its contents legible over the live scene.
- **Warm Ink** (`warm-ink`): Dark text on the ember action.
- **Rice Paper** (`rice-paper`): Primary interface text and selected navigation surfaces; it should read warm rather than pure white.
- **Bronze Line** (`bronze-line`): Hairline borders and dividers that separate controls without creating bright boxes.
- **Quiet Copy** (`quiet-copy`): Supporting descriptions on the entry and order surfaces.
- **Broth Gold** (`broth-gold`): Secondary kitchen labels and subdued warm emphasis.
- **Focus Amber** (`focus-amber`): High-visibility keyboard focus; reserve it for focus state.

### Named Rules
**The Counterlight Rule.** Use ember for actions and small signifiers; let the dark 3D scene carry most of the color and contrast.

## Typography

**Display Font:** Arial Narrow (with Helvetica Neue and Arial fallbacks)<br>
**Body Font:** Helvetica Neue (with Arial fallback)<br>
**Label/Mono Font:** SFMono-Regular (with Consolas fallback)

**Character:** The condensed display face gives the welcome and panel headings a strong, compact silhouette. Neutral sans-serif copy stays easy to scan, while monospaced uppercase labels evoke practical kitchen signage.

### Hierarchy
- **Display** (850, `clamp(4rem, 9.4vw, 6rem)`, 0.82 line-height): The two-line entry title; mobile uses a narrower-screen size override.
- **Headline** (760, 27px, 1.05 line-height): Order-panel title and other compact focal headings.
- **Title** (800, 22px, 1.05 line-height): Persistent shop signature in the in-world interface.
- **Body** (400, 14px, 1.55 line-height): Supporting descriptions and order guidance; keep paragraphs short and comfortable to scan.
- **Label** (500, 9px, 0.1em tracking, uppercase): Language-independent UI metadata, section labels, and kitchen status.

### Named Rules
**The Signage Rule.** Use mono labels for operational metadata, not for paragraphs; use the sans face for anything visitors need to read continuously.

## Layout

The shop occupies the full viewport, with a small persistent masthead, contextual controls around the edges, and a centered bottom navigation dock. The entry composition anchors its title and primary action low on the left while leaving the scene visible to the right. The order surface is a compact right-side panel on desktop; on portrait mobile it moves above the bottom dock and limits its height so the 3D scene remains visible.

At widths up to 767px, reduce masthead spacing and let the dock scroll horizontally. At widths up to 420px, collapse the order action to its icon and keep the entry title within the viewport. Short landscape layouts compress controls rather than stacking large panels over the scene. Respect safe-area insets and reduced-motion preferences.

Use a compact 8px rhythm for control gaps, a 16px working interval, and 24px for roomier panel spacing. The order panel can scroll internally; do not make the full shop page scroll.

## Elevation & Depth

Depth belongs first to the rendered shop: lighting, materials, camera distance, and object placement establish spatial hierarchy. UI depth is quieter and functional, using dark tonal separation, thin bronze strokes, and restrained shadows rather than glass blur or a stack of floating cards.

### Shadow Vocabulary
- **Navigation lift** (`0 10px 30px #0008`): Separates the dock and compact controls from brighter scene detail.
- **Order-panel lift** (`0 18px 48px #0009`): Keeps the kitchen panel readable against the active 3D view.

**The Scene-First Depth Rule.** Never simulate the shop's depth with decorative UI layers; preserve it for the actual 3D environment.

## Shapes

The UI is deliberately close to square: 2px control corners and 3px panels, with thin borders and no pill-shaped cards. Small circular or geometric motifs may belong to scene props, but should not round every interface surface. Selection is communicated through border and color changes rather than a large filled tile.

## Components

### Buttons
- **Character:** Tactile kitchen controls with clear, immediate action.
- **Shape:** Nearly square corners (2px).
- **Primary:** Ember fill and dark text, with compact monospaced uppercase labels; START has a 54px minimum height and order submission has a 46px minimum height.
- **Hover / Focus:** Hover shifts the control slightly and lightens its surface; keyboard focus uses a distinct amber outline with offset.
- **Secondary:** Language and utility controls use dark surfaces, bronze borders, and a warm paper selected state.

### Chips
- **Style:** Compact, transparent selection buttons with a bronze outline and warm text.
- **State:** Selected toppings gain a brighter border and text plus a checked marker; broth options use the ember border and a subtly warmer background when selected.

### Cards / Containers
- **Corner Style:** Near-square (3px on the order panel).
- **Background:** Near-opaque panel black with warm paper text.
- **Shadow Strategy:** Use the restrained order-panel lift described above.
- **Border:** Thin bronze, with internal dividers in the same subdued family.
- **Internal Padding:** 22px desktop and 15px on mobile.

### Inputs / Fields
- There are no freeform text fields in the order builder. Broth and topping choices are semantic buttons grouped by fieldset and legend; retain their pressed state and visible focus.

### Navigation
- The masthead keeps the identity and language switch visible without obscuring the scene.
- The bottom dock is a dark, horizontally scrollable station selector; active navigation uses a warm paper fill and dark text.
- On narrow screens, preserve touch-sized controls, safe-area spacing, and the ability to reach every station.

### Opening and Order Experiences
- The entry screen frames the shop rather than replacing it: the scene remains behind a dark gradient, with the title and START action as the first reading path.
- Starting exits with a short cinematic transition; honor reduced motion.
- The order panel is a real selector flow: changing broth or toppings updates the 3D bowl when submitted, and confirmation points visitors back to the served bowl.
- Keep demo-order status explicit. Do not imply payment, delivery, or real fulfillment.

## Do's and Don'ts

### Do:
- **Do** keep the interactive 3D shop visible and visually dominant.
- **Do** use ember for a primary action and paper tones for readable text and active states.
- **Do** preserve bilingual controls and ensure every interactive element has a visible focus state.
- **Do** make order choices visibly affect the 3D bowl and label the interaction as a demo.
- **Do** adapt the order panel and dock around mobile safe areas and reduced-motion settings.

### Don't:
- **Don't** replace the scene or its objects with static food imagery.
- **Don't** add generic rounded-card grids over the shop.
- **Don't** use neon accents indiscriminately; scene lighting may glow, but interface accents should remain selective.
- **Don't** present the demo order as a real purchase or promise fulfillment.
- **Don't** let an overlay conceal the START action, order controls, or station navigation on mobile.
