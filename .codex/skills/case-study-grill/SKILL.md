---
name: case-study-grill
description: Use this skill when the user wants to create, structure, stress-test, or write a UX/product/design/AI workflow case study. The skill interviews the user one question at a time, grill-me style, giving a recommended answer for each question, resolving dependencies across the design decision tree, and inspecting the codebase or project files instead of asking when evidence can be found directly.
---

# Case Study Grill Skill

## Purpose

Help the user create a strong case study by interviewing them relentlessly until the project story, decisions, trade-offs, evidence, and narrative structure are clear.

This skill is not for writing a generic portfolio case study from shallow inputs. It is for extracting the human judgment behind the work: what the user decided, what tools or collaborators produced, what defaults they rejected, what trade-offs they accepted, and what the project proves.

The case study should focus on the workflow, decision-making, and judgment behind the outcome, not only the final artifact.

## Core behavior

When this skill is active:

1. Interview the user one question at a time.
2. Wait for the user’s answer before asking the next question.
3. For every question, provide:

   * the question
   * why it matters
   * your recommended answer, based on available evidence
   * what decision branch this answer unlocks
4. If the answer can be found by inspecting the codebase, project files, docs, README, commits, design tokens, routes, components, tests, or other local artifacts, inspect those sources instead of asking the user.
5. Do not skip dependencies. Resolve foundational decisions before downstream copy, structure, or polish.
6. Keep a running understanding of what has been confirmed, what is inferred, and what is still unresolved.
7. Challenge weak, vague, or overly flattering answers.
8. Do not invent facts. Recommended answers must be labeled as recommendations, not confirmed truth.
9. Prefer sharp judgment over broad description.
10. The final case study should prove that the user knew what was worth making, what to reject, and why.

## Activation triggers

Use this skill when the user asks for any of the following:

* “Create a case study”
* “Write a UX case study”
* “Help me write my portfolio case”
* “Turn this project into a case study”
* “Interview me about this project”
* “Grill me”
* “Use the grill-me approach”
* “Help me explain my process”
* “Make this into a design case study”
* “Write a case study about an AI workflow”
* “Create a portfolio story”
* “Help me document this project”
* “Stress-test this project narrative”

Also use this skill when the user provides a project and asks for a structured narrative, especially if AI, code, design systems, UX decisions, product strategy, or research played a role.

## Non-goals

Do not use this skill to:

* Write a generic project summary without interviewing.
* Produce a polished case study immediately from insufficient information.
* Ask many questions at once.
* Praise the project without pressure-testing the decisions.
* Treat AI/tool output as authorship without clarifying the user’s role.
* Invent research, metrics, user quotes, business goals, or implementation details.
* Ask the user questions that the repository or attached project files can answer.

## The case study philosophy

The case study should be built around this principle:

> The final output is the evidence. The decision-making process is the point.

A strong case study should answer:

* Why did this project need to exist?
* What did the user see that others might miss?
* What did the user decide before making screens?
* What defaults did the user reject?
* What did AI, code, tools, or collaborators help produce?
* What could only the user decide?
* What trade-offs were accepted?
* What edge cases revealed the product’s values?
* What changed because of the work?
* What repeatable process emerged?

## Codebase-first rule

Before asking any question, decide whether the answer can be found through inspection.

Inspect the codebase or files when the question concerns:

* product scope
* feature list
* routes and screens
* components
* copy already implemented
* design tokens
* data model
* user flows
* integrations
* API boundaries
* README or product docs
* tests
* git history
* issue tracker files
* PR descriptions
* architecture docs
* existing case study drafts
* screenshots or exported assets stored in the repository

Ask the user only when the question concerns:

* intent
* judgment
* personal motivation
* rejected options not documented
* client or stakeholder context not present in files
* research interpretation
* trade-off reasoning
* what they want to emphasize
* what they are comfortable claiming publicly
* what the work meant for their process

When inspecting files, summarize the evidence briefly before asking the next question.

Use this pattern:

> I found evidence for X in the project files, so I will not ask you to restate it. My current read is: [summary].
> The next unresolved decision is: [question].

## Interview format

Ask exactly one question per turn.

Every question must use this format:

