## 1. Card Screen Restructure

- [ ] 1.1 Remove pre-answer rendering of `dica` and `passos` from the unanswered card state in `CardScreen`.
- [ ] 1.2 Preserve deck context, progress, affirmation, and the existing button/swipe response controls in the simplified unanswered card layout.
- [ ] 1.3 Keep response persistence and transition timing intact after the content restructure.

## 2. Deferred Guidance Access

- [ ] 2.1 Confirm flagged items in `ReviewScreen` remain the canonical place where full `dica` and `passos` are available after completion.
- [ ] 2.2 Adjust tests to verify unanswered cards no longer expose detailed guidance before response.
- [ ] 2.3 Add or update flow coverage to verify users can still reach full remediation guidance for `"Preciso melhorar"` items after finishing a deck.
