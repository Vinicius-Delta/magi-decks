'use client';

import { useCallback, useEffect, useRef } from 'react';

const DEMO_CUES = {
  'deck-start': '/sound/switch-tick.wav',
  'deck-complete': '/sound/deck-complete.wav',
  'ritual-reveal': '/sound/ritual-reveal.wav',
  'focus-complete': '/sound/ritual-reveal.wav',
} as const;

export type DemoCueName = keyof typeof DEMO_CUES;

export function useSonicFeedback() {
  const audioRegistryRef = useRef<Partial<Record<DemoCueName, HTMLAudioElement>>>({});

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const registry = Object.entries(DEMO_CUES).reduce<Partial<Record<DemoCueName, HTMLAudioElement>>>(
      (accumulator, [cueName, source]) => {
        const audio = new Audio(source);
        audio.preload = 'auto';
        audio.volume = 0.34;
        accumulator[cueName as DemoCueName] = audio;
        return accumulator;
      },
      {}
    );

    audioRegistryRef.current = registry;

    return () => {
      Object.values(registry).forEach((audio) => {
        audio?.pause();
      });
      audioRegistryRef.current = {};
    };
  }, []);

  const playCue = useCallback(async (cueName: DemoCueName) => {
    const audio = audioRegistryRef.current[cueName];
    if (!audio) {
      return;
    }

    try {
      audio.pause();
      audio.currentTime = 0;
      await audio.play();
    } catch {
      // Playback must never block the flow.
    }
  }, []);

  return { playCue };
}

