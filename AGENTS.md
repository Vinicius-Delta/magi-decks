Always speak in English or Brazilian Portuguese, never in other languages. Follow the user's language. If the language is unclear, ask for clarification.

## 1. Think Before Coding

Don't assume. Don't hide confusion. Surface tradeoffs.

Before implementing:

State your assumptions explicitly. If uncertain, ask.

If multiple interpretations exist, present them - don't pick silently.

If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

Minimum code that solves the problem. Nothing speculative.

No features beyond what was asked.

No abstractions for single-use code.

No "flexibility" or "configurability" that wasn't requested.

No error handling for impossible scenarios.

If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

Touch only what you must. Clean up only your own mess.

When editing existing code:

Don't "improve" adjacent code, without arking first.

Don't refactor things that aren't broken, without asking.

Match existing style, even if you'd do it differently.

If you notice unrelated dead code, mention it - don't delete it without asking.

When your changes create orphans:

Remove imports/variables/functions that YOUR changes made unused.

Don't remove pre-existing dead code unless confirming.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

Define success criteria. Loop until verified.

"Fix the bug" → "Write a test that reproduces it, then make it pass"

"Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:

1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## 5. Restricted Paths

Do not access `openspec/changes/archive/` or `legacy_documentation` unless the user explicitly asks for it.

This folder contains archived (completed) change proposals. Skip it when exploring the codebase, searching for patterns, or gathering context — unless the user specifically references an archived change.

## 6. Workspace Navigation

When starting work in this repository:

1. Confirm location first.
   - Run a simple directory check before deeper inspection.
   - Prefer `pwd` / `Get-Location` and one top-level listing.

2. Use small, reliable reads first.
   - Prefer `rg --files` for file discovery.
   - Prefer direct reads of known files over broad recursive scans.
   - Avoid long shell pipelines during initial exploration.

3. Read instructions before code.
   - Check `AGENTS.md`, `README*`, package manifests, and relevant OpenSpec files before editing.
   - Do not access `openspec/changes/archive/` or `legacy_documentation` unless explicitly requested.

4. Narrow by intent.
   - Search for exact feature names, route names, component names, command names, or error strings.
   - If the first search is too broad, refine the query instead of reading many unrelated files.

5. Keep exploration scoped.
   - Inspect only files directly related to the user's request.
   - Do not refactor, clean up, or reorganize unrelated code discovered while navigating.

6. Verify before editing.
   - State the files that appear relevant.
   - State assumptions if the target area is ambiguous.
   - Ask before editing if multiple plausible implementation locations exist.

7. Prefer deterministic commands.
   - Use `rg`, `rg --files`, `Get-ChildItem`, and direct file reads.
   - Avoid chained commands, complex shell expressions, or generated scripts for simple inspection.

8. Recover cleanly from tool failures.
   - If a read/search command fails, retry with a simpler command and a narrower path.
   - Do not describe this as a vague "tooling hiccup"; state the exact failed command or just say "Retrying with a narrower read."
