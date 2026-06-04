# app-background Specification

## Purpose

Define shared app-shell background: paper-toned, non-interactive, no shader dependency, reduced-motion aware.

## Requirements

### Requirement: Global background is static and non-interactive
The system SHALL render a shared non-interactive animated background behind Home, Card, and Review using the app's paper-toned visual language. The background SHALL NOT render animated smoke-ring shader layers and SHALL NOT require WebGL support. The system SHALL stop or meaningfully reduce motion when reduced motion is enabled.

#### Scenario: App renders without shader support
- **WHEN** the app shell renders on a platform without WebGL shader support
- **THEN** the shared background remains visible without shader support

#### Scenario: App renders on web
- **WHEN** the app shell renders on web
- **THEN** no `SmokeRing` shader layer is mounted behind screen content

#### Scenario: User interacts with assessment content
- **WHEN** the user taps buttons, scrolls review content, or swipes assessment cards
- **THEN** the background does not capture pointer or touch interactions

#### Scenario: User enables reduced motion
- **WHEN** reduced motion is enabled
- **THEN** the shared background stops or meaningfully reduces motion
