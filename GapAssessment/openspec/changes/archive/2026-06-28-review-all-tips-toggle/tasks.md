## 1. Product context

- [x] 1.1 Update `CONTEXT.md` Review Summary rule: default flagged-only view; optional all-tips toggle with `ja-fiz` Cards visually secondary

## 2. i18n

- [x] 2.1 Add pt-BR and en strings: `review.allTips.action`, `review.allTips.actionA11y`, `review.allTips.backToFlagged`, `review.allTips.backToFlaggedA11y`, `review.allTips.header`, `review.item.approvedBadge`
- [x] 2.2 Remove footer usage of `review.return.action` / `review.return.actionA11y` (keep keys if used elsewhere)

## 3. Review accordion UI

- [x] 3.1 Add `tone?: 'flagged' | 'approved'` to `ReviewChecklistAccordionItem` with muted collapsed/expanded styles for `approved`
- [x] 3.2 Show optional **Já fiz** / **Already done** badge on collapsed approved rows
- [x] 3.3 Add muted styling support to `ReviewFlaggedItemExpandedContent` (or equivalent prop) for approved tone

## 4. ReviewScreen core

- [x] 4.1 Build `allReviewCards` in `loadReview()` from deck catalog order + saved answers
- [x] 4.2 Add `viewMode: 'flagged' | 'all'` state with toggle handlers; reset `expandedId` on mode switch
- [x] 4.3 Drive list `data` from active mode; use deck-position `itemNumber` in all-tips mode
- [x] 4.4 Replace footer **Voltar** with toggle labels per `viewMode`; hide toggle during retake confirmation
- [x] 4.5 Switch header copy for all-tips mode; hide `ClearStatePanel` when `viewMode === 'all'`
- [x] 4.6 Skip intro stagger when entering all-tips mode; keep existing flagged-only intro behavior

## 5. Tests

- [x] 5.1 Footer shows **Ver todas as dicas** instead of **Voltar** after review loads
- [x] 5.2 Toggle to all-tips renders every deck Card; toggle back restores flagged-only / clear-state
- [x] 5.3 All-approved deck: clear-state default → all-tips shows full muted list
- [x] 5.4 Mixed deck: flagged Cards stay primary and `ja-fiz` Cards secondary in all-tips mode
- [x] 5.5 Header back and retake flows still work in both modes
- [x] 5.6 Run `npm run typecheck` and `ReviewScreen` tests
