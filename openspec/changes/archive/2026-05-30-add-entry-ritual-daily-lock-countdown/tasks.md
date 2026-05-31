## 1. Align Ritual Documentation

- [x] 1.1 Update supporting product context to match the implemented same-day Daily Focus Lock behavior for `later`
- [x] 1.2 Keep the Entry Ritual spec delta aligned with the existing code-first lock semantics

## 2. Add Daily Lock Countdown

- [x] 2.1 Derive remaining same-day lock time from the next local day boundary using the active ritual focus state
- [x] 2.2 Render countdown copy on the active Entry Ritual focus surface and refresh it while the lock remains visible
- [x] 2.3 Re-evaluate ritual state when the local day boundary passes while the focus surface is still open

## 3. Verify Ritual Behavior

- [x] 3.1 Add or update screen tests to cover countdown visibility on the active and resumed same-day ritual focus
- [x] 3.2 Add or update tests to cover Daily Focus Lock expiry at the local day boundary while the ritual flow is active
