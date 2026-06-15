import React from 'react';
import {
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  type TextLayoutEventData,
  View,
  type AccessibilityState,
  type GestureResponderEvent,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';
import { PromptIntroBlock } from './PromptIntroBlock';

type SurfaceCardProps = {
  children: React.ReactNode;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

type StackedPaperCardProps = {
  backPrimaryStyle?: StyleProp<ViewStyle>;
  backSecondaryStyle?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  frontSurfaceStyle?: StyleProp<ViewStyle>;
  renderForeground: (surfaceStyle: StyleProp<ViewStyle>) => React.ReactNode;
  testIDs?: {
    backSecondary?: string;
    backPrimary?: string;
  };
};

type StateCardProps = {
  actions?: React.ReactNode;
  body: React.ReactNode;
  bodyStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  title: React.ReactNode;
  titleStyle?: StyleProp<TextStyle>;
};

type DiagnosticPromptCardProps = {
  body?: string;
  bodyStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  title: string;
  titleStyle?: StyleProp<TextStyle>;
  titleTestID?: string;
  onTitleTextLayout?: (event: NativeSyntheticEvent<TextLayoutEventData>) => void;
};

type DeckSummaryCardProps = {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  backgroundContent?: React.ReactNode;
  children: React.ReactNode;
  disabled?: boolean;
  onPress?: ((event: GestureResponderEvent) => void) | null;
  pressedStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  surfaceStyle?: StyleProp<ViewStyle>;
  testID?: string;
};

type ReviewActionCardProps = {
  accessibilityHint?: string;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  children: React.ReactNode;
  disabled?: boolean;
  onPress?: ((event: GestureResponderEvent) => void) | null;
  pressedStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  tintStyle?: StyleProp<ViewStyle>;
  variant?: 'featured' | 'ritual' | 'archived';
};

export function SurfaceCard({ children, elevated = false, style, testID }: SurfaceCardProps) {
  return (
    <View testID={testID} style={[styles.surfaceCard, elevated ? styles.surfaceCardElevated : null, style]}>
      {children}
    </View>
  );
}

export function StackedPaperCard({
  backPrimaryStyle,
  backSecondaryStyle,
  containerStyle,
  frontSurfaceStyle,
  renderForeground,
  testIDs,
}: StackedPaperCardProps) {
  return (
    <View style={[styles.stackContainer, containerStyle]}>
      <View
        testID={testIDs?.backSecondary}
        pointerEvents="none"
        style={[styles.stackBackSecondary, backSecondaryStyle]}
      />
      <View
        testID={testIDs?.backPrimary}
        pointerEvents="none"
        style={[styles.stackBackPrimary, backPrimaryStyle]}
      />
      {renderForeground([styles.stackFrontSurface, frontSurfaceStyle])}
    </View>
  );
}

export function StateCard({
  actions,
  body,
  bodyStyle,
  style,
  testID,
  title,
  titleStyle,
}: StateCardProps) {
  return (
    <SurfaceCard elevated style={[styles.stateCard, style]} testID={testID}>
      {typeof title === 'string' ? <Text style={[styles.stateTitle, titleStyle]}>{title}</Text> : title}
      {typeof body === 'string' ? <Text style={[styles.stateBody, bodyStyle]}>{body}</Text> : body}
      {actions}
    </SurfaceCard>
  );
}

export function DiagnosticPromptCard({
  body,
  bodyStyle,
  children,
  contentStyle,
  style,
  title,
  titleStyle,
  titleTestID,
  onTitleTextLayout,
}: DiagnosticPromptCardProps) {
  return (
    <View style={[styles.diagnosticCardContent, style]}>
      <PromptIntroBlock
        body={body}
        bodyStyle={bodyStyle}
        onTitleTextLayout={onTitleTextLayout}
        style={contentStyle}
        title={title}
        titleStyle={titleStyle}
        titleTestID={titleTestID}
      />
      {children}
    </View>
  );
}

export function DeckSummaryCard({
  accessibilityHint,
  accessibilityLabel,
  accessibilityState,
  backgroundContent,
  children,
  disabled = false,
  onPress,
  pressedStyle,
  style,
  surfaceStyle,
  testID,
}: DeckSummaryCardProps) {
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{
        ...accessibilityState,
        disabled,
      }}
      disabled={disabled}
      hitSlop={12}
      onPress={onPress ?? undefined}
      style={({ pressed }) => [
        styles.deckSummaryCard,
        surfaceStyle,
        style,
        pressed && !disabled ? pressedStyle ?? styles.cardPressed : null,
      ]}
      testID={testID}
    >
      {backgroundContent}
      {children}
    </Pressable>
  );
}

