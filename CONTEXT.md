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

**Global Navigation**:
The persistent app navigation surface on top-level screens that provides access to cross-product destinations.
_Avoid_: Deck controls, card actions, review summary links

**Entry Ritual**:
A standalone top-level experience in Global Navigation that presents a visually immersive next-step recommendation to motivate the user's next action on their materials.
_Avoid_: Magic trick, Improve tab, decorative mini-game

**Ritual Evidence Gate**:
The one-time unlock rule that keeps the Entry Ritual unavailable until at least 3 flagged-for-improvement Cards exist in the latest saved progress to support a credible next-step recommendation.
_Avoid_: Always-on ritual, random unlock, decorative tab

**Ritual Locked State**:
The visible but unavailable Entry Ritual state that explains the evidence needed before the ritual can open.
_Avoid_: Hidden tab, blank screen, unexplained disable state

**Ritual Recovery Action**:
The single action in the Ritual Locked State that returns the user to the Deck Catalog to gather enough flagged Cards.
_Avoid_: Multi-action hub, dead-end lock screen, hidden route out

**Cross-Deck Reading**:
A cross-deck synthesis in the Entry Ritual that interprets flagged-for-improvement Cards together to identify one concrete next action on the user's materials.
_Avoid_: Single-deck reading, per-deck ritual mode, isolated deck result

**Next Focus**:
The one specific flagged-for-improvement Card that the Entry Ritual tells the user to work on next in their materials.
_Avoid_: Personality truth, abstract diagnosis, vague priority, grouped results

**Pre-Reveal Ritual State**:
The facedown ritual step that lets the user reveal one Next Focus at reveal time without computing or preserving it early.
_Avoid_: Precomputed recommendation, hidden reveal step, alternate recommendation chooser, reshuffle action

**Focus Repetition Guard**:
The rule that avoids recommending the same Next Focus again when other flagged-for-improvement Cards are available.
_Avoid_: Same-card loop, random reshuffle, permanent exclusion

**Daily Focus Lock**:
The same-day rule that keeps the user's revealed Next Focus on the same flagged-for-improvement Card for the rest of the day.
_Avoid_: Permanent recommendation, multi-day memory, deck-level lock

**Focus Reminder Action**:
The revealed-focus action that schedules one same-day reminder for the current Daily Focus Lock using the longest available fallback from 3 hours, 1 hour, 30 minutes, 15 minutes, then 5 minutes, replacing any previous reminder for that same lock, and otherwise says there is not much time left today while keeping the user on the current Ritual Focus Surface.
_Avoid_: Notification toggle, global notification setting, reminder center

**Focus Reminder**:
The pending same-day reminder attached to one Daily Focus Lock.
_Avoid_: Notification preference, recurring alert, inbox item

**Focus Reminder Toast**:
The transient confirmation shown on the Deck Catalog immediately after the Focus Reminder Action schedules or replaces a Focus Reminder and exits the ritual, using a time-specific message in the user's local time format such as `Reminder set for 3:15 PM.`.
_Avoid_: System notification, persistent banner, completion celebration

**Focus Reminder Denied Toast**:
The transient feedback shown on the current Ritual Focus Surface when the Focus Reminder Action cannot schedule a Focus Reminder because permission was denied, using the message `Reminders are off for this app.`.
_Avoid_: Silent failure, persistent warning, system notification

**Focus Reminder Unsupported Toast**:
The transient feedback shown on the current Ritual Focus Surface when the Focus Reminder Action cannot schedule a Focus Reminder because the current platform does not support it, using the message `Reminders aren't available`.
_Avoid_: Silent failure, persistent warning, system notification

**Focus Reminder Hint**:
The passive Ritual Focus Surface text that shows a Focus Reminder is already active for the current Daily Focus Lock.
_Avoid_: Primary action, reminder history, persistent toast

**Focus Completion Screen**:
A dedicated congratulation screen shown when the locked Next Focus is no longer flagged-for-improvement after saved progress updates.
_Avoid_: Silent unlock, generic success toast, automatic next recommendation

**No-Focus State**:
A simple Entry Ritual state shown after the ritual has already been unlocked when no flagged-for-improvement Cards currently remain and no Daily Focus Lock is active.
_Avoid_: Celebration replay, locked ritual, hidden destination

