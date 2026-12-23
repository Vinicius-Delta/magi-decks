# phase1-caliper — Rehearsal Log

## Story & State Machine
- **Aesthetic benchmark:** Light clinical Swiss anthropometry (`#FFFFFF` / `#F4F6F9`, crisp `#2563EB` selection highlight, `#F59E0B` amber warning vs `#10B981` symmetrical).
- **Beat sequence:** Starts focused on `#2 Arm` (`Left 38.2 cm`, `Right 39.5 cm`, `3.3% Significant`, exceeds `1.5%` noise deadband, anchored on weaker `L` side), clicks `#5 Thigh` row (`Left 56.8 cm`, `Right 57.5 cm`, `1.2% Symmetrical`, within `1.5%` tape-noise deadband → `100%` score), holds, then clicks back to `#2 Arm` for an exact loop.
- **Poster (`poster` prop / `--reduced`):** Captured on `thigh` state showing the straddling `SYMMETRY · D-12` satellite card over the bone-frame left rail and bottom edge.

## Visual & Gate Verification
- **Typecheck:** `npm --prefix ".agents/skills/stageshow" run typecheck` exited `0`.
- **Wide still (`--still --reduced --gate`):** `rehearsal passed` (`EXIT: 0`), `no-issues-detected`, `coverage stage-1: 1 frames`.
- **Wide motion (`--states --states-for 7000 --gate`):** `rehearsal passed` (`EXIT: 2` due to `11` headless sampling gaps >27ms, largest `125.4ms`; 0 flagged advisories, 0 loop-seam warnings). Visually inspected all 6 frames (`open`, `thigh`, `thigh +0.7s`, `reset`, `reset +0.7s`, `end 7.01s`): bone-frame left rail, bilateral weakest-side table, straddling Symmetry satellite card, and cursor (`640, 120`) render with zero overlaps.
- **Compact 390px (`--width 390 --states --states-for 7000 --gate`):** `rehearsal passed` (`EXIT: 2` due to `9` headless sampling gaps >27ms, largest `105.8ms`; 0 flagged advisories, 0 loop-seam warnings). Visually inspected all 6 frames (`open`, `thigh`, `thigh +0.7s`, `reset`, `reset +0.7s`, `end 7.01s`): short `"Gaps & Symmetry"` title fits on one line, `#2 Arm` and `#5 Thigh` switch the stacked compact Symmetry card cleanly, deadband footer note fits well inside bottom bleed, and cursor (`215, 82`) clears `"Symmetry 94.2%"`.
