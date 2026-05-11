---
name: Gap Assessment
description: Smoked olive diagnostic interface for portfolio and resume reviews
colors:
  primary: "#1F271C"
  accent-bar: "#1F271C"
  ink: "#1F271C"
  inverse-text: "#F5F4EC"
  dark-surface: "#242D20"
  muted-surface: "#E8EDE0"
  heavy-rule: "#273020"
  success-surface: "#E3ECD8"
  success-fill: "#7E9960"
  warning-surface: "#F2E8D2"
  warning-fill: "#BF9150"
  canvas: "#F6F8F1"
  surface: "#FCFDF8"
  text: "#1F271C"
  text-muted: "#7B8471"
  text-secondary: "#656E5D"
  text-tertiary: "#7B8471"
  body-slate: "#535C4C"
  info-surface: "#F0F4E9"
  hairline: "#D4DDC8"
  border-soft: "#D4DDC8"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif"
    fontSize: "54px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-1.8px"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-1px"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "normal"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.47
    letterSpacing: "normal"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.43
    letterSpacing: "0.6px"
rounded:
  xs: "2px"
  sm: "4px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
  4xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "12px 18px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "12px 18px"
  deck-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "20px"
    border: "1px solid {colors.heavy-rule}"
  deck-card-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "20px"
    border: "1px solid {colors.heavy-rule}"
  counter-capsule:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "10px 12px"
    border: "2px solid {colors.heavy-rule}"
  utility-chip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.inverse-text}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "6px 8px"
  utility-chip-muted:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "6px 8px"
    border: "1px solid {colors.heavy-rule}"
  review-item:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "16px"
    border: "1px solid {colors.heavy-rule}"
  status-warning:
    backgroundColor: "{colors.warning-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "6px 8px"
  status-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "6px 8px"
  info-note:
    backgroundColor: "{colors.muted-surface}"
    textColor: "{colors.body-slate}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px"
---

# Design System: Gap Assessment

## 1. Overview

**Creative North Star: "Instrumento de Mata Fumegante"**

This system should feel like a focused diagnostic utility with a faint smoked-olive atmosphere, as if the interface has absorbed a little residue from repeated review cycles. It stays direct, high-contrast, and tactile without slipping into earthy lifestyle branding or coaching-app warmth. The UI is still an instrument first. The color shift exists to sharpen state recognition and give the product a more committed point of view.

The tone is severe in a useful way: pale paper canvas, near-black olive rules, off-white surfaces, and a restrained but visible forest accent that appears when the system needs to signal completion, confidence, or progress. Warning states stay warm and dry, more ochre than orange. Structure still does most of the work, but color now carries more of the product's operational hierarchy.

This system explicitly rejects the look of a course platform, template library, AI writing assistant, coaching app, job tracker, or portfolio builder. It should never feel like an infinite product surface or a marketing page. It is a finite diagnostic instrument.

**Key Characteristics:**
- Pale paper canvas with smoked olive framing
- Large, assertive sans-serif headings
- Border-led separation instead of soft shadow depth
- Utility-card hierarchy through fill, rule weight, and restrained semantic color
- Short, diagnostic copy with compact metadata

## 2. Colors

The palette is restrained-to-committed. Paper neutrals still carry most surfaces, but a smoked olive family now owns positive and confirmed states across the product. Warning states remain warm and separate so "review this" never collapses into the same family as "done".

