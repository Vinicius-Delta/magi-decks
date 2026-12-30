import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getDeckById } from '../../data/decks';
import { useLocale } from '../../i18n/LocaleContext';
import { DECK_THEMES, type DeckThemeId } from '../../theme/deckThemes';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, SPACING } from '../../theme/tokens';

/** Size of the art card on the approved screen; smaller screens scale it down. */
export const ONBOARDING_ART_WIDTH = 254;
export const ONBOARDING_ART_HEIGHT = 282;

const DECK_IDS: readonly DeckThemeId[] = ['curriculo', 'portfolio', 'linkedin'];
const SIDE_PANEL_LINES = [136, 106, 76];

/** The two other deck colors, out of focus, on either side of the art card. */
export function OnboardingSidePanels({ deckId }: { deckId: DeckThemeId }) {
  const [left, right] = DECK_IDS.filter((id) => id !== deckId);

  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none" style={StyleSheet.absoluteFill}>
      {([left, right] as const).map((id, position) => (
        <View
          key={id}
          style={[
            styles.sidePanel,
            position === 0 ? styles.sidePanelLeft : styles.sidePanelRight,
            { backgroundColor: DECK_THEMES[id].surface },
          ]}
        >
          {SIDE_PANEL_LINES.map((width) => (
            <View key={width} style={[styles.sideLine, { width, backgroundColor: DECK_THEMES[id].border }]} />
          ))}
        </View>
      ))}
    </View>
  );
}

/** What each tutorial step shows on its card: a real question, or real points, from that deck. */
export function OnboardingArtFace({ deckId }: { deckId: DeckThemeId }) {
  const { t, locale } = useLocale();
  const deck = getDeckById(deckId, locale);
  const theme = DECK_THEMES[deckId];
  const labelColor = { color: deckId === 'linkedin' ? theme.title : theme.onSurface };

  if (deckId === 'linkedin') {
    return (
      <View style={styles.face}>
        <Text style={[styles.label, labelColor]}>{deck?.title}</Text>
        <View style={styles.list}>
          {deck?.cards.slice(0, 3).map((card, index) => (
            <View key={card.id} style={styles.listRow}>
              <View style={[styles.listBadge, { backgroundColor: theme.title }]}>
                <Text style={[styles.listBadgeText, { color: theme.surface }]}>{index + 1}</Text>
              </View>
              <Text numberOfLines={4} style={[styles.listText, { color: theme.title }]}>{card.tituloAcao}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.face}>
      <Text style={[styles.label, labelColor]}>{deck?.title}</Text>
      <Text numberOfLines={5} style={[styles.question, { color: theme.title }]}>{deck?.cards[0]?.affirmacao}</Text>
      <View style={[styles.divider, { backgroundColor: theme.border }]} />
      <View style={[styles.skeleton, styles.skeletonLong, { backgroundColor: theme.onSurface }]} />
      <View style={[styles.skeleton, styles.skeletonShort, { backgroundColor: theme.onSurface }]} />
      {deckId === 'curriculo' ? (
        <View style={styles.stamp}>
          <Text style={styles.stampText}>{t('card.needsWork')}</Text>
        </View>
      ) : (
        <View style={styles.cues}>
          <Text style={[styles.cue, { color: theme.onSurface }]}>{`← ${t('card.needsWork')}`}</Text>
          <Text style={[styles.cue, { color: theme.onSurface }]}>{`${t('card.confirm')} →`}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sidePanel: {
    position: 'absolute',
    top: 24,
    width: 180,
    height: 250,
    borderRadius: 16,
    paddingTop: 30,
    paddingHorizontal: 22,
    gap: 11,
    filter: [{ blur: 6 }],
  },
  sidePanelLeft: {
    left: -58,
    transform: [{ rotate: '-10deg' }],
  },
  sidePanelRight: {
    right: -58,
    alignItems: 'flex-end',
    transform: [{ rotate: '10deg' }],
  },
  sideLine: {
    height: 9,
    borderRadius: 4,
    opacity: 0.55,
  },
  face: {
    flex: 1,
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingTop: SPACING.inset,
    paddingBottom: SPACING.lg,
  },
  label: {
    fontSize: 13,
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.md,
  },
  question: {
    fontSize: 23,
    lineHeight: 29,
    letterSpacing: -0.5,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
  divider: {
    height: 1,
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  skeleton: {
    height: 8,
    borderRadius: 4,
    opacity: 0.22,
    marginBottom: 10,
  },
  skeletonLong: {
    width: '90%',
  },
  skeletonShort: {
    width: '72%',
  },
  stamp: {
    position: 'absolute',
    right: SPACING.sm,
    bottom: SPACING.xxl,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.compact,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.canvas,
    transform: [{ rotate: '-6deg' }],
  },
  stampText: {
    color: COLORS.ink,
    fontSize: 15,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
  },
  cues: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: SPACING.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  cue: {
    flexShrink: 1,
    fontSize: 13,
    fontFamily: FONT_FAMILIES.regular,
  },
  list: {
    gap: SPACING.lg,
    paddingTop: SPACING.xs,
  },
  listRow: {
    flexDirection: 'row',
    gap: SPACING.compact,
  },
  listBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listBadgeText: {
    fontSize: 12,
    fontFamily: FONT_FAMILIES.bold,
    fontWeight: FONT_WEIGHT.bold,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 19,
    fontFamily: FONT_FAMILIES.semibold,
    fontWeight: FONT_WEIGHT.semibold,
  },
});
