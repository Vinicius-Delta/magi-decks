import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer, type NavigationContainerRef } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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

type AppErrorBoundaryState = {
  error: Error | null;
};

class AppErrorBoundary extends React.Component<React.PropsWithChildren, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('App shell render failed:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <View
          style={{
            flex: 1,
            backgroundColor: COLORS.canvas,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 24,
          }}
        >
          <Text
            style={{
              color: COLORS.text,
              fontSize: 18,
              fontWeight: '700',
              marginBottom: 12,
              textAlign: 'center',
            }}
          >
            The app hit a startup error.
          </Text>
          <Text
            selectable
            style={{
              color: COLORS.textSecondary,
              fontSize: 14,
              lineHeight: 20,
              textAlign: 'center',
            }}
          >
            {this.state.error.message}
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const [backgroundScale, setBackgroundScale] = useState(HOME_SMOKE_SCALE);
  const [fontsLoaded, fontError] = useFonts({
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

  useEffect(() => {
    if (fontError) {
      console.error('Failed to load app fonts:', fontError);
    }
  }, [fontError]);

  if (!fontsLoaded && !fontError) {
    return <View style={{ flex: 1, backgroundColor: COLORS.canvas }} />;
  }

  return (
    <AppErrorBoundary>
      <SafeAreaProvider>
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
      </SafeAreaProvider>
    </AppErrorBoundary>
  );
}
