# Gap Assessment

Gap Assessment is a finite, deck-based diagnostic product for evaluating job-search materials. This context file defines the product terms that shape content, navigation, and scope decisions.

## Language

**Assessment Deck**:
A top-level in-app diagnostic composed of fixed cards that evaluate one job-search artifact or surface.
_Avoid_: Slide deck, presentation, module

**Card**:
A single evaluative prompt inside an assessment deck with supporting guidance and follow-up steps.
_Avoid_: Slide, screen tip, lesson

**Card ID**:
A stable Card identity used to match saved answers to their source Card across saved progress and deck content changes.
_Avoid_: Card position, carousel index, prompt text

**Review Summary**:
The post-completion view that collects only the cards marked as needing improvement.
_Avoid_: Results page, report, feedback feed

**Improvement Collection**:
A read-only cross-deck view that collects answered Cards flagged for improvement from the current user/session's latest local saved progress of each currently visible First-Class Deck.
_Avoid_: Global review summary, need-work deck, failure pile

**Improve Destination**:
The Global Navigation destination label for the Improvement Collection, shown without a flagged-card count.
_Avoid_: Needs Work, Failure List, Improvement Collection label, badge count

**Deck-Ordered Collection**:
An Improvement Collection ordering rule where flagged Cards are presented by source Assessment Deck in Deck Catalog order, preserving original Card order within each deck.
_Avoid_: Random card feed, priority queue, grouped report

**Source Deck Title**:
The Assessment Deck name shown in the expanded detail view for a Card inside the Improvement Collection.
_Avoid_: Category tag, hidden deck metadata, masonry tile subtitle

**Masonry Overview**:
The deck-ordered tiled overview used by the Improve Destination to show flagged Cards as compact title-only entries with deck-color highlights.
_Avoid_: Random gallery feed, deckless tile wall, ornamental showcase

**Improvement Sheet**:
The bottom-sheet detail surface opened from a Card in the Masonry Overview to show the Source Deck Title and full Card content.
_Avoid_: Separate full-screen route, editable task card, source-deck jump

**Clear Improvement State**:
The only empty state shown inside Improve after at least one Assessment Deck has saved progress and no latest saved progress contains Cards flagged for improvement.
_Avoid_: Empty deck, no-results page, completion celebration

**Improve Access Gate**:
The rule that blocks access to Improve until the current user/session has at least one saved answer in a visible First-Class Deck, then shows a toast instead of opening the screen.
_Avoid_: Ungated empty gallery, unlocked-on-open, hidden nav item

**Global Navigation**:
The persistent app navigation surface on top-level screens that provides access to cross-product destinations.
_Avoid_: Deck controls, card actions, review summary links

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

**Sonic Feedback**:
Short, restrained audio cues tied to meaningful transitions in the diagnostic flow.
_Avoid_: Sound effects, game sounds, celebration sounds

**Committed State Change**:
A user action or system transition that changes assessment progress, navigation state, or saved review state.
_Avoid_: Hover feedback, drag feedback, decorative motion

**Sonic Feedback Toggle**:
A visible Home screen submenu control that lets the user turn Sonic Feedback off or back on.
_Avoid_: Hidden audio setting, reduced-motion setting

**Confirm Cue**:
A Sonic Feedback cue for a Card response that marks evidence as already present.
_Avoid_: Success sound, correct-answer sound

**Flag Cue**:
A Sonic Feedback cue for a Card response that marks evidence as needing review.
_Avoid_: Failure sound, wrong-answer sound

**Deck Admission Rule**:
A new top-level deck qualifies only when it audits a distinct job-search artifact the user can inspect directly.
_Avoid_: Generic coaching topic, behavior habit deck

## Relationships

- An **Assessment Deck** contains many **Cards**
- A **Card ID** identifies a **Card** independently of its display position
- A completed **Assessment Deck** leads to one **Review Summary**
- A **Review Summary** includes only **Cards** flagged for improvement
- An **Improvement Collection** includes answered **Cards** flagged for improvement from the current user/session's latest local saved progress of each currently visible **First-Class Deck**
- A **Deck-Ordered Collection** presents the **Improvement Collection** by source **Assessment Deck**
- A **Masonry Overview** presents the **Improvement Collection** as compact title-only entries
- An **Improvement Sheet** opens from the **Masonry Overview**
- A **Source Deck Title** identifies each **Card** inside the **Improvement Sheet**
- Cards in the **Improvement Sheet** show their full Card content
- A **Clear Improvement State** appears only when at least one **Assessment Deck** has saved progress and the **Improvement Collection** has no **Cards**
- The **Improve Access Gate** blocks the **Improve Destination** until at least one saved answer exists
- **Global Navigation** appears on top-level screens
- **Global Navigation** includes the **Deck Catalog** and the **Improvement Collection**
- The **Improvement Collection** is accessed from **Global Navigation**
- The **Improve Destination** opens the **Improvement Collection**
- The **Improve Destination** is always visible in **Global Navigation**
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
- **Sonic Feedback** supports meaningful transitions without turning the product into a game-like reward loop
- **Sonic Feedback** should occur only on a **Committed State Change**
- The **Sonic Feedback Toggle** controls whether **Sonic Feedback** plays
- **Confirm Cue** and **Flag Cue** are sibling diagnostic choices, not success and failure states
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

