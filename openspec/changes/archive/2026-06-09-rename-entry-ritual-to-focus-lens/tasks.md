# Tasks

- [x] Update current product and architecture docs so `Focus Lens` / `Foco` becomes canonical and the unlock threshold matches the codebase (`1` flagged card plus one completed deck)
- [x] Update OpenSpec deltas for every current spec that still references `Entry Ritual`, `Act`, `Agir`, or `/dev/entry-ritual`
- [x] Rename user-facing copy in app surfaces and tests from `Entry Ritual` / `Act` / `Agir` / `Ritual de entrada` to `Focus Lens` / `Foco`
- [x] Rename active technical identifiers for the surface, including routes, preview helpers, screen props, data modules, storage wrappers, and notification modules
- [x] Preserve compatibility for previously persisted focus state and previously scheduled reminder payloads during the technical rename
- [x] Move preview route and related design-review references from `/dev/entry-ritual/:state` to `/dev/focus-lens/:state`, keeping a temporary dev-only alias only if needed
- [x] Verify exact remaining references to `Entry Ritual`, `entry-ritual`, `entryRitual`, `Act`, and `Agir`, then classify any intentional leftovers
