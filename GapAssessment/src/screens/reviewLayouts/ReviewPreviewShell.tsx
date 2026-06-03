import React, { useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useLocale } from '../../i18n/LocaleContext';
import { WEB_APP_FOREGROUND_FRAME, getScreenFrameStyle } from '../../theme/layout';
import {
  COLORS,
  FONT_FAMILIES,
  FONT_WEIGHT,
  RADII,
  SPACING,
  TITLE_ROLES,
  TYPE_SCALE,
  ZERO_INSETS,
  withAlpha,
} from '../../theme/tokens';
import { REVIEW_PREVIEW_DECK_ID } from './reviewPreviewData';

const RETAKE_FOOTER_RESERVED_SPACE = 90;

type ReviewPreviewShellProps = {
  previewKind?: 'layout' | 'motion';
  layoutLabel: string;
  layoutSelector: React.ReactNode;
  flaggedCount: number;
  children: React.ReactNode;
  scrollPaddingBottom?: number;
};

export function ReviewPreviewShell({
  previewKind = 'layout',
  layoutLabel,
  layoutSelector,
  flaggedCount,
  children,
  scrollPaddingBottom = RETAKE_FOOTER_RESERVED_SPACE,
}: ReviewPreviewShellProps) {
  const previewChromeLabel = previewKind === 'motion' ? 'Motion preview' : 'Layout preview';
  const previewChromeNote = previewKind === 'motion'
    ? 'Production motion stays on the swipe accordion. Other pills are experiments.'
    : 'Checklist accordion is the selected production layout. Other pills are experiments.';
  const insets = useContext(SafeAreaInsetsContext) ?? ZERO_INSETS;
  const { t } = useLocale();
  const reviewSurfaceLabel = t(`review.surface.${REVIEW_PREVIEW_DECK_ID}`) || t('review.surface.default');
  const screenFrameStyle = useMemo(() => getScreenFrameStyle(insets), [insets.bottom, insets.top]);
  const [isRetakeConfirming, setIsRetakeConfirming] = useState(false);

  const handleBack = useCallback(() => {
    Alert.alert('Preview', 'Back is disabled in layout preview.');
  }, []);

  const handleRetake = useCallback(() => {
    setIsRetakeConfirming(true);
  }, []);

  const handleCancelRetake = useCallback(() => {
    setIsRetakeConfirming(false);
  }, []);

  const handleConfirmRetake = useCallback(() => {
    setIsRetakeConfirming(false);
    Alert.alert('Preview', 'Retake confirmed (mock — no storage).');
  }, []);

  return (
    <View style={[styles.container, WEB_APP_FOREGROUND_FRAME, screenFrameStyle]} testID="review-preview-shell">
      <View style={styles.previewChrome}>
        <Text style={styles.previewChromeLabel}>{previewChromeLabel}</Text>
        <Text style={styles.previewChromeActive}>{layoutLabel}</Text>
        <Text style={styles.previewChromeNote}>{previewChromeNote}</Text>
        {layoutSelector}
      </View>

      <View style={styles.headerContainer}>
        <View style={styles.headerTopRow}>
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => [styles.headerMenuButton, pressed && styles.pressed]}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={t('review.back.a11y')}
            testID="review-preview-back-action"
          >
            <Svg accessible={false} width={16} height={16} viewBox="0 0 16 16" style={styles.headerMenuChevron}>
              <Path
                d="M10.5 3.5 6 8l4.5 4.5"
                fill="none"
                stroke={COLORS.ink}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
          <View style={styles.headerTitleBlock}>
            <Text style={styles.deckTitleText}>{t('review.screenTitle')}</Text>
          </View>
        </View>
        <View style={styles.headerBody}>
          <Text style={styles.headerTitle} testID="review-preview-summary-title">
            {t('review.header.withItems', { count: flaggedCount, surface: reviewSurfaceLabel })}
          </Text>
        </View>
      </View>

      <View style={[styles.body, { paddingBottom: scrollPaddingBottom }]}>{children}</View>

      <View
        style={[
          styles.retakeFooter,
          isRetakeConfirming ? styles.retakeFooterConfirming : styles.retakeFooterResting,
        ]}
      >
        <View
          style={[styles.retakeZone, isRetakeConfirming ? styles.retakeZoneConfirming : null]}
          testID="review-preview-retake-zone"
        >
          {isRetakeConfirming ? (
            <>
              <Text style={styles.retakeConfirmText}>{t('review.retake.confirmText')}</Text>
              <View style={styles.retakeConfirmActions}>
                <Pressable
                  onPress={handleCancelRetake}
                  style={({ pressed }) => [styles.retakeCancelAction, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('review.retake.cancelA11y')}
                  testID="review-preview-retake-cancel-action"
                >
                  <Text style={styles.retakeCancelActionText}>{t('review.retake.cancel')}</Text>
                </Pressable>
                <Pressable
                  onPress={handleConfirmRetake}
                  style={({ pressed }) => [styles.retakeConfirmAction, pressed && styles.pressed]}
                  accessibilityRole="button"
                  accessibilityLabel={t('review.retake.confirmA11y')}
                  testID="review-preview-retake-confirm-action"
                >
                  <Text style={styles.retakeConfirmActionText}>{t('review.retake.confirm')}</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Pressable
              onPress={handleRetake}
              style={({ pressed }) => [styles.retakeAction, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={t('review.retake.actionA11y')}
              testID="review-preview-retake-action"
            >
              <Text style={styles.retakeActionText}>{t('review.retake.action')}</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  previewChrome: {
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(COLORS.hairline, 0.65),
  },
  previewChromeLabel: {
    fontSize: TYPE_SCALE.xs,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  previewChromeActive: {
    fontSize: TYPE_SCALE.label,
    color: COLORS.ink,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  previewChromeNote: {
    fontSize: TYPE_SCALE.sm,
    lineHeight: 18,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.regular,
  },
  headerContainer: {
    marginBottom: SPACING.md,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  headerMenuButton: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMenuButtonPressed: {},
  headerMenuChevron: {
    marginRight: 2,
  },
  headerTitleBlock: {
    flex: 1,
    alignItems: 'center',
    paddingRight: 36,
  },
  deckTitleText: {
    fontSize: TYPE_SCALE.label,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  headerBody: {
    gap: SPACING.sm,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  headerTitle: {
    ...TITLE_ROLES.screenHeaderTitle,
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.ink,
    textAlign: 'center',
  },
  body: {
    flex: 1,
    minHeight: 0,
  },
  retakeFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: RETAKE_FOOTER_RESERVED_SPACE,
    backgroundColor: COLORS.canvas,
    borderTopWidth: 1,
    borderTopColor: withAlpha(COLORS.hairline, 0.65),
    justifyContent: 'center',
  },
  retakeFooterResting: {
    height: RETAKE_FOOTER_RESERVED_SPACE,
    paddingBottom: SPACING.sm,
  },
  retakeFooterConfirming: {
    paddingBottom: 0,
  },
  retakeZone: {
    width: '100%',
    alignSelf: 'center',
  },
  retakeZoneConfirming: {
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    paddingTop: SPACING.lg,
    paddingHorizontal: SPACING.inset,
    paddingBottom: SPACING.inset + 20,
    borderRadius: RADII.xl,
    backgroundColor: withAlpha(COLORS.surface, 0.9),
  },
  retakeAction: {
    minHeight: 44,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.md,
    maxWidth: 420,
    alignSelf: 'center',
    width: '100%',
  },
  retakeActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  retakeConfirmText: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.bodySlate,
    lineHeight: 20,
    fontFamily: FONT_FAMILIES.regular,
  },
  retakeConfirmActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.xl,
  },
  retakeCancelAction: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.inset,
  },
  retakeCancelActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  retakeConfirmAction: {
    flex: 1,
    minHeight: 48,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.warningFill,
    backgroundColor: COLORS.warningSurface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.inset,
  },
  retakeConfirmActionText: {
    color: COLORS.ink,
    fontSize: TYPE_SCALE.base,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
  },
  pressed: {
    opacity: 0.88,
  },
});
