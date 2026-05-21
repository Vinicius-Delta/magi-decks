import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, withAlpha } from '../theme/tokens';

export function ShaderBackground() {
  return (
    <View pointerEvents="none" style={styles.container}>
      <LinearGradient
        colors={[
          withAlpha(COLORS.surface, 0.96),
          withAlpha(COLORS.canvas, 0.9),
          withAlpha(COLORS.paperBurn, 0.9),
        ]}
        locations={[0, 0.52, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
    backgroundColor: COLORS.canvas,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
});
