## Why

The web background currently uses animated `SmokeRing` shader layers that add GPU/WebGL cost and visual motion beyond the core assessment workflow. Removing the shader simplifies the app surface while preserving the warm paper atmosphere through static styling.

## What Changes

- Remove the `SmokeRing` shader rendering from the global app background.
- Keep the non-interactive paper wash and static atmosphere treatment behind app content.
- Remove unused shader imports and dependency references if no longer needed.
- Preserve navigation, assessment behavior, saved progress, and review behavior.

## Capabilities

### New Capabilities
- `app-background`: Defines the global non-interactive app background treatment shared by Home, Card, and Review screens.

### Modified Capabilities

## Impact

- Affected code: `GapAssessment/src/components/ShaderBackground.tsx`, `GapAssessment/package.json`, and `GapAssessment/package-lock.json` if the shader package becomes unused.
- No API, storage, navigation, or content model changes.
- Verification should confirm the app renders without `@paper-design/shaders-react` and without WebGL smoke-ring layers.
