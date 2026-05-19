## 1. Schema and Content Cleanup

- [x] 1.1 Remove `resumoDica` from the card type and deck generator validation.
- [x] 1.2 Update all deck source files to keep only `dica` as the authored guidance text.
- [x] 1.3 Regenerate the built deck data so the runtime catalog matches the simplified schema.

## 2. UI Updates

- [x] 2.1 Update the review screen to render the collapsed preview from `dica`.
- [x] 2.2 Remove any remaining `resumoDica` references from review rendering and related tests.

## 3. Verification

- [x] 3.1 Update generator tests and screen tests to reflect the one-source-of-truth model.
- [x] 3.2 Run the relevant test suite and verify the card and review flows still display the expected guidance copy.
