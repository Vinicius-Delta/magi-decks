import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Onboarding: { mode?: 'first-run' | 'review' } | undefined;
  Home: { entry?: 'onboarding-first-run' } | undefined;
  ImprovementCollection: undefined;
  ImproveCarouselPreview: undefined;
  Card: { deckId: string };
  Review: { deckId: string };
};

export type OnboardingScreenProps = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;
export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type ImprovementCollectionScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ImprovementCollection'
>;
export type ImproveCarouselPreviewScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'ImproveCarouselPreview'
>;
export type CardScreenProps = NativeStackScreenProps<RootStackParamList, 'Card'>;
export type ReviewScreenProps = NativeStackScreenProps<RootStackParamList, 'Review'>;
