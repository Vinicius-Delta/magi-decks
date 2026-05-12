## 1. Completed Deck Action Model

- [x] 1.1 Audit the completed-deck state in `HomeScreen` and identify the current review path versus the current retake/archive path.
- [x] 1.2 Update the completed-deck UI so review and retake are presented as separate actions with truthful labels.
- [x] 1.3 Keep retake behind a confirmation step and ensure the action label does not change based on archived-result presence alone.

## 2. Navigation and State Integrity

- [x] 2.1 Wire the non-destructive review action to reopen the completed deck's review summary without mutating saved answers.
- [x] 2.2 Verify the retake path still archives the previous result and resets deck progress only after confirmation.
- [x] 2.3 Update or add tests that cover both completed-deck actions and confirm the two paths have distinct outcomes.
