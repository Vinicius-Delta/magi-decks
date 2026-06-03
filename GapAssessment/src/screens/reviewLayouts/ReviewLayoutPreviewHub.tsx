import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { useLocale } from '../../i18n/LocaleContext';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';
import { ChecklistAccordionLayout } from './layouts/ChecklistAccordionLayout';
import { FocusRailLayout } from './layouts/FocusRailLayout';
import { IndexStripLayout } from './layouts/IndexStripLayout';
import { MasterDetailLayout } from './layouts/MasterDetailLayout';
import { StepperLayout } from './layouts/StepperLayout';
import { getReviewPreviewFlaggedCards } from './reviewPreviewData';
import { ReviewPreviewShell } from './ReviewPreviewShell';
import { useReviewPreviewDeckTintStyles } from './reviewPreviewTheme';

type LayoutOptionId = 'index-strip' | 'focus-rail' | 'stepper' | 'checklist-accordion' | 'master-detail';

const LAYOUT_OPTIONS: { id: LayoutOptionId; label: string; shellLabel: string }[] = [
  { id: 'checklist-accordion', label: 'Production · Checklist accordion', shellLabel: 'Production: Checklist accordion' },
  { id: 'index-strip', label: 'Experiment · Index strip', shellLabel: 'Experiment: Index strip' },
  { id: 'focus-rail', label: 'Experiment · Focus rail', shellLabel: 'Experiment: Focus rail' },
  { id: 'stepper', label: 'Experiment · Stepper', shellLabel: 'Experiment: Stepper' },
  { id: 'master-detail', label: 'Experiment · Master-detail', shellLabel: 'Experiment: Master-detail' },
];

export function ReviewLayoutPreviewHub() {
  const { locale } = useLocale();
  const [activeLayoutId, setActiveLayoutId] = useState<LayoutOptionId>('checklist-accordion');
  const cards = useMemo(() => getReviewPreviewFlaggedCards(locale), [locale]);
  const tintStyles = useReviewPreviewDeckTintStyles();
  const reducedMotionPreference = useReducedMotionPreference(null);
  const isReducedMotion = reducedMotionPreference !== false;

  const activeLayout = LAYOUT_OPTIONS.find((option) => option.id === activeLayoutId) ?? LAYOUT_OPTIONS[0];

  const layoutSelector = (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.selectorRow}>
      {LAYOUT_OPTIONS.map((option) => {
        const isActive = option.id === activeLayoutId;
        return (
          <Pressable
            key={option.id}
            onPress={() => setActiveLayoutId(option.id)}
            style={({ pressed }) => [
              styles.selectorSegment,
              isActive ? styles.selectorSegmentActive : styles.selectorSegmentIdle,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            testID={`review-layout-selector-${option.id}`}
          >
            <Text style={[styles.selectorLabel, isActive && styles.selectorLabelActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );

  const layoutProps = { cards, tintStyles, isReducedMotion };

  const layoutContent = (() => {
    switch (activeLayoutId) {
      case 'focus-rail':
        return <FocusRailLayout key="focus-rail" {...layoutProps} />;
      case 'stepper':
        return <StepperLayout key="stepper" {...layoutProps} />;
      case 'checklist-accordion':
        return <ChecklistAccordionLayout key="checklist-accordion" {...layoutProps} />;
      case 'master-detail':
        return <MasterDetailLayout key="master-detail" {...layoutProps} />;
      case 'index-strip':
      default:
        return <IndexStripLayout key="index-strip" {...layoutProps} />;
    }
  })();

  return (
    <ReviewPreviewShell
      layoutLabel={activeLayout.shellLabel}
      layoutSelector={layoutSelector}
      flaggedCount={cards.length}
    >
      {layoutContent}
    </ReviewPreviewShell>
  );
}

const styles = StyleSheet.create({
  selectorRow: {
    gap: SPACING.xs,
    paddingRight: SPACING.sm,
  },
  selectorSegment: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 36,
    justifyContent: 'center',
  },
  selectorSegmentActive: {
    backgroundColor: COLORS.ink,
    borderColor: COLORS.ink,
  },
  selectorSegmentIdle: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.hairline,
  },
  selectorLabel: {
    fontSize: TYPE_SCALE.sm,
    color: COLORS.textSecondary,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  selectorLabelActive: {
    color: COLORS.surface,
  },
  pressed: {
    opacity: 0.88,
  },
});
