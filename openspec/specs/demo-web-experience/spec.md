# demo-web-experience Specification

## Purpose

Public web demo that communicates the MAGI Decks product loop quickly without changing the production mobile app or using dev-only preview routes. Users run a short diagnostic, see meaningful outcomes, and move toward the full mobile app.

## Requirements

### Requirement: Demo Web Experience is a separate public app
The system SHALL provide the Demo Web Experience as a separate `DemoWeb/` Next.js app with its own package boundary and SHALL NOT implement it as a route inside `GapAssessment/` or the root screenshot editor.

#### Scenario: Developer inspects app boundaries
- **WHEN** the demo implementation is inspected
- **THEN** demo app files exist under `DemoWeb/`
- **AND** the demo has its own `package.json`
- **AND** `GapAssessment/` production navigation does not register a public demo route
- **AND** the root Play Store screenshot editor remains separate from the demo

### Requirement: Demo uses bilingual demo-only content
The system SHALL render one demo-only Demo Deck for a Job-Search Materials Snapshot in English and Brazilian Portuguese, defaulting to English. The Demo Deck SHALL contain exactly 6 Cards: 2 resume checks, 2 portfolio checks, and 2 LinkedIn checks. Each Card SHALL include a Diagnostic Prompt, follow-up title, tip, and expandable steps.

#### Scenario: User starts demo in default language
- **WHEN** the user opens the Demo Web Experience
- **THEN** the demo renders in English
- **AND** the Demo Deck contains exactly 6 Cards
- **AND** the Cards include 2 resume checks, 2 portfolio checks, and 2 LinkedIn checks

#### Scenario: User switches language
- **WHEN** the user changes the demo language to Brazilian Portuguese
- **THEN** demo UI copy and all Demo Deck Card content render in Brazilian Portuguese
- **AND** Card IDs and answer state remain stable for the current session

### Requirement: Demo matches full app visual UI and interaction feel
The system SHALL match the full app visual UI and interaction feel for demo-equivalent surfaces, using the production MAGI design system as the reference. The demo SHALL use the same warm paper canvas, Work Sans typography, token values, deck tints, stacked paper treatment, decision button semantics, Review Summary accordion behavior, Focus Lens facedown-card treatment, and compact diagnostic pacing.

#### Scenario: User compares demo with full app
- **WHEN** the Demo Web Experience is compared with the production app's web-rendered Home, Card, Review Summary, and Focus Lens surfaces
- **THEN** the demo uses matching colors, typography, spacing, border treatment, paper layering, button roles, deck tint treatment, and card proportions
- **AND** the demo feels like MAGI Decks rather than a separate marketing site

#### Scenario: User interacts with demo controls
- **WHEN** the user answers Cards, expands Review Summary items, opens Focus Lens, reveals the next step, changes language, or restarts the demo
- **THEN** the controls use the same tactile button and card behavior expected from the full app
- **AND** semantic success and warning styling matches full-app answer states

### Requirement: Demo matches full app animation and reduced-motion behavior
The system SHALL port full-app-equivalent animation behavior to the Demo Web Experience for Card transitions, Review Summary expansion, sorting transition, and Demo Focus Lens Reveal. The demo SHALL provide reduced-motion-safe behavior for every animated surface.

#### Scenario: User moves through animated demo states
- **WHEN** the user advances Cards, completes the last Card, expands a Review Summary item, or reveals the Demo Focus Lens CTA
- **THEN** the motion uses restrained full-app-like timing, easing, transform, and opacity behavior
- **AND** motion does not introduce decorative effects outside the MAGI design language

#### Scenario: User prefers reduced motion
- **WHEN** reduced motion is enabled in the browser environment
- **THEN** Demo Web animation is reduced or replaced with static state changes
- **AND** all content and actions remain available

### Requirement: Demo matches full app Sonic Feedback rules
The system SHALL port full-app Sonic Feedback behavior to matching Demo Web committed transitions, using the active cue names and restraint rules from the full app. The demo SHALL stay silent for per-card answers, Review Summary expansion, language changes, and restart.

#### Scenario: User commits major demo transitions with sound enabled
- **WHEN** the user starts the Demo Deck, completes the Demo Deck, or commits Demo Focus Lens Reveal
- **THEN** the demo plays the equivalent restrained Sonic Feedback cue for that transition
- **AND** at most one sound plays for a single transition

