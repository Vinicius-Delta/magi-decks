## 1. Update Home header progress semantics

- [x] 1.1 Refactor HomeScreen header progress segment status logic to fill sequentially left-to-right.
- [x] 1.2 Ensure only one in-progress segment is shown (the next segment after completed ones) when applicable.

## 2. Apply corresponding deck color tones

- [x] 2.1 Map each segment position to its corresponding deck color family.
- [x] 2.2 Apply strong tone for completed and soft tone for in-progress while keeping idle neutral.

## 3. Verify behavior and regressions

- [x] 3.1 Validate that starting a later deck first no longer lights earlier-unrelated segments out of order.
- [x] 3.2 Validate completed/in-progress/idle visual states across all HomeScreen segments and confirm existing deck-card navigation behavior is unchanged.
