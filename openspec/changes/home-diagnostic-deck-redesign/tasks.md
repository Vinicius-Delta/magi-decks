## 1. Home Screen Redesign

- [ ] 1.1 Update HomeScreen header copy to show "Baltazar", "Decks de diagnóstico", and "Cada deck avalia uma parte da candidatura."
- [ ] 1.2 Replace the current deck card composition with numbered stacked-paper cards using an ordinal column, vertical divider, deck title, progress text, rule, and action label.
- [ ] 1.3 Derive the visible action label from deck state: "Começar" for zero answered cards, "Continuar" for partially answered decks, and "Ver resumo" for completed decks.
- [ ] 1.4 Display progress as `{answered}/{total} itens checados` using the real deck totals from deck data.
- [ ] 1.5 Remove completed-deck retake controls from HomeScreen while preserving completed deck navigation to ReviewScreen.

## 2. Review Retake Flow

- [ ] 2.1 Add a bottom secondary "Refazer avaliação" action to ReviewScreen for completed deck results.
- [ ] 2.2 Reuse the existing confirmation-gated archive/reset behavior from the current home retake path.
- [ ] 2.3 After confirmed retake, archive the previous flagged cards, reset deck progress, and navigate back to Home.
- [ ] 2.4 Ensure canceling the retake confirmation leaves the saved review result unchanged.

## 3. Tests And Verification

- [ ] 3.1 Update critical-path tests to assert the new home copy and real progress text format.
- [ ] 3.2 Update completed-deck tests so "Ver resumo" opens Review without archiving or resetting.
- [ ] 3.3 Update retake tests so "Refazer avaliação" is exercised from ReviewScreen, including confirmation and archive/reset assertions.
- [ ] 3.4 Run `npm run test:critical` in `GapAssessment` and fix any regressions tied to this change.
