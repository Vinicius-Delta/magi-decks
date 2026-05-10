import React from 'react';
import { View, Platform, StyleSheet } from 'react-native';
import { SmokeRing } from '@paper-design/shaders-react';

export function ShaderBackground() {
  if (Platform.OS !== 'web') {
    return null;
  }

  return (
    <View style={styles.container}>
      <SmokeRing
        style={StyleSheet.absoluteFillObject}
        colors={['#171311']}
        colorBack="#F6EFE5"
        noiseScale={3.05}
        noiseIterations={8}
        radius={0.25}
        thickness={0.71}
        innerShape={1.14}
        speed={1.34}
        scale={0.8}
        rotation={36}
        offsetX={0}
        offsetY={0}
        maxPixelCount={800000}
        minPixelRatio={1}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
    opacity: 0.15,
  },
});
