import React from 'react';
import { StyleSheet, View } from 'react-native';
import { render } from '@testing-library/react-native';
import { StackedPaperCard } from '../cards';
import { COLORS, RADII } from '../../../theme/tokens';

describe('StackedPaperCard', () => {
  it('renders the shared diagnostic layer structure with a foreground surface slot', () => {
    const { getByTestId } = render(
      <StackedPaperCard
        testIDs={{
          backSecondary: 'back-secondary',
          backPrimary: 'back-primary',
        }}
        renderForeground={(surfaceStyle) => <View testID="foreground" style={surfaceStyle} />}
      />
    );

    expect(StyleSheet.flatten(getByTestId('back-secondary').props.style)).toMatchObject({
      backgroundColor: COLORS.paperCard,
      borderRadius: RADII.prompt,
    });
    expect(StyleSheet.flatten(getByTestId('back-primary').props.style)).toMatchObject({
      backgroundColor: COLORS.paperCard,
      borderRadius: RADII.prompt,
    });
    expect(StyleSheet.flatten(getByTestId('foreground').props.style)).toMatchObject({
      backgroundColor: COLORS.surface,
      borderColor: COLORS.ink,
      borderRadius: RADII.prompt,
    });
  });
});
