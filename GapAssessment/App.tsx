import React, { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer, type NavigationContainerRef } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ShaderBackground } from './src/components/ShaderBackground';
import type { RootStackParamList } from './src/navigation/types';

const HOME_SMOKE_SCALE = 0.8;
const CARD_SMOKE_SCALE = 2.0;

const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: 'transparent',
  },
};

export default function App() {
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const [backgroundScale, setBackgroundScale] = useState(HOME_SMOKE_SCALE);

  const syncBackgroundScale = useCallback(() => {
    const routeName = navigationRef.current?.getCurrentRoute()?.name;
    setBackgroundScale(routeName === 'Card' ? CARD_SMOKE_SCALE : HOME_SMOKE_SCALE);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ShaderBackground targetScale={backgroundScale} />
      <View style={{ flex: 1, zIndex: 1 }}>
        <NavigationContainer
          ref={navigationRef}
          theme={navigationTheme}
          onReady={syncBackgroundScale}
          onStateChange={syncBackgroundScale}
        >
          <StatusBar style="dark" />
          <RootNavigator />
        </NavigationContainer>
      </View>
    </GestureHandlerRootView>
  );
}