> **Dev:** "Should completing a deck play a celebration sound?"
> **Domain expert:** "No, use **Sonic Feedback** as a restrained completion cue, not a game-like reward."

> **Dev:** "Should a card make sound while the user drags it?"
> **Domain expert:** "No, only play **Sonic Feedback** once the drag produces a **Committed State Change**."

> **Dev:** "Should Sonic Feedback follow reduced motion?"
> **Domain expert:** "No, use a separate **Sonic Feedback Toggle** in the Home screen submenu."

> **Dev:** "Should 'Já fiz' sound successful and 'Preciso melhorar' sound wrong?"
> **Domain expert:** "No, use a **Confirm Cue** for present evidence and a **Flag Cue** for evidence that needs review."

> **Dev:** "Can we add any useful career topic as a new top-level deck later?"
> **Domain expert:** "No, a new top-level deck must satisfy the **Deck Admission Rule** by auditing a distinct, directly inspectable artifact."

> **Dev:** "Should cards flagged across multiple decks appear in each deck's **Review Summary** only?"
> **Domain expert:** "No, each deck still has its own **Review Summary**, but the cross-deck **Improvement Collection** gathers flagged cards from the latest saved progress of visible decks."

> **Dev:** "If someone completes the same **Assessment Deck** twice, should the **Improvement Collection** keep both sets of flagged cards?"
> **Domain expert:** "No, it should show only cards flagged in the latest saved progress of each visible **Assessment Deck**."

> **Dev:** "Should the **Improvement Collection** wait until a deck is completed before showing its flagged cards?"
> **Domain expert:** "No, it includes flagged cards from the latest saved progress of incomplete and completed visible decks."

> **Dev:** "Can unanswered cards from an incomplete deck appear in the **Improvement Collection**?"
> **Domain expert:** "No, only answered cards that were flagged for improvement appear."

> **Dev:** "If a user changes a card from flagged to confirmed inside a deck, should it stay in **Improve**?"
> **Domain expert:** "No, the **Improvement Collection** mirrors latest saved progress and removes cards that are no longer flagged."

> **Dev:** "Should saved answers match cards by deck position?"
> **Domain expert:** "No, use **Card ID** for stable card identity."

> **Dev:** "Should **Improve** combine flagged cards from multiple users or profiles?"
> **Domain expert:** "No, the **Improvement Collection** is scoped to the current user/session."

> **Dev:** "Does the **Improvement Collection** depend on server or account sync?"
> **Domain expert:** "No, it uses the current user/session's local saved progress."

> **Dev:** "Should the **Improvement Collection** include cards from hidden or removed decks?"
> **Domain expert:** "No, include only currently visible **First-Class Decks**."

> **Dev:** "Can the user mark a card as improved directly from the **Improvement Collection**?"
> **Domain expert:** "No, the first version of the **Improvement Collection** is read-only."

> **Dev:** "Should the **Improvement Collection** mix flagged cards from every deck randomly?"
> **Domain expert:** "No, use a **Deck-Ordered Collection** so cards are presented by source **Assessment Deck** in **Deck Catalog** order, while preserving original card order within each deck."

> **Dev:** "Should completed decks with no flagged cards appear as empty sections in the **Improvement Collection**?"
> **Domain expert:** "No, omit decks with no flagged cards; when all latest saved progress is clear, show the **Clear Improvement State**."

> **Dev:** "Can the **Clear Improvement State** appear before any deck is completed?"
> **Domain expert:** "It applies after at least one **Assessment Deck** has saved progress, even if the deck is not completed."

> **Dev:** "What should Improve do before any card answer is saved?"
> **Domain expert:** "Use the **Improve Access Gate** and show a toast instead of opening the screen."

