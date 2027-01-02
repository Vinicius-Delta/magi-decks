import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { COLORS, FONT_FAMILIES, FONT_WEIGHT, SPACING, TITLE_ROLES, TYPE_SCALE } from '../../theme/tokens';

type ScreenHeaderProps = {
  bottomContent?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  leadingAction?: React.ReactNode;
  mainTitle?: string;
  mainTitleStyle?: StyleProp<TextStyle>;
  mainTitleTestID?: string;
  reserveMainTitleSpace?: boolean;
  subtitle?: string;
  subtitleStyle?: StyleProp<TextStyle>;
  topTitle: string;
  topTitleStyle?: StyleProp<TextStyle>;
  trailingAction?: React.ReactNode;
};

export function ScreenHeader({
  bottomContent,
  containerStyle,
  leadingAction,
  mainTitle,
  mainTitleStyle,
  mainTitleTestID,
  reserveMainTitleSpace = false,
  subtitle,
  subtitleStyle,
  topTitle,
  topTitleStyle,
  trailingAction,
}: ScreenHeaderProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.topRow}>
        {leadingAction}
        <View style={styles.topTitleBlock}>
          <Text style={[styles.topTitle, topTitleStyle]}>{topTitle}</Text>
        </View>
        {trailingAction}
      </View>

      {mainTitle || reserveMainTitleSpace ? (
        <View style={styles.body}>
          {mainTitle ? (
            <Text style={[styles.mainTitle, mainTitleStyle]} testID={mainTitleTestID}>
              {mainTitle}
            </Text>
          ) : (
            <View style={styles.mainTitleSpacer} testID={mainTitleTestID} />
          )}
          {subtitle ? <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text> : null}
        </View>
      ) : null}

      {bottomContent}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xl,
    gap: SPACING.xl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  topTitleBlock: {
    maxWidth: '64%',
    alignItems: 'center',
  },
  topTitle: {
    ...TITLE_ROLES.screenHeaderTitle,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.2,
    color: COLORS.ink,
    textAlign: 'center',
  },
  body: {
    gap: SPACING.sm,
    alignItems: 'center',
  },
  mainTitle: {
    ...TITLE_ROLES.screenHeaderTitle,
    fontSize: 21,
    lineHeight: 30,
    color: COLORS.ink,
    maxWidth: '100%',
    letterSpacing: -0.1,
    textAlign: 'center',
  },
  mainTitleSpacer: {
    minHeight: 30,
    width: '100%',
  },
  subtitle: {
    fontSize: TYPE_SCALE.body,
    color: COLORS.bodySlate,
    lineHeight: 22,
    fontFamily: FONT_FAMILIES.regular,
    maxWidth: '96%',
    textAlign: 'center',
  },
});
