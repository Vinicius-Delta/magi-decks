import React from 'react';
import { render } from '@testing-library/react-native';

jest.mock('@react-navigation/native-stack', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return {
    createNativeStackNavigator: () => ({
      Navigator: ({ children }: { children: React.ReactNode }) => <>{children}</>,
      Screen: ({ name }: { name: string }) => <Text testID={`stack-screen-${name}`}>{name}</Text>,
    }),
  };
});

import { RootNavigator } from '../RootNavigator';

describe('RootNavigator', () => {
  it('keeps the legacy masonry preview hidden from normal navigation by default', () => {
    const { getByTestId, queryByTestId } = render(<RootNavigator />);

    expect(getByTestId('stack-screen-EntryRitual')).toBeTruthy();
    expect(queryByTestId('stack-screen-ImproveCarouselPreview')).toBeNull();
  });

  it('registers the legacy masonry preview only when the dev-only flag is enabled', () => {
    const { getByTestId } = render(<RootNavigator allowImproveCarouselPreview />);

    expect(getByTestId('stack-screen-ImproveCarouselPreview')).toBeTruthy();
  });

  it('keeps the review layout preview hidden from normal navigation by default', () => {
    const { queryByTestId } = render(<RootNavigator />);

    expect(queryByTestId('stack-screen-ReviewLayoutPreview')).toBeNull();
  });

  it('registers the review layout preview only when the dev-only flag is enabled', () => {
    const { getByTestId } = render(<RootNavigator allowReviewLayoutPreview />);

    expect(getByTestId('stack-screen-ReviewLayoutPreview')).toBeTruthy();
  });

  it('keeps the review expand motion preview hidden from normal navigation by default', () => {
    const { queryByTestId } = render(<RootNavigator />);

    expect(queryByTestId('stack-screen-ReviewExpandMotionPreview')).toBeNull();
  });

  it('registers the review expand motion preview only when the dev-only flag is enabled', () => {
    const { getByTestId } = render(<RootNavigator allowReviewExpandMotionPreview />);

    expect(getByTestId('stack-screen-ReviewExpandMotionPreview')).toBeTruthy();
  });
});