# MAGI Decks Marketing Landing

The MAGI Decks marketing landing is a cinematic, scroll-driven page served at the root route (`/`) of the `DemoWeb/` app. It guides visitors through a typographic narrative before handing off to the interactive demo, all within a single continuous scroll surface sharing the warm-paper design system.

---

### Requirement: Landing lives inside the DemoWeb app at the root route

The system SHALL serve the MAGI Decks marketing landing as the root route (`/`) of the existing `DemoWeb/` app and SHALL NOT introduce a separate marketing application or embed the demo through an iframe. The interactive demo SHALL remain reachable at a dedicated `/demo` route.

#### Scenario: Visitor opens the root URL

- **WHEN** a visitor opens `/` of the `DemoWeb/` app
- **THEN** the system renders the marketing landing
- **AND** does not render the demo behind an iframe

#### Scenario: Demo remains directly reachable

- **WHEN** a visitor opens `/demo`
- **THEN** the system renders the interactive demo experience directly
- **AND** the demo behaves exactly as before the landing was added

---

### Requirement: Cinematic hero section

The system SHALL present a full-viewport hero (Section A) with a subtle technical-grid background and an evocative headline that fades in like a title card. The hero SHALL use the warm-paper palette and Work Sans and SHALL NOT use dark mode or WebGL.

#### Scenario: Hero loads

- **WHEN** the landing first renders
- **THEN** the system shows a 100vh hero with the headline fading in
- **AND** the background uses existing warm-paper tokens

#### Scenario: Reduced motion in hero

- **WHEN** the visitor has reduced-motion enabled
- **THEN** the system shows the headline without animated fade-in
- **AND** the hero remains legible and complete

---

### Requirement: Hero skip-to-demo control

The hero SHALL include a visible control that jumps directly to the interactive demo, so returning visitors can bypass the narrative. Activating the control SHALL reach the demo handoff or `/demo` and SHALL NOT alter or skip demo behavior.

#### Scenario: Returning visitor skips the narrative

- **WHEN** the visitor activates the skip-to-demo control in the hero
- **THEN** the system navigates directly to the interactive demo
- **AND** the demo behaves exactly as when reached by scrolling

---

### Requirement: Landing supports English and Brazilian Portuguese

The system SHALL provide the marketing landing in both `en` and `pt-BR`, matching the demo's locales, and SHALL expose an EN/PT-BR toggle. All marketing copy (headline, the three narrative statements, skip and CTA labels) SHALL be available in both languages with an equivalent diagnostic, objective tone.

#### Scenario: Visitor switches the landing language

- **WHEN** the visitor selects PT-BR on the landing toggle
- **THEN** all marketing copy renders in Brazilian Portuguese
- **AND** the diagnostic tone is preserved

---

### Requirement: Language selection carries into the demo

The system SHALL carry the landing's selected language into the interactive demo so the entire experience stays in one language. `DemoExperience` SHALL accept an optional `initialLocale` prop (default `'en'`) that seeds its locale, and the landing SHALL pass its selected locale through. Adding this prop SHALL NOT change demo phases, drag logic, or card/review copy.

#### Scenario: PT-BR landing leads to a PT-BR demo

- **WHEN** the visitor selects PT-BR on the landing
- **AND** then reaches the interactive demo
- **THEN** the demo starts in Brazilian Portuguese

#### Scenario: Default locale is preserved when no selection is made

- **WHEN** the demo is rendered without an `initialLocale` value
- **THEN** it defaults to English
- **AND** its phases, drag logic, and copy behave exactly as before

---

### Requirement: Typographic scroll-telling narrative

The system SHALL present a scroll-locked narrative (Section B) that reveals exactly three statements, one at a time, pinned to the viewport as the visitor scrolls, in this order:

1. "You are guessing why you got rejected. Modifying your portfolio based on silence."
2. "Following subjective advice. Tweaking colors instead of structure."
3. "Stop guessing. Run the diagnostic."

The copy SHALL keep a diagnostic, objective tone and SHALL NOT use SaaS buzzwords such as "supercharge" or "seamless".

#### Scenario: Visitor scrolls through the narrative

- **WHEN** the visitor scrolls through Section B
- **THEN** the system reveals the three statements one at a time in order
- **AND** each statement is pinned to the viewport before transitioning to the next

#### Scenario: Reduced motion in narrative

- **WHEN** the visitor has reduced-motion enabled
- **THEN** the system presents the three statements as a static, readable sequence
- **AND** does not require scroll-linked animation to convey the narrative

---

### Requirement: Seamless demo handoff

The system SHALL transition from the narrative into the interactive demo (Section C) so the demo appears to emerge from the page background on the same canvas color, without a visible boundary or iframe. The handoff SHALL reuse the existing `DemoExperience` component and SHALL NOT modify its phases, drag logic, or copy.

#### Scenario: Narrative resolves into the demo

- **WHEN** the visitor scrolls past the final narrative statement
- **THEN** the system reveals the interactive demo emerging from the page background
- **AND** the demo and landing share the same background color with no visible seam

#### Scenario: Demo behavior is unchanged

- **WHEN** the demo is reached through the landing handoff
- **THEN** its intro, cards, sorting, review, and focus-lens phases behave exactly as the standalone demo
- **AND** no demo internal logic or copy is altered by the landing

---

### Requirement: Visual system and motion fidelity

The system SHALL use only the existing warm-paper design tokens and Work Sans for all marketing surfaces, SHALL implement scroll-linked motion with Framer Motion, and SHALL gate every animation with the existing reduced-motion preference. The system SHALL NOT introduce Tailwind, dark mode, WebGL, backend, auth, analytics, or cloud sync.

#### Scenario: Tokens and typography match the design system

- **WHEN** any marketing section renders
- **THEN** its colors come from existing tokens and its type uses Work Sans
- **AND** no dark-mode or Tailwind styling is introduced

#### Scenario: Build and type checks pass

- **WHEN** `npm run check` runs from `DemoWeb/`
- **THEN** typecheck and build complete with no errors
- **AND** the added `framer-motion` dependency is compatible with the app's React version