#### Scenario: User performs silent demo actions
- **WHEN** the user answers an individual Card, expands a Review Summary item, changes language, or restarts the demo
- **THEN** the demo does not play Sonic Feedback

### Requirement: Demo progress is session-only
The system SHALL keep Demo Web Experience progress in current-session UI state only and SHALL reset the demo on refresh or reopen.

#### Scenario: User answers cards during one session
- **WHEN** the user answers one or more Demo Deck Cards
- **THEN** the demo advances using in-memory state
- **AND** the user's answers are available to the current result path

#### Scenario: User refreshes the demo
- **WHEN** the user refreshes or reopens the Demo Web Experience
- **THEN** the demo starts from the initial demo state
- **AND** no previous demo answers are restored

### Requirement: Demo routes through sorting after the final Card
The system SHALL show a brief post-card transition with only the text `Sorting your answers...` after the sixth Card before routing to the result path.

#### Scenario: User completes the final Card
- **WHEN** the user answers the sixth Demo Deck Card
- **THEN** the demo shows `Sorting your answers...`
- **AND** no additional analysis body copy is shown
- **AND** the demo then routes based on whether any Cards were flagged for improvement

### Requirement: Flagged path shows Review Summary before Demo Focus Lens Reveal
When one or more Demo Deck Cards are flagged for improvement, the system SHALL show a Review Summary containing only flagged Cards before the Demo Focus Lens Reveal. The Review Summary SHALL use full-app-style expandable steps and SHALL use `Open Focus Lens` as the action into Demo Focus Lens Reveal.

#### Scenario: User flags one or more Cards
- **WHEN** the user completes the Demo Deck with at least one flagged Card
- **THEN** the demo routes from sorting to Review Summary
- **AND** Review Summary lists only the flagged Cards
- **AND** each flagged Card can reveal its steps through an expandable control
- **AND** the action to continue is `Open Focus Lens`

#### Scenario: User has no flagged Cards
- **WHEN** the user completes the Demo Deck with every Card answered as already done
- **THEN** the demo skips Review Summary
- **AND** the demo routes from sorting to Demo Focus Lens Reveal

### Requirement: Demo Focus Lens Reveal appears on both result paths
The system SHALL show Demo Focus Lens Reveal on both flagged and no-gap paths. Demo Focus Lens Reveal SHALL show a facedown card with title `Focus Lens`, body `Reveal the next step from this quick scan.`, and action `Reveal next step`. On reveal, the CTA copy SHALL replace the facedown card in place.

#### Scenario: Flagged path enters Demo Focus Lens Reveal
- **WHEN** the user continues from Review Summary
- **THEN** Demo Focus Lens Reveal shows the facedown card
- **AND** the action is `Reveal next step`
- **WHEN** the user activates `Reveal next step`
- **THEN** the facedown card is replaced in place by the flagged-path CTA copy

#### Scenario: No-gap path enters Demo Focus Lens Reveal
- **WHEN** the user completes the Demo Deck with no flagged Cards
- **THEN** Demo Focus Lens Reveal shows the facedown card
- **AND** the action is `Reveal next step`
- **WHEN** the user activates `Reveal next step`
- **THEN** the facedown card is replaced in place by the no-gap CTA copy

### Requirement: Demo Focus Lens Reveal does not use production Focus Lens mechanics
The system SHALL NOT use Daily Focus Lock, Focus Reminder, countdown, or production Next Focus selection inside Demo Focus Lens Reveal.

#### Scenario: User reveals the demo next step
- **WHEN** Demo Focus Lens Reveal shows the revealed CTA copy
- **THEN** no Daily Focus Lock is created
- **AND** no Focus Reminder action is shown
- **AND** no countdown is shown
- **AND** no flagged Card is selected or repeated as a production Next Focus

### Requirement: Flagged and no-gap CTA endings use distinct copy
The system SHALL show different revealed CTA copy for flagged and no-gap outcomes while allowing both primary CTAs to use the same configurable full-app URL. Both endings SHALL include a secondary `Restart demo` action that resets the demo to the initial state.

