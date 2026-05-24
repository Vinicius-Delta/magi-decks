import { useCallback, useEffect, useState } from 'react';
import type { NativeSyntheticEvent, TextLayoutEventData } from 'react-native';

export function useLockedCompactTitle(resetKey: string | number) {
  const [useCompactTitle, setUseCompactTitle] = useState(false);

  useEffect(() => {
    setUseCompactTitle(false);
  }, [resetKey]);

  const handleTextLayout = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<TextLayoutEventData>) => {
      if (nativeEvent.lines.length > 3) {
        setUseCompactTitle((previous) => previous || true);
      }
    },
    []
  );

  return {
    useCompactTitle,
    handleTextLayout,
  };
}
