import { useCallback, useState } from 'react';
import type { NativeSyntheticEvent, TextLayoutEventData } from 'react-native';

export function useLockedCompactTitle(resetKey: string | number) {
  const [compactTitleKey, setCompactTitleKey] = useState<string | number | null>(null);
  const useCompactTitle = compactTitleKey === resetKey;

  const handleTextLayout = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<TextLayoutEventData>) => {
      if (nativeEvent.lines.length > 3) {
        setCompactTitleKey((previous) => (previous === resetKey ? previous : resetKey));
      }
    },
    [resetKey]
  );

  return {
    useCompactTitle,
    handleTextLayout,
  };
}
