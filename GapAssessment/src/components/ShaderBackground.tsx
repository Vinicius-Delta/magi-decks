import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, withAlpha } from '../theme/tokens';

export const ShaderBackground = React.memo(function ShaderBackground() {
  return (
    <View pointerEvents="none" style={styles.container}>
      <LinearGradient
        colors={[
          withAlpha(COLORS.surface, 0.98),
          withAlpha(COLORS.canvas, 0.94),
          withAlpha(COLORS.paperBurn, 0.98),
        ]}
        locations={[0, 0.44, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.gradient}
      />
      <LinearGradient
        colors={[
          withAlpha(COLORS.surface, 0.5),
          'transparent',
          'transparent',
        ]}
        locations={[0, 0.28, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.topWash}
      />
      <LinearGradient
        colors={[
          'transparent',
          withAlpha(COLORS.paperSinged, 0.42),
          withAlpha(COLORS.paperBurn, 0.86),
        ]}
        locations={[0, 0.66, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.bottomWash}
      />
      <LinearGradient
        colors={[
          withAlpha(COLORS.successSurface, 0.12),
          'transparent',
          withAlpha(COLORS.ashCool, 0.08),
        ]}
        locations={[0, 0.52, 1]}
        start={{ x: 0.05, y: 0.5 }}
        end={{ x: 0.95, y: 0.5 }}
        style={styles.sideWash}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
    backgroundColor: COLORS.canvas,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  topWash: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomWash: {
    ...StyleSheet.absoluteFillObject,
  },
  sideWash: {
    ...StyleSheet.absoluteFillObject,
  },
});
