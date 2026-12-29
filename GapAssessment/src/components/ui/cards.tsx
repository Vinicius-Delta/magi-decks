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
import { RELIEF_PRESSED_STYLE, RELIEF_STYLE } from '../../theme/relief';
import { PromptIntroBlock } from './PromptIntroBlock';
import { ReliefTone } from './ReliefTone';

type SurfaceCardProps = {
  children: React.ReactNode;
  highlightColor?: string;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  /** Second tone of the face. Change it together with the face color. */
  tone?: string;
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
  ruleStyle?: StyleProp<ViewStyle>;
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
  highlightColor?: string;
  onPress?: ((event: GestureResponderEvent) => void) | null;
  pressedStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  surfaceStyle?: StyleProp<ViewStyle>;
  testID?: string;
  tone?: string;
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
  highlightColor?: string;
  tone?: string;
  variant?: 'featured' | 'ritual' | 'archived';
};

export function SurfaceCard({
  children,
  highlightColor,
  radius = RADII.softCard,
  style,
  testID,
  tone = COLORS.surfaceShade,
}: SurfaceCardProps) {
  return (
    <View testID={testID} style={[styles.surfaceCard, { borderRadius: radius }, style]}>
      <ReliefTone color={tone} highlightColor={highlightColor} radius={radius} />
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
    <SurfaceCard style={[styles.stateCard, style]} testID={testID} tone={COLORS.paperCardShade}>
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
  ruleStyle,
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
        ruleStyle={ruleStyle}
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
  highlightColor,
  onPress,
  pressedStyle,
  style,
  surfaceStyle,
  testID,
  tone = COLORS.surfaceShade,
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
        pressed && !disabled ? pressedStyle ?? RELIEF_PRESSED_STYLE : null,
      ]}
      testID={testID}
    >
      {backgroundContent}
      <ReliefTone color={tone} highlightColor={highlightColor} radius={RADII.softCard} />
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
  highlightColor,
  tone = COLORS.surfaceShade,
  variant = 'featured',
}: ReviewActionCardProps) {
  const sharedStyle = [
    styles.reviewActionCard,
    variant === 'ritual' ? styles.reviewActionCardRitual : null,
    variant === 'archived' ? styles.reviewActionCardArchived : null,
    tintStyle,
    style,
  ];

  if (!onPress) {
    return (
      <View style={sharedStyle} testID={testID}>
        <ReliefTone color={tone} highlightColor={highlightColor} radius={RADII.prompt} />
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
        pressed && !disabled ? pressedStyle ?? RELIEF_PRESSED_STYLE : null,
      ]}
      testID={testID}
    >
      <ReliefTone color={tone} highlightColor={highlightColor} radius={RADII.prompt} />
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  surfaceCard: {
    ...RELIEF_STYLE,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.softCard,
    overflow: 'hidden',
  },
  stackContainer: {
    position: 'relative',
    justifyContent: 'flex-start',
    width: '100%',
  },
  stackBackSecondary: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.paperCard,
    borderRadius: RADII.prompt,
    opacity: 0,
    zIndex: 1,
  },
  stackBackPrimary: {
    ...StyleSheet.absoluteFillObject,
    ...RELIEF_STYLE,
    backgroundColor: COLORS.paperCard,
    borderRadius: RADII.prompt,
    zIndex: 2,
  },
  stackFrontSurface: {
    ...RELIEF_STYLE,
    marginTop: 0,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.prompt,
    overflow: 'hidden',
    zIndex: 3,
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
    ...RELIEF_STYLE,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.softCard,
    overflow: 'hidden',
  },
  reviewActionCard: {
    position: 'relative',
    ...RELIEF_STYLE,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.prompt,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.section,
    paddingBottom: SPACING.xl,
    overflow: 'hidden',
  },
  reviewActionCardRitual: {
    paddingBottom: SPACING.section,
  },
  reviewActionCardArchived: {
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  cardDisabled: {
    opacity: 0.56,
  },
});
