import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer, type NavigationContainerRef } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  useFonts,
  WorkSans_400Regular,
  WorkSans_500Medium,
  WorkSans_600SemiBold,
  WorkSans_700Bold,
} from '@expo-google-fonts/work-sans';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ShaderBackground } from './src/components/ShaderBackground';
import type { RootStackParamList } from './src/navigation/types';
import { COLORS } from './src/theme/tokens';

const HOME_SMOKE_SCALE = 0.8;
const CARD_SMOKE_SCALE = 2.0;
const WEB_SCROLLBAR_STYLE_ID = 'gapassessment-web-scrollbar-reset';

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
  const [fontsLoaded] = useFonts({
    WorkSans_400Regular,
    WorkSans_500Medium,
    WorkSans_600SemiBold,
    WorkSans_700Bold,
  });

  const syncBackgroundScale = useCallback(() => {
    const routeName = navigationRef.current?.getCurrentRoute()?.name;
    setBackgroundScale(routeName === 'Card' ? CARD_SMOKE_SCALE : HOME_SMOKE_SCALE);
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return;
    }

    if (document.getElementById(WEB_SCROLLBAR_STYLE_ID)) {
      return;
    }

    const style = document.createElement('style');
    style.id = WEB_SCROLLBAR_STYLE_ID;
    style.textContent = `
      ::-webkit-scrollbar-button {
        display: none;
        width: 0;
        height: 0;
      }
    `;

    document.head.appendChild(style);

    return () => {
      style.remove();
    };
  }, []);

  if (!fontsLoaded) {
    return <View style={{ flex: 1, backgroundColor: COLORS.canvas }} />;
  }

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
