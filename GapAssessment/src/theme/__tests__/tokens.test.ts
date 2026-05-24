import { COLORS, FONT_FAMILIES, FONT_WEIGHT, TITLE_ROLES, TYPE_SCALE } from '../tokens';

describe('TITLE_ROLES', () => {
  it('exports the shared screen header title role', () => {
    expect(TITLE_ROLES.screenHeaderTitle).toEqual({
      fontSize: TYPE_SCALE.heroTitle,
      lineHeight: 38,
      letterSpacing: -0.6,
      fontWeight: FONT_WEIGHT.semibold,
      fontFamily: FONT_FAMILIES.semibold,
      color: COLORS.ink,
    });
  });

  it('exports prompt title roles with compact fallback', () => {
    expect(TITLE_ROLES.promptTitle).toEqual({
      fontSize: 24,
      lineHeight: 30,
      letterSpacing: -0.5,
      fontWeight: FONT_WEIGHT.semibold,
      fontFamily: FONT_FAMILIES.semibold,
      color: COLORS.text,
    });

    expect(TITLE_ROLES.promptTitleCompact).toEqual({
      fontSize: 20,
      lineHeight: 26,
    });
  });
});
