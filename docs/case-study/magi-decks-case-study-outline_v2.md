# Designing a Mobile Diagnostic Tool for UX Portfolio and Resume Gaps

## 60-Second Summary

- **The Problem**: UX designers in active job search default to AI-written polish or generic checklist advice because they struggle to identify the specific missing evidence in their resumes, portfolios, or LinkedIn profiles.
- **The Critical Decision**: Instead of building a feature-heavy career companion (Option A) or automating resume auditing via black-box LLM analysis (Option B), we chose a focused, local-first manual diagnostic card-deck system (Option C).
- **The Trade-offs**: We sacrificed automation, career education, and application tracking to protect user agency, ensure privacy, and guarantee client-side feasibility.
- **The Result**: By eliminating backend complexity (100% reduction in cloud infrastructure dependencies), we focused engineering efforts on creating deeper UX states like the Focus Lens, which centers exactly one actionable task at a time for stressed job seekers.

---

## 1. Context

MAGI Decks is a mobile diagnostic tool designed for mid-to-senior UX and product designers in active job search. It helps users self-audit their resumes, portfolios, and LinkedIn profiles through manually curated Assessment Decks.

The project was conceived as a new, focused product direction following the post-mortem of a previous attempt, MAGI AI. MAGI AI had failed to gain traction because its scope was spread too thin across application tracking, career coaching, planning, and AI recommendation features.

To ensure high quality, MAGI Decks isolates a single diagnostic loop before expanding. The product remains strictly local-first and does not ingest or process user files, focusing entirely on structuring the user's own self-inspection.

---

## 2. The Problem

- **User Perspective**: Stressed designers in active job search often don't know what is missing from their materials. Lacking clear direction, they default to generic online advice, outdated checklists, or AI-written polish that obscures their actual design skills.
- **Business/Product Perspective**: Building a broad career platform is expensive to validate, hard to position, and easily confused with saturated categories like courses or job trackers. We needed a precise, low-cost wedge to capture user trust immediately.
- **Core Challenge**: "What is missing from the material, not from the person?"

---

## 3. Solution Highlights

The solution is a lightweight mobile diagnostic deck flow, represented by four key screens:

- **Assessment Deck Catalog**: A minimal entry point where users select the specific channel they want to audit (Resume, Portfolio, or LinkedIn).
- **Diagnostic Card Flow**: Manually curated check-cards prompting users to self-inspect their materials for specific evidence.
- **Review Summary**: A consolidated view showing only the cards the user flagged as needing work.
- **Focus Lens**: An intentional next-step experience highlighting exactly one flagged card at a time to avoid overwhelming the user.

### 3.1 The Diagnostic Card Framework

The effectiveness of the card decks relies on objective self-inspection:

- **Selection Criteria**: We selected only binary, inspectable criteria with zero room for subjective interpretation. The checks target documented industry hiring bottlenecks (e.g., ATS parsing issues, lack of metrics, hidden contact information) rather than stylistic preferences or generic motivational advice.
- **Card Counts**:
  - **Resume Deck**: 12 cards (focusing on ATS compatibility and information hierarchy).
  - **LinkedIn Deck**: 11 cards (focusing on search optimization and social proof).
  - **Portfolio Deck**: 10 cards (focusing on case study structure and readability).
- **Interaction Example**: A card asks the user: *"My resume was created in Word or Google Docs?"* Below it, the card details why Canva/Figma layouts fail ATS scanners and lists 3–4 steps (e.g., "Export as plain text", "Test structure"). The user self-inspects their file; if it fails, they flag the card to automatically send it to their *Review Summary* and *Focus Lens*.
- **Validation Limits**: The checks were derived from recruiter surveys and ATS capability standards. However, we do not claim quantitative proof of hiring success. The validation model is limited to confirming that the checks successfully guide users through a structured self-audit.

### 3.2 Review Summary: Structured Gaps without Judgment

The Review Summary screen consolidates all check-cards marked for improvement into a clean checklist, avoiding motivational copy or scores:

- **Accordion-Based Focus**: To prevent cognitive fatigue, items are presented in a custom accordion checklist (`ReviewChecklistAccordionItem`). Only one item can be expanded at a time. The first flagged item is configured to auto-expand after an initial entry delay, offering an immediate starting point.
- **Fluid Animation System**: To ease stress, items enter with a custom bezier stagger (`REVIEW_CARD_STAGGER_MS = 70` stagger, `REVIEW_ENTER_MS = 220` duration). The system hooks into `useReducedMotionPreference()` to automatically disable animations for users who prefer static layouts.
- **Celebrating Done (Clear State)**: When the user audits a deck and flags zero cards, the screen swaps out the list for a deck-themed `ClearStatePanel`. It shows a summary checkmark seal and a clear, non-gamified readout of completed items.
- **Accidental Wipe Protection (Retake Flow)**: To let users re-audit materials as they iterate, the screen includes a "Retake" feature. This flow is protected by a confirmation alert footer requiring confirmation before archiving previous progress and resetting the deck.

---

## 4. My Role and Collaboration Boundaries

As the lead product designer on MAGI Decks, I was responsible for:
- Defining the product premise and the evidence-based self-diagnostic framework.
- Restructuring the scope to move from MAGI AI to a card-deck-based system.
- Designing the UX/UI layout, visual direction, and the product vocabulary.

