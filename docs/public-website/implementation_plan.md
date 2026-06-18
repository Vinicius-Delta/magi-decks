# MAGI Decks Marketing Site Implementation Plan

This plan synthesizes the approved handoff documentation and our recent alignment on ambiguous design details to scaffold the standalone MAGI Decks marketing website.

## Goal Description

Build a high-polish, cinematic marketing page for MAGI Decks. The site must be built as a separate Next.js project and function as a "product-led wrapper" leading into an interactive demo. The vibe is strictly objective and instrument-like ("warm paper diagnostic"), rejecting generic SaaS tropes in favor of an immersive, scroll-driven typographic narrative.

> [!IMPORTANT]
> The site will be built in a new root-level directory `marketing-site/` and will translate the existing `variant-preview.html` into a native Next.js React component for seamless transition and performance.

## User Review Required

### 1. Narrative Copy (Drafted 3-Step Sequence)
Please review the proposed copy for the Typographic Scroll-Telling (Section B). The user scrolls down, and these statements fade in, lock to the viewport, and fade out:

1. **The Guessing Game:** "You are guessing why you got rejected. Modifying your portfolio based on silence."
2. **The Subjective Loop:** "Following subjective advice. Tweaking colors instead of structure."
3. **The Objective Instrument:** "Stop guessing. Run the diagnostic." *(Transitions into the embedded demo)*

Do you approve of this copy, or would you like to refine the pacing?

### 2. Motion Implementation
I plan to use **Framer Motion** (`framer-motion`) within the Next.js app rather than native CSS scroll-driven animations. Framer Motion provides the precise, complex orchestration required for the technical grid hero animation and scroll-locked typography while guaranteeing cross-browser consistency. 

Do you approve this technical choice?

## Proposed Changes

### `marketing-site/` (New Next.js App)
- Initialize a fresh Next.js application using `npx create-next-app`.
- Configure Tailwind CSS with the core tokens extracted from `DESIGN.md` (e.g., `ink`, `canvas`, `paper-burn`, `ember`).

### `marketing-site/src/components/Hero.tsx`
#### [NEW] Hero Component
- **Layout**: `100vh` sticky container.
- **Visuals**: Implement an animated technical grid/geometric layout in the background.
- **Copy**: Fade in the headline "The Audit." smoothly.

### `marketing-site/src/components/Narrative.tsx`
#### [NEW] Scroll-Telling Component
- **Layout**: Extended scroll height container with sticky internal text nodes.
- **Visuals**: Use Framer Motion `useScroll` and `useTransform` to fade and scale the 3-step typographic narrative statements based on the user's scroll depth.

### `marketing-site/src/components/DemoEmbed.tsx`
#### [NEW] Native React Demo Component
- **Integration**: Translate the raw HTML/CSS of `GapAssessment/variant-preview.html` into native React JSX. 
- **Animation**: Wire up the entrance animation (emerging from the page background) directly to the scroll threshold using Framer Motion. 

### `marketing-site/src/app/page.tsx`
#### [NEW] Main Page
- Compose the `Hero`, `Narrative`, and `DemoEmbed` components into a single seamless scrolling experience.

## Verification Plan

### Automated Tests
- Build the Next.js application (`npm run build`) to ensure no TypeScript or Next.js build errors occur.

### Manual Verification
- Start the development server (`npm run dev`) and manually test the scroll pacing.
- Verify that the background grid animation feels like a technical instrument rather than a generic tech animation.
- Ensure the React translation of `variant-preview.html` matches the original visual fidelity and colors.
