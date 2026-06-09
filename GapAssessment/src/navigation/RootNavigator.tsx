import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ImprovementCollectionScreen } from '../screens/ImprovementCollectionScreen';
import { LegacyImprovementCarouselPreviewScreen } from '../screens/LegacyImprovementCarouselPreviewScreen';
import { ReviewExpandMotionPreviewHub } from '../screens/reviewExpandMotion/ReviewExpandMotionPreviewHub';
import { ReviewLayoutPreviewHub } from '../screens/reviewLayouts/ReviewLayoutPreviewHub';
import { CardScreen } from '../screens/CardScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import type { FocusLensRenderableStatus } from '../screens/focusLensData';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const defaultScreenOptions = {
  headerShown: false,
  animation: 'slide_from_right' as const,
  animationDuration: 260,
  animationMatchesGesture: true,
  gestureEnabled: true,
  fullScreenGestureEnabled: true,
  contentStyle: { backgroundColor: 'transparent' },
};

type RootNavigatorProps = {
  initialRouteName?: keyof RootStackParamList;
  allowImproveCarouselPreview?: boolean;
  allowReviewLayoutPreview?: boolean;
  allowReviewExpandMotionPreview?: boolean;
  allowFocusLensPreview?: boolean;
  focusLensPreviewInitialState?: FocusLensRenderableStatus;
};

export function RootNavigator({
  initialRouteName = 'Home',
  allowImproveCarouselPreview = false,
  allowReviewLayoutPreview = false,
  allowReviewExpandMotionPreview = false,
  allowFocusLensPreview = false,
  focusLensPreviewInitialState,
}: RootNavigatorProps) {
  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={defaultScreenOptions}
    >
      <Stack.Screen
        name="Onboarding"
        component={OnboardingScreen}
        options={({ route }) => ({
          animation: route.params?.mode === 'review' ? 'slide_from_right' : 'none',
          gestureEnabled: false,
        })}
      />
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ route }) => ({
          animation: route.params?.entry === 'onboarding-first-run' ? 'none' : 'fade',
        })}
      />
      <Stack.Screen
        name="FocusLens"
        component={ImprovementCollectionScreen}
        options={{
          animation: 'fade',
        }}
      />
      {allowFocusLensPreview ? (
        <Stack.Screen
          name="FocusLensPreview"
          component={ImprovementCollectionScreen}
          initialParams={
            focusLensPreviewInitialState
              ? { state: focusLensPreviewInitialState }
              : undefined
          }
          options={{
            animation: 'fade',
          }}
        />
      ) : null}
      {allowImproveCarouselPreview ? (
        <Stack.Screen
          name="ImproveCarouselPreview"
          component={LegacyImprovementCarouselPreviewScreen}
          options={{
            animation: 'fade',
          }}
        />
      ) : null}
      {allowReviewExpandMotionPreview ? (
        <Stack.Screen
          name="ReviewExpandMotionPreview"
          component={ReviewExpandMotionPreviewHub}
          options={{
            animation: 'fade',
          }}
        />
      ) : null}
      {allowReviewLayoutPreview ? (
        <Stack.Screen
          name="ReviewLayoutPreview"
          component={ReviewLayoutPreviewHub}
          options={{
            animation: 'fade',
          }}
        />
      ) : null}
      <Stack.Screen
        name="Card"
        component={CardScreen}
      />
      <Stack.Screen
        name="Review"
        component={ReviewScreen}
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 340,
        }}
      />
    </Stack.Navigator>
  );
}
