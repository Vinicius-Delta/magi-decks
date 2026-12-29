import React from 'react';
import {
  type NativeSyntheticEvent,
  StyleSheet,
  Text,
  type TextLayoutEventData,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import {
  COLORS,
  FONT_FAMILIES,
  FONT_WEIGHT,
  SPACING,
  TITLE_ROLES,
  TYPE_SCALE,
} from '../../theme/tokens';

type PromptIntroBlockProps = {
  body?: React.ReactNode;
  bodyStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
  onTitleTextLayout?: (event: NativeSyntheticEvent<TextLayoutEventData>) => void;
  ruleStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  title: string;
  titleStyle?: StyleProp<TextStyle>;
  titleTestID?: string;
};

export function PromptIntroBlock({
  body,
  bodyStyle,
  children,
  onTitleTextLayout,
  ruleStyle,
  style,
  title,
  titleStyle,
  titleTestID,
}: PromptIntroBlockProps) {
  return (
    <View style={[styles.root, style]}>
      <Text
        onTextLayout={onTitleTextLayout}
        style={[styles.title, titleStyle]}
        testID={titleTestID}
      >
        {title}
      </Text>
      <View style={[styles.rule, ruleStyle]} />
      {typeof body === 'string' ? <Text style={[styles.body, bodyStyle]}>{body}</Text> : body}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 0,
  },
  title: {
    ...TITLE_ROLES.promptTitle,
    fontSize: 28,
    lineHeight: 37,
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.md,
    textAlign: 'left',
    width: '100%',
    flexShrink: 1,
  },
  rule: {
    height: 1,
    backgroundColor: COLORS.hairline,
  },
  body: {
    width: '100%',
    paddingTop: SPACING.md,
    color: COLORS.textMuted,
    fontSize: 15,
    lineHeight: 24,
    fontWeight: FONT_WEIGHT.regular,
    fontFamily: FONT_FAMILIES.regular,
    flexShrink: 1,
  },
});
