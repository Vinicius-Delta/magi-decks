## 1. Authoring Source Of Truth

- [x] 1.1 Create `GapAssessment/src/content/decks/` as the dedicated human-edited deck-content folder.
- [x] 1.2 Move the current `curriculo` and `portfolio` deck content into one plain source file per deck using the existing deck/card schema.

## 2. Generation Pipeline

- [x] 2.1 Add a script that reads all deck-content files, validates their structure and IDs, and writes generated TypeScript deck data for app consumption.
- [x] 2.2 Update `GapAssessment/src/data/decks/index.ts` so the runtime public API reads from generated output instead of hand-maintained deck registrations.
- [x] 2.3 Add an npm script that runs deck generation in one obvious command for editors and contributors.

## 3. Verification

- [x] 3.1 Add tests for invalid content scenarios such as duplicate deck IDs, duplicate card IDs, or missing required fields.
- [x] 3.2 Run the existing critical-path test suite to verify the deck assessment experience behaves the same after the content-source migration.
