import { StyleSheet } from 'react-native';
import { REVIEW_COLLAPSED_ROW_MIN_HEIGHT } from '../../components/review/reviewAccordionSwipeMotion';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';

export const reviewExpandMotionStyles = StyleSheet.create({
  row: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.lg,
    overflow: 'hidden',
  },
  rowCollapsed: {
    paddingVertical: SPACING.lg,
    minHeight: REVIEW_COLLAPSED_ROW_MIN_HEIGHT,
  },
  rowExpanded: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  contentShell: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    width: '100%',
  },
  rowIndexColumn: {
    minWidth: 22,
    marginTop: 2,
  },
  rowIndex: {
    fontSize: TYPE_SCALE.xs,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
    letterSpacing: 1.2,
  },
  headerMain: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.sm,
  },
  collapsedTitleShell: {
    width: '100%',
  },
  titleOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
  },
  rowTitle: {
    fontSize: TYPE_SCALE.body,
    lineHeight: 22,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  collapsedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    width: '100%',
  },
  rowLeading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  expandedTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    width: '100%',
  },
  expandedSection: {
    gap: SPACING.sm,
    width: '100%',
  },
  itemMetaRow: {
    marginBottom: SPACING.xs,
  },
  swipeHeaderMain: {
    overflow: 'hidden',
  },
  swipeExpandedChevron: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  swipeMetaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: SPACING.xs,
  },
  swipeMetaHeaderWithLabel: {
    justifyContent: 'space-between',
  },
  swipeMetaHeaderChevronOnly: {
    justifyContent: 'flex-end',
  },
  chevronSlot: {
    marginTop: 5,
    position: 'relative',
    minWidth: 16,
    minHeight: 16,
  },
  expandedTitle: {
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.ink,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  pressed: {
    opacity: 0.88,
  },
  revealClip: {
    overflow: 'hidden',
    width: '100%',
  },
  revealInner: {
    width: '100%',
    transformOrigin: 'top',
  },
  swipeStage: {
    width: '100%',
    position: 'relative',
  },
  swipeClip: {
    overflow: 'hidden',
    width: '100%',
  },
  swipeCollapsedOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    zIndex: 1,
  },
});
