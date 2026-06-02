import {
  WEB_APP_CONTENT_MAX_WIDTH,
  SCREEN_FRAME_HORIZONTAL_PADDING,
  SCREEN_FRAME_VERTICAL_BOTTOM_PADDING,
  SCREEN_FRAME_VERTICAL_TOP_PADDING,
  WEB_APP_FOREGROUND_BORDER,
  getScreenFrameStyle,
  getWebAppForegroundFrameStyle,
} from '../layout';
import { COLORS } from '../tokens';

describe('layout helpers', () => {
  it('returns the shared screen frame contract by default', () => {
    expect(getScreenFrameStyle({ top: 0, bottom: 0 })).toEqual({
      paddingHorizontal: SCREEN_FRAME_HORIZONTAL_PADDING,
      paddingTop: SCREEN_FRAME_VERTICAL_TOP_PADDING,
      paddingBottom: SCREEN_FRAME_VERTICAL_BOTTOM_PADDING,
    });
  });

  it('layers safe area insets on top of the shared screen frame contract', () => {
    expect(getScreenFrameStyle({ top: 12, bottom: 20 }, { horizontal: 32, top: 8, bottom: 16 })).toEqual({
      paddingHorizontal: 32,
      paddingTop: 20,
      paddingBottom: 36,
    });
  });

  it('returns the shared web foreground width rule', () => {
    expect(getWebAppForegroundFrameStyle()).toEqual({
      width: '100%',
      maxWidth: WEB_APP_CONTENT_MAX_WIDTH,
      alignSelf: 'center',
    });
  });

  it('defines the effective app area border for web', () => {
    expect(WEB_APP_FOREGROUND_BORDER).toEqual({
      borderWidth: 1,
      borderColor: COLORS.hairline,
    });
  });
});
