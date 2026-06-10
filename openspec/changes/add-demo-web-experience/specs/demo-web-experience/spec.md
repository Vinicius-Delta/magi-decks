## ADDED Requirements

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