> **Dev:** "Should the **Improvement Collection** be opened from a deck's **Review Summary**?"
> **Domain expert:** "No, it is a cross-product destination accessed from **Global Navigation**."

> **Dev:** "Should **Global Navigation** appear inside an active **Assessment Deck**?"
> **Domain expert:** "No, the first version of **Global Navigation** appears only on top-level screens."

> **Dev:** "Should the first **Global Navigation** include only the **Improvement Collection**?"
> **Domain expert:** "No, it includes both the **Deck Catalog** and the **Improvement Collection**."

> **Dev:** "Should the nav item be labeled **Improvement Collection**?"
> **Domain expert:** "No, use **Improve Destination** as the user-facing nav label for the **Improvement Collection**."

> **Dev:** "Should the **Improve Destination** show a flagged-card count?"
> **Domain expert:** "No, the first version uses the label without a count."

> **Dev:** "Should the **Improve Destination** be hidden before any saved answer exists?"
> **Domain expert:** "No, keep it visible in **Global Navigation**, but block entry with the **Improve Access Gate** until saved progress exists."

> **Dev:** "Should cards in the **Improvement Collection** hide which deck they came from?"
> **Domain expert:** "The compact tile can stay deck-light, but the expanded **Improvement Sheet** should show the **Source Deck Title** clearly."

> **Dev:** "Should the **Improvement Collection** show only each card's **Diagnostic Prompt**?"
> **Domain expert:** "No, show the full **Card** content so the user can review the flagged item clearly."

> **Dev:** "Should Improve behave like a free-form gallery feed?"
> **Domain expert:** "No, keep a **Masonry Overview** that still preserves the **Deck-Ordered Collection** rule."

> **Dev:** "Must the **Improvement Collection** remember the user's carousel position after they leave?"
> **Domain expert:** "No, position persistence is only an optional enhancement if it is trivial to implement."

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
- "sound effects" could imply game-like reward audio; resolved: use **Sonic Feedback** for restrained diagnostic transition cues.
- "drag sound" could imply continuous audio during movement; resolved: **Sonic Feedback** only plays on a **Committed State Change**.
- "accessibility preference" could conflate audio with motion sensitivity; resolved: use a separate **Sonic Feedback Toggle**.
- "success/failure sounds" could punish diagnostic honesty; resolved: use **Confirm Cue** and **Flag Cue** as neutral sibling choices.
- "future deck" could mean any career topic; resolved: new top-level decks must satisfy the **Deck Admission Rule**.
- "all need-work cards" could blur a per-deck **Review Summary** with a cross-deck view; resolved: use **Improvement Collection** for flagged cards gathered across the latest saved progress of visible **Assessment Decks**.
- "all completed deck results" could imply historical accumulation; resolved: the **Improvement Collection** uses only the latest saved progress of each visible **Assessment Deck**.
- "latest saved progress" could imply unanswered future cards; resolved: the **Improvement Collection** includes only answered cards flagged for improvement.
- "read-only" could imply stale contents; resolved: the **Improvement Collection** mirrors latest saved progress and removes cards no longer flagged.
- "original card order" could imply position-based identity; resolved: use **Card ID** to match saved answers to cards.
- "collection" could imply task management; resolved: the first **Improvement Collection** is read-only and does not change card status directly.
- "3D carousel" could sound like a domain concept; resolved: it was only one visual presentation, not the product concept itself.
- "all cards" could imply a mixed feed; resolved: the **Improvement Collection** should be a **Deck-Ordered Collection**.
- "deck order" could mean completion order; resolved: **Deck-Ordered Collection** uses **Deck Catalog** order.
- "empty collection" could mean no saved deck progress or no flagged cards; resolved: **Clear Improvement State** applies only after at least one **Assessment Deck** has saved progress.
- "blank state" could blur blocked access with a genuine empty result; resolved: use the **Improve Access Gate** before any saved answer exists, and reserve **Clear Improvement State** for an unlocked but empty Improve screen.
- "where to open the collection" could imply ownership by a single deck; resolved: the **Improvement Collection** is accessed from **Global Navigation**.
- "Improvement Collection" could be too formal for navigation copy; resolved: use **Improve Destination** as the nav label.
- "deck-ordered" could still leave individual cards ambiguous; resolved: each expanded **Improvement Sheet** shows a **Source Deck Title**.
- "gallery" could imply a new product area; resolved: it is a **Masonry Overview** presentation of the existing **Improvement Collection**.
- "persistence if possible" could imply a required state contract; resolved: carousel position persistence is optional only if trivial.
