---
name: Gap Assessment
description: Warm paper diagnostic interface for curriculum and portfolio reviews
colors:
  primary: "#2A231E"
  accent-bar: "#2A231E"
  ink: "#2A231E"
  ember: "#7FA89B"
  ember-soft: "#C5DFCB"
  ember-glow: "#5C7F78"
  ash: "#8A7E72"
  ash-cool: "#978B80"
  singed: "#D8CCBC"
  paper-burn: "#F4ECE0"
  paper-singed: "#EEE2D4"
  ritual-pause: "#FAF4EB"
  inverse-text: "#F7F1E7"
  dark-surface: "#302722"
  muted-surface: "#F1E6D8"
  heavy-rule: "#332A24"
  success-surface: "#C5DFCB"
  success-fill: "#7FA89B"
  warning-surface: "#F1E5D6"
  warning-fill: "#B6926E"
  canvas: "#F7F0E6"
  surface: "#FFF9F2"
  text: "#2A231E"
  text-muted: "#7C6F63"
  text-secondary: "#695D52"
  text-tertiary: "#695D52"
  body-slate: "#544A42"
  info-surface: "#F6EEE3"
  hairline: "#DDD0C0"
  border-soft: "#DDD0C0"
typography:
  display:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "48px"
    fontWeight: 600
    lineHeight: 1.125
    letterSpacing: "-1.8px"
  headline:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-1px"
  title:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.214
    letterSpacing: "-0.8px"
  prompt-title:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.5px"
    marginTop: "0px"
    paddingTop: "4px"
    paddingBottom: "12px"
  body:
    fontFamily: "WorkSans_400Regular"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.57
    letterSpacing: "normal"
  label:
    fontFamily: "WorkSans_600SemiBold"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.385
    letterSpacing: "0.6px"
rounded:
  sm: "4px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  xxs: "6px"
  sm: "8px"
  compact: "10px"
  md: "12px"
  dense: "14px"
  lg: "16px"
  inset: "18px"
  xl: "20px"
  xxl: "24px"
  block: "28px"
  xxxl: "32px"
  screen: "24px"
  section: "40px"
components:
  button-primary:
    backgroundColor: "{colors.success-fill}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "12px 18px"
  button-secondary:
    backgroundColor: "{colors.paper-burn}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "12px 18px"
  deck-card-lead:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.inverse-text}"
    typography: "{typography.title}"
    rounded: "{rounded.xl}"
    padding: "24px"
  deck-card-muted:
    backgroundColor: "{colors.muted-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.xl}"
    padding: "24px"
  deck-card-complete:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.xl}"
    padding: "24px"
  review-item:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "20px"
  review-priority-pill:
    backgroundColor: "{colors.info-surface}"
    textColor: "{colors.text-secondary}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 6px"
  progress-segment-active:
    backgroundColor: "{colors.ember}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "6px"
  progress-segment-idle:
    backgroundColor: "{colors.paper-singed}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "6px"
  result-badge:
    backgroundColor: "{colors.success-fill}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "3px 8px"
  loading-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-muted}"
    typography: "{typography.body}"
    rounded: "{rounded.xl}"
    padding: "24px"
  prompt-title-block:
    typography: "{typography.prompt-title}"
    introGap: "0px"
    introPaddingTop: "0px"
    bodyPaddingTop: "12px"
---

# Design System: Gap Assessment

## 1. Overview

**Creative North Star: "The Warm Diagnostic Stack"**

Gap Assessment should feel like a mobile-first diagnostic tool built from paper, ink, and restrained signals. The interface is warm rather than clinical, but it stays operational and unsentimental. Every screen should read like a compact assessment surface that helps the user decide what to fix next.

The implemented system relies on pale paper backgrounds, dark brown-black framing, muted ash copy, and a single ember-green success accent. Warning states stay dry and subdued. The product never tries to feel luxurious, motivational, or coach-like. It should feel finite, specific, and trustworthy on a phone screen first, with a slightly atmospheric web treatment through the smoke-ring background.

This system explicitly rejects the look of a course platform, template library, AI writing assistant, coaching app, job tracker, or portfolio builder. It is not an endless productivity surface. It is a short diagnostic pass with clear results.

**Key Characteristics:**
- Warm paper canvas with dark ink structure
- One sans family with compact, forceful hierarchy
- Mostly flat surfaces separated by rules and tonal shifts
- Success and review states carried by muted semantic fills, not loud alerts
- Screen patterns built around stacked cards, segmented progress, and expandable review items
- Review summaries framed as scrolling tactical plans, not fixed report chrome

