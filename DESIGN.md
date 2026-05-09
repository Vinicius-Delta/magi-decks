---
name: Gap Assessment
description: Mobile diagnostic checklist for portfolio and resume quality
colors:
  primary: "#007AFF"
  success-surface: "#D4EDDA"
  warning-surface: "#FFF3CD"
  canvas: "#F5F5F5"
  surface: "#FFFFFF"
  text: "#1A1A1A"
  text-muted: "#666666"
  text-secondary: "#888888"
  text-tertiary: "#AAAAAA"
  body-slate: "#495057"
  info-surface: "#F8F9FA"
  hairline: "#F0F0F0"
  border-soft: "#D5DDE5"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "normal"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "normal"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.47
    letterSpacing: "normal"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: "normal"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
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
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 18px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "12px 18px"
  deck-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "20px"
  review-item:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "16px"
  status-warning:
    backgroundColor: "{colors.warning-surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  status-success:
    backgroundColor: "{colors.success-surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  info-note:
    backgroundColor: "{colors.info-surface}"
    textColor: "{colors.body-slate}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "12px"
---

# Design System: Gap Assessment

## 1. Overview

**Creative North Star: "Caderno de revisão"**

This system should feel like a practical review notebook that happens to live on a phone. It is quiet, readable, and fast to parse. The interface stays out of the way so the user can diagnose what is missing in a portfolio or resume without decorative noise or coaching theatrics.

The tone is practical, human, and lightly warm. White task surfaces sit on a soft gray canvas, one blue signal color marks the next useful action, and semantic fills do the emotional work only when the content has earned them. Rounded cards and pill actions make the product touch-friendly, but the overall impression remains objective rather than playful.

This system explicitly rejects the look of a course platform, template library, AI writing assistant, coaching app, job tracker, or portfolio builder. It should never feel like an infinite product surface or a marketing page. It is a finite diagnostic instrument.

**Key Characteristics:**
- Calm neutral canvas with one active accent
- Native-feeling typography and controls
- Soft ambient depth, not dramatic shadow theatre
- Tactile and objective decision moments
- Short, diagnostic copy with clear state changes

## 2. Colors

The palette is restrained: one clear action blue, two semantic status washes, and a disciplined ladder of neutrals that keep reading easy on a phone.

