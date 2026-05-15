## Why

The current deck content already lives in separate TypeScript files per deck, but each file still mixes human-authored copy with code structure and requires a manual registry edit in `src/data/decks/index.ts`. That makes routine content editing heavier than it needs to be and adds friction when introducing a new deck.

We want deck copy to be easier for humans to edit directly and we want the deck corpus to grow by adding a new content file in one obvious place, rather than by touching both content and registry code.

## What Changes

- Introduce a dedicated editable deck-content folder that stores each deck as its own plain data file.
- Make the app consume generated TypeScript deck data derived from those editable content files.
- Add a small generation/validation step so new deck files are collected into the app without hand-editing the deck registry.
- Preserve the current runtime deck shape and assessment behavior so this change improves authoring workflow without changing the user-facing diagnostic flow.

## Capabilities

### New Capabilities

- `deck-assessment`: Deck content can be authored as one file per deck in a dedicated content folder and promoted into app-consumable data through a generation step.

### Modified Capabilities

None.

## Impact

- `GapAssessment/src/content/decks/` - new human-edited source of truth for deck content
- `GapAssessment/src/data/decks/` - generated deck output and simplified public deck API
- `GapAssessment/scripts/` - generation and validation script for deck content
- `GapAssessment/package.json` - script entry for regenerating deck data
- Tests covering deck loading and content generation/validation behavior
