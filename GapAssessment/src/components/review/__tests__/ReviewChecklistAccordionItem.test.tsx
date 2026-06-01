import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { getDeckById } from '../../../data/decks';
import { COLORS } from '../../../theme/tokens';
import { ReviewChecklistAccordionItem } from '../ReviewChecklistAccordionItem';

describe('ReviewChecklistAccordionItem', () => {
  it('fires the expand-start fallback immediately when reduced motion is enabled', () => {
    const deck = getDeckById('portfolio');

    if (!deck) {
      throw new Error('Expected portfolio deck to exist for review item test setup.');
    }

    const card = deck.cards[0];
    const onExpandStart = jest.fn();
    const onPress = jest.fn();

    const { getByTestId } = render(
      <ReviewChecklistAccordionItem
        card={card}
        itemNumber={1}
        isExpanded={false}
        isReducedMotion={true}
        tintStyles={{
          reviewItem: { backgroundColor: COLORS.surface, borderColor: COLORS.hairline },
          priorityMeta: { backgroundColor: COLORS.surface, borderColor: COLORS.hairline },
          stepBadge: { backgroundColor: COLORS.surface, borderColor: COLORS.hairline },
          itemIndex: { color: COLORS.textSecondary },
          chipActive: { backgroundColor: COLORS.surface, borderColor: COLORS.hairline },
        }}
        onExpandStart={onExpandStart}
        onPress={onPress}
      />
    );

    fireEvent.press(getByTestId(`review-item-${card.id}`));

    expect(onExpandStart).toHaveBeenCalledWith(card.id);
    expect(onPress).toHaveBeenCalledWith(card.id);
    expect(onExpandStart.mock.invocationCallOrder[0]).toBeLessThan(onPress.mock.invocationCallOrder[0]);
  });
});
