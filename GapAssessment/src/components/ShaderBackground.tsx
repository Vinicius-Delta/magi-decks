import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Platform, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SmokeRing } from '@paper-design/shaders-react';
import { COLORS } from '../theme/tokens';

const DEFAULT_SCALE = 0.8;
const SCALE_ANIMATION_DURATION_MS = 420;
const HOME_LAYER_LIFT = -72;
const CARD_LAYER_LIFT = -36;

type ShaderBackgroundProps = {
  targetScale?: number;
};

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
  const supportsWebGl2 = useMemo(() => {
    if (!isWeb || typeof document === 'undefined') {
      return false;
    }

    try {
      const canvas = document.createElement('canvas');
      return canvas.getContext('webgl2') !== null;
    } catch {
      return false;
    }
  }, [isWeb]);
  const enlargedBy = Math.max(0, scale - DEFAULT_SCALE);
  const layerOpacity = Math.min(0.4, 0.15 + enlargedBy * 0.16);
  const layerOffsetY = HOME_LAYER_LIFT * 0.35 + enlargedBy * 54;
  const dramaticLayerOpacity = Math.min(0.24, enlargedBy * 0.18);
  const dramaticLayerOffsetY = HOME_LAYER_LIFT * 0.2 + enlargedBy * 36;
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

  if (!supportsWebGl2) {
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
      <View
        style={[
          styles.smokeLayer,
          {
            opacity: layerOpacity,
            transform: [{ translateY: layerOffsetY }, { scale }],
          },
        ]}
      >
        <SmokeRing
          style={StyleSheet.absoluteFillObject}
          colors={[COLORS.ink]}
          colorBack={COLORS.paperBurn}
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
          styles.smokeLayer,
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
          colors={[COLORS.ink, COLORS.ash]}
          colorBack={COLORS.paperBurn}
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
  atmosphereVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  paperWash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: withAlpha(COLORS.ash, 0.045),
  },
});
