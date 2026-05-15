## Context

Today the application ships two decks from `GapAssessment/src/data/decks/`. Each deck is already isolated in its own file, but the deck file is still executable TypeScript and long-form copy is embedded inline with imports and exports. Adding a new deck also requires editing `src/data/decks/index.ts` so the app knows that the new module exists.

This is workable for engineers, but it is not the lightest authoring model for content work. The requested direction is:

- copy should live in separate files that are easier for humans to edit
- there should be one obvious folder for deck content
- adding a deck should primarily mean creating a new file in that folder

Because this is an Expo / React Native app, true runtime folder discovery is not the cleanest option. Metro prefers static imports, and introducing filesystem scanning at runtime would add complexity and platform risk for little product value.

## Goals / Non-Goals

**Goals:**

- Move deck copy into plain data files that are easier to edit than TypeScript modules.
- Create a dedicated folder that acts as the source of truth for deck authoring.
- Reduce deck-registration friction so a new deck is introduced by adding a new source file, not by hand-maintaining a registry module.
- Keep the runtime `Deck` and `Card` shapes unchanged so screens, storage, and review logic do not need behavior changes.

**Non-Goals:**

- Do not change card wording, deck order semantics, progress behavior, or review logic.
- Do not introduce runtime remote content loading or CMS-like behavior.
- Do not redesign the deck schema beyond what is needed to express the existing `Deck` shape in a plain file.
- Do not promise zero-step live runtime discovery if a generate step is still required by the bundler model.

## Decisions

- **Use a dedicated content folder with one file per deck.** The new source of truth should be `GapAssessment/src/content/decks/`, with one plain file per deck such as `curriculo.json` and `portfolio.json`.
- **Keep deck files schema-aligned with the existing runtime types.** Each source file should contain `id`, `title`, and `cards`, and each card should continue to provide `id`, `affirmacao`, `dica`, `passos`, and `resumoDica`.
- **Generate TypeScript output for app consumption.** A script should read all deck-content files, validate them, and emit a generated TypeScript module consumed by the app. This keeps runtime imports static and Metro-friendly.
- **Make the generated module the only registry.** Hand-authored `src/data/decks/index.ts` should become a tiny wrapper around generated output rather than a place where decks are manually registered.
- **Validate the authoring surface early.** The generation step should fail on malformed schema, duplicate deck IDs, duplicate card IDs within a deck, or missing required fields so content errors are caught before runtime.

## Proposed Shape

```text
GapAssessment/src/content/decks/
  curriculo.json
  portfolio.json

GapAssessment/src/data/decks/
  generated.ts
  index.ts
```

Example content file:

```json
{
  "id": "curriculo",
  "title": "Currículo",
  "cards": [
    {
      "id": "curriculo-1",
      "affirmacao": "...",
      "dica": "...",
      "passos": ["..."],
      "resumoDica": "..."
    }
  ]
}
```

## Risks / Trade-offs

- **Adds a generation step to the workflow** -> Mitigation: expose it through a single package script and document it as the expected path after editing deck content.
- **Generated files can drift if not refreshed** -> Mitigation: either run generation before tests/build or make tests depend on the generated artifact being current.
- **JSON is less expressive than TypeScript** -> Mitigation: the existing deck content is static structured copy, so losing code expressiveness is acceptable and desirable here.
- **“Create a file and it appears” is not literally runtime automatic** -> Mitigation: this proposal treats “add a deck by creating a file” as the authoring contract, with a lightweight generation step bridging bundler constraints.

## Migration Plan

1. Create the new `src/content/decks/` folder and move current deck content into one file per deck.
2. Add the generation script and emit generated TypeScript output with the current deck shape.
3. Update the app’s deck data entrypoint to consume generated output.
4. Add tests for generation validation and confirm existing critical-path tests still pass with unchanged runtime behavior.

## Open Questions

- Whether the editable source files should be `.json` or `.jsonc`. Plain `.json` is simpler, while `.jsonc` would allow comments for human editors.
- Whether generation should be a manual script, a pretest/prebuild hook, or both. The simplest first step is an explicit script plus documentation.
