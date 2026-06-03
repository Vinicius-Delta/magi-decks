# Cursor

Read **AGENTS.md** at the start of every session for project-wide behavior and restricted paths.

## Project context

- `ARCHITECTURE.md` — layers, navigation, storage, data flow
- `CONTEXT.md` — product terms and rules
- `MEMORY.md` — decisions and anti-patterns
- `DESIGN.md` / `DESIGN.json` — UI tokens and component vocabulary

## Scoped rules

File-type rules live in `.cursor/rules/*.mdc` and apply automatically by glob.

## Workflows

Execute multi-step tasks by following the relevant workflow in `./workflows/`:

- `new-screen-or-flow.md` — routes and screens
- `deck-content-change.md` — JSON decks and generate script
- `shared-ui-component.md` — `components/ui/` primitives
- `bugfix-deck-flow.md` — Home → Card → Review regressions

Agent roles and invoke templates are in **AGENTS.md** (Agent Definitions).

## Setup agents

Invoke via `/diagnose-and-setup`, `/generate-architecture`, etc., or read `agents/<name>.md`.
