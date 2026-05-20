import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, withAlpha } from '../theme/tokens';

export function ShaderBackground() {
  return (
    <View style={styles.container}>
      <View style={styles.paperWash} />
      <View style={[styles.glowOrb, styles.blueGlow]} />
      <View style={[styles.glowOrb, styles.lavenderGlow]} />
      <View style={[styles.glowOrb, styles.sageGlow]} />
      <LinearGradient
        colors={[
          withAlpha(COLORS.surface, 0.42),
          withAlpha(COLORS.paperBurn, 0.2),
          withAlpha(COLORS.canvas, 0.04),
        ]}
        locations={[0, 0.58, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.atmosphereVeil}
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
  atmosphereVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  paperWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: withAlpha(COLORS.paperBurn, 0.36),
  },
  glowOrb: {
    position: 'absolute',
    width: 190,
    height: 190,
    top: '42%',
    left: '50%',
    marginLeft: -95,
    marginTop: -95,
    borderRadius: 999,
  },
  blueGlow: {
    backgroundColor: 'rgba(139, 199, 229, 0.24)',
    transform: [{ translateX: -34 }],
  },
  lavenderGlow: {
    backgroundColor: 'rgba(188, 179, 238, 0.2)',
    transform: [{ translateX: 34 }, { translateY: 8 }],
  },
  sageGlow: {
    width: 150,
    height: 150,
    marginLeft: -75,
    marginTop: -75,
    backgroundColor: withAlpha(COLORS.emberSoft, 0.24),
    transform: [{ translateY: -8 }],
  },
});
