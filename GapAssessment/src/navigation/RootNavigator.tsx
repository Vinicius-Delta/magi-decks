import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CardScreen } from '../screens/CardScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { COLORS } from '../theme/tokens';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

type RootNavigatorProps = {
  initialRouteName?: keyof RootStackParamList;
};

export function RootNavigator({ initialRouteName = 'Home' }: RootNavigatorProps) {
  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 260,
        animationMatchesGesture: true,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
        contentStyle: { backgroundColor: COLORS.canvas },
      }}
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
