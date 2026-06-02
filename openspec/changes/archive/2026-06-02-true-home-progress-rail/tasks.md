## 1. Rail relocation

- [x] 1.1 Remove the old footer rail from `GapAssessment/src/screens/HomeScreen.tsx`.
- [x] 1.2 Add a Home-like top header row to `GapAssessment/src/screens/ImprovementCollectionScreen.tsx` and center the confirmed progress rail in that row.
- [x] 1.3 Keep the rail semantics unchanged during the move: only confirmed `ja-fiz` cards advance the fill, and deck-corresponding tones remain strong for fully confirmed decks and soft for partially confirmed decks.

## 2. Verification

- [x] 2.1 Verify `EntryRitual` shows the centered rail above the countdown or state content, in the same vertical slot Home uses for its title.
- [x] 2.2 Verify Home no longer shows the footer rail.
- [x] 2.3 Verify the moved rail still shows no fill for untouched or needs-work-only decks, partial fill for partially confirmed decks, and full fill for fully confirmed decks.
