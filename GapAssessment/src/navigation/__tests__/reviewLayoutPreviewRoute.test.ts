import {
  isReviewLayoutPreviewAvailable,
  isReviewLayoutPreviewPath,
  resolveReviewLayoutPreviewInitialRoute,
} from '../reviewLayoutPreviewRoute';

describe('reviewLayoutPreviewRoute', () => {
  it('matches the dedicated web preview pathname', () => {
    expect(isReviewLayoutPreviewPath('/dev/review-layouts')).toBe(true);
    expect(isReviewLayoutPreviewPath('/dev/review-layouts/')).toBe(true);
    expect(isReviewLayoutPreviewPath('/dev/masonry-tile')).toBe(false);
  });

  it('enables the preview route only on web dev builds', () => {
    expect(isReviewLayoutPreviewAvailable({ platformOS: 'web', isDev: true })).toBe(true);
    expect(isReviewLayoutPreviewAvailable({ platformOS: 'web', isDev: false })).toBe(false);
    expect(isReviewLayoutPreviewAvailable({ platformOS: 'ios', isDev: true })).toBe(false);
    expect(isReviewLayoutPreviewAvailable({ platformOS: 'android', isDev: true })).toBe(false);
  });

  it('resolves the review layout preview only for the web dev route', () => {
    expect(
      resolveReviewLayoutPreviewInitialRoute({
        platformOS: 'web',
        isDev: true,
        pathname: '/dev/review-layouts',
      })
    ).toBe('ReviewLayoutPreview');

    expect(
      resolveReviewLayoutPreviewInitialRoute({
        platformOS: 'web',
        isDev: true,
        pathname: '/home',
      })
    ).toBeNull();

    expect(
      resolveReviewLayoutPreviewInitialRoute({
        platformOS: 'web',
        isDev: false,
        pathname: '/dev/review-layouts',
      })
    ).toBeNull();

    expect(
      resolveReviewLayoutPreviewInitialRoute({
        platformOS: 'ios',
        isDev: true,
        pathname: '/dev/review-layouts',
      })
    ).toBeNull();
  });
});