### Primary
- **Azul Sinal** (#007AFF): The action and navigation color. Use it for retry actions, back links, and any control that moves the user forward through the diagnostic.

### Secondary
- **Verde Resolvido** (#D4EDDA): A completion surface, not a second accent. Use it for positive swipe labels and the affirmative answer state where the user has already handled the item.

### Tertiary
- **Amarelo Atenção** (#FFF3CD): The review-needed surface. Use it for cautionary answer states and for any moment that marks future work without sounding punitive.

### Neutral
- **Cinza de Mesa** (#F5F5F5): The app canvas behind all task surfaces.
- **Branco de Superfície** (#FFFFFF): The card and panel base for primary content.
- **Grafite Objetivo** (#1A1A1A): Primary headings and the most important labels.
- **Cinza de Leitura** (#666666): Supporting meta copy, subtitles, and calm explanatory text.
- **Cinza Secundário** (#888888): Status counts and secondary summaries.
- **Cinza de Respiro** (#AAAAAA): Lowest-priority helper text and inactive indicators.
- **Slate Instrutivo** (#495057): Dica and passos copy inside supportive boxes.
- **Superfície de Apoio** (#F8F9FA): Sub-containers for tips, info notes, and contextual explanation.
- **Linha de Separação** (#F0F0F0): Quiet dividers between stacked actions.
- **Borda Macia** (#D5DDE5): Soft outlines for secondary actions that should stay visible without competing with the primary signal.

### Named Rules
**The One Signal Rule.** Only Azul Sinal carries active intent. Success and warning colors stay semantic. They do not compete for primary attention.

## 3. Typography

**Display Font:** -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif (with platform-native sans fallback)
**Body Font:** -apple-system, BlinkMacSystemFont, Segoe UI, system-ui, sans-serif (with platform-native sans fallback)
**Label/Mono Font:** The same system sans is used for labels and controls.

**Character:** The type system should feel native, immediate, and unsurprising. One familiar sans family carries the whole product so hierarchy comes from weight, size, and spacing rather than from stylistic contrast.

### Hierarchy
- **Display** (700, 28px, 1.2): Home screen product title and any page-level heading that anchors the flow.
- **Headline** (700, 24px, 1.25): Review titles and empty-state headlines.
- **Title** (600, 20px, 1.4): Card affirmations and other primary task statements.
- **Body** (400, 15px, 1.47): Guidance, summaries, and explanatory copy. Keep longer passages visually short and scannable.
- **Label** (600, 14px, normal tracking): Buttons, chip text, and compact state labels.

### Named Rules
**The One Voice Rule.** One sans family does all the work. Weight changes and spacing create emphasis, not a second expressive font.

## 4. Elevation

This system uses soft ambient layering. Most depth comes from white surfaces placed on a gray field, with shadows used sparingly to separate task surfaces from the canvas. The user should feel a quiet sense of lift, not a dramatic stack of floating objects.

### Shadow Vocabulary
- **Deck Surface** (`box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05)`): Home deck cards and other grouped entry points.
- **Decision Surface** (`box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1)`): The active card where the user makes the next binary decision.
- **Review Surface** (`box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05)`): Compact review rows and lower-intensity supporting surfaces.

### Named Rules
**The Ambient Lift Rule.** Shadows clarify layers, they do not advertise themselves. If the shadow is the first thing you notice, it is too strong.

## 5. Components

### Buttons
Tactile and objective.
- **Shape:** Fully rounded pill actions for primary and recovery controls (999px).
- **Primary:** Azul Sinal fill with white label text, 12px vertical padding, 18px horizontal padding, medium visual weight.
- **Hover / Focus:** Small opacity or lift change, never a glow spectacle. Focus should read as crisp and high-contrast.
- **Secondary / Ghost / Tertiary:** White fill, soft border, Grafite Objetivo label. Use for return or cancel paths that must remain visible but defer to the primary action.

### Status Labels
Fast semantic cues.
- **Style:** 8px corner radius, 6px by 12px padding, bold label typography.
- **State:** Verde Resolvido marks completed work. Amarelo Atenção marks items that still need intervention.

### Cards / Containers
Task surfaces, not decorative objects.
- **Corner Style:** 16px on deck-entry cards, 20px on the active decision card, 12px on compact review items and info notes.
- **Background:** Branco de Superfície for main containers, Superfície de Apoio for embedded guidance blocks.
- **Shadow Strategy:** Use Deck Surface for grouped choices, Decision Surface for the current card, and Review Surface for expandable summary items.
- **Border:** Divider lines only where stacked actions need separation. Use Linha de Separação or Borda Macia, never a loud accent border.
- **Internal Padding:** 20px to 24px on major surfaces, 12px to 16px on embedded notes and compact rows.

### Review Items
Compact and expandable.
- **Style:** White card with a short summary visible at rest and the full detail tucked behind a tap.
- **Expanded State:** Expanded content enters with a short fade and slight upward settle, staying lightweight enough for repeated use in a list.
- **Iconography:** Emoji anchors are acceptable when they act as quick scannability cues rather than decoration.

### Navigation
Simple route framing.
- **Style, typography, default/hover/active states, mobile treatment:** Back actions are text-led, blue, and light in chrome. Navigation should frame the task without introducing a full app shell or dense control bar.

## 6. Do's and Don'ts

### Do:
- **Do** keep the canvas quiet with #F5F5F5 behind white task surfaces.
- **Do** reserve #007AFF for active intent, navigation, and recovery actions.
- **Do** use #D4EDDA and #FFF3CD as semantic answer surfaces, not as decorative accents.
- **Do** keep copy short, direct, and diagnostic so the interface feels like a review tool, not a lesson.
- **Do** use rounded 12px to 20px cards and 999px pill actions to support thumb-first interaction without making the product playful.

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