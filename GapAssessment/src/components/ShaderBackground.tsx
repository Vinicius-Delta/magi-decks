import React, { useEffect, useRef, useState } from 'react';
import { View, Platform, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SmokeRing } from '@paper-design/shaders-react';

const DEFAULT_SCALE = 0.8;
const SCALE_ANIMATION_DURATION_MS = 420;
const HOME_LAYER_LIFT = -72;
const CARD_LAYER_LIFT = -36;

type ShaderBackgroundProps = {
  targetScale?: number;
};

function easeInOutCubic(progress: number) {
  if (progress < 0.5) {
    return 4 * progress * progress * progress;
  }

  return 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

export function ShaderBackground({ targetScale = DEFAULT_SCALE }: ShaderBackgroundProps) {
  const [scale, setScale] = useState(targetScale);
  const scaleRef = useRef(targetScale);
  const frameRef = useRef<number | null>(null);
  const isWeb = Platform.OS === 'web';
  const enlargedBy = Math.max(0, scale - DEFAULT_SCALE);
  const layerOpacity = Math.min(0.4, 0.15 + enlargedBy * 0.16);
  const layerOffsetY = HOME_LAYER_LIFT + enlargedBy * (168 + (CARD_LAYER_LIFT - HOME_LAYER_LIFT));
  const dramaticLayerOpacity = Math.min(0.24, enlargedBy * 0.18);
  const dramaticLayerOffsetY = HOME_LAYER_LIFT * 0.45 + enlargedBy * 126;
  const dramaticLayerOffsetX = -enlargedBy * 28;
  const dramaticLayerScale = 1 + enlargedBy * 0.08;

  useEffect(() => {
    if (!isWeb) {
      return undefined;
    }

    if (Math.abs(scaleRef.current - targetScale) < 0.001) {
      return undefined;
    }

    const startScale = scaleRef.current;
    const animationStart = performance.now();

    const animate = (now: number) => {
      const progress = Math.min((now - animationStart) / SCALE_ANIMATION_DURATION_MS, 1);
      const nextScale = startScale + (targetScale - startScale) * easeInOutCubic(progress);

      scaleRef.current = nextScale;
      setScale(nextScale);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [isWeb, targetScale]);

  if (!isWeb) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.paperWash} />
      <LinearGradient
        colors={['rgba(110, 104, 95, 0.22)', 'rgba(110, 104, 95, 0.12)', 'rgba(110, 104, 95, 0.03)']}
        locations={[0, 0.42, 1]}
        start={{ x: 0.16, y: 0 }}
        end={{ x: 0.72, y: 0.76 }}
        style={styles.atmosphereVeil}
      />
      <View
        style={[
          styles.lowerSmokeLayer,
          {
            opacity: layerOpacity,
            transform: [{ translateY: layerOffsetY }, { scale }],
          },
        ]}
      >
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
          scale={DEFAULT_SCALE}
          rotation={36}
          offsetX={0}
          offsetY={0}
          maxPixelCount={800000}
          minPixelRatio={1}
        />
      </View>
      <View
        style={[
          styles.lowerSmokeLayer,
          {
            opacity: dramaticLayerOpacity,
            transform: [
              { translateX: dramaticLayerOffsetX },
              { translateY: dramaticLayerOffsetY },
              { scale: dramaticLayerScale },
            ],
          },
        ]}
      >
        <SmokeRing
          style={StyleSheet.absoluteFillObject}
          colors={['#171311', '#6E685F']}
          colorBack="#F6EFE5"
          noiseScale={3.05}
          noiseIterations={8}
          radius={0.25}
          thickness={0.71}
          innerShape={1.14}
          speed={1.34}
          scale={DEFAULT_SCALE}
          rotation={48}
          offsetX={0.03}
          offsetY={-0.04}
          maxPixelCount={800000}
          minPixelRatio={1}
        />
      </View>
      <LinearGradient
        colors={['rgba(251, 248, 243, 0.7)', 'rgba(251, 248, 243, 0.36)', 'rgba(251, 248, 243, 0)']}
        locations={[0, 0.28, 0.72]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.topSoftener}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  smokeLayer: {
    position: 'absolute',
    top: '-18%',
    right: '-18%',
    bottom: '-18%',
    left: '-18%',
  },
  lowerSmokeLayer: {
    position: 'absolute',
    top: '14%',
    right: '-18%',
    bottom: '-22%',
    left: '-18%',
  },
  atmosphereVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  paperWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(110, 104, 95, 0.045)',
  },
  topSoftener: {
    position: 'absolute',
    top: 0,
    right: 0,
    left: 0,
    height: '42%',
  },
});
