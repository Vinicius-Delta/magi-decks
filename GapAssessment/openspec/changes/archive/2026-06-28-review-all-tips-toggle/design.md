## Context

`ReviewScreen` is the production Review Summary surface on web and native. Today it loads deck state, filters Cards to `preciso-melhorar`, and renders them in an accordion list with an intro animation. The footer shows **Refazer deck** and **Voltar**; the header chevron already navigates home via `navigation.replace('Home')`.

`CONTEXT.md` currently states Review Summary includes only flagged Cards. Product intent for this change: keep flagged-only as the **default** view and add an optional all-tips toggle without turning Review Summary into a generic report.

Existing UI primitives:
- `ReviewChecklistAccordionItem` — expandable row with `dica` + `passos` via `ReviewFlaggedItemExpandedContent`
- `ReviewFocusCard` / `ReviewActionCard` — `archived` variant with muted typography (reference for approved tone)
- `ClearStatePanel` — shown when zero flagged Cards remain

## Goals / Non-Goals

**Goals:**

- Replace footer **Voltar** with a toggle between flagged-only (default) and all-tips modes.
- In all-tips mode, show every Card in deck catalog order with full `dica` and `passos`.
- Render `ja-fiz` Cards with visually secondary styling; keep `preciso-melhorar` Cards primary.
- Support decks with zero flagged Cards: clear-state panel remains default; all-tips reveals the full list.
- Ship on web and native from the same `ReviewScreen` implementation.
- Preserve retake confirmation flow, header back navigation, and intro animation for flagged-only mode.

**Non-Goals:**

- New routes, modals, or bottom sheets for all-tips.
- Changing deck storage schema or answer values.
- Showing Cards from other decks (cross-deck reading stays in Entry Ritual).
- Editing responses from Review Summary.
- Analytics event design (may follow existing `deck_completed` patterns later).

## Decisions

### 1. In-screen toggle state (`viewMode`)

Use local screen state `viewMode: 'flagged' | 'all'` rather than navigation.

**Rationale:** Minimal diff, shared web/native surface, footer slot already available.  
**Alternative rejected:** New `ReviewAllTips` route — unnecessary navigation overhead.

### 2. Data model: `allReviewCards` alongside `flaggedCards`

During `loadReview()`, build:

```ts
allReviewCards = deck.cards
  .map(card => ({ ...card, answer: state.answers[card.id] }))
  .sort(by deck index)
```

List data source: `viewMode === 'flagged' ? flaggedCards : allReviewCards`.

**Rationale:** Answers already in storage; no extra fetch.  
**Alternative rejected:** Re-filter on every toggle from raw deck — same result, more churn.

### 3. Footer labels

| `viewMode` | Footer secondary action |
|------------|-------------------------|
| `flagged`  | Ver todas as dicas |
| `all`      | Ver só sinalizados |

Remove `review.return.*` from footer. Header `review-back-action` remains the only exit to Home.

### 4. Visual tone via `tone` prop

Add `tone?: 'flagged' | 'approved'` to `ReviewChecklistAccordionItem` (default `flagged`). Map `ja-fiz` → `approved` in all-tips mode only.

Muted treatment (aligned with `ReviewFocusCard` archived):
- Title and index use `textSecondary` / reduced accent alpha
- Expanded `dica` and `passos` use secondary colors
- Optional collapsed badge **Já fiz** / **Already done** when `tone === 'approved'`

Flagged Cards in all-tips mode keep current primary styling and may still show priority badge where applicable.

**Rationale:** Reuses established archived palette without importing `ReviewFocusCard` into the accordion.  
**Alternative rejected:** Separate component for approved rows — duplicates accordion motion logic.

### 5. Header copy per mode

| Mode | Header |
|------|--------|
| `flagged`, N > 0 | Existing `review.header.withItems` |
| `flagged`, N = 0 | Clear-state title (no main title) |
| `all` | New `review.allTips.header` with deck surface label |

### 6. Clear-state panel visibility

Hide `ClearStatePanel` when `viewMode === 'all'`. Show full accordion list instead.

**Rationale:** User explicitly asked to see all tips; panel and list together would be redundant.

### 7. Expansion and animation on mode switch

- Reset `expandedId` to `null` when toggling modes.
- In all-tips mode, default all rows collapsed (no intro stagger re-run).
- Keep existing intro animation only for initial flagged-only load when N > 0 and motion enabled.

**Rationale:** Avoids stale expansion across different lists; long all-tips lists should not replay stagger.

### 8. Item numbering

In all-tips mode, `itemNumber` = Card position in deck (1..totalCards), not position among flagged Cards only.

### 9. CONTEXT.md update

Change Review Summary rule to: default view shows only flagged Cards; user MAY toggle to all tips with `ja-fiz` Cards secondary.

## Risks / Trade-offs

- **[Product scope creep]** All-tips mode shows full deck reference, closer to a report → Mitigation: default remains flagged-only; toggle is explicit; CONTEXT.md documents the boundary.
- **[Footer loses direct Voltar]** Users who relied on footer back → Mitigation: header chevron unchanged; same `handleBackToHome` path.
- **[Long decks in all-tips mode]** Full list may feel heavy → Mitigation: no stagger; collapsed by default; virtualized `FlatList` already used for flagged list — use same list for all mode.
- **[Retake confirm overlap]** Footer toggle visible during resting state only → Mitigation: hide toggle while `isRetakeConfirming` (existing confirm UI unchanged).
- **[Tone prop leakage]** Approved styling in flagged mode → Mitigation: derive `tone` from `viewMode === 'all' && answer.response === 'ja-fiz'` only.

## Migration Plan

No data migration. Deploy as app update on web and native builds. Rollback = revert UI change; stored deck state unaffected.

## Open Questions

- _(none — toggle behavior, secondary styling, `ja-fiz` vocabulary, and web+native scope confirmed with product owner)_
