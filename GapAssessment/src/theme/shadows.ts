import { Platform } from 'react-native';
import type { ViewStyle } from 'react-native';

import { COLORS } from './tokens';

export const SHADOWS = {
  deck: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
  } as ViewStyle,
  card: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
  } as ViewStyle,
  review: {
    borderWidth: 1,
    borderColor: COLORS.hairline,
  } as ViewStyle,
} as const;
