import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { COLORS, FONT_WEIGHT, RADII, SPACING, TYPE_SCALE } from '../theme/tokens';

type LoadingVariant = 'home' | 'card' | 'review';

interface LoadingPlaceholderProps {
  message?: string;
  variant: LoadingVariant;
}

function PlaceholderLine({ width }: { width: string }) {
  return <View style={[styles.line, { width }]} />;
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

export function LoadingPlaceholder({ message, variant }: LoadingPlaceholderProps) {
  const displayMessage = message ?? VARIANT_MESSAGES[variant][0];
  return (
    <View style={styles.container}>
      <View style={styles.headerBlock}>
        <View style={styles.eyebrow} />
        <PlaceholderLine width={variant === 'card' ? '78%' : '62%'} />
        <PlaceholderLine width={variant === 'review' ? '42%' : '54%'} />
      </View>

      {variant === 'home' && (
        <View style={styles.stack}>
          <View style={styles.card}>
            <PlaceholderLine width="48%" />
            <PlaceholderLine width="36%" />
          </View>
          <View style={styles.card}>
            <PlaceholderLine width="52%" />
            <PlaceholderLine width="40%" />
          </View>
        </View>
      )}

      {variant === 'card' && (
        <View style={styles.featureCard}>
          <PlaceholderLine width="82%" />
          <PlaceholderLine width="74%" />
          <View style={styles.infoBox}>
            <PlaceholderLine width="28%" />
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
            <PlaceholderLine width="70%" />
            <PlaceholderLine width="56%" />
          </View>
          <View style={styles.reviewRow}>
            <PlaceholderLine width="66%" />
            <PlaceholderLine width="44%" />
          </View>
          <View style={styles.reviewRow}>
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
  eyebrow: {
    width: 92,
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.infoSurface,
  },
  line: {
    height: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.infoSurface,
  },
  stack: {
    gap: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  featureCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xxl,
    gap: SPACING.lg,
  },
  infoBox: {
    backgroundColor: COLORS.infoSurface,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  actionPill: {
    flex: 1,
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.infoSurface,
  },
  reviewRow: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  message: {
    fontSize: TYPE_SCALE.base,
    color: COLORS.textMuted,
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
});