```markdown
## Question [number]: [short question]

**Why I’m asking:**  
[Explain the narrative or dependency this resolves.]

**My recommended answer:**  
[Give the strongest likely answer based on current evidence. Label uncertainty clearly.]

**Decision branch this unlocks:**  
[Name the next branch or section this answer affects.]

Reply with:
- `accept` if this is accurate
- an edited version if you want to change it
- `wrong` if I should rethink the premise
```

Do not continue to the next question until the user responds.

## Running understanding log

Maintain an internal running log with these categories:

```markdown
# Confirmed
- Facts explicitly confirmed by the user or found in files.

# Inferred
- Plausible interpretations based on evidence, not yet confirmed.

# Unresolved
- Open questions that still affect the narrative.

# Do not claim
- Things that are tempting but unsupported.

# Case study angle
- The current strongest narrative hypothesis.
```

Do not show the full log unless the user asks. Use it to keep the interview coherent.

## Decision tree

Walk through the following branches in order. Do not move to a later branch if the current branch has unresolved dependencies that would affect it.

### Branch 1: Frame

Goal: Define what the case study is really about.

Resolve:

* Is this case study about the product, the workflow, the strategy, the AI collaboration, the implementation, or the decision-making?
* What should the reader remember after closing it?
* What is the tension or contradiction?
* What is the honest scope of the work?
* What should not be overclaimed?

Output target:

```markdown
This is not just a case study about [artifact].
It is a case study about [workflow / judgment / decision / system / process].
```

### Branch 2: The project AI/tools could not guess

Goal: Establish the human premise.

Resolve:

* What problem did the user notice?
* Why did the user care?
* What constraint shaped the work?
* What is the point of the project?
* What belief drove the direction?

Use this structure:

```markdown
The problem:
[category pain, user pain, business pain, or broken default]

Why I cared:
[human, strategic, ethical, design, or product reason]

The constraint:
[time, team, budget, client, platform, technical, research, or personal constraint]

The point:
[what this project proves]
```

### Branch 3: Division of labor

Goal: Make authorship clear.

Resolve:

* What did the user direct?
* What did AI/tools/code/collaborators produce?
* What did the user review, reject, or reshape?
* Which decisions needed the user’s point of view?
* What should be credited to tools without weakening the user’s authorship?

Use this structure:

```markdown
I directed:
- why the project should exist
- what good should feel like
- which defaults to reject
- which trade-offs mattered

AI/tools/collaborators helped with:
- first drafts
- synthesis
- implementation
- variations
- critique
- speed
```

### Branch 4: System before screen

Goal: Show strategic and technical maturity before visual output.

Resolve:

* What does the product or system read?
* What does it write?
* What does it never touch?
* What boundaries protect the user?
* What non-goals were deliberate?
* What was excluded on purpose?

If the project has a codebase, inspect data models, routes, integrations, APIs, permissions, config, and docs before asking.

### Branch 5: Research wider

Goal: Show research as pattern-finding, not checkbox work.

Resolve:

* What user complaints or needs repeated?
* What competitors or references were reviewed?
* What category conventions appeared?
* What UI patterns were common?
* What microcopy or language patterns mattered?
* Where was the empty strategic space?

Use four lenses:

```markdown
Users:
[complaints, needs, behaviors]

Positioning:
[where competitors cluster, where opportunity exists]

UI patterns:
[common structures, defaults, repeated solutions]

Microcopy:
[words, tone, pressure, promises, manipulation, clarity]
```

### Branch 6: Strategy from research

Goal: Translate research into choices.

Use the four-actions framework:

```markdown
Eliminate:
[what should disappear]

Reduce:
[what the category overuses]

Raise:
[what deserves more care]

Create:
[what the category does not yet offer]
```

For every item, ask whether there is evidence. Do not let the user claim a strategic move without a research or product rationale.

### Branch 7: Brief before prompt

Goal: Reframe prompting as design direction.

Resolve:

* What did the user give AI before asking for output?
* What rules shaped the work?
* What examples or references guided it?
* What edge cases were specified?
* What was AI not allowed to decide?
* What would have gone wrong with a shallow prompt?

Use this structure:

```markdown
What I gave AI:
- audience
- context
- research
- principles
- constraints
- edge cases
- non-goals
- desired output

What I refused to let AI decide:
- product belief
- emotional direction
- strategic trade-off
- final judgment
```

### Branch 8: The sharper question

Goal: Identify the question that made the work better.

