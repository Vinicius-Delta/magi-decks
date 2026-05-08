import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Home: undefined;
  Card: { deckId: string };
  Review: { deckId: string };
};

export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type CardScreenProps = NativeStackScreenProps<RootStackParamList, 'Card'>;
export type ReviewScreenProps = NativeStackScreenProps<RootStackParamList, 'Review'>;
