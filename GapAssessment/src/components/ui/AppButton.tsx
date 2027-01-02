import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type AccessibilityState,
  type GestureResponderEvent,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { getDeckTheme, type DeckThemeId } from '../../theme/deckThemes';
import { RELIEF_PRESSED_STYLE, RELIEF_STYLE } from '../../theme/relief';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING } from '../../theme/tokens';
import { ReliefTone } from './ReliefTone';

export type AppButtonVariant = 'primary' | 'secondary' | 'warning' | 'decisionYes' | 'decisionNo' | 'deck';

type AppButtonProps = {
  children?: React.ReactNode;
  /** Deck whose color the `deck` variant takes. */
  deckId?: DeckThemeId | string;
  accessibilityHint?: string;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  disabled?: boolean;
  label?: string;
  loading?: boolean;
  onPress?: ((event: GestureResponderEvent) => void) | null;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  textStyle?: StyleProp<TextStyle>;
  variant: AppButtonVariant;
};

type VariantSkin = {
  face: string;
  tone: string;
  text: string;
  highlight?: string;
};

const VARIANT_SKINS = {
  primary: { face: COLORS.buttonFill, tone: COLORS.buttonFillShade, text: COLORS.ink },
  secondary: { face: COLORS.paperCard, tone: COLORS.paperCardShade, text: COLORS.ink },
  warning: { face: COLORS.warningSurface, tone: COLORS.warningShade, text: COLORS.warningFill },
  decisionYes: { face: COLORS.canvas, tone: COLORS.canvasShade, text: COLORS.ink },
  decisionNo: { face: COLORS.buttonFill, tone: COLORS.buttonFillShade, text: COLORS.ink },
} as const satisfies Record<Exclude<AppButtonVariant, 'deck'>, VariantSkin>;

function getDeckSkin(deckId?: string): VariantSkin {
  const theme = getDeckTheme(deckId);

  return {
    face: theme.surface,
    tone: theme.surfaceMuted,
    text: theme.title,
    highlight: deckId === 'linkedin' ? COLORS.highlightOnBlue : undefined,
  };
}

export function AppButton({
  children,
  deckId,
  accessibilityHint,
  accessibilityLabel,
  accessibilityState,
  disabled = false,
  label,
  loading = false,
  onPress,
  style,
  testID,
  textStyle,
  variant,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const skin: VariantSkin = variant === 'deck' ? getDeckSkin(deckId) : VARIANT_SKINS[variant];

  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{
        ...accessibilityState,
        disabled: isDisabled,
        busy: loading ? true : accessibilityState?.busy,
      }}
      disabled={isDisabled}
      hitSlop={12}
      onPress={onPress ?? undefined}
      style={({ pressed }) => [
        styles.button,
        variant === 'decisionYes' || variant === 'decisionNo' ? styles.decisionButton : null,
        { backgroundColor: skin.face },
        isDisabled ? styles.disabled : null,
        pressed && !isDisabled ? RELIEF_PRESSED_STYLE : null,
        style,
      ]}
      testID={testID}
    >
      <ReliefTone color={skin.tone} highlightColor={skin.highlight} radius={RADII.xl} />
      {children ?? (
        <Text
          style={[
            styles.label,
            { color: skin.text },
            variant === 'decisionYes' || variant === 'decisionNo' ? styles.decisionLabel : null,
            textStyle,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    ...RELIEF_STYLE,
    borderRadius: RADII.xl,
    paddingHorizontal: SPACING.inset,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decisionButton: {
    minHeight: 64,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
  },
  label: {
    fontSize: 15,
    fontWeight: FONT_WEIGHT.bold,
    fontFamily: FONT_FAMILIES.bold,
    textAlign: 'center',
  },
  decisionLabel: {
    flexShrink: 1,
    fontSize: 16,
  },
  disabled: {
    opacity: 0.56,
  },
});
