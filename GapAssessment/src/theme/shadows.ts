import { Platform } from 'react-native';
import type { ViewStyle } from 'react-native';

import { COLORS } from './tokens';

export const SHADOWS = {
  deck: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    } as ViewStyle,
    default: {
      shadowColor: COLORS.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    },
  }) ?? {},
  card: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.1)',
    } as ViewStyle,
    default: {
      shadowColor: COLORS.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 16,
      elevation: 4,
    },
  }) ?? {},
  review: Platform.select<ViewStyle>({
    web: {
      boxShadow: '0 1px 4px rgba(0, 0, 0, 0.05)',
    } as ViewStyle,
    default: {
      shadowColor: COLORS.shadow,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 1,
    },
  }) ?? {},
} as const;
