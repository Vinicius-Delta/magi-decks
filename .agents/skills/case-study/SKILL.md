---
name: case-study
description: Builds a concise 4-slide portfolio case study outline (problem and evidence, role and collaboration, trade-offs and explorations, final output and outcomes) for any design project, led by high-craft visuals. Use when the user wants to create, outline, or restructure a case study, portfolio piece, or project story, or says "case study", "case story", "portfolio slides", "tell the story of this project". Interviews the user first, never invents metrics or quotes, and outputs a slide-by-slide outline (copy + visual direction) ready to build in Figma. Not for building the visuals themselves.
---

# Case Study Skill

Turns any finished (or near-finished) design project into a 4-slide case study outline. Project-agnostic: it works from what the user tells you and from any project files they point to, never from assumptions.

## How it should feel

The case study is read by a hiring manager in about 90 seconds. Every choice below serves that.

- **Visual-first.** The final work opens the story. Text supports the image, never the reverse. Aim for 70-80% of each slide as visual, and keep body copy under about 40 words per slide.
- **Confident and plain.** First person, active voice, short sentences. "I owned the look. The team made it real." No jargon, buzzwords, or filler such as "leveraged", "synergy", "seamless", "delightful journey". Headlines are short and specific, with a touch of personality, never generic ("Problem", "Solution").
- **Honest.** Credit the team plainly. Show the real conflict, including what got dialed back. Admit when evidence is qualitative. Credibility beats polish.
- **Sparse by design.** One idea per slide. If a slide feels crowded, remove text before shrinking it. Prefer two callouts over a table, and one big image over a split.
- **Warm, not salesy.** Quotes and learnings sound like real people, not testimonials written for marketing.

## Hard rules

1. **Never invent** metrics, quotes, names, titles, or outcomes. Use placeholders like `[Title]` and flag them. If there are no metrics, say the evidence is qualitative and lean on briefs, stakeholder feedback, and before/after.
2. **Quotes are verbatim**, with first name and role (or a generic label if the user prefers).
3. **Confidentiality first.** Ask what can be shown publicly. Avoid internal strategy language, and flag screenshots with real names, faces, or UI tooltips that need blurring or cropping.
4. **Confirm each step.** Interview first, propose the plan, then draft one slide at a time and wait for approval before the next. Don't dump all four slides unprompted.
5. **Don't build the visuals.** Recommend Figma for production-ready decks and give frame direction only.

## Process

### 1. Interview (use the ask_question tool until context is clear)
Ask, in small batches:
- Which project (and any files/briefs to read)?
- Audience: external portfolio, internal team, or both?
- Output: slide outline, a Gamma agent prompt, or both?
- Evidence: quantitative, qualitative only, or little yet?
- Role: what did the user own vs. what did the team do? Names generic or specific?
- Trade-offs: which explorations, conflicts, or "ambitious vs. safe" tensions? Which direction won and why?
- Real quotes or feedback (verbatim, with names and roles)?
- Confidentiality limits.
- Which visuals exist (live screenshots, Figma frames, before/after)?
- Real takeaways, or should you draft options for the user to edit?

If a project folder is provided, read its briefs, decision logs, and explorations first. Use them as evidence, but confirm anything you infer.

### 2. Propose the plan
Show the 4-slide flow in a small table (slide, lead visual, supporting content) and wait for sign-off. Default flow:

| # | Slide | Lead | Supporting |
|---|---|---|---|
| 1 | Final output + problem | Full-bleed hero of the final work | One-sentence problem, small "before" thumbnail |
| 2 | Role & collaboration | One large work-in-progress to final image | Two callouts: "I owned" and "With" |
| 3 | Trade-offs & explorations | Side-by-side explorations | Hypotheses, 2-3 real trade-offs, one pull quote |
| 4 | Outcomes & learnings | Mosaic of final-UI close-ups | Verbatim quotes, 2-3 learnings, live link caption |

Lead with visuals: open on the final work, not the old state. Slide 4 shows close-ups so it does not repeat slide 1's hero.

### 3. Draft slide by slide
For each slide give: headline, lead visual (with approx. frame proportion), the minimal copy, and any open questions. Then stop for approval.

- **Slide 1:** Problem in 1-2 sentences max, with evidence. A before thumbnail keeps the story without leading with the old state.
- **Slide 2:** Prefer the visual-led layout (one image, two callouts). Move detail on influence (e.g., "brought two directions, then pushed bolder") to slide 3. Avoid tables here.
- **Slide 3:** Compare options on the same terms (same lighting, grid, or fidelity) so the comparison is about the idea. Name the real conflict and what was dialed back. Include one decisive quote.
- **Slide 4:** Quotes first or beside visuals, never replacing them. Learnings are specific and earned ("lock a shared style standard so explorations are comparable"), not platitudes. Caption the live URL as proof when there are no metrics.

### 4. Simplify pass
Before finalizing, check each slide: one idea, 40 words or fewer, visual dominant, no table unless essential. If crowded, offer options (trim, visual-led, or move content) and recommend one.

### 5. Save and log
Save the outline as a markdown file in the project's own folder (ask where if unclear). Record the structural decision in the user's decision log if one exists. Follow the user's daily-log preference. Never log to the daily file if told not to.

## Output template

```
# [Project] — Case Study Outline (4 slides)
Audience / Build tool / Evidence type / Confidentiality notes / Live link

## Slide 1 — Final output + problem
- Visual: ...
- Headline: ...
- Problem (1 sentence): ...
- Before thumbnail: ...

## Slide 2 — Role & collaboration
- Headline / Visual / Two callouts

## Slide 3 — Trade-offs & explorations
- Headline / Visual / Comparison table / Trade-offs / Pull quote

## Slide 4 — Outcomes & learnings
- Headline / Visual mosaic / Verbatim quotes / Learnings / Caption
```

## Anti-patterns
- Opening with the problem or old design instead of the final work.
- Tables of responsibilities, or more than two callouts on the role slide.
- Fabricated percentages, vague "increased engagement", or unattributed praise.
- Generic headlines and corporate tone.
- Revealing internal strategy, unblurred member data, or unreleased details.
- Writing all four slides before getting approval on the first.
