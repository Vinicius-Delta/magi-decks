import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadSonicFeedbackPreference, saveSonicFeedbackPreference } from '../storage/sonicFeedbackStorage';
import {
  configureSonicFeedbackAudioMode,
  prewarmSonicFeedbackPlayers,
  setSonicFeedbackPlaybackEnabled,
} from '../utils/sonicFeedback';

type SonicFeedbackContextValue = {
  isEnabled: boolean;
  isReady: boolean;
  setEnabled: (nextEnabled: boolean) => Promise<boolean>;
};

const SonicFeedbackContext = createContext<SonicFeedbackContextValue | null>(null);

export function SonicFeedbackProvider({ children }: { children: React.ReactNode }) {
  const [isEnabled, setIsEnabled] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    void (async () => {
      const storedPreference = await loadSonicFeedbackPreference();
      if (!isMounted) {
        return;
      }

      setIsEnabled(storedPreference);
      setSonicFeedbackPlaybackEnabled(storedPreference);
      setIsReady(true);
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setSonicFeedbackPlaybackEnabled(isEnabled);
  }, [isEnabled]);

  useEffect(() => {
    configureSonicFeedbackAudioMode();
    prewarmSonicFeedbackPlayers();
  }, []);

  const setEnabled = useCallback(async (nextEnabled: boolean) => {
    try {
      await saveSonicFeedbackPreference(nextEnabled);
      setIsEnabled(nextEnabled);
      return true;
    } catch {
      return false;
    }
  }, []);

  const value = useMemo(
    () => ({
      isEnabled,
      isReady,
      setEnabled,
    }),
    [isEnabled, isReady, setEnabled]
  );

  return (
    <SonicFeedbackContext.Provider value={value}>
      {children}
    </SonicFeedbackContext.Provider>
  );
}

export function useSonicFeedback(): SonicFeedbackContextValue {
  const contextValue = useContext(SonicFeedbackContext);
  if (!contextValue) {
    throw new Error('useSonicFeedback must be used within a SonicFeedbackProvider');
  }

  return contextValue;
}
