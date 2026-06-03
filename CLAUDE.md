Read AGENTS.md at the start of every session for project context, architectural constraints, and agent definitions.

## Project Context

- ARCHITECTURE.md — project structure, layers, and conventions
- CONTEXT.md — domain model and business rules
- MEMORY.md — past decisions; do not contradict them
- AGENTS.md — canonical agent context: project guidance, agent definitions, and invoke templates

## App location

Implementation lives in `GapAssessment/`. Run npm scripts from that directory.

## Scoped rules

Per-file-type conventions are in `.claude/rules/`. Follow the rule file that matches the files you are editing.

For step-by-step development procedures, follow the workflows in `./workflows/`.

## Agent Shortcuts

| Shortcut | Agent | Workflow |
|----------|-------|----------|
| `screen <task>` | Screen Implementer | `workflows/new-screen-or-flow.md` |
| `ui <task>` | UI Primitive Author | `workflows/shared-ui-component.md` |
| `storage <task>` | Storage and Data Author | `workflows/deck-content-change.md` |
| `test <task>` | Test Author | `workflows/bugfix-deck-flow.md` |
| `product <task>` | Product Context Guardian | — |
| `review <task>` | Architecture Reviewer | — |

To invoke: start your message with the shortcut. Example: `screen add reminder entry on Home` runs the Screen Implementer workflow.