#### Scenario: Flagged path reveals CTA
- **WHEN** the flagged path CTA is revealed
- **THEN** the title is `You found what needs work.`
- **AND** the body is `This quick scan surfaced gaps worth improving. The full app checks your resume, portfolio, and LinkedIn in deeper, separate Assessment Decks.`
- **AND** the primary CTA is `Get the full mobile app`
- **AND** the secondary CTA is `Restart demo`

#### Scenario: No-gap path reveals CTA
- **WHEN** the no-gap path CTA is revealed
- **THEN** the title is `No obvious gaps in the quick scan.`
- **AND** the body is `That means the six demo checks passed. The full app goes deeper across separate resume, portfolio, and LinkedIn Assessment Decks before your next application.`
- **AND** the primary CTA is `Run the full audit`
- **AND** the secondary CTA is `Restart demo`

#### Scenario: User restarts demo
- **WHEN** the user activates `Restart demo`
- **THEN** the demo clears current-session answers
- **AND** returns to the initial demo state

### Requirement: Demo Cards support full-app-style drag answers
The Demo Web Experience SHALL allow users to answer Demo Deck Cards by horizontally dragging the active Card as well as by using the existing decision buttons. Dragging right SHALL commit the Card as already done. Dragging left SHALL commit the Card as flagged-for-improvement. Drag commits SHALL use the same session-only answer flow, result routing, and Sonic Feedback rules as button commits.

#### Scenario: User drags right past the answer threshold
- **WHEN** the user drags the active Demo Deck Card to the right beyond the commit threshold and releases it
- **THEN** the demo records the current Card as already done
- **AND** the demo advances through the same path used by the already-done decision button

#### Scenario: User drags left past the answer threshold
- **WHEN** the user drags the active Demo Deck Card to the left beyond the commit threshold and releases it
- **THEN** the demo records the current Card as flagged-for-improvement
- **AND** the demo advances through the same path used by the flagged-for-improvement decision button

#### Scenario: User releases before the answer threshold
- **WHEN** the user drags the active Demo Deck Card without crossing the commit threshold and releases it
- **THEN** the Card returns to its resting position
- **AND** no answer is recorded
- **AND** the current Card remains active

### Requirement: Demo Card drag feedback matches production Card Screen behavior
The Demo Web Experience SHALL provide full-app-style visual feedback while the active Demo Deck Card is dragged. The feedback SHALL include a grab/grabbing cursor on pointer devices, horizontal card movement, semantic success or warning surface feedback based on drag direction, directional swipe labels, response wave feedback on commit, and restrained enter and exit timing aligned with the production Card Screen. The web demo SHALL NOT add live card rotation because the production web Card Screen does not rotate during drag.

#### Scenario: User drags a Card horizontally
- **WHEN** the user drags the active Demo Deck Card horizontally
- **THEN** the Card follows the horizontal movement
- **AND** the surface feedback trends toward the already-done state on right drag
- **AND** the surface feedback trends toward the flagged-for-improvement state on left drag
- **AND** the matching directional swipe label becomes visible

#### Scenario: User commits a drag answer
- **WHEN** the user releases a drag beyond the commit threshold
- **THEN** the Card shows the same response feedback family as button answers
- **AND** the Card exits in the committed direction before the next Demo Deck Card enters, unless reduced motion is enabled

#### Scenario: User uses a pointer device
- **WHEN** the active Demo Deck Card can be dragged with a pointer
- **THEN** the Card presents a grab cursor at rest
- **AND** the Card presents a grabbing cursor while dragging or committing

### Requirement: Demo Card drag respects reduced motion
The Demo Web Experience SHALL keep drag answering usable when reduced motion is enabled while reducing or removing decorative drag, spring-back, wave, and exit animations.

#### Scenario: Reduced-motion user answers by dragging
- **WHEN** reduced motion is enabled and the user releases a drag beyond the commit threshold
- **THEN** the demo records the answer and advances without decorative fly-out or response-wave motion
- **AND** all content and actions remain available

#### Scenario: Reduced-motion user releases before threshold
- **WHEN** reduced motion is enabled and the user releases a drag before the commit threshold
- **THEN** no answer is recorded
- **AND** the Card remains available in a stable resting state