AI/tools were used as execution accelerators:
- **Codex / Cursor**: Used to generate plans and build the application.
- **Impeccable**: Used to run automated critiques on visual hierarchy, accessibility, and category drift.
- **Boundary**: AI did not decide what constituted useful career support or product values; all strategic boundaries were defined by me.

---

## 5. Map of Decision

- **Option A: Broad Career Companion**: Scaffold a platform with onboarding, goals, application trackers, and skill quizzes.
  - *Advantage*: High feature breadth.
  - *Risk*: Repeats the MAGI AI failure by spreading resources too thin to validate any single feature.
- **Option B: AI Analysis and Recommendation Tool**: Ingest PDF resumes/portfolios and use an LLM to generate automated gap feedback.
  - *Advantage*: High convenience and category trend alignment.
  - *Risk*: Moves judgment into a black box, risks hallucinating career advice, and raises data privacy concerns.
- **Option C: Focused Diagnostic Deck System (Chosen Path)**: Build a local-first mobile interface where users inspect their own documents against manually curated criteria.
  - *Why We Chose It*: Keeps judgment with the user, eliminates cloud complexity, protects privacy, and ensures a high-quality, shippable product wedge.

---

## 6. Integrity Decisional Framework

### Conflict of Forces
- **Product**: Users need immediate, actionable clarity without another complex productivity workspace.
- **Engineering**: A client-side, local-first React Native solution is far easier to build, debug, and ship than a multi-state companion.
- **Business**: A focused diagnostic tool provides a distinct marketing hook compared to crowded AI resume generators.
- **Legal/Trust**: Avoiding user-file uploads and AI-generated advice eliminates privacy issues and liability for outcome predictions.

### Explicit Trade-offs and Sacrifices
To prioritize focus, I sacrificed:
- **Completeness**: MAGI Decks does not teach the job-search process or cover niche career situations.
- **Automation**: We do not automatically scan or rewrite user materials.
- **Gamification/Retention Loops**: We cut dashboards, scores, and streak tracking to avoid gamifying job-search stress.

*Rationale*: We traded feature depth and automated ease to protect user agency, respect their time, and ship a high-fidelity diagnostic that users can trust.

---

## 7. Decisions Altered by Process

Our design process prioritized decision-making over boilerplate phases:

- **MAGI AI Post-Mortem**: Analysis of our previous failure forced us to cut all companion features (onboarding, planners, logs) to focus on a single flow.
- **Competitive Category Audit**: Reviewing existing career tools showed a saturated market of AI writers. This pushed us to reject AI ingestion and protect user judgment.
- **Impeccable UX Critique**: Targeted reviews of high-stress states forced us to simplify the navigation and implement accessibility improvements (such as reduced motion) rather than adding decorative game mechanics.

---

## 8. Focus Lens: Restraint as a UX Decision

The **Focus Lens** (formerly Entry Ritual) exemplifies UX restraint. When a user audits their materials, they may flag 15-20 separate issues.
- **UX Choice**: Instead of generating a complex action plan or letting AI rank tasks, the Focus Lens centers exactly *one* card on the screen.
- **Why**: It prevents cognitive overload for stressed job seekers. The language is strictly bounded, showing no progress scores or backlog trackers.

---

## 9. Evidence and Honest Proxies

- **Engineering Proxy (Zero Backend Cloud Complexity)**: By rejecting Option B (AI analysis) and Option A (companion platform), we bypassed database setup, user accounts, and AI APIs. This resulted in a **100% reduction in server infrastructure overhead**, allowing us to run the app entirely local-first.
- **UX Depth Proxy (Impeccable Critique Cycles)**: Restricting the scope to a single flow allowed us to run multiple iterations with the Impeccable tool, improving color contrast ratios, aligning button states, and implementing `useReducedMotionPreference()` constraints.
- **What This Proves**: Our constraints forced product precision. It does not prove job-search success or validate user adoption, but it demonstrates a fully implemented, accessible product direction.

---

## 10. Result and Responsibility

### What Improved
- **Product Clarity**: The application is positioned clearly as a tactical instrument, not a career companion.
- **UX Polish**: The narrow scope left room to implement high-quality edge cases (e.g. Too Many Flagged Cards) and robust accessibility features.

### What Worsened and What I Would Do Differently
- **Feature Sacrifices**: The removal of AI ingestion and tracking systems means the app provides fewer conveniences, potentially disappointing users who expect automated rewrites.
- **Validation Improvements**: In future cycles, I would test the diagnostic cards with target users much earlier and establish a quantitative before/after log of UX critique changes to replace narrative claims with hard design metrics.

---

## 11. Conclusion

MAGI Decks demonstrates that reducing scope does not diminish ambition. By embracing constraints, we built a highly precise diagnostic tool that respects user judgment, protects data privacy, and simplifies the job-search workflow when designers need clarity the most.

---

## Visuals to Show

- **MAGI AI Post-Mortem Excerpt**: Documenting the failure mode of too many parallel flows.
- **Decision Map Matrix**: Graphically mapping Options A, B, and C against customer agency and engineering scope.
- **System Boundary Diagram**: Showing that user materials never cross the local client boundary.
- **Screen Flow Thumbnails**:
  - Assessment Deck Catalog Screen
  - Diagnostic Card Screen
  - Review Summary Screen
  - Focus Lens Screen
- **Evidence & Limits Callout Box**: Clearly demarcating what the case study does and does not claim.