### Primary
- **Tinta Estrutural** (#1F271C): The structural ink of the system. Use it for major headings, borders, counters, stamps, and the strongest action labels.

### Accent
- **Oliva de Confiança** (#627C44): The committed product accent. Use it for successful states, confirmed actions, and places where the interface should feel more decisive without turning theatrical.

### Secondary
- **Superfície Escura** (#242D20): Reserved for rare high-emphasis utility surfaces where a block of dark olive clarifies state faster than linework alone.

### Tertiary
- **Superfície Muda** (#E8EDE0): A supportive neutral panel for counters, embedded notes, and secondary containment.

### Neutral
- **Canvas de Papel** (#F6F8F1): The base field behind all content surfaces.
- **Superfície Clara** (#FCFDF8): The default card and panel base.
- **Regra Pesada** (#273020): Divider lines and structural framing.
- **Texto Principal** (#1F271C): Headings and primary UI copy.
- **Texto Inverso** (#F5F4EC): Text on dark utility surfaces.
- **Texto Calmo** (#7B8471): Subtitles and quiet support copy.
- **Texto Secundário** (#656E5D): Counts, secondary summaries, and utility notes.
- **Slate Instrutivo** (#535C4C): Extended help text inside support surfaces.
- **Superfície de Apoio** (#F0F4E9): Gentle nested notes where a second surface is truly necessary.
- **Linha de Contorno** (#D4DDC8): Light structural borders when a full dark rule would be too loud.

### Semantic
- **Conclusão** (#E3ECD8 / #7E9960): Used for completed decks, successful answers, and verified summaries.
- **Revisão** (#F2E8D2 / #BF9150): Used for items that still need work. Keep it drier and calmer than a generic orange alert.

### Named Rules
**The Accent Earns Fill Rule.** Most surfaces stay paper-led. Smoked olive gets the stronger fill treatment only when the system is signaling completion, confirmation, or deliberate forward motion. Warning uses warm ochre only for "needs review" states, never for decoration.

## 3. Typography

**Display Font:** -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica Neue, sans-serif
**Body Font:** -apple-system, BlinkMacSystemFont, Segoe UI, Helvetica Neue, sans-serif
**Label Font:** The same system sans is used everywhere, with stronger tracking on compact utility labels.

**Character:** The type system should feel compressed, blunt, and contemporary. One sans family carries the whole interface, but scale does more of the work than before. Headings should feel oversized and unmistakable. Labels should feel stamped, not conversational.

### Hierarchy
- **Display** (700, 54px, 1.0): Home anchors and top-level section openers. This should dominate the frame.
- **Headline** (700, 34px, 1.06): Section labels such as home group headings.
- **Title** (700, 32px, 1.06): Deck names and strong decision text.
- **Body** (400, 15px, 1.47): Guidance, summaries, and support copy. Keep paragraphs short.
- **Label** (700, 14px, 0.6px tracking): Counters, utility chips, compact actions, and structural metadata.

### Named Rules
**The Compression Rule.** Use scale and weight aggressively at the top of the hierarchy, then collapse quickly into compact utility text. Avoid mid-weight, mid-size ambiguity.

## 4. Elevation

This system does not rely on shadow depth as a primary language. Separation comes from border weight, fill contrast, and controlled spacing. Surfaces should read like printed blocks and controls, not floating cards.

### Separation Vocabulary
- **Heavy Rule** (`1px` to `2px` near-black border): Primary structural framing, counters, and strong group boundaries.
- **Light Rule** (`1px` warm neutral border): Secondary outlines where the heavy rule would overpower the content.
- **Fill Contrast** (white vs. charcoal surface): Reserved for moments where state must read instantly.

### Named Rules
**The No Floating Objects Rule.** If a surface looks like it is hovering, the separation system is wrong. Bring it back to borders, spacing, or contrast.

## 5. Components

### Buttons
Tactile and structural.
- **Shape:** Squared-off rounded rectangles, usually 8px corners or tighter.
- **Primary:** White or muted surface with a strong dark border and dark text. The border, not a saturated fill, carries the action.
- **Hover / Focus:** Opacity or contrast shift only. No glow, blur, or theatrical motion.
- **Secondary / Ghost / Tertiary:** Usually identical in structure to primary, but with quieter placement or lighter border use rather than a new visual language.

### Status Labels
Fast semantic cues.
- **Style:** Tight rectangular chips with 2px corners, 6px by 8px padding, uppercase or near-uppercase label weight.
- **State:** Use only when a state truly helps the scan. Do not add default labels like “novo” or “em curso” if progress text already says enough.

### Cards / Containers
Task surfaces, not decorative objects.
- **Corner Style:** Mostly 8px, with tighter 2px corners for labels and stamps.
- **Background:** Branco de Superfície for the default state, charcoal only when a block needs unmistakable emphasis.
- **Separation Strategy:** Borders first, fill contrast second, spacing third. Shadows are not part of the primary system.
- **Border:** Use Regra Pesada for main deck and review surfaces. Use Linha de Contorno where quieter grouping is needed.
- **Internal Padding:** 20px to 24px on major surfaces, 12px to 16px on embedded notes and compact rows.

### Review Items
Compact and expandable.
- **Style:** White card with strong outline, compact summary, and clear expansion affordance.
- **Expanded State:** Minimal motion. Expansion should feel mechanical and immediate.
- **Iconography:** Avoid decorative emoji. Prefer text, rules, and simple shape contrast.

### Navigation
Simple route framing.
- **Style, typography, default/hover/active states, mobile treatment:** Navigation should feel like a labeled utility control, not an app chrome system. Counters, back actions, and top rules should read as part of the instrument frame.

## 6. Do's and Don'ts

### Do:
- **Do** keep the canvas pale and quiet with #F6F8F1 behind bordered off-white surfaces.
- **Do** let hierarchy come from scale, border, and dark-light contrast before reaching for color.
- **Do** use compact counters, stamps, and utility labels when they improve scan speed.
- **Do** keep copy short, direct, and diagnostic so the product feels like an instrument, not a guide.
- **Do** use smoked olive fills for successful or confirmed states only when the content earns them.
- **Do** keep warning fills warm and separate so review states remain legible at a glance.

### Don't:
- **Don't** make this feel like a course platform with stacked lesson modules, long educational panels, or tutorial chrome.
- **Don't** make this feel like a template library with showcase tiles, ornamental resume thumbnails, or gallery-style browsing.
- **Don't** mimic an AI writing assistant with chat bubbles, generated-copy affordances, or assistant framing.
- **Don't** turn it into a coaching app with celebratory gradients, encouragement banners, or emotionally loaded empty states.
- **Don't** style it like a job tracker with pipelines, kanban-style stages, dense filters, or management dashboards.
- **Don't** make it look like a portfolio builder with case-study grids, showcase covers, or visual-brand theater.
- **Don't** add fake progress systems, paywalls, or decorative gamification.
- **Don't** use vague or motivational language in status text, buttons, or empty states.
- **Don't** use colored side stripes, gradient text, or decorative glass effects. They break the instrument feel of the product.
- **Don't** default to soft shadows, pill buttons, serif typography, or blue-accent chrome. That belongs to the previous aesthetic, not this one.