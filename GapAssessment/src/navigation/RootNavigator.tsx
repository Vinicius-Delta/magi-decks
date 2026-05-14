import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { CardScreen } from '../screens/CardScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        animationDuration: 180,
        animationMatchesGesture: true,
        gestureEnabled: true,
        fullScreenGestureEnabled: true,
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{
          animation: 'fade',
          animationDuration: 180,
        }}
      />
      <Stack.Screen
        name="Card"
        component={CardScreen}
        options={{
          animation: 'simple_push',
          animationDuration: 240,
        }}
      />
      <Stack.Screen
        name="Review"
        component={ReviewScreen}
        options={{
          animation: 'fade_from_bottom',
          animationDuration: 220,
        }}
      />
    </Stack.Navigator>
  );
}
