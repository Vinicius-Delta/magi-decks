import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../theme/tokens';

function withAlpha(hex: string, alpha: number) {
  const normalized = hex.replace('#', '');
  const value = normalized.length === 3
    ? normalized.split('').map((char) => `${char}${char}`).join('')
    : normalized;
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function ShaderBackground() {
  return (
    <View style={styles.container}>
      <View style={styles.paperWash} />
      <LinearGradient
        colors={[
          withAlpha(COLORS.ash, 0.22),
          withAlpha(COLORS.ash, 0.12),
          withAlpha(COLORS.ash, 0.03),
        ]}
        locations={[0, 0.42, 1]}
        start={{ x: 0.16, y: 0 }}
        end={{ x: 0.72, y: 0.76 }}
        style={styles.atmosphereVeil}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  atmosphereVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  paperWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: withAlpha(COLORS.ash, 0.045),
  },
});
