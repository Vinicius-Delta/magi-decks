import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { render } from '@testing-library/react-native';
import { AppButton } from '../AppButton';
import { IconButton } from '../IconButton';
import { COLORS } from '../../../theme/tokens';

function resolveStyle(styleProp: unknown) {
  if (typeof styleProp === 'function') {
    return StyleSheet.flatten(styleProp({ pressed: false }));
  }

  return StyleSheet.flatten(styleProp);
}

describe('shared button primitives', () => {
  it('renders the shared action variants with the expected production skins', () => {
    const { getByTestId, rerender } = render(
      <AppButton label="Continue" testID="button" variant="primary" />
    );

    expect(resolveStyle(getByTestId('button').props.style)).toMatchObject({
      backgroundColor: COLORS.buttonFill,
      borderColor: COLORS.ink,
    });

    rerender(<AppButton label="Back" testID="button" variant="secondary" />);
    expect(resolveStyle(getByTestId('button').props.style)).toMatchObject({
      backgroundColor: COLORS.paperCard,
      borderColor: COLORS.ink,
    });

    rerender(<AppButton label="Needs work" testID="button" variant="decisionNo" />);
    expect(resolveStyle(getByTestId('button').props.style)).toMatchObject({
      backgroundColor: COLORS.buttonFill,
      borderColor: COLORS.ink,
      minHeight: 64,
    });
  });

  it('gives the deck variant the color of its deck', () => {
    const { getByTestId } = render(
      <AppButton deckId="portfolio" label="Next" testID="button" variant="deck" />
    );

    expect(resolveStyle(getByTestId('button').props.style)).toMatchObject({
      backgroundColor: COLORS.portfolioSurface,
      borderColor: COLORS.ink,
    });
  });

  it('exposes loading and icon-action states through the shared button vocabulary', () => {
    const { getByTestId } = render(
      <AppButton label="Saving" loading testID="button" variant="warning" />
    );

    expect(getByTestId('button').props.accessibilityState).toEqual(
      expect.objectContaining({
        busy: true,
        disabled: true,
      })
    );

    const { getByTestId: getIconButtonByTestId } = render(
      <IconButton accessibilityLabel="Open menu" testID="icon-button">
        <Text>+</Text>
      </IconButton>
    );

    expect(resolveStyle(getIconButtonByTestId('icon-button').props.style)).toMatchObject({
      width: 44,
      height: 44,
      backgroundColor: COLORS.paperCard,
      borderColor: COLORS.ink,
    });
  });
});
