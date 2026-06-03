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
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../../theme/tokens';

export type AppButtonVariant = 'primary' | 'secondary' | 'warning' | 'decisionYes' | 'decisionNo';

type AppButtonProps = {
  children?: React.ReactNode;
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

const VARIANT_STYLES = {
  primary: {
    backgroundColor: COLORS.successSurface,
    borderColor: COLORS.ember,
  },
  secondary: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.hairline,
  },
  warning: {
    backgroundColor: COLORS.warningSurface,
    borderColor: COLORS.warningFill,
  },
  decisionYes: {
    backgroundColor: COLORS.successSurface,
    borderColor: COLORS.ember,
  },
  decisionNo: {
    backgroundColor: COLORS.warningSurface,
    borderColor: COLORS.warningFill,
  },
} as const satisfies Record<AppButtonVariant, ViewStyle>;

export function AppButton({
  children,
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
  const variantStyle = VARIANT_STYLES[variant];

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
        variantStyle,
        isDisabled ? styles.disabled : null,
        pressed && !isDisabled ? styles.pressed : null,
        style,
      ]}
      testID={testID}
    >
      {children ?? (
        <Text
          style={[
            styles.label,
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
    borderRadius: RADII.lg,
    borderWidth: 1,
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
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: FONT_WEIGHT.semibold,
    fontFamily: FONT_FAMILIES.semibold,
    textAlign: 'center',
  },
  decisionLabel: {
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.56,
  },
  pressed: {
    opacity: 0.88,
  },
});
