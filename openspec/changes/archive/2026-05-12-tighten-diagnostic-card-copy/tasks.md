## 1. Shared Card Surface

- [x] 1.1 Update `CardScreen` to show `O QUE OBSERVAR` and `EVIDÊNCIAS` as the shared section labels.
- [x] 1.2 Update the visible answer buttons to `Precisa melhorar` and `Está claro` while preserving the current response mapping, swipe behavior, and navigation flow.

## 2. Portfolio Process Card Copy

- [x] 2.1 Replace the portfolio process card prompt with `Seu case mostra processo, não só resultado?`.
- [x] 2.2 Replace the portfolio process card explanation and evidence list with the shorter diagnostic copy defined in the spec while keeping the existing deck data structure.

## 3. Tests And Verification

- [x] 3.1 Update card-flow tests to assert the new public labels and the rewritten portfolio process card content.
- [x] 3.2 Run `npm run test:critical` in `GapAssessment` and fix any regressions caused by the copy changes.
