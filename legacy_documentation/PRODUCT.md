> Legacy note: this file is historical and non-canonical.
> Canonical sources: /PRODUCT.md, /CONTEXT.md, and active specs under /openspec/specs/*.

# PRODUCT.md — Gap Assessment Mobile App

> **Core Product Definition:** Brand identity, users, tone, anti-references, and strategic principles.

---

## 1. Users

### Primary User (MVP)
**UX/Product Designers in active job search**

- **Profile:** Mid-to-senior designers actively applying for roles
- **Pain:** Unsure if their CV, portfolio, and LinkedIn profile meet hiring standards
- **Need:** Quick, tactical diagnosis of what's missing or broken
- **Behavior:** Want to check quality of materials before submitting applications
- **Context:** Likely revisiting materials between applications or after rejection patterns

### Explicitly Out of Scope (MVP)
- **Product Managers:** May be added post-MVP after designers are validated
- **Passive job seekers:** Those not actively applying (not urgent enough need)
- **Career coaches:** This is a self-service tool, not a coaching platform

---

## 2. Brand

### Brand Positioning
**"The pre-flight checklist for your job search materials"**

Like a pilot's checklist before takeoff — systematic, non-judgmental, essential. Not a companion or coach, but a **diagnostic instrument**.

### Brand Personality
- **Tactical, not emotional:** We surface gaps, not motivate
- **Evidence-based:** Every card backed by hiring/ATS reality
- **Respectful of time:** Fast, focused, no fluff
- **Honest broker:** Shows the brutal truth about what's missing
- **Empowering through clarity:** "Now you know what to fix"

### Visual/Experience Principles
- **Clean and uncluttered:** The content is complex enough; UI should be minimal
- **Fast and responsive:** Mobile interactions must feel instant
- **Purposeful animations:** Only to clarify state changes, never decorative
- **Scannable:** Users should grasp structure at a glance

---

## 3. Tone

### Voice Characteristics

**✅ We ARE:**
- **Direct:** "Your resume isn't ATS-friendly" not "Your resume might benefit from..."
- **Specific:** "Export from Figma, paste into Google Docs" not "Consider simplifying your format"
- **Educational:** Brief context on *why* each item matters
- **Action-oriented:** Every card ends with concrete steps
- **Non-judgmental:** "Preciso melhorar" not "You failed this"

**❌ We ARE NOT:**
- **Motivational:** No "You've got this!" or cheerleading
- **Vague:** No generic career advice
- **Apologetic:** No hedging ("maybe," "possibly," "you might want to...")
- **Conversational:** Not a chatbot or companion
- **Overwhelming:** No long paragraphs or essay-length tips

### Tone Examples

| ❌ Wrong Tone | ✅ Right Tone |
|--------------|--------------|
| "Great job so far! Let's make your resume even better!" | "Card 4 of 12 — Resume format check" |
| "You might want to consider adding metrics to show your impact..." | "Experiences need metrics and results, not just descriptions" |
| "I'm here to help you succeed in your job search journey!" | "Identify what's missing so you know what to improve" |
| "This is just a suggestion, but PDFs from Figma can sometimes be tricky..." | "PDFs from Figma aren't readable by ATS. Use Google Docs." |

### Language
- **Brazilian Portuguese** for MVP (target market)
- Short sentences, active voice
- Industry terms used correctly (ATS, case study, portfolio)
- Accessible to mid-level designers (avoid overly technical jargon)

---

## 4. Anti-References

### What This Is NOT

| ❌ We are NOT this | ✓ We ARE this |
|-------------------|---------------|
| **LinkedIn Learning** (long-form courses) | Quick diagnostic checklist |
| **Notion templates** (structure without feedback) | Opinionated assessment of your actual state |
| **Grammarly** (AI-powered live editing) | Manual self-assessment with expert guidance |
| **Career coaching apps** (Pathful, The Muse) | Tactical gap finder, not ongoing relationship |
| **Job trackers** (Huntr, Teal) | Material quality checker, not application tracker |
| **Portfolio builders** (Semplice, Cargo) | Diagnostic tool, not creation tool |

### Key Differentiators
1. **Speed:** Complete a full assessment in 10-15 minutes
2. **No account needed:** Zero friction to value
3. **Offline-first:** Works without internet after download
4. **Mobile-native:** Designed for thumb-driven interaction (swipe, tap)
5. **Finite scope:** A small fixed set of decks with finite card counts, then you're done — not an infinite feed

---

## 5. Strategic Principles

These guide every product decision:

### Principle 1: **Diagnostic Over Prescriptive**
- **What it means:** We identify gaps; we don't build your resume for you
- **Why:** Users need clarity on *what* to fix, not hand-holding on *how*
- **Example:** Card says "Add metrics to experiences" + brief tip, not a wizard to input metrics

### Principle 2: **Evidence Beats Opinion**
- **What it means:** Every card reflects hiring/ATS reality, not design trends
- **Why:** Users trust hard truths over soft advice
- **Example:** "ATS can't read Figma PDFs" is a technical fact, not a style preference

### Principle 3: **Finite Over Infinite**
- **What it means:** Small fixed decks with known endings, not endless content
- **Why:** Anxiety comes from not knowing the scope; finitude is calming
- **Example:** Progress indicator shows "Card 4 of 12" — you can see the end

### Principle 4: **Clarity Over Comfort**
- **What it means:** Honest assessment even if it stings
- **Why:** False comfort wastes users' time; clarity accelerates improvement
- **Example:** If 8 out of 12 cards are "Preciso melhorar," we show that honestly

### Principle 5: **Speed Over Depth**
- **What it means:** Fast feedback loop beats comprehensive guides
- **Why:** Users in job search need to move quickly between applications
- **Example:** Each card = 30 seconds to read + decide, not 5-minute deep dive

### Principle 6: **Mobile-First, Not Mobile-Also**
- **What it means:** Designed for phone use, not desktop scaled down
- **Why:** Users check materials during commute, between meetings, on couch
- **Example:** Swipe gestures are primary interaction, buttons are fallback

### Principle 7: **No Dark Patterns**
- **What it means:** No upsells, no locks, no "upgrade to see results"
- **Why:** Users in job search are vulnerable; we won't exploit that
- **Example:** Every deck card + full review screen available in free app

### Principle 8: **Local Over Cloud**
- **What it means:** Data stays on device, no accounts, no sync (MVP)
- **Why:** Reduces friction, protects privacy, works offline
- **Example:** Progress persists in local storage; lost if app deleted (acceptable trade-off)

---

## 6. Success Criteria

### Product-Market Fit Signals
1. **Completion rate >50%:** Users who open app finish at least one deck
2. **Return rate >30%:** Users who finish one deck come back for another
3. **Organic sharing:** Users screenshot review screen and share on LinkedIn/Twitter (observed behavior, not tracked)

### Anti-Metrics (What We Won't Optimize For)
- Time spent in app (faster is better)
- Daily active users (this is a 1-2 session tool)
- Engagement scores (we want users to leave once diagnosed)

---

## 7. Relationship to Other Products

### Chrome Extension (Separate Product)
- **Different job:** Extension = evaluate job postings; App = assess your materials
- **No integration in MVP:** Independent tools, no data sharing
- **Conceptual alignment:** Both tactical tools for active job search
- **Future possibility:** If validated, could sync "vagas aplicadas" with "materiais prontos"

### Future Products (Post-MVP)
- **Weekly planner:** "Help me plan what to do next this week" (JTBD #2)
- **PM deck:** Separate assessment for Product Manager materials
- **Desktop version:** If mobile validation shows demand for deeper dives

---

## 8. Brand Guardrails

### Always Allowed ✅
- Emojis in cards (sparingly, for visual anchors)
- Bold declarations ("Your resume isn't ATS-friendly")
- Specific instructions ("1. Export from Figma 2. Paste into Google Docs")
- Technical accuracy over friendliness

### Never Allowed ❌
- Fake progress or gamification (no streaks, badges, points)
- Upsells or paywalls
- Vague advice ("Consider improving your resume")
- Motivational language ("You can do this!")
- Artificial scarcity ("Only 3 checks per day")

---

## 9. Brand Testing Questions

When considering a feature/copy change, ask:

1. **Does this help users identify gaps faster?** (Speed test)
2. **Is this based on hiring reality or design opinion?** (Evidence test)
3. **Would this work on a phone during a commute?** (Mobile test)
4. **Does this respect users' time and intelligence?** (Respect test)
5. **Is this essential to the diagnostic, or nice-to-have?** (Scope test)

If any answer is "no," reconsider the change.

---

## Version History
- **v1.0** — May 2026 — Initial product definition post requirements validation
