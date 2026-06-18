# MAGI Decks Marketing: Reference Analysis

Deep analysis of the approved design references categorized by mode, including visual layouts, scroll-telling mechanics, and direct applications to the MAGI Decks marketing page.

---

## 1. Dark Mode Candidates

### A. Endel Manifesto (manifesto.endel.io)
- **Visual Style**: Cinematic, high-contrast, atmospheric dark environment with subtle background loops.
- **Typography**: Large, stark typography against dark, abstract backgrounds that focuses attention on the narrative.
- **Scroll-Telling**: 100vh viewport-filling panels. The user controls narrative pacing via scrolling; each scroll tick reveals exactly one distinct thought.
- **Application**: The Hero section must trap attention immediately. Fade-in "The Audit" headline deliberately, mimicking a film title card, over a slow-pulsing abstract background.
- **Visual Reference**:
  ![Endel Manifesto](/C:/Users/Work/.gemini/antigravity-ide/brain/8403fdae-aa48-446a-8b74-ef6a1daca259/endel_first_slide_1781805111591.png)

### B. Reflect (reflect.app)
- **Visual Style**: Deep grey/black minimal dark theme with glowing backlinking graphics.
- **Typography**: Centered layouts, generous margins, and highly legible bold heads.
- **Scroll-Telling**: Features grids and section headers that fade in.
- **Interactive Element**: Embedded interactive simulation ("Click to see magic") demonstrating its AI assistant inline. Excellent model for MAGI's embedded DemoWeb transition.
- **Visual Reference**:
  ![Reflect Landing Page](/C:/Users/Work/.gemini/antigravity-ide/brain/8403fdae-aa48-446a-8b74-ef6a1daca259/reflect_hero_1781803540144.png)

---

## 2. Light Mode Candidates

### A. Hourly App (hourly-app.com)
- **Visual Style**: Clean off-white background with massive typographic scale and structured grids.
- **Typography**: The layout is built entirely around massive serif/sans-serif type sizes and alignment. Section blocks align visually with the letters of the large title headers.
- **Scroll-Telling**: Interactive hover and scroll states that alter the DOM, pacing the user through the app's core value proposition and transitioning smoothly into phone UI mockups.
- **Application**: Use scroll-locked typographic statements for the problem narrative ("You are guessing why you got rejected... Stop guessing.") in a fixed central viewport position.
- **Visual Reference**:
  ![Hourly App](/C:/Users/Work/.gemini/antigravity-ide/brain/8403fdae-aa48-446a-8b74-ef6a1daca259/hourly_header_1781805134697.png)

### B. Work.co (work.co)
- **Visual Style**: Minimalist, off-white/white background with near-black and muted grey typography. Sparse red/orange highlights for active calls-to-action.
- **Typography**: Large, bold serif hero headline; clean, massive sans-serif headings for content sections and case studies. Clear visual hierarchy built entirely through scale.
- **Scroll-Telling**: Smooth vertical scroll flow displaying latest cases, updates, and navigation sections. Prominent vertical menus and clean layouts that optimize whitespace.
- **Visual Reference**:
  ![Work.co Landing Page](/C:/Users/Work/.gemini/antigravity-ide/brain/8403fdae-aa48-446a-8b74-ef6a1daca259/work_co_landing_1781804254655.png)

---

## 3. Synthesis: The MAGI Execution

To combine these references successfully:
1. **Pacing**: Start slow and cinematic (Endel). Build tension through large, scroll-locked typographic statements (Hourly). Resolve the tension by revealing the interactive demo.
2. **Visual Restraint**: Maintain a brutalist, objective tone in the copy, but deliver it with ultra-premium motion and typography. No generic illustrations. No "features" grid. 
3. **Technical Approach**: Use `framer-motion` or native CSS scroll-driven animations for sticky sections and fade-ins. The DemoWeb embed must share the exact same background color and token scale to hide its boundaries.
