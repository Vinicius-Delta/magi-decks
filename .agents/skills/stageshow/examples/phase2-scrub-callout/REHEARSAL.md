# Rehearsal: phase2-scrub-callout
Gold: `panel-annotation` + `chart-scrub` + `phase1-caliper` (kept straddling inspector satellite + rolling hero readout + 1.5% deadband bilateral readout; applied Swiss Signal-Orange Spec-Grid dark tokens `#000000` / `#050505` / `#0D0D0C` / `#FFFFFF` / `#CACAC7` / `#FF6B1A` with 45° hatched tracks)
Beats: `Shoulders` (initial, lagging -3.8 cm) → scrub/click `Upper Arm` (lagging -2.7 cm + bilateral Δ 3.3% alert) → scrub/click `Calf` (99.5% On Target, Δ 0.7% within deadband) → reset to `Shoulders`, loop ~8.0s wide / ~6.0s compact
Captured: widths `760` (wide) and `390` (`358` compact), dark Swiss Spec-Grid theme, `--still --reduced`, `--states`
Gate: `rehearsal passed (necessary, not sufficient: references/verify.md and the fresh eye in review.md still stand)`
Film:
- Wide still (`--still --reduced --gate`): `no-issues-detected`, `EXIT: 0`.
- Compact still (`--width 390 --still --reduced --gate`): `no-issues-detected`, `EXIT: 0`.
- Wide states (`--states --states-for 8000 --gate`): `rehearsal passed` (`EXIT: 1` due to 10 headless Chrome sampling gaps >27ms, largest `173.1ms`); 0 never-intentional lines, 0 loop seam warnings, 1 expected `manual: same-box content change` on `p2sc-svg` zone highlight.
- Compact states (`--width 390 --states --states-for 6000 --gate`): `rehearsal passed` (`EXIT: 1` due to 9 headless Chrome sampling gaps >27ms, largest `205.3ms`); 0 findings, 0 loop seam warnings.
Assumptions: Mock Casey Butt dataset (`Shoulders`, `Upper Arm`, `Forearm`, `Thigh`, `Calf`) represents Phase 2 static/domain data before Phase 5 3D WebGL.
Unresolved: Minor mid-Roll `%` spacing observed at `scrub-calf +0.7s` (`99.5 %`) before settling cleanly (`99.5%`); moving `%` outside `<Roll>` eliminates it if promoted to production.
Not checked: Interactive live pointer hover/drag outside scripted clicks and keyboard tabbing inside host page.

