import { useMemo } from 'react';
import { Platform } from 'react-native';
import { SPACING } from './tokens';

export const SCREEN_FRAME_HORIZONTAL_PADDING = SPACING.screen;
export const SCREEN_FRAME_VERTICAL_TOP_PADDING = SPACING.xxl;
export const SCREEN_FRAME_VERTICAL_BOTTOM_PADDING = SPACING.section;

export const WEB_APP_CONTENT_MAX_WIDTH = 480;

function webOnlyStyle<T>(style: T) {
  return Platform.OS === 'web' ? style : null;
}

export function getScreenFrameStyle(
  insets: { top: number; bottom: number },
  overrides?: {
    horizontal?: number;
    top?: number;
    bottom?: number;
  }
) {
  return {
    paddingHorizontal: overrides?.horizontal ?? SCREEN_FRAME_HORIZONTAL_PADDING,
    paddingTop: insets.top + (overrides?.top ?? SCREEN_FRAME_VERTICAL_TOP_PADDING),
    paddingBottom: insets.bottom + (overrides?.bottom ?? SCREEN_FRAME_VERTICAL_BOTTOM_PADDING),
  };
}

export function getWebAppForegroundFrameStyle() {
  return {
    width: '100%',
    maxWidth: WEB_APP_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  } as const;
}

export const WEB_APP_FOREGROUND_FRAME = webOnlyStyle(getWebAppForegroundFrameStyle());
export const WEB_HOME_CONTENT_FRAME = WEB_APP_FOREGROUND_FRAME;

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
