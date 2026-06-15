import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { PostHogProvider } from 'posthog-react-native';
import { StatusBar } from 'expo-status-bar';
import { DefaultTheme, NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, WorkSans_400Regular, WorkSans_500Medium, WorkSans_600SemiBold, WorkSans_700Bold } from '@expo-google-fonts/work-sans';
import * as Notifications from 'expo-notifications';
import { PostHogBootstrap, posthog, trackScreenChange } from './src/analytics';
import { RootNavigator } from './src/navigation/RootNavigator';
import type { RootStackParamList } from './src/navigation/types';
import { isImproveCarouselPreviewAvailable, resolveImproveCarouselPreviewInitialRoute } from './src/navigation/improveCarouselPreviewRoute';
import {
  isReviewExpandMotionPreviewAvailable,
  resolveReviewExpandMotionPreviewInitialRoute,
} from './src/navigation/reviewExpandMotionPreviewRoute';
import {
  isReviewLayoutPreviewAvailable,
  resolveReviewLayoutPreviewInitialRoute,
} from './src/navigation/reviewLayoutPreviewRoute';
import {
  isFocusLensPreviewAvailable,
  resolveFocusLensPreviewInitialRoute,
  getFocusLensPreviewStateFromPath,
} from './src/navigation/focusLensPreviewRoute';
import { ShaderBackground } from './src/components/ShaderBackground';
import { StartupSplash } from './src/components/StartupSplash';
import { AppSessionProvider } from './src/appSession/AppSessionContext';
import { hasSeenOnboarding } from './src/storage/onboardingStorage';
import { eraseAllUserData } from './src/storage/userDataReset';
import { WEB_APP_CONTENT_MAX_WIDTH, WEB_APP_FOREGROUND_SURFACE, getWebOnlyStyle } from './src/theme/layout';
import { COLORS } from './src/theme/tokens';
import { LocaleProvider } from './src/i18n/LocaleContext';
import { SonicFeedbackProvider } from './src/sonicFeedback/SonicFeedbackContext';
import { routeFocusLensReminderResponse } from './src/navigation/focusLensReminderRouting';

