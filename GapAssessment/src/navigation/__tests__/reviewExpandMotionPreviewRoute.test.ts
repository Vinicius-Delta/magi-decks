import {
  isReviewExpandMotionPreviewAvailable,
  isReviewExpandMotionPreviewPath,
  resolveReviewExpandMotionPreviewInitialRoute,
} from '../reviewExpandMotionPreviewRoute';

describe('reviewExpandMotionPreviewRoute', () => {
  it('matches the dedicated web preview pathname', () => {
    expect(isReviewExpandMotionPreviewPath('/dev/review-expand-motion')).toBe(true);
    expect(isReviewExpandMotionPreviewPath('/dev/review-expand-motion/')).toBe(true);
    expect(isReviewExpandMotionPreviewPath('/dev/review-layouts')).toBe(false);
  });

  it('enables the preview route only on web dev builds', () => {
    expect(isReviewExpandMotionPreviewAvailable({ platformOS: 'web', isDev: true })).toBe(true);
    expect(isReviewExpandMotionPreviewAvailable({ platformOS: 'web', isDev: false })).toBe(false);
    expect(isReviewExpandMotionPreviewAvailable({ platformOS: 'ios', isDev: true })).toBe(false);
    expect(isReviewExpandMotionPreviewAvailable({ platformOS: 'android', isDev: true })).toBe(false);
  });

  it('resolves the review expand motion preview only for the web dev route', () => {
    expect(
      resolveReviewExpandMotionPreviewInitialRoute({
        platformOS: 'web',
        isDev: true,
        pathname: '/dev/review-expand-motion',
      })
    ).toBe('ReviewExpandMotionPreview');

    expect(
      resolveReviewExpandMotionPreviewInitialRoute({
        platformOS: 'web',
        isDev: true,
        pathname: '/home',
      })
    ).toBeNull();

    expect(
      resolveReviewExpandMotionPreviewInitialRoute({
        platformOS: 'web',
        isDev: false,
        pathname: '/dev/review-expand-motion',
      })
    ).toBeNull();

    expect(
      resolveReviewExpandMotionPreviewInitialRoute({
        platformOS: 'ios',
        isDev: true,
        pathname: '/dev/review-expand-motion',
      })
    ).toBeNull();
  });
});
