import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, withAlpha } from '../theme/tokens';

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
