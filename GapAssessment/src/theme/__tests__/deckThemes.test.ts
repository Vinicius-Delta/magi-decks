import {
  DECK_THEMES,
  getDeckAccentFillStyle,
  getDeckSurfaceTintStyle,
  getDeckTheme,
} from '../deckThemes';

describe('deck theme helpers', () => {
  it('returns the shared production deck theme for known deck ids', () => {
    expect(getDeckTheme('portfolio')).toEqual(DECK_THEMES.portfolio);
  });

  it('falls back to curriculo when a deck id is unknown', () => {
    expect(getDeckTheme('missing-deck')).toEqual(DECK_THEMES.curriculo);
  });

  it('builds softened tint helpers from the centralized theme source', () => {
    expect(getDeckSurfaceTintStyle('linkedin')).toEqual({
      backgroundColor: 'rgba(255, 253, 248, 0.96)',
      borderColor: 'rgba(176, 190, 201, 0.34)',
    });

    expect(getDeckAccentFillStyle('curriculo')).toEqual({
      backgroundColor: 'rgba(152, 98, 69, 0.62)',
    });
  });
});
