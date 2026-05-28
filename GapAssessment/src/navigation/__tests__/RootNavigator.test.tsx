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

    expect(getByTestId('stack-screen-ImprovementCollection')).toBeTruthy();
    expect(queryByTestId('stack-screen-ImproveCarouselPreview')).toBeNull();
  });

  it('registers the legacy masonry preview only when the dev-only flag is enabled', () => {
    const { getByTestId } = render(<RootNavigator allowImproveCarouselPreview />);

    expect(getByTestId('stack-screen-ImproveCarouselPreview')).toBeTruthy();
  });
});