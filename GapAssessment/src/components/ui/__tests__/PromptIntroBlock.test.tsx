import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { PromptIntroBlock } from '../PromptIntroBlock';
import { SPACING } from '../../../theme/tokens';

describe('PromptIntroBlock', () => {
  it('keeps the shared title, divider, and body spacing contract for diagnostic prompts', () => {
    const { getByTestId, getByText } = render(
      <PromptIntroBlock
        body="Body copy"
        title="Prompt title"
        titleTestID="prompt-title"
      />
    );

    expect(StyleSheet.flatten(getByTestId('prompt-title').props.style)).toMatchObject({
      paddingBottom: SPACING.md,
    });
    expect(StyleSheet.flatten(getByText('Body copy').props.style)).toMatchObject({
      paddingTop: SPACING.md,
    });
  });
});