export function ReviewActionCard({
  accessibilityHint,
  accessibilityLabel,
  accessibilityState,
  children,
  disabled = false,
  onPress,
  pressedStyle,
  style,
  testID,
  tintStyle,
  variant = 'featured',
}: ReviewActionCardProps) {
  const sharedStyle = [
    styles.reviewActionCard,
    variant === 'featured' ? styles.reviewActionCardFeatured : null,
    variant === 'ritual' ? styles.reviewActionCardRitual : null,
    variant === 'archived' ? styles.reviewActionCardArchived : null,
    tintStyle,
    style,
  ];

  if (!onPress) {
    return (
      <View style={sharedStyle} testID={testID}>
        {children}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{
        ...accessibilityState,
        disabled,
      }}
      disabled={disabled}
      hitSlop={12}
      onPress={onPress}
      style={({ pressed }) => [
        sharedStyle,
        disabled ? styles.cardDisabled : null,
        pressed && !disabled ? pressedStyle ?? styles.cardPressed : null,
      ]}
      testID={testID}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  surfaceCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  surfaceCardElevated: {
    shadowColor: COLORS.ink,
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 1,
  },
  stackContainer: {
    position: 'relative',
    justifyContent: 'flex-start',
    width: '100%',
  },
  stackBackSecondary: {
    position: 'absolute',
    top: 0,
    right: SPACING.sm,
    left: SPACING.sm,
    bottom: SPACING.sm,
    backgroundColor: COLORS.paperBurn,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    opacity: 0.68,
    transform: [{ translateY: -2 }],
    zIndex: 1,
  },
  stackBackPrimary: {
    position: 'absolute',
    top: 0,
    right: SPACING.xxs,
    left: SPACING.xxs,
    bottom: SPACING.xxs,
    backgroundColor: COLORS.canvas,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    opacity: 0.84,
    transform: [{ translateY: -1 }],
    zIndex: 2,
  },
  stackFrontSurface: {
    marginTop: 0,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.hairline,
    zIndex: 3,
    shadowColor: COLORS.ink,
    shadowOpacity: 0.035,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 1,
  },
  stateCard: {
    gap: SPACING.md,
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.xxl,
    alignItems: 'center',
  },
  stateTitle: {
    fontSize: TYPE_SCALE.section,
    lineHeight: 28,
    fontWeight: FONT_WEIGHT.bold,
    color: COLORS.ink,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.bold,
  },
  stateBody: {
    fontSize: TYPE_SCALE.base,
    lineHeight: 20,
    color: COLORS.textMuted,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.regular,
  },
  diagnosticCardContent: {
    flex: 1,
  },
  deckSummaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  reviewActionCard: {
    position: 'relative',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.section,
    paddingBottom: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    overflow: 'hidden',
  },
  reviewActionCardFeatured: {
    shadowColor: COLORS.ink,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.035,
    shadowRadius: 12,
    elevation: 1,
  },
  reviewActionCardRitual: {
    paddingBottom: SPACING.section,
  },
  reviewActionCardArchived: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
    borderColor: COLORS.hairline,
  },
  cardPressed: {
    opacity: 0.88,
  },
  cardDisabled: {
    opacity: 0.56,
  },
});
