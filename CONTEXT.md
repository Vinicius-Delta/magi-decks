# Gap Assessment

Gap Assessment is a finite, deck-based diagnostic product for evaluating job-search materials. This context file defines the product terms that shape content, navigation, and scope decisions.

## Language

**Assessment Deck**:
A top-level in-app diagnostic composed of fixed cards that evaluate one job-search artifact or surface.
_Avoid_: Slide deck, presentation, module

**Card**:
A single evaluative prompt inside an assessment deck with supporting guidance and follow-up steps.
_Avoid_: Slide, screen tip, lesson

**Review Summary**:
The post-completion view that collects only the cards marked as needing improvement.
_Avoid_: Results page, report, feedback feed

**LinkedIn Deck**:
An assessment deck that evaluates the completeness and hiring-signal quality of a user's LinkedIn profile.
_Avoid_: Networking deck, social content module

**Deck Catalog**:
The collection of top-level assessment decks available from the home screen.
_Avoid_: Feed, course library, playlist

**First-Class Deck**:
An assessment deck that is visible and directly launchable from the home deck catalog.
_Avoid_: Hidden deck, draft deck

**Compact Deck**:
An assessment deck intentionally limited to the highest-signal checks so it remains fast to complete.
_Avoid_: Exhaustive checklist, full course

**Self-Contained Card**:
A card whose prompt can be answered by inspecting the deck's own artifact without comparing it to another deck.
_Avoid_: Cross-check, multi-artifact audit

**Section Coverage**:
The set of research topics intentionally represented inside a deck, even when multiple topics are compressed into one card.
_Avoid_: One-section-one-card rule

**Merged Card**:
A self-contained card that combines closely related research topics into one evaluative check.
_Avoid_: Topic dump, stitched checklist

**Diagnostic Prompt**:
A sharp yes-or-no audit statement that helps the user judge whether a specific part of an artifact is already strong or needs improvement.
_Avoid_: Mini lesson, long-form explanation

**Deck Admission Rule**:
A new top-level deck qualifies only when it audits a distinct job-search artifact the user can inspect directly.
_Avoid_: Generic coaching topic, behavior habit deck

## Relationships

- An **Assessment Deck** contains many **Cards**
- A completed **Assessment Deck** leads to one **Review Summary**
- A **Review Summary** includes only **Cards** flagged for improvement
- The **LinkedIn Deck** is one type of **Assessment Deck**
- The **Deck Catalog** contains many **Assessment Decks**
- A **First-Class Deck** appears inside the **Deck Catalog**
- The **LinkedIn Deck** is a **First-Class Deck**
- A **Compact Deck** favors signal over coverage
- The **LinkedIn Deck** is a **Compact Deck**
- A **Self-Contained Card** belongs to one **Assessment Deck**
- The **LinkedIn Deck** should use **Self-Contained Cards**
- **Section Coverage** can be broader than card count when topics are merged thoughtfully
- A **Merged Card** helps a **Compact Deck** preserve broad **Section Coverage**
- A **Card** should begin with one **Diagnostic Prompt**
- A new **First-Class Deck** should satisfy the **Deck Admission Rule**

## Example dialogue

> **Dev:** "Should we add this as a new **Assessment Deck** or as more **Cards** inside an existing one?"
> **Domain expert:** "Make it a new **Assessment Deck** only if it evaluates a distinct job-search artifact, not just a subtopic of an existing deck."

> **Dev:** "Does **LinkedIn Deck** include networking habits too?"
> **Domain expert:** "No, the **LinkedIn Deck** audits the profile itself; networking behavior is a separate concern."

> **Dev:** "Are we still designing a fixed pair of decks on the home screen?"
> **Domain expert:** "No, the home screen is a **Deck Catalog** that starts small but should support more top-level decks over time."

> **Dev:** "Should the **LinkedIn Deck** stay hidden until a larger catalog redesign?"
> **Domain expert:** "No, it should ship as a **First-Class Deck** and be visible on the home screen when available."

> **Dev:** "The research has many sections. Should the **LinkedIn Deck** cover everything?"
> **Domain expert:** "No, keep it a **Compact Deck** with only the highest-signal profile checks."

> **Dev:** "Can a **LinkedIn Deck** card ask the user to compare LinkedIn against their CV?"
> **Domain expert:** "No, use **Self-Contained Cards** that can be answered from LinkedIn alone."

> **Dev:** "If the **LinkedIn Deck** stays compact, do we have to drop lower-priority sections entirely?"
> **Domain expert:** "No, keep broad **Section Coverage**, but merge lower-priority topics so the deck stays compact."

> **Dev:** "Do all LinkedIn research sections need separate cards?"
> **Domain expert:** "No, use **Merged Cards** so the deck covers all sections without becoming too long."

> **Dev:** "Should the card prompt teach LinkedIn strategy directly?"
> **Domain expert:** "No, start with a **Diagnostic Prompt** and keep the teaching in the supporting guidance."

> **Dev:** "Can we add any useful career topic as a new top-level deck later?"
> **Domain expert:** "No, a new top-level deck must satisfy the **Deck Admission Rule** by auditing a distinct, directly inspectable artifact."

## Flagged ambiguities

- "deck" was used ambiguously to mean either a slide presentation or an in-app assessment flow; resolved: in this product, **Assessment Deck** is the canonical term.
- "LinkedIn" could blur profile quality with networking behavior; resolved: **LinkedIn Deck** refers to profile assessment only.
- "home decks" could imply a permanently fixed set; resolved: the home screen is a **Deck Catalog** that may grow over time.
- "new deck" could mean draft-only content; resolved: the **LinkedIn Deck** should ship as a **First-Class Deck**.
- "complete coverage" could imply turning research notes directly into cards; resolved: the **LinkedIn Deck** is a **Compact Deck**, not an exhaustive checklist.
- "LinkedIn quality" could drift into CV or portfolio consistency checks; resolved: the **LinkedIn Deck** uses **Self-Contained Cards** answerable within LinkedIn.
- "all sections" could imply one card per research heading; resolved: preserve **Section Coverage** by merging related topics when needed.
- "all sections" could also imply a long deck; resolved: use **Merged Cards** to keep the **LinkedIn Deck** compact.
- "helpful copy" could drift into lesson-style cards; resolved: each **Card** starts with a **Diagnostic Prompt** and teaches through guidance.
- "future deck" could mean any career topic; resolved: new top-level decks must satisfy the **Deck Admission Rule**.
