## Context

The app already uses a HomeScreen submenu for user actions (such as language change). We need a web-only action that helps users create a home-screen entry for the current page without affecting native platforms.

## Goals / Non-Goals

**Goals:**
- Expose an `Add shortcut` action in HomeScreen submenu on web only.
- Ensure the action always produces a useful outcome on web:
- native browser install/add prompt when supported,
- manual instructions when not supported.
- Keep scope local to HomeScreen submenu and shortcut action handling.

**Non-Goals:**
- Redesigning HomeScreen submenu layout or information architecture.
- Changing existing language-selection behavior.
- Adding analytics, notification prompts, or onboarding flows.

## Decisions

1. Web-only menu visibility gate
- Decision: Render `Add shortcut` only when platform is web.
- Rationale: Requirement explicitly targets web and avoids confusion on native shells.
- Alternative considered: Render disabled item on native; rejected as unnecessary UI noise.

2. Prompt-first, instructions-fallback interaction
- Decision: On click, attempt native browser add/install prompt when available; otherwise show manual browser guidance.
- Rationale: Maximizes success on capable browsers while preserving a deterministic fallback path.
- Alternative considered: Always show instructions; rejected because it ignores richer browser-native flows.

3. Keep implementation localized
- Decision: Restrict changes to submenu option registration, label wiring, and web shortcut action handler.
- Rationale: Surgical change with low regression risk.
- Alternative considered: Creating a generic cross-screen action framework; rejected as over-scoped.

## Risks / Trade-offs

- [Risk] Browser support differences may lead to inconsistent prompt availability. -> Mitigation: Require a mandatory fallback instructions flow.
- [Risk] Users may still fail to complete manual steps. -> Mitigation: Keep instructions short, platform-aware, and actionable.
- [Risk] Added submenu item could crowd narrow layouts. -> Mitigation: Reuse existing submenu sizing/overflow behavior without layout redesign.
