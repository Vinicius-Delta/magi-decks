import { Platform } from 'react-native';

export function getSharedTransitionProps(tag: string) {
  if (Platform.OS !== 'ios') {
    return {};
  }

  // Reanimated supports this at runtime, but the current v4 typings do not expose it.
  return { sharedTransitionTag: tag } as any;
}