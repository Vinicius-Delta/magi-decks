# Home Card Animation Memory

Date: 2026-05-21
Scope: `GapAssessment/src/screens/HomeScreen.tsx`

## Problem We Hit

Card 2 looked static even when its shared value changed.

## Root Cause

A debug style override on the animated gradient layer (`deckCardGradientDebug`) forced `opacity: 1`.
That static style masked animated opacity changes in debug mode and misled diagnosis.

## What Fixed It

1. Removed the hard opacity override from `deckCardGradientDebug`.
2. Rebuilt card 2 animation with a dedicated motion channel (`card2Motion`) instead of reusing the previous path.
3. Removed temporary visual probes after validation.

## Guardrails (Do Not Repeat)

1. Do not set fixed `opacity` or `transform` in debug styles applied after animated styles.
2. When probing animation, prefer temporary color probes only, then remove them immediately.
3. If a value moves but UI looks static, inspect style precedence before changing easing/amplitude.
4. Keep card-layer animation bounded enough to avoid background peeking through rounded clipping.

## Quick Verification Checklist

1. Confirm animated value changes.
2. Confirm rendered layer visibly changes (opacity/transform).
3. Confirm no later style overrides the animated property.
4. Confirm no startup leftovers (`temporary*` references) remain.
