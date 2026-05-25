import React from 'react';
import { StyleSheet } from 'react-native';
import { act, render } from '@testing-library/react-native';

import { StartupSplash } from '../StartupSplash';
import { useReducedMotionPreference } from '../../hooks/useReducedMotionPreference';
import { COLORS } from '../../theme/tokens';

jest.mock('../../hooks/useReducedMotionPreference', () => ({
  useReducedMotionPreference: jest.fn(),
}));

describe('StartupSplash', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    (useReducedMotionPreference as jest.Mock).mockReturnValue(true);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it('renders the wordmark and subtitle structure', () => {
    const { getByTestId } = render(
      <StartupSplash isBootstrapReady={false} onComplete={jest.fn()} />
    );

    expect(getByTestId('startup-splash-title')).toBeTruthy();
    expect(getByTestId('startup-splash-subtitle')).toBeTruthy();
  });

  it('renders three deck-accent progress segments under reduced motion', () => {
    const { getAllByTestId } = render(
      <StartupSplash isBootstrapReady={false} onComplete={jest.fn()} />
    );

    const segments = getAllByTestId('startup-splash-segment');
    expect(segments).toHaveLength(3);
    const segmentColors = segments.map((segment) =>
      StyleSheet.flatten(segment.props.style).backgroundColor
    );

    expect(segmentColors).toEqual([
      COLORS.curriculoAccent,
      COLORS.portfolioAccent,
      COLORS.linkedinAccent,
    ]);
  });

  it('does not call onComplete until bootstrap becomes ready', () => {
    const onComplete = jest.fn();

    render(<StartupSplash isBootstrapReady={false} onComplete={onComplete} />);

    act(() => {
      jest.advanceTimersByTime(2000);
    });

    expect(onComplete).not.toHaveBeenCalled();
  });

  it('calls onComplete after the reduced-motion min visible duration once bootstrap is ready', () => {
    const onComplete = jest.fn();
    const { rerender } = render(
      <StartupSplash isBootstrapReady={false} onComplete={onComplete} />
    );

    expect(onComplete).not.toHaveBeenCalled();

    rerender(<StartupSplash isBootstrapReady onComplete={onComplete} />);

    act(() => {
      jest.advanceTimersByTime(400);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('still enforces reduced-motion minimum dwell when bootstrap is already ready on mount', () => {
    const onComplete = jest.fn();

    render(<StartupSplash isBootstrapReady onComplete={onComplete} />);

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(onComplete).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(100);
    });

    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
