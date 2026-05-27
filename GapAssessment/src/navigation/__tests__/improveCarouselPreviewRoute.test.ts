import {
  isImproveCarouselPreviewAvailable,
  isImproveCarouselPreviewPath,
  resolveImproveCarouselPreviewInitialRoute,
} from '../improveCarouselPreviewRoute';

describe('improveCarouselPreviewRoute', () => {
  it('matches the dedicated web preview pathname', () => {
    expect(isImproveCarouselPreviewPath('/dev/improve-carousel')).toBe(true);
    expect(isImproveCarouselPreviewPath('/dev/improve-carousel/')).toBe(true);
    expect(isImproveCarouselPreviewPath('/en')).toBe(false);
  });

  it('enables the preview route only on web dev builds', () => {
    expect(isImproveCarouselPreviewAvailable({ platformOS: 'web', isDev: true })).toBe(true);
    expect(isImproveCarouselPreviewAvailable({ platformOS: 'web', isDev: false })).toBe(false);
    expect(isImproveCarouselPreviewAvailable({ platformOS: 'ios', isDev: true })).toBe(false);
    expect(isImproveCarouselPreviewAvailable({ platformOS: 'android', isDev: true })).toBe(false);
  });

  it('resolves the legacy carousel preview only for the web dev route', () => {
    expect(
      resolveImproveCarouselPreviewInitialRoute({
        platformOS: 'web',
        isDev: true,
        pathname: '/dev/improve-carousel',
      })
    ).toBe('ImproveCarouselPreview');

    expect(
      resolveImproveCarouselPreviewInitialRoute({
        platformOS: 'web',
        isDev: true,
        pathname: '/home',
      })
    ).toBeNull();

    expect(
      resolveImproveCarouselPreviewInitialRoute({
        platformOS: 'web',
        isDev: false,
        pathname: '/dev/improve-carousel',
      })
    ).toBeNull();

    expect(
      resolveImproveCarouselPreviewInitialRoute({
        platformOS: 'ios',
        isDev: true,
        pathname: '/dev/improve-carousel',
      })
    ).toBeNull();
  });
});