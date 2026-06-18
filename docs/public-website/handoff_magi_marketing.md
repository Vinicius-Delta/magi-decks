# Comprehensive Handoff: MAGI Decks Marketing Page

Provide this document to the new agent to instantly resume work with all context and decisions preserved.

## 1. Project Context & Root Problem
- **Product**: MAGI Decks (a local, deck-based diagnostic app for UX portfolios).
- **Core Marketing Problem**: The market is flooded with subjective, conflicting portfolio advice. MAGI Decks must be positioned as an objective, tactical instrument, not a career coach.
- **Goal**: Build a standalone Next.js marketing landing page that serves as the wrapper/entry point for the existing 6-card "Demo Web Experience".
- **Audience**: Mid-to-senior UX/product designers in an active job search.

## 2. Structural & Location Decisions
- **Location**: The landing page will be built as a completely **separate page/project**, not merged into the root of the existing `DemoWeb` app.
- **Conversion Strategy**: Product-led growth. Drive all traffic to the Demo Web Experience. The embedded demo is the ultimate "proof" of the product's value.

## 3. Aesthetic & Vibe Decisions (The Iteration Path)
We went through multiple iterations to find the exact tone the user wanted. It is critical to understand what was rejected:
- **[REJECTED] Standard SaaS**: The user explicitly stated they "don't want to look like every other SaaS." No standard hero sections, no bento boxes, no generic benefit lists.
- **[REJECTED] Artsy Manifesto**: The user stated "this is still a product page." It cannot just be an editorial wall of text.
- **[REJECTED] Brutalist Software / Raw IDE**: The user rejected raw, terminal-like "anti-design" brutalism.
- **[APPROVED] Immersive Scroll-Telling / Cinematic**: The user provided specific references (Endel and Hourly App). The final approved aesthetic is an ultra-premium, cinematic, high-polish motion design experience. 

## 4. Final References
- **[Endel Manifesto](https://manifesto.endel.io/)**: Reference for high-end cinematic feel, smooth transitions, and viewport-filling immersion.
- **[Hourly App](https://hourly-app.com/)**: Reference for massive typography, scroll-linked interactions, and highly polished narrative pacing.

## 5. Architectural Spec (The Implementation Plan)
The new agent must build the page using this exact 3-part structure:

### Section A: The Cinematic Hero
- **Layout**: 100vh full-screen section. **Must follow the exact app visual style** (do not force dark mode; use existing app tokens).
- **Visuals**: A subtle, high-end motion graphic or smooth SVG animation loops in the background.
- **Copy**: A short, evocative headline (e.g., "The Audit.") that fades in smoothly. It should feel like opening a premium app or film.

### Section B: Typographic Scroll-Telling (The Narrative)
- **Layout**: As the user scrolls, massive typographic statements reveal themselves, pinned to the viewport (sticky scrolling).
- **Copy**: A pacing narrative that builds the problem (e.g., "You are guessing why you got rejected... Stop guessing.").
- **Interaction**: Custom cursor states or micro-interactions on hover. Replaces standard "features" with an emotional, interactive narrative.

### Section C: The Seamless Embedded Demo (The Climax)
- **Layout**: The scroll narrative transitions smoothly into the interactive demo.
- **Integration**: The demo (`variant-preview.html` or DemoWeb route) must feel like it emerges from the page background, not like a standard embedded iframe. 

## 6. Technical Constraints & Out of Scope
- **Motion Implementation**: Achieve the cinematic feel using CSS scroll-driven animations or Framer Motion. Avoid complex WebGL overhead to keep performance high.
- **Demo Logic**: Do not modify the internal DemoWeb logic. We are only embedding it.
- **Tone Rule**: The copy must remain diagnostic and objective ("overt" utility), rejecting positive SaaS buzzwords like "supercharge" or "seamless."

---
**Next Step for New Agent**: Read `GapAssessment/CONTEXT.md` and `DESIGN.md` for specific rules and theme tokens, then begin scaffolding the separate Next.js project based on the Architectural Spec above.
