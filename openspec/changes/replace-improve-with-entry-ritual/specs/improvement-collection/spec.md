## REMOVED Requirements

### Requirement: Improvement Collection uses latest local progress from visible First-Class Decks
**Reason**: The production Improvement Collection capability is removed from v1.
**Migration**: Stop specifying a production cross-deck collection route and instead use those same saved-progress inputs as candidate evidence for `entry-ritual`.

### Requirement: Improvement Collection includes only flagged answered Cards
**Reason**: V1 no longer exposes a production browser of all flagged cards.
**Migration**: Keep the flagged-answer concept only as input evidence for `entry-ritual`, not as a production collection surface.

### Requirement: Improvement Collection matches saved answers by Card ID
**Reason**: This collection-specific requirement is retired with the Improvement Collection capability.
**Migration**: If implementation still depends on Card ID matching for ritual recommendations, carry that behavior into code and future specs through `entry-ritual` work rather than the retired collection capability.

### Requirement: Improvement Collection uses Deck-Ordered Collection ordering
**Reason**: Production no longer renders a deck-ordered flagged-card collection.
**Migration**: Apply current Deck Catalog ordering only inside the Entry Ritual recommendation rule for selecting one Next Focus.

### Requirement: Improvement Collection renders read-only full Card content
**Reason**: Production v1 no longer includes a read-only cross-deck card browser.
**Migration**: Remove this collection presentation contract and use the focused one-card work surface defined under `entry-ritual`.

### Requirement: Improvement Collection shows distinct blank states
**Reason**: Improvement Collection blank states are retired with the capability itself.
**Migration**: Use Entry Ritual’s one-time locked state before first unlock and `No-Focus State` after unlock when no eligible candidate exists.

### Requirement: Improvement Collection uses non-looping Carousel Navigation
**Reason**: The carousel-based collection UI is not part of the new v1 domain.
**Migration**: Remove this production navigation contract; any remaining legacy carousel UI belongs only to dev preview behavior, not production product requirements.