**Ritual Reveal Action**:
The main ritual action that reveals the facedown card and computes today's Next Focus at that moment.
_Avoid_: Hidden reveal step, alternate recommendation chooser, reshuffle action

**Ritual Focus Surface**:
The revealed one-card ritual surface that keeps the recommended Next Focus visible without dropping the user into the full deck flow.
_Avoid_: Full deck flow, grouped results screen, generic evidence page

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

**Sonic Source Asset**:
A raw audio file used to produce a Sonic Feedback cue without defining that cue's product meaning.
_Avoid_: Canonical cue name, user-facing cue label

**Deck Admission Rule**:
A new top-level deck qualifies only when it audits a distinct job-search artifact the user can inspect directly.
_Avoid_: Generic coaching topic, behavior habit deck

## Relationships

- An **Assessment Deck** contains many **Cards**
- A **Card ID** identifies a **Card** independently of its display position
- A completed **Assessment Deck** leads to one **Review Summary**
- A **Review Summary** includes only **Cards** flagged for improvement
- **Global Navigation** appears on top-level screens
- **Global Navigation** includes the **Deck Catalog** and the **Entry Ritual**
- The **Entry Ritual** is the second permanent top-level destination in **Global Navigation**
- A separate cross-deck flagged-card browser is not part of v1
- The **Entry Ritual** is accessed from **Global Navigation**
- The **Ritual Evidence Gate** controls when the **Entry Ritual** can open
- The **Ritual Evidence Gate** opens once after at least 3 flagged-for-improvement **Cards** exist in latest saved progress
- The **Ritual Locked State** appears only before the **Ritual Evidence Gate** has ever been met
- The **Ritual Recovery Action** returns the user from the **Ritual Locked State** to the **Deck Catalog**
- The **Entry Ritual** uses a **Cross-Deck Reading**
- The **Cross-Deck Reading** considers only flagged-for-improvement **Cards** from the latest saved progress of currently visible **Assessment Decks** that are still openable **Cards**
- The **Cross-Deck Reading** reveals one **Next Focus**
- A **Next Focus** is exactly one flagged-for-improvement **Card**
- The **Entry Ritual** presents the **Next Focus** directly
- The **Entry Ritual** includes one **Pre-Reveal Ritual State** before revealing the **Next Focus**
- The **Pre-Reveal Ritual State** offers one reveal action, not a different **Next Focus**
- Leaving the **Pre-Reveal Ritual State** without revealing does not preserve a same-day focus and the next visit recomputes from latest saved progress
- The **Cross-Deck Reading** uses a **Focus Repetition Guard**
- The **Focus Repetition Guard** picks the first flagged-for-improvement **Card** in **Deck Catalog** order that is not the last started **Next Focus**, and repeats only when no other flagged **Cards** remain
- Revealing the ritual card updates which **Next Focus** counts as the last started **Next Focus**
- The remembered last started **Next Focus** resets only at the next local day boundary
- Choosing `later` preserves the same-day **Daily Focus Lock** on the current **Next Focus**
- Choosing `later` returns the user to the **Deck Catalog**
- Revealing the ritual card creates a **Daily Focus Lock**
- Reopening the **Entry Ritual** during an active **Daily Focus Lock** resumes the same **Ritual Focus Surface** immediately
- While the **Ritual Focus Surface** is visible during an active **Daily Focus Lock**, the user sees a live countdown to the next local day boundary
- The **Focus Reminder Action** schedules one reminder for the current **Daily Focus Lock** using the longest available fallback from 3 hours, 1 hour, 30 minutes, 15 minutes, then 5 minutes, replaces any previous reminder for that same lock, and otherwise says there is not much time left today while keeping the user on the current **Ritual Focus Surface**
- A **Focus Reminder** belongs to exactly one **Daily Focus Lock**
- The **Focus Reminder Action** requests notification permission when needed before scheduling a **Focus Reminder**
- If notification permission is denied or unavailable, the **Focus Reminder Action** does not schedule a **Focus Reminder** and keeps the user on the current **Ritual Focus Surface**
- If notification permission is denied, the current **Ritual Focus Surface** shows a **Focus Reminder Denied Toast**
- If the current platform does not support reminders, the current **Ritual Focus Surface** shows a **Focus Reminder Unsupported Toast**
- The **Focus Reminder Action** keeps the same action label before and after a **Focus Reminder** already exists for the current **Daily Focus Lock**
- Scheduling or replacing a **Focus Reminder** shows one **Focus Reminder Toast**
- A resumed **Ritual Focus Surface** can show one **Focus Reminder Hint** for the active **Focus Reminder**
- Persistent **Focus Reminder** state is shown inside the **Entry Ritual**, not on the **Deck Catalog**
- Opening a live **Focus Reminder** returns the user to the locked **Ritual Focus Surface**
- A **Daily Focus Lock** expires at the next local day boundary and the next **Entry Ritual** visit recomputes from latest saved progress
- When a **Daily Focus Lock** ends, any pending **Focus Reminder** for that lock is canceled
- Opening a stale **Focus Reminder** routes to the current normal **Entry Ritual** state instead of reviving the expired **Daily Focus Lock**
- If the source **Assessment Deck** of a locked **Next Focus** stops being currently visible during the same day, the **Daily Focus Lock** still keeps that same **Next Focus** for the rest of the day
- If a locked **Next Focus** is no longer an openable **Card**, the **Daily Focus Lock** ends and the **Entry Ritual** returns to its normal unlocked starting state so the user can pick another **Next Focus**
- When saved progress updates make the locked **Next Focus** no longer flagged-for-improvement, the **Focus Completion Screen** appears immediately
- When a locked **Next Focus** is no longer flagged-for-improvement, the **Daily Focus Lock** ends and the **Focus Completion Screen** appears
- The **Focus Completion Screen** stops at celebration, offers no new **Next Focus**, and returns the user to the **Deck Catalog**
- After the **Entry Ritual** has been unlocked, if no eligible flagged-for-improvement **Cards** remain and no **Daily Focus Lock** is active, the **No-Focus State** appears
- The **No-Focus State** includes one continue action that returns the user to the **Deck Catalog**
- Returning to the **Deck Catalog** from the **Entry Ritual** does not highlight a deck or card
- The **Cross-Deck Reading** chooses the **Next Focus** directly without **Diagnostic Pattern** categories
- Revealing the ritual card shows the **Ritual Focus Surface** for the **Next Focus**
- The **Ritual Focus Surface** stays on the same **Next Focus** for the rest of the day
- The **Ritual Reveal Action** opens the **Ritual Focus Surface**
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
- A **Sonic Source Asset** may be replaced without changing the **Sonic Feedback** cue's product meaning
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
- "original card order" could imply position-based identity; resolved: use **Card ID** to match saved answers to cards.
- "3D carousel" could sound like a domain concept; resolved: it was only one visual presentation, not the product concept itself.
- "whether v1 should keep a separate cross-deck flagged-card browser" could split the product around two competing next-step surfaces; resolved: remove the **Improvement Collection** from v1 and let the **Entry Ritual** be the only cross-deck flagged-card experience.
- "whether **Improve** and **Entry Ritual** should coexist in top-level navigation" could split the product purpose; resolved: replace **Improve** in **Global Navigation** and make **Entry Ritual** the second permanent top-level destination next to the **Deck Catalog**.
- "persistence if possible" could imply a required state contract; resolved: carousel position persistence is optional only if trivial.
- "magic trick" could imply game-like or deceptive behavior; resolved: use **Entry Ritual** as the product term for a standalone immersive card-selection experience that motivates the user's next action on their materials.
- "what is this feature for?" could blur diagnosis with action; resolved: the **Entry Ritual** should answer "what should I work on next?" rather than "what pattern is strongest?"
- "only after enough flagged cards" could stay subjective; resolved: the **Ritual Evidence Gate** determines whether the **Entry Ritual** has enough flagged-card evidence to open.
- "enough flagged cards" could still be interpreted inconsistently; resolved: the **Ritual Evidence Gate** requires at least 3 flagged-for-improvement **Cards** in latest saved progress.
- "what happens if flagged-card evidence drops later?" could make the gate feel like a brittle ongoing threshold; resolved: the **Ritual Evidence Gate** is a one-time unlock and does not relock the **Entry Ritual** after it has been met once.
- "before unlock" could imply hiding or removing the feature; resolved: keep a visible **Ritual Locked State** that explains the evidence needed.
- "what to do while locked" could stay passive; resolved: include one **Ritual Recovery Action** back to the **Deck Catalog**.
- "standalone ritual" could drift into deck-specific behavior; resolved: the **Entry Ritual** uses a **Cross-Deck Reading**.
- "which flagged cards are even eligible for the ritual?" could drift beyond the user's current reachable scope; resolved: the **Cross-Deck Reading** considers only flagged-for-improvement **Cards** from the latest saved progress of currently visible **Assessment Decks** that are still openable **Cards**.
- "what if saved progress still flags a card that can no longer be opened?" could let stale data block a valid recommendation; resolved: the **Cross-Deck Reading** skips unavailable cards and picks only from openable flagged **Cards**.
- "what does the ritual actually give the user?" could stay abstract; resolved: the **Cross-Deck Reading** should reveal one **Next Focus**.
- "one concrete thing" could still imply a grouped set; resolved: a **Next Focus** is exactly one flagged-for-improvement **Card**.
- "different outcomes" could drift into a heavier diagnosis product; resolved: the **Cross-Deck Reading** chooses the **Next Focus** directly instead of revealing **Diagnostic Pattern** categories.
- "choose one of three cards" could add fake choice before action; resolved: the **Entry Ritual** presents the **Next Focus** directly instead of making the user pick among outcome cards.
- "present it directly" could imply computing and preserving a focus too early; resolved: the **Entry Ritual** includes one **Pre-Reveal Ritual State** before revealing the **Next Focus**.
- "what if the user wants to leave before reveal?" could create a hidden same-day focus; resolved: leaving the **Pre-Reveal Ritual State** without revealing preserves nothing and the next visit recomputes from latest saved progress.
- "what updates the remembered last started **Next Focus**?" could drift into tracking every shown screen; resolved: revealing the ritual card updates which **Next Focus** counts as the last started **Next Focus**.
- "simple stable rule" could still repeat the same card forever; resolved: the **Cross-Deck Reading** uses a **Focus Repetition Guard** when other flagged-for-improvement **Cards** are available.
- "avoid repeating the same focus" could grow into a heavy ranking system; resolved: use a simple rotation rule based on **Deck Catalog** order and the last started **Next Focus**.
- "when should the remembered last started **Next Focus** stop mattering?" could drift into stale forever-memory or immediate same-day reset; resolved: the remembered last started **Next Focus** resets only at the next local day boundary.
- "`later`" could imply either a dismissed recommendation or a sticky same-day focus; resolved: choosing `later` returns the user to the **Deck Catalog** while preserving the current day's **Daily Focus Lock** on the revealed **Next Focus**.
- "`later`" could also become a forced redirect; resolved: choosing `later` returns the user to the **Deck Catalog**.
- "stay on the same card for the day" could conflict with leaving the ritual for later; resolved: revealing the ritual card creates the **Daily Focus Lock**, and choosing `later` keeps that same-day lock active for the next visit.
- "notification feature" could imply a persistent preference or generic alerts; resolved: use **Focus Reminder Action** for the one-tap action that schedules one same-day reminder for the current **Daily Focus Lock** using the longest available fallback from 3 hours, 1 hour, 30 minutes, 15 minutes, then 5 minutes, and otherwise says there is not much time left today before returning the user to the **Deck Catalog**.
- "multiple reminder taps" could imply stacking reminders for one focus; resolved: the **Focus Reminder Action** replaces the previous reminder for the same **Daily Focus Lock** instead of adding another one.
- "failed reminder tap" could silently become a plain exit; resolved: when no same-day reminder can be scheduled, the **Focus Reminder Action** keeps the user on the current **Ritual Focus Surface** and says there is not much time left today.
- "what if the reminder survives after the focus stops being valid?" could leave a stale notification behind; resolved: when a **Daily Focus Lock** ends for any reason, any pending **Focus Reminder** for that lock is canceled.
- "what if notification permission is missing?" could make the action exit without doing its job; resolved: the **Focus Reminder Action** requests permission when needed and, if permission is denied or unavailable, keeps the user on the current **Ritual Focus Surface** without scheduling a **Focus Reminder**.
- "what should unsupported platforms or denied reminders tell the user?" could leave the failure state too implicit; resolved: denied permission shows a **Focus Reminder Denied Toast** with `Reminders are off for this app.`, while unsupported platforms show a **Focus Reminder Unsupported Toast** with `Reminders aren't available` on the current **Ritual Focus Surface**.
- "should the action switch to an update state after scheduling?" could create a second visible mode for the same behavior; resolved: the **Focus Reminder Action** keeps the same label even when it replaces an existing **Focus Reminder** for the current **Daily Focus Lock**.
- "how does the user know a reminder exists if the button label never changes?" could hide reminder replacement too much; resolved: scheduling or replacing a **Focus Reminder** shows a **Focus Reminder Toast**, and resumed visits can show a passive **Focus Reminder Hint**.
- "where should the reminder confirmation appear if the ritual exits right away?" could make success feedback easy to miss; resolved: the **Focus Reminder Toast** appears on the **Deck Catalog** after the ritual exits.
- "should the Deck Catalog carry ongoing reminder state too?" could leak ritual state into a different top-level surface; resolved: persistent **Focus Reminder** state stays inside the **Entry Ritual**, not on the **Deck Catalog**.
- "how does the user know what silent replacement changed?" could stay too hidden if the button label never changes; resolved: the **Focus Reminder Toast** uses a time-specific confirmation in the user's local time format, such as `Reminder set for 3:15 PM.`.
- "where should the reminder bring the user back?" could bypass the ritual surface entirely; resolved: opening a live **Focus Reminder** returns the user to the locked **Ritual Focus Surface** instead of opening the source deck directly.
- "what if the user taps a stale reminder after the lock ended?" could accidentally resurrect expired focus; resolved: opening a stale **Focus Reminder** routes to the current normal **Entry Ritual** state instead of reviving the expired **Daily Focus Lock**.
- "what if the user reopens the **Entry Ritual** later that same day after already revealing a focus?" could make the lock feel soft or optional; resolved: while the **Daily Focus Lock** is active, reopening the **Entry Ritual** resumes the same **Ritual Focus Surface** immediately.
- "what ends 'daily' if the card still needs work tomorrow?" could leave the lock effectively multi-day; resolved: the **Daily Focus Lock** expires at the next local day boundary and the next **Entry Ritual** visit recomputes from latest saved progress.
- "should a revealed focus break if its deck stops being currently visible later that day?" could make the lock feel unstable; resolved: once revealed, the **Daily Focus Lock** keeps the same **Next Focus** for the rest of the day even if its source **Assessment Deck** stops being currently visible.
- "what if the revealed focus becomes impossible to open later that same day?" could tempt a hidden error state or silent substitution; resolved: end the **Daily Focus Lock** and return to the normal unlocked **Entry Ritual** starting state so the user can pick another **Next Focus**, with no dedicated unavailability message.
- "when should completion be shown after the focused card is fixed?" could leave the unlock invisible or delayed; resolved: if saved progress updates make the locked **Next Focus** no longer flagged-for-improvement, show the **Focus Completion Screen** immediately.
- "what if the focused card is fixed later that same day?" could leave the lock stale; resolved: end the **Daily Focus Lock** and show a dedicated **Focus Completion Screen**.
- "a congratulation screen" could become another recommendation funnel; resolved: the **Focus Completion Screen** stops at celebration, offers no new **Next Focus**, and returns the user to the **Deck Catalog**.
- "what should the ritual do after unlock when there is nothing left to recommend?" could wrongly reuse celebration or re-lock the feature; resolved: show a simple **No-Focus State** and return the user to the **Deck Catalog**.
- "what if flagged cards still exist in saved progress but none are currently eligible to open?" could create a second empty-state concept; resolved: use the same **No-Focus State** whenever no eligible flagged-for-improvement **Cards** remain.
- "should the no-focus outcome bounce the user away automatically?" could make the ritual feel abrupt or invisible; resolved: the **No-Focus State** includes one continue action that returns the user to the **Deck Catalog**.
- "returning to the Deck Catalog" could become another guided funnel; resolved: it returns to the normal unmodified **Deck Catalog** without highlighting a deck or card.
- "how the recommendation is picked" could still become overengineered; resolved: the first **Entry Ritual** should choose the **Next Focus** directly without pattern scoring categories.
- "why this card was chosen" could imply a required explanation layer; resolved: the first **Entry Ritual** presents the **Next Focus** without a reason.
- "revealing the card" could still imply a full deck jump; resolved: it opens the **Ritual Focus Surface** for the **Next Focus**.
- "what happens after the recommendation" could stay open-ended; resolved: the **Ritual Reveal Action** opens the **Ritual Focus Surface**.
