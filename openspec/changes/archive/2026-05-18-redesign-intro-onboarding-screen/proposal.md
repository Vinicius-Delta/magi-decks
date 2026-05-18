## Why

The current app drops users directly into Home on first launch. This is fast, but it assumes users already understand what the product is, how finite the flow is, and what to do first. A short mandatory intro can set context in under a minute and improve first-action clarity while preserving the diagnostic tone.

## What Changes

- Add a mandatory first-launch onboarding flow before Home
- Use two static onboarding screens in Brazilian Portuguese
- Allow back/forward navigation across onboarding screens
- Complete onboarding through one final CTA: **`Começar diagnóstico`**
- After completion, route users to Home where activation is tapping a deck
- Add a Home 3-dots menu entry to reopen onboarding
- Add a Home 3-dots menu entry to reset onboarding state

## Capabilities

### New Capabilities
- `intro-onboarding`: First-launch mandatory static onboarding shown before Home, with back/forward navigation and completion gating

### Modified Capabilities
- `deck-assessment`: Entry point behavior changes because first launch is now gated by onboarding completion before Home is shown

## Impact

- Navigation flow changes from `Home -> Card -> Review` entry to `Onboarding -> Home -> Card -> Review` for first launch
- Local persistence adds onboarding completion state
- Home UI adds a 3-dots menu with `Rever onboarding` and `Reset onboarding`
- No new analytics requirements