## 2. Colors

The palette is warm, dry, and restrained. Most of the UI lives in paper neutrals, while ember-green appears only when the system needs to confirm progress, completion, or a successful state.

### Primary
- **Dark Ink** (#2A231E): The structural anchor of the system. Use it for major headings, primary text, icons, and the strongest frame lines.

### Secondary
- **Soft Ember** (#7FA89B): The main positive accent. Use it for active progress segments, primary completion actions, success badges, and completed deck states.

### Tertiary
- **Weathered Ash** (#8A7E72): A supporting neutral accent for atmospheric shading, quiet depth, and subtle tonal variation in the web background treatment.

### Neutral
- **Paper Canvas** (#F7F0E6): The app-wide background surface.
- **Lifted Surface** (#FFF9F2): The default card and content surface.
- **Muted Surface** (#F1E6D8): Secondary deck and support surfaces.
- **Paper Burn** (#F4ECE0): Soft inset surface for detached secondary actions and numbered steps.
- **Paper Singed** (#EEE2D4): Idle progress and placeholder tone.
- **Ritual Pause** (#FAF4EB): The intermediate paper layer in the stacked card treatment.
- **Hairline Rule** (#DDD0C0): Quiet dividers and light borders.
- **Heavy Rule** (#332A24): Stronger structural borders when the surface needs firmer containment.
- **Body Slate** (#544A42): Long-form explanatory copy and steps.
- **Muted Copy** (#7C6F63): Secondary summaries and loading text.
- **Utility Copy** (#695D52): Eyebrows, stamps, hints, and compact metadata.
- **Inverse Paper** (#F7F1E7): Text on dark surfaces.

### Named Rules
**The Accent Must Confirm Rule.** Ember-green should signal completion, verified progress, or a confirmed forward action. It is not a decorative accent to spread across the whole screen.

**The Paper Does Most Of The Work Rule.** Warm neutrals carry the interface by default. If a screen feels colorful before it feels structured, the balance is wrong.

## 3. Typography

**Display Font:** Work Sans Bold
**Body Font:** Work Sans Regular
**Label Font:** Work Sans Bold, with extra tracking for stamps and compact metadata

**Character:** The type system is blunt, compact, and mobile-first. It uses a single sans family, then creates hierarchy through tight size jumps, bold weights, and tracked utility labels rather than decorative font mixing.

### Hierarchy
- **Display** (700, 48px, 1.125): Reserved for the home title and the strongest result counts.
- **Headline** (700, 30px, 1.2): Used for major error states and large screen-level messages.
- **Title** (600, 28px, 1.214): Used for deck titles and primary card prompts.
- **Prompt Title** (600, 28px, 1.33): Used for Onboarding step titles and Card affirmation statements. Sits flush in the intro block with 4px top padding and 12px bottom padding; no top margin and no gap between the title and divider. Explanatory body copy below the divider uses 12px top padding.
- **Body** (400, 14px, 1.57): Used for advice, summaries, review details, and action support copy.
- **Label** (700, 13px, 0.6px tracking): Used for pills, compact actions, metadata, and most short utility text.

### Named Rules
**The Stamped Utility Rule.** Eyebrows, progress labels, and section stamps should feel marked and intentional through tracking and weight, not through extra decoration.

**The Fast Read Rule.** Body copy stays short and scannable. Even when a card includes a tip and steps, it should feel like an efficient diagnostic read, not a long article.

## 4. Elevation

This system is flat by default. Depth comes from paper layering, border contrast, and tonal shifts rather than visible shadows. On the card screen, the stacked back layers create the sense of a physical assessment deck, but they still read as paper sheets rather than floating glass panels. On web, the smoke-ring background adds atmosphere behind the UI without changing the flat surface behavior of the actual components.

### Named Rules
**The Stack, Not Shadow Rule.** If a surface needs depth, prefer layered paper tones and border contrast before introducing stronger shadow behavior.

**The Surface Must Sit Still Rule.** Cards should feel planted and readable. Motion supports state change, but resting surfaces should not look like they hover.

## 5. Components

### Buttons
Direct and compact.
- **Shape:** Rounded rectangles with 8px to 10px corners for most actions.
- **Primary:** Ember-green fill with dark ink text, 48px minimum height, used for confirmation and retry actions.
- **Secondary:** Warm paper fill with a light border, same core structure as primary, used for back or review actions.
- **Detached Response Buttons:** On the card screen, the answer buttons sit below the main card as a separate control row, with "Preciso melhorar" on `paper-burn` and "Já fiz" on `success-fill`. Before the first answer only, a compact utility hint below the buttons shows the section title plus one line on tap/swipe to continue. It does not restate what each button means.

### Chips
Sparse and purposeful.
- **Verified Pill:** Capsule badge on completed decks with soft ember tint, subtle border, and dark green text.
- **Result Badge:** Tight rectangular success badge with stronger fill, used for the review success state.
- **Review Priority Pill:** Quiet fused metadata pill on the first flagged item, combining `ITEM 01` and `COMECE POR AQUI`. It uses the softer paper surface and border language so the cue marks sequence, not severity, and remains visible when the first item is collapsed.
- **Swipe Labels:** Small pill overlays pinned to the card edges during drag feedback.

### Cards / Containers
Paper-led and stacked.
- **Home Deck Cards:** Three implemented states. The lead deck uses `dark-surface` with inverse text, the secondary deck uses `muted-surface`, and completed decks use `success-surface`.
- **Swipe Card:** Large foreground card on `surface`, framed by two quieter paper layers behind it. Internal structure is eyebrow, statement, divider, tip, then steps. The intro block keeps `gap: 0` between the prompt title and divider; the prompt title uses the `prompt-title` role with no top margin. Body copy directly under the divider uses 12px top padding before the first line.
- **Review Item:** Expandable `surface` card with an item index, a fused first-item priority cue, a multi-line title, a divider, a terse summary-at-rest, and a hidden detail body. Active items stack above the previous collapsed item when selected from lower in the list; the final collapsed item may be shorter to finish the stack cleanly. The row should scan as a checklist item first, not as a disclosure widget.
- **Review Detail Body:** Expanded review content is split into two stamped sections, `POR QUE ISSO IMPORTA` and `COMO FAZER`. The first explains the hiring relevance of the gap; the second turns it into concrete follow-up steps.
- **Loading Placeholders:** Skeleton cards use the same surface shapes and borders as the live UI, with singed-paper shimmer lines.

### Navigation
Utility-first and compact.
- **Home Header:** Large product title, small preface, and a thin dividing rule.
- **Card Header:** Back control, centered deck title, and segmented progress track used as a compact frame element.
- **Review Header:** Back control, centered title, uppercase review eyebrow, and a bold tactical heading. This header belongs to the review document itself and must scroll with the content instead of behaving like fixed app chrome.
- **Mobile Treatment:** Navigation stays light and close to content, with no heavy app chrome or tab patterns.

### Signature Component
**The Diagnostic Deck.** The core signature pattern is the stacked card flow: a large prompt card with detached binary actions, segmented progress, stamped sections, and numbered steps. This is the clearest expression of the product's finite diagnostic behavior and should remain the most distinctive pattern in the app.

## 6. Do's and Don'ts

### Do:
- **Do** keep the main canvas on `#F7F0E6` with lighter paper surfaces layered on top.
- **Do** reserve `#7FA89B` for confirmation, completion, and active progress.
- **Do** use tracked utility labels for short metadata such as stamps, counters, and result markers.
- **Do** use the quiet fused review priority pill only for the single `ITEM 01 / COMECE POR AQUI` prioritization cue, never as a repeated badge system or a severity taxonomy.
- **Do** build separation with borders, dividers, and tonal paper shifts before considering heavier visual effects.
- **Do** preserve the stacked-paper treatment on the card screen, since it is one of the clearest implemented signatures.
- **Do** let the review summary scroll as one continuous reading surface, including its header, so the screen behaves like a tactical checklist you read top-to-bottom rather than fixed chrome over a list.
- **Do** keep copy short, direct, and diagnostic so the interface feels like an assessment instrument.

### Don't:
- **Don't** make this feel like a course platform with lesson modules, long tutorial panels, or educational dashboard chrome.
- **Don't** make this feel like a template library with showcase browsing, resume gallery tiles, or ornamental previews.
- **Don't** mimic an AI writing assistant with chat bubbles, generated-text framing, or assistant-like empty states.
- **Don't** turn it into a coaching app with celebratory gradients, motivational banners, or emotionally padded copy.
- **Don't** style it like a job tracker with pipeline boards, management dashboards, or dense filtering chrome.
- **Don't** make it look like a portfolio builder with case-study cover grids or brand-showcase theatrics.
- **Don't** replace the current paper-and-ink system with the older smoked-olive language. The implemented screens are warmer, lighter, and more ember-led.
- **Don't** pin the review heading as fixed chrome above the list. The review surface should move as one document.
- **Don't** add glass effects, neon accents, or decorative color spreads that compete with the diagnostic reading flow.
