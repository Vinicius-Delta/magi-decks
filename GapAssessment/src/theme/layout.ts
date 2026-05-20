import { useMemo } from 'react';
import { Platform } from 'react-native';

const WEB_HOME_HORIZONTAL_GUTTER = 24;

export const WEB_APP_CONTENT_MAX_WIDTH = 480;

function webOnlyStyle<T>(style: T) {
  return Platform.OS === 'web' ? style : null;
}

export const WEB_HOME_CONTENT_FRAME = webOnlyStyle({
  width: `calc(100vw - ${WEB_HOME_HORIZONTAL_GUTTER * 2}px)`,
  maxWidth: 432,
} as any);

export const WEB_STRETCH_CARD = webOnlyStyle({
  width: '100%',
  minWidth: 0,
} as const);

export const WEB_SHRINK_FLEX_CHILD = webOnlyStyle({
  minWidth: 0,
} as const);

export function getWebOnlyStyle<T>(style: T) {
  return webOnlyStyle(style);
}

export function useTopOffsetStyle(top: number) {
  return useMemo(() => ({ top }), [top]);
}