## 1. Locate and constrain submenu layout logic

- [x] 1.1 Identify homepage submenu component/style files that control width, positioning, and container anchoring on web.
- [x] 1.2 Update submenu layout rules to use the shared web foreground max-width/container boundary instead of unconstrained horizontal positioning.

## 2. Implement overflow-safe positioning behavior

- [x] 2.1 Add horizontal overflow detection for submenu open/render states and window resize on web.
- [x] 2.2 Reposition and/or size submenu panels when overflow is detected so the full panel remains visible inside the constrained frame.

## 3. Verify behavior across breakpoints

- [ ] 3.1 Validate homepage submenu behavior at wide desktop, medium tablet, and narrow mobile web widths to confirm no clipping outside max width.
- [ ] 3.2 Run existing relevant checks/tests and perform a manual homepage navigation pass to confirm no regressions in submenu interaction.