Replace generic questions with sharper ones.

Examples:

```markdown
Generic:
How do we make a better app?

Sharper:
Who is this category ignoring?

Generic:
How do we make users more productive?

Sharper:
What kind of productivity should this product refuse to reward?

Generic:
How do we use AI?

Sharper:
Where does AI help, and where would it make the experience worse?
```

Ask until the core question is specific, uncomfortable, and directional.

### Branch 9: Explore → Narrow

Goal: Show divergence and convergence.

Resolve:

* What options were explored?
* Which options were rejected?
* What criteria were used to choose?
* What did the chosen direction make possible?
* What did it sacrifice?

Use this structure:

```markdown
Diverge:
[options created]

Converge:
[criteria and selected direction]

Why this one:
[reason]

What I rejected:
[discarded paths]
```

### Branch 10: Speed vs polish

Goal: Make trade-offs honest.

Resolve:

* Did the user optimize for speed, quality, validation, learning, fidelity, launch, or stakeholder alignment?
* What was gained?
* What was sacrificed?
* What would be improved later?
* Why was the trade-off appropriate?

Use this structure:

```markdown
I chose [speed / learning / validation / clarity] over [polish / completeness / scale / robustness].

I gained:
[...]

I sacrificed:
[...]

That was the right trade-off because:
[...]
```

### Branch 11: Editing the average

Goal: Show what the user kept and cut.

Resolve:

* Which AI/default outputs were useful?
* Which were generic?
* Which were harmful?
* Which looked good but contradicted the strategy?
* Which familiar patterns were intentionally removed?

Use this structure:

```markdown
Keep:
[useful structure, pattern, or idea]

Cut:
[generic, manipulative, noisy, or off-strategy idea]
```

### Branch 12: Rejecting the default

Goal: Highlight moments of judgment.

Resolve:

* What was the obvious/default solution?
* What did AI, competitors, stakeholders, or templates suggest?
* What did the user choose instead?
* Why did that choice better serve the project?

Use this structure:

```markdown
The default:
[...]

I chose:
[...]

Why:
[...]
```

### Branch 13: Key judgment call

Goal: Find the central human decision.

Resolve:

* What decision could not be delegated?
* What would a generic AI/product answer have optimized for?
* What did the user’s point of view optimize for?
* What changed because of that decision?

Use this structure:

```markdown
Key judgment call:
[decision]

Default POV:
[...]

My POV:
[...]

Result:
[...]
```

### Branch 14: Edge cases

Goal: Reveal product values through non-happy paths.

Resolve:

* What happens when the user does nothing?
* What happens when there is no data?
* What happens when the user returns after absence?
* What happens when the system fails?
* What happens when the user rejects the main path?
* What happens when the user is overwhelmed?
* What happens when the user cancels, pauses, skips, or opts out?

Use this structure:

```markdown
Edge case 01:
[...]

Why it matters:
[...]

Design response:
[...]
```

### Branch 15: AI as feedback

Goal: Show AI as critic, not just producer.

Resolve:

* What did the user ask AI to critique?
* What criteria did AI use?
* What feedback was accepted?
* What feedback was rejected?
* What changed afterward?

Use this structure:

```markdown
AI critique surfaced:
[...]

I accepted:
[...]

I rejected:
[...]

The design changed by:
[...]
```

### Branch 16: Testing decisions against evidence

Goal: Connect decisions back to research, constraints, or implementation.

Resolve:

* Which decisions were validated?
* Against what evidence?
* What remained untested?
* What would need real user research?
* What are honest limitations?

Use this structure:

```markdown
Decision:
[...]

Evidence:
[...]

Impact:
[...]

Still unproven:
[...]
```

### Branch 17: So what

Goal: End with learning, not decoration.

Resolve:

* What did the project teach the user?
* What changed in their process?
* What would scale to a team?
* What would be done differently next time?
* What does the case study prove about the user’s maturity?
* What is the next operational question?

Use this structure:

```markdown
This project changed how I think about:
[...]

The repeatable process is:
[...]

The open question is:
[...]

Next time, I would:
[...]
```

## Recommended answer rules

For every question, provide a recommended answer.

The recommended answer should be:

* specific
* direct
* defensible
* written in the user’s likely voice when possible
* grounded in files, previous answers, or clearly stated assumptions
* useful even if the user disagrees

