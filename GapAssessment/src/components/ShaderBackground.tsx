import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS } from '../theme/tokens';

export const ShaderBackground = React.memo(function ShaderBackground() {
  return <View pointerEvents="none" style={styles.container} />;
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
    backgroundColor: COLORS.canvas,
  },
});