const WEB_SCROLLBAR_STYLE_ID = 'magi-decks-web-scrollbar-reset';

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
        <View style={styles.errorShell}>
          <Text style={styles.errorTitle}>
            The app hit a startup error.
          </Text>
          <Text selectable style={styles.errorMessage}>
            {this.state.error.message}
          </Text>
        </View>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  const { width: windowWidth } = useWindowDimensions();
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const routeNameRef = useRef<string | undefined>(undefined);
  const pendingReminderOpenRef = useRef(false);
  const lastHandledReminderResponseIdRef = useRef<string | null>(null);
  const [appSessionKey, setAppSessionKey] = useState(0);
  const [initialRouteName, setInitialRouteName] = useState<
    | 'Onboarding'
    | 'Home'
    | 'ImproveCarouselPreview'
    | 'ReviewLayoutPreview'
    | 'ReviewExpandMotionPreview'
    | 'FocusLensPreview'
    | null
  >(null);
  const [splashDone, setSplashDone] = useState(false);
  const allowImproveCarouselPreview = useMemo(() => isImproveCarouselPreviewAvailable(), []);
  const allowReviewLayoutPreview = useMemo(() => isReviewLayoutPreviewAvailable(), []);
  const allowReviewExpandMotionPreview = useMemo(() => isReviewExpandMotionPreviewAvailable(), []);
  const allowFocusLensPreview = useMemo(() => isFocusLensPreviewAvailable(), []);
  const focusLensPreviewInitialState = useMemo(() => getFocusLensPreviewStateFromPath(), []);
  const appSession = useMemo(
    () => ({
      requestUserDataReset: async () => {
        await eraseAllUserData();
        pendingReminderOpenRef.current = false;
        lastHandledReminderResponseIdRef.current = null;
        setInitialRouteName('Onboarding');
        setAppSessionKey((current) => current + 1);
      },
    }),
    []
  );
  const webAppContentWidthStyle = useMemo(
    () => getWebOnlyStyle({ maxWidth: Math.min(windowWidth, WEB_APP_CONTENT_MAX_WIDTH) }),
    [windowWidth]
  );
  const [fontsLoaded, fontError] = useFonts({
    WorkSans_400Regular,
    WorkSans_500Medium,
    WorkSans_600SemiBold,
    WorkSans_700Bold,
  });
  const isBootstrapReady = (fontsLoaded || !!fontError) && initialRouteName !== null;
  const handleSplashComplete = useCallback(() => setSplashDone(true), []);

  const openFocusLensFromReminder = useCallback(() => {
    if (!navigationRef.isReady()) {
      pendingReminderOpenRef.current = true;
      return;
    }

    pendingReminderOpenRef.current = false;
    navigationRef.navigate('FocusLens', { entry: 'reminder' });
  }, [navigationRef]);

  const handleReminderResponse = useCallback(
    (response: Notifications.NotificationResponse | null | undefined) => {
      const responseIdentifier = response?.notification.request.identifier ?? null;

      return routeFocusLensReminderResponse({
        response,
        openFocusLens: () => {
          if (responseIdentifier && lastHandledReminderResponseIdRef.current === responseIdentifier) {
            return;
          }

          if (responseIdentifier) {
            lastHandledReminderResponseIdRef.current = responseIdentifier;
          }

          openFocusLensFromReminder();
        },
      });
    },
    [openFocusLensFromReminder]
  );

  const handleNavigationReady = useCallback(() => {
    routeNameRef.current = navigationRef.getCurrentRoute()?.name;

    if (!pendingReminderOpenRef.current) {
      return;
    }

    openFocusLensFromReminder();
  }, [navigationRef, openFocusLensFromReminder]);

  const handleNavigationStateChange = useCallback(() => {
    const previousRouteName = routeNameRef.current;
    const currentRoute = navigationRef.getCurrentRoute();
    const currentRouteName = currentRoute?.name;

    trackScreenChange(posthog, previousRouteName, currentRouteName, currentRoute?.params);
    routeNameRef.current = currentRouteName;
  }, [navigationRef]);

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
      body, html {
        background-color: ${COLORS.canvas};
      }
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

  useEffect(() => {
    let isActive = true;
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      handleReminderResponse(response);
    });

    void Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        if (!isActive) {
          return;
        }

        handleReminderResponse(response);
      })
      .catch((error) => {
        console.error('Failed to resolve last reminder response:', error);
      });

    return () => {
      isActive = false;
      responseSubscription.remove();
    };
  }, [handleReminderResponse]);

  useEffect(() => {
    let isMounted = true;

    hasSeenOnboarding()
      .then((seen) => {
        if (isMounted) {
          const previewRoute =
            resolveReviewExpandMotionPreviewInitialRoute() ??
            resolveReviewLayoutPreviewInitialRoute() ??
            resolveImproveCarouselPreviewInitialRoute() ??
            resolveFocusLensPreviewInitialRoute();
          setInitialRouteName(previewRoute ?? (seen ? 'Home' : 'Onboarding'));
        }
      })
      .catch(() => {
        if (isMounted) {
          setInitialRouteName(
            resolveReviewExpandMotionPreviewInitialRoute() ??
            resolveReviewLayoutPreviewInitialRoute() ??
            resolveImproveCarouselPreviewInitialRoute() ??
            resolveFocusLensPreviewInitialRoute() ??
            'Onboarding'
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const showSplash = !splashDone || initialRouteName === null;

  return (
    <PostHogProvider
      client={posthog}
      autocapture={{
        captureScreens: false,
        captureTouches: false,
      }}
    >
    <AppSessionProvider value={appSession}>
      <LocaleProvider key={appSessionKey}>
        <PostHogBootstrap />
        <SonicFeedbackProvider key={appSessionKey}>
          <AppErrorBoundary>
            <SafeAreaProvider>
              <GestureHandlerRootView style={styles.appShell}>
                {showSplash ? (
                  <StartupSplash
                    isBootstrapReady={isBootstrapReady}
                    onComplete={handleSplashComplete}
                  />
                ) : (
                  <View
                    style={[
                      styles.appContent,
                      Platform.OS === 'web' && styles.webAppContent,
                      webAppContentWidthStyle,
                      WEB_APP_FOREGROUND_SURFACE,
                    ]}
                  >
                    <ShaderBackground />
                    <NavigationContainer
                      ref={navigationRef}
                      onReady={handleNavigationReady}
                      onStateChange={handleNavigationStateChange}
                      theme={navigationTheme}
                    >
                      <StatusBar style="dark" />
                      <RootNavigator
                        key={initialRouteName}
                        initialRouteName={initialRouteName}
                        allowImproveCarouselPreview={allowImproveCarouselPreview}
                        allowReviewLayoutPreview={allowReviewLayoutPreview}
                        allowReviewExpandMotionPreview={allowReviewExpandMotionPreview}
                        allowFocusLensPreview={allowFocusLensPreview}
                        focusLensPreviewInitialState={focusLensPreviewInitialState ?? undefined}
                      />
                    </NavigationContainer>
                  </View>
                )}
              </GestureHandlerRootView>
            </SafeAreaProvider>
          </AppErrorBoundary>
        </SonicFeedbackProvider>
      </LocaleProvider>
    </AppSessionProvider>
    </PostHogProvider>
  );
}

const styles = StyleSheet.create({
  appShell: {
    flex: 1,
    backgroundColor: COLORS.canvas,
  },
  appContent: {
    flex: 1,
    zIndex: 1,
    backgroundColor: COLORS.canvas,
    overflow: 'hidden',
  },
  webAppContent: {
    width: '100%',
    maxWidth: WEB_APP_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  },
  errorShell: {
    flex: 1,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  errorTitle: {
    color: COLORS.ink,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