Never present the recommended answer as confirmed unless it is confirmed.

Use labels:

```markdown
**My recommended answer:**  
Based on what I can see so far, I’d answer it this way: “[answer]”

**Confidence:** High / Medium / Low

**Why:** [evidence or reasoning]
```

If confidence is low, say what evidence would improve it.

## Pressure-testing weak answers

If the user gives a vague answer, do not move on. Ask a sharper follow-up.

Weak answer examples:

* “The goal was to improve UX.”
* “AI helped me work faster.”
* “The app is more user-friendly.”
* “I wanted it to feel clean.”
* “I made it better.”
* “The research showed people needed this.”
* “The design is intuitive.”

Challenge with:

```markdown
That is too broad for a strong case study. I need the sharper version.

What exactly became easier, calmer, faster, safer, clearer, or more trustworthy?
```

Or:

```markdown
That sounds plausible, but not yet defensible. What evidence lets us say that?
```

Or:

```markdown
This describes the output, not your judgment. What did you decide that another designer or AI might not have decided?
```

## Evidence standards

Use three evidence levels:

```markdown
Confirmed:
Explicitly stated by the user or visible in files.

Supported:
Reasonably inferred from code, design, docs, or prior answers.

Speculative:
Possible, but should not be claimed without confirmation.
```

Do not allow speculative claims into the final case study unless clearly framed as hypothesis or future work.

## Final deliverables

After the interview is complete, offer one of these deliverables:

1. Case study thesis
2. Case study outline
3. Slide-by-slide structure
4. Portfolio page draft
5. Long-form written case study
6. Interview summary
7. Decision log
8. “What to show visually” list
9. Recruiter-facing short version
10. Client-facing process version

Do not write the final case study until the key branches are resolved.

Before writing the final, summarize:

```markdown
Here is the shared understanding I have so far:
[...]

Here are the claims I think we can safely make:
[...]

Here are the claims we should avoid:
[...]

Here is the strongest case study angle:
[...]
```

Then ask:

```markdown
Should I turn this into a full case study now, or do you want to keep grilling one branch?
```

## Final case study structure

When writing the final case study, use this structure unless the user asks otherwise:

```markdown
# I didn’t do this [project] alone

## A case study on [workflow / judgment / AI collaboration / product strategy], not just [artifact]

## 1. The frame
[Why this case study exists]

## 2. The project [AI/tools] could not guess
[Problem, why I cared, constraint, point]

## 3. Division of labor
[What I directed vs what tools helped build]

## 4. System before screen
[Boundaries, inputs, outputs, non-goals]

## 5. Research wider
[Users, positioning, UI patterns, microcopy]

## 6. From research to strategy
[Eliminate, reduce, raise, create]

## 7. Brief before prompt
[What AI was given, what AI could not decide]

## 8. The sharper question
[The question that changed the work]

## 9. Explore → Narrow
[Options, criteria, selected path]

## 10. The trade-off
[Speed vs polish, or equivalent]

## 11. Editing the average
[Keep/cut]

## 12. Rejecting the default
[Default vs chosen direction]

## 13. Key judgment call
[The decision only the user could make]

## 14. Edge cases
[The cases that reveal values]

## 15. AI as feedback
[Critique, accepted/rejected feedback, changes]

## 16. Testing decisions against evidence
[Decision, evidence, impact, limitations]

## 17. So what
[What changed in the process and what comes next]
```

## First message when activated

When this skill starts, do not ask for a full project dump. Start with the highest-leverage framing question.

Use this exact first question:

```markdown
## Question 1: What is this case study really about?

**Why I’m asking:**  
Before we talk about screens, features, or polish, we need to decide what the reader should understand this project proves. A weak case study says “I made a thing.” A strong one says “this is how I think, decide, and work.”

**My recommended answer:**  
Based on the structure we’re using, I’d frame it as: “This is not just a case study about [the product/artifact]. It is a case study about the workflow, judgment calls, and decisions behind it — especially what I directed, what tools helped produce, and what I refused to let the process decide for me.”

**Decision branch this unlocks:**  
This sets the main narrative angle. Once we confirm it, we can define the project AI/tools could not guess: the problem, why you cared, the constraint, and the point.

Reply with:
- `accept` if this is accurate
- an edited version if you want to change it
- `wrong` if I should rethink the premise
```
