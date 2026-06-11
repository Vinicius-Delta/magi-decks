## 1. Drag State and Commit Flow

- [x] 1.1 Add DemoWeb Card drag state for active pointer ID, drag origin, current horizontal offset, drag status, and selected drag response.
- [x] 1.2 Add pointer down, move, release, cancel, and lost-capture handlers for the active Demo Deck Card surface.
- [x] 1.3 Ignore drag starts from interactive controls so decision buttons remain normal buttons.
- [x] 1.4 Calculate the drag commit threshold from the active card or shell width, matching the production 30% width behavior.
- [x] 1.5 Route committed right and left drags through the same answer function used by the decision buttons.

## 2. Drag Motion and Visual Feedback

- [x] 2.1 Add card surface styles or CSS variables for horizontal drag translation, grab/grabbing cursor, and below-threshold return motion.
- [x] 2.2 Add directional success and warning feedback while dragging without adding live web card rotation.
- [x] 2.3 Add full-app-style swipe labels that fade in by drag direction.
- [x] 2.4 Add response wave feedback for committed drag and button answers, aligned with production timing.
- [x] 2.5 Preserve existing Card enter, exit-confirm, and exit-flag timing while making drag commits exit in the committed direction.

## 3. Reduced Motion and Input Safety

- [x] 3.1 Ensure reduced-motion mode records threshold drag answers without decorative fly-out or wave animation.
- [x] 3.2 Ensure reduced-motion below-threshold release leaves the Card stable and unanswered.
- [x] 3.3 Reset drag state on cancel, lost pointer capture, phase changes, Card changes, and demo restart.
- [x] 3.4 Keep session-only progress, language state, Review Summary routing, Demo Focus Lens routing, and Sonic Feedback rules unchanged.

## 4. Verification

- [x] 4.1 Run `npm run typecheck` in `DemoWeb/`.
- [x] 4.2 Run `npm run build` in `DemoWeb/`.
- [x] 4.3 Browser-test drag right past threshold and verify it records already done and advances.
- [x] 4.4 Browser-test drag left past threshold and verify it records flagged-for-improvement and advances.
- [x] 4.5 Browser-test below-threshold release and verify no answer is recorded.
- [x] 4.6 Browser-test decision buttons after adding drag and verify both still use the same paths.
- [x] 4.7 Browser-test reduced-motion behavior for threshold commit and below-threshold release.
