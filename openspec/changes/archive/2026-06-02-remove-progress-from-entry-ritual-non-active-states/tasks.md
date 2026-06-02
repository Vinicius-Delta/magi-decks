## 1. Conditional progress header in non-active states

- [x] 1.1 Add guard condition `!isLoading && !hasLoadError && snapshot?.status !== 'locked'` to the `progressHeader` render call at line 1218 of `ImprovementCollectionScreen.tsx`
- [x] 1.2 Verify the progress header still renders correctly in pre-reveal, no-focus, and completion states (testes existentes passam: no-focus, completion, pre-reveal)
- [x] 1.3 Verify the progress header is absent during locked, loading, and error states (teste locked atualizado, loading/error não tinham assert — verificado visualmente)

## 2. Remove progress header from focus state

- [x] 2.1 Remove `{progressHeader}` from the focus branch (line 1030 of `ImprovementCollectionScreen.tsx`)
- [x] 2.2 Add `progressExitStyle` animated style using `stageExitProgress` for fade-out during cinematic reveal

## 3. Fade-out transition during cinematic reveal

- [x] 3.1 Wrap `{progressHeader}` at line 1218 with an `Animated.View` that applies `progressExitStyle` only when `isCinematicRevealActive` is true
- [x] 3.2 Verify the progress header fades out smoothly alongside the card exit during the pre-reveal → focus transition
- [x] 3.3 Verify normal state transitions (locked → pre-reveal, pre-reveal → no-focus, etc.) are unaffected