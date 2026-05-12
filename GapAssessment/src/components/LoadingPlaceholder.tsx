import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  type DimensionValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

import { COLORS, FONT_FAMILIES, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../theme/tokens';

type LoadingVariant = 'home' | 'card' | 'review';

interface LoadingPlaceholderProps {
  message?: string;
  variant: LoadingVariant;
  style?: StyleProp<ViewStyle>;
}

function ShimmerLine({ width, delay = 0 }: { width: DimensionValue; delay?: number }) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 1200 }),
      -1,
      true
    );
  }, [shimmer]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(
      shimmer.value,
      [0, 0.5, 1],
      [0.35, 0.65, 0.35]
    ),
  }));

  return <Animated.View style={[styles.line, { width }, style]} />;
}

function PlaceholderLine({ width }: { width: DimensionValue }) {
  return <ShimmerLine width={width} />;
}

const VARIANT_MESSAGES: Record<LoadingVariant, string[]> = {
  home: [
    'Preparando seus decks...',
    'Organizando os itens de diagnostico...',
    'Verificando progresso salvo...',
  ],
  card: [
    'Carregando itens do deck...',
    'Preparando a proxima pergunta...',
    'Montando o diagnostico...',
  ],
  review: [
    'Organizando seus resultados...',
    'Separando itens para melhorar...',
    'Montando seu resumo...',
  ],
};

export function LoadingPlaceholder({ message, variant, style }: LoadingPlaceholderProps) {
  const displayMessage = message ?? VARIANT_MESSAGES[variant][0];
  return (
    <View style={[styles.container, style]}>
      <View style={styles.headerBlock}>
        <View style={styles.headerRow}>
          <View style={styles.eyebrow} />
          <View style={styles.counterCapsule} />
        </View>
        <PlaceholderLine width={variant === 'card' ? '78%' : '42%'} />
        <PlaceholderLine width={variant === 'card' ? '92%' : '72%'} />
        <PlaceholderLine width={variant === 'review' ? '42%' : '46%'} />
        <PlaceholderLine width={variant === 'review' ? '42%' : '54%'} />
        <View style={styles.headerRule} />
      </View>

      {variant === 'home' && (
        <View style={styles.stack}>
          <View style={styles.featureCard}>
            <View style={styles.badge} />
            <PlaceholderLine width="48%" />
            <PlaceholderLine width="36%" />
          </View>
          <View style={styles.card}>
            <View style={styles.badge} />
            <PlaceholderLine width="52%" />
            <PlaceholderLine width="40%" />
          </View>
        </View>
      )}

      {variant === 'card' && (
        <View style={styles.featureCard}>
          <View style={styles.badge} />
          <PlaceholderLine width="82%" />
          <PlaceholderLine width="74%" />
          <View style={styles.infoBox}>
            <View style={styles.badge} />
            <PlaceholderLine width="92%" />
            <PlaceholderLine width="76%" />
          </View>
          <View style={styles.actionsRow}>
            <View style={styles.actionPill} />
            <View style={styles.actionPill} />
          </View>
        </View>
      )}

      {variant === 'review' && (
        <View style={styles.stack}>
          <View style={styles.reviewRow}>
            <View style={styles.badge} />
            <PlaceholderLine width="70%" />
            <PlaceholderLine width="56%" />
          </View>
          <View style={styles.reviewRow}>
            <View style={styles.badge} />
            <PlaceholderLine width="66%" />
            <PlaceholderLine width="44%" />
          </View>
          <View style={styles.reviewRow}>
            <View style={styles.badge} />
            <PlaceholderLine width="72%" />
            <PlaceholderLine width="48%" />
          </View>
        </View>
      )}

      <Text style={styles.message}>{displayMessage}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: SPACING.screen,
    paddingVertical: SPACING.xxl,
    justifyContent: 'center',
    gap: SPACING.xxl,
  },
  headerBlock: {
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  eyebrow: {
    width: 92,
    height: SPACING.compact,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.paperSinged,
  },
  counterCapsule: {
    width: 74,
    height: 38,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.surface,
  },
  headerRule: {
    height: 1,
    backgroundColor: COLORS.borderSoft,
  },
  line: {
    height: SPACING.dense,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.paperSinged,
  },
  stack: {
    gap: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  featureCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xxl,
    gap: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  infoBox: {
    backgroundColor: COLORS.paperBurn,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionPill: {
    flex: 1,
    height: 48,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.paperBurn,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  reviewRow: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
  },
  badge: {
    width: 72,
    height: 24,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    backgroundColor: COLORS.paperSinged,
  },
  message: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    fontWeight: FONT_WEIGHT.bold,
    textAlign: 'center',
    fontFamily: FONT_FAMILIES.bold,
    letterSpacing: 0.2,
  },
});
