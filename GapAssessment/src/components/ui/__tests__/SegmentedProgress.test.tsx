import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { SegmentedProgress } from '../SegmentedProgress';
import { COLORS } from '../../../theme/tokens';

describe('SegmentedProgress', () => {
  it('marks only the completed segments as active', () => {
    const { getAllByTestId } = render(
      <SegmentedProgress activeCount={2} count={4} segmentTestID="segment" />
    );

    const segments = getAllByTestId('segment');

    expect(StyleSheet.flatten(segments[0].props.style)).toMatchObject({
      backgroundColor: COLORS.ember,
      opacity: 1,
    });
    expect(StyleSheet.flatten(segments[1].props.style)).toMatchObject({
      backgroundColor: COLORS.ember,
      opacity: 1,
    });
    expect(StyleSheet.flatten(segments[2].props.style)).toMatchObject({
      backgroundColor: COLORS.singed,
      opacity: 0.68,
    });
  });
});
