## REMOVED Requirements

### Requirement: Improve remains visible but is gated until saved progress exists
**Reason**: Production `Improve` is no longer a v1 destination after the domain changed to a single `Entry Ritual` top-level recommendation flow.
**Migration**: Remove the production Improve gating behavior and move top-level recommendation access to `entry-ritual` plus the modified `global-navigation` contract.

### Requirement: Improve uses latest local flagged Cards
**Reason**: The production cross-deck Improve browser is retired in favor of choosing one `Next Focus` rather than presenting a flagged-card list.
**Migration**: Reuse saved-progress inputs inside `entry-ritual`, but apply the new eligibility and single-focus recommendation rules instead of rendering a production Improve list.

### Requirement: Improve uses the Review-style stacked card pattern
**Reason**: The production Review-style Improve screen no longer exists in v1.
**Migration**: Remove the production Improve presentation requirement; any remaining legacy UI may survive only behind the dev-only preview route.

### Requirement: Improve identifies each Card's source deck
**Reason**: Production v1 no longer exposes a cross-deck Improve list that needs per-item source deck labeling.
**Migration**: Remove this production list requirement and express any remaining source-context needs inside Entry Ritual implementation only if they become part of a future spec.

### Requirement: Improve uses one clear empty state after unlock
**Reason**: The old Improve empty state is replaced by the Entry Ritual `No-Focus State`.
**Migration**: Use the `entry-ritual` no-focus behavior whenever unlocked ritual visits have no eligible recommendation candidates.

