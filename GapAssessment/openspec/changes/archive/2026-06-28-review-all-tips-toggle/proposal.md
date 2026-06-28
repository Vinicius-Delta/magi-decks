## Why

After completing an Assessment Deck, the Review Summary shows only Cards flagged `preciso-melhorar`. Users who approved every Card (`ja-fiz`) see a completion panel but cannot revisit any tips from that deck. Users with mixed results also have no way to review approved Cards without leaving the screen. The footer "Voltar" action duplicates the header back control and wastes a high-visibility slot that could unlock full-deck reference.

## What Changes

- Replace the Review Summary footer **Voltar** button with **Ver todas as dicas** / **See all tips**.
- Add a footer toggle to switch between **flagged-only** (default) and **all tips** views on the same screen.
- In all-tips mode, render every Card in deck order with `dica` and `passos`; `ja-fiz` Cards appear visually secondary; `preciso-melhorar` Cards stay primary.
- Update Review Summary header copy when all-tips mode is active.
- Hide the clear-state completion panel while all-tips mode is visible (deck with zero flagged Cards).
- Show an optional **Já fiz** / **Already done** badge on approved Cards in all-tips mode only.
- Keep deck retake flow and header back-to-home navigation unchanged.
- Update product context: Review Summary default view remains flagged-only; all-tips is an optional expanded view.

## Capabilities

### New Capabilities

- `review-summary`: Post-deck Review Summary views, footer actions, and toggle between flagged-only and all-tips modes.

### Modified Capabilities

- _(none — no existing OpenSpec capability specs in repo)_

## Impact

- `GapAssessment/src/screens/ReviewScreen.tsx` — view mode state, list data source, header/footer actions, clear-state visibility.
- `GapAssessment/src/components/review/ReviewChecklistAccordionItem.tsx` — secondary tone for `ja-fiz` Cards.
- `GapAssessment/src/components/review/ReviewFlaggedItemExpandedContent.tsx` — muted expanded content for approved Cards.
- `GapAssessment/src/i18n/translations.ts` — new review toggle and badge strings (pt-BR + en).
- `GapAssessment/src/screens/__tests__/ReviewScreen.test.tsx` — toggle behavior, visual modes, deck-all-approved path.
- `CONTEXT.md` — Review Summary requirement wording for optional all-tips view.
