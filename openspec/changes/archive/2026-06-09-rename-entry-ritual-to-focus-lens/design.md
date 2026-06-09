# Design: Rename Entry Ritual to Focus Lens

## Summary

This change turns the current `Entry Ritual` surface into `Focus Lens` in English and `Foco` in `pt-BR`, while keeping the existing behavior intact. The rename reaches three layers:

1. Product/domain language
2. User-facing UI copy
3. Active technical identifiers that still encode the old name

The current unlock threshold drift is documentation-only. Code already reflects the intended behavior and docs must catch up to it.

## Canonical naming

### User-facing names

| Surface | English | pt-BR |
| --- | --- | --- |
| Top-level destination | `Focus Lens` | `Foco` |
| Locked state label | `Focus Lens` | `Foco` |
| Reminder/notification target surface | `Focus Lens` | `Foco` |

### Domain rename policy

- `Entry Ritual` becomes `Focus Lens`
- `Ritual` compounds become `Focus Lens` compounds when they refer to the top-level surface or its state machine
- Existing `Next Focus`, `Daily Focus Lock`, and `Focus Reminder` terms stay intact
- `Act` / `Agir` stop being the localized top-level destination labels for this surface

## Unlock behavior source of truth

The implementation is correct today:

- unlock requires at least one completed deck
- unlock also requires at least one flagged card

Docs and specs currently describe `3` flagged cards in some places. This change updates those documents to `1` and treats that alignment as a documentation correction, not a behavioral change.

## Affected surfaces

### Product and context documents

- `CONTEXT.md`
- `ARCHITECTURE.md`
- `MEMORY.md`
- `AGENTS.md`
- README and current design/product docs that still name the old surface

### OpenSpec capabilities

- `entry-ritual`
- `entry-ritual-web-preview`
- `global-navigation`
- `product-identity`
- `home-diagnosis-complete-act-banner`
- `sonic-feedback`
- `user-data-reset`
- `dev-preview-route`

### Active technical identifiers

Implementation should rename current active identifiers such as:

- route names like `EntryRitual`
- screen prop types like `EntryRitualScreenProps`
- module/file prefixes like `entryRitual*`
- preview route slug `/dev/entry-ritual/:state`
- reminder channel/payload identifiers whose active product meaning still names the old surface

## Compatibility requirements

### Persisted state

This rename must not strand existing local user state. If storage keys or stored payload identifiers move from `entry ritual` to `focus lens`, implementation should:

1. read the new key first
2. fall back to the legacy key when the new key is absent
3. rewrite into the new key on successful load or next write
4. clear obsolete legacy data only after successful migration

### Pending reminders

Already scheduled reminders may still carry legacy payload identifiers. Implementation should keep the reminder parser backward-compatible for at least one release window so:

- old delivered reminders still open the renamed surface correctly
- active same-day reminders are not broken by the rename

### Preview routes

The development preview route should move to `/dev/focus-lens/:state`. During the migration window, implementation may keep `/dev/entry-ritual/:state` as a dev-only alias if needed to avoid breaking active design review bookmarks.

## OpenSpec shape

The current source-of-truth spec paths still use `entry-ritual` names. This proposal updates the behavior text in-place so the change is reviewable now. During implementation/archive, the capability paths should be renamed to `focus-lens` and `focus-lens-web-preview` so the source-of-truth vocabulary also matches the product vocabulary.

## Risks

### Partial rename risk

If user-facing copy updates but routes, payloads, and preview slugs keep the old vocabulary indefinitely, the repo will keep leaking mixed terminology.

Mitigation:

- rename product copy and technical identifiers in the same implementation change
- run exact-string verification for old names before completion

### Data continuity risk

If storage keys or reminder payload kinds are renamed without compatibility logic, users can lose same-day focus continuity.

Mitigation:

- dual-read persisted state during migration
- accept legacy reminder payloads during transition

### Spec drift risk

If only context docs are updated and OpenSpec remains at `3`, later work will reintroduce the wrong threshold.

Mitigation:

- update both `CONTEXT.md` and OpenSpec requirements in the same change
