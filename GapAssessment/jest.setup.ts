const storage = new Map<string, string>();

const mockAsyncStorage = {
  getItem: jest.fn(async (key: string) => (storage.has(key) ? storage.get(key)! : null)),
  setItem: jest.fn(async (key: string, value: string) => {
    storage.set(key, value);
  }),
  removeItem: jest.fn(async (key: string) => {
    storage.delete(key);
  }),
  clear: jest.fn(async () => {
    storage.clear();
  }),
  getAllKeys: jest.fn(async () => Array.from(storage.keys())),
  multiGet: jest.fn(async (keys: string[]) =>
    keys.map((key) => [key, storage.has(key) ? storage.get(key)! : null])
  ),
  multiSet: jest.fn(async (entries: [string, string][]) => {
    entries.forEach(([key, value]) => storage.set(key, value));
  }),
  multiRemove: jest.fn(async (keys: string[]) => {
    keys.forEach((key) => storage.delete(key));
  }),
};

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: mockAsyncStorage,
}));

jest.mock('expo-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    __esModule: true,
    LinearGradient: (props: React.ComponentProps<typeof View>) => React.createElement(View, props, props.children),
  };
});

jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View } = require('react-native');

  const createSvgComponent = (displayName: string) => {
    const Component = React.forwardRef((props: any, ref: any) =>
      React.createElement(View, { ...props, ref, testID: props.testID ?? displayName })
    );
    Component.displayName = displayName;
    return Component;
  };

  return {
    __esModule: true,
    default: createSvgComponent('Svg'),
    Polygon: createSvgComponent('Polygon'),
    Circle: createSvgComponent('Circle'),
    Rect: createSvgComponent('Rect'),
    Path: createSvgComponent('Path'),
    Line: createSvgComponent('Line'),
    G: createSvgComponent('G'),
    Defs: createSvgComponent('Defs'),
    ClipPath: createSvgComponent('ClipPath'),
    Use: createSvgComponent('Use'),
    RadialGradient: createSvgComponent('RadialGradient'),
    Stop: createSvgComponent('Stop'),
    SvgXml: createSvgComponent('SvgXml'),
    SvgUri: createSvgComponent('SvgUri'),
  };
});

jest.mock('expo-haptics', () => ({
  __esModule: true,
  ImpactFeedbackStyle: { Light: 'Light', Medium: 'Medium', Heavy: 'Heavy', Rigid: 'Rigid' },
  impactAsync: jest.fn(() => Promise.resolve()),
}));

jest.mock('expo-audio', () => ({
  __esModule: true,
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    pause: jest.fn(),
    seekTo: jest.fn(async (_seconds: number) => {}),
    remove: jest.fn(),
    playing: false,
  })),
  setAudioModeAsync: jest.fn(async () => {}),
}));

jest.mock('expo-notifications', () => ({
  __esModule: true,
  AndroidImportance: {
    DEFAULT: 3,
  },
  SchedulableTriggerInputTypes: {
    DATE: 'date',
  },
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  setNotificationChannelAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async () => 'scheduled-notification-id'),
  cancelScheduledNotificationAsync: jest.fn(async () => {}),
  addNotificationResponseReceivedListener: jest.fn(() => ({
    remove: jest.fn(),
  })),
  getLastNotificationResponseAsync: jest.fn(async () => null),
}));

jest.mock('react-native/Libraries/Lists/FlatList', () => {
  const React = require('react');
  const { ScrollView } = jest.requireActual('react-native');

  const renderListSlot = (slot: unknown) => {
    if (!slot) {
      return null;
    }

    if (React.isValidElement(slot)) {
      return slot;
    }

    if (typeof slot === 'function') {
      return React.createElement(slot);
    }

    return slot;
  };

  const renderSeparator = (SeparatorComponent: unknown, key: string) => {
    if (!SeparatorComponent) {
      return null;
    }

    if (React.isValidElement(SeparatorComponent)) {
      return React.cloneElement(SeparatorComponent, { key });
    }

    if (typeof SeparatorComponent === 'function') {
      return React.createElement(SeparatorComponent, { key });
    }

    return null;
  };

  const FlatList = React.forwardRef((props: any, ref: any) => {
    const {
      data,
      renderItem,
      ListHeaderComponent,
      ListFooterComponent,
      ListEmptyComponent,
      ItemSeparatorComponent,
      keyExtractor,
      ...rest
    } = props;
    const items = Array.isArray(data) ? data : [];
    const children: React.ReactNode[] = [];
    const pushChild = (key: string, child: React.ReactNode) => {
      if (child === null || child === undefined || child === false) {
        return;
      }

      children.push(React.createElement(React.Fragment, { key }, child));
    };

    const header = renderListSlot(ListHeaderComponent);
    pushChild('header', header);

    if (items.length === 0) {
      const empty = renderListSlot(ListEmptyComponent);
      pushChild('empty', empty);
    } else if (renderItem) {
      items.forEach((item, index) => {
        const key = keyExtractor?.(item, index) ?? item?.id ?? String(index);
        const renderedItem = renderItem({
          item,
          index,
          separators: {
            highlight: jest.fn(),
            unhighlight: jest.fn(),
            updateProps: jest.fn(),
          },
        });

        pushChild(String(key), renderedItem);

        if (index < items.length - 1) {
          const separator = renderSeparator(ItemSeparatorComponent, `${key}-separator`);
          pushChild(`${key}-separator`, separator);
        }
      });
    }

    const footer = renderListSlot(ListFooterComponent);
    pushChild('footer', footer);

    return React.createElement(ScrollView, { ...rest, ref }, children);
  });

  FlatList.displayName = 'MockFlatList';

  return {
    __esModule: true,
    default: FlatList,
  };
});

jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  const React = jest.requireActual('react');

  return {
    ...actual,
    useFocusEffect: (effect: () => void | (() => void)) => {
      React.useEffect(() => {
        const cleanup = effect();
        return typeof cleanup === 'function' ? cleanup : undefined;
      }, [effect]);
    },
  };
});

jest.mock('react-native-gesture-handler', () => {
  const React = require('react');

  const createGesture = () => {
    const gesture = {
      _onBegin: undefined as undefined | ((mockEvent?: unknown) => void),
      _onStart: undefined as undefined | ((mockEvent?: unknown) => void),
      _onUpdate: undefined as undefined | ((mockEvent: unknown) => void),
      _onEnd: undefined as undefined | ((mockEvent: { translationX?: number; translationY?: number }) => void),
      _onFinalize: undefined as undefined | ((mockEvent?: unknown) => void),
      activeOffsetX: () => gesture,
      activeOffsetY: () => gesture,
      failOffsetX: () => gesture,
      failOffsetY: () => gesture,
      onBegin: (callback: (mockEvent?: unknown) => void) => {
        gesture._onBegin = callback;
        return gesture;
      },
      onStart: (callback: (mockEvent?: unknown) => void) => {
        gesture._onStart = callback;
        return gesture;
      },
      onUpdate: (callback: (mockEvent: unknown) => void) => {
        gesture._onUpdate = callback;
        return gesture;
      },
      onEnd: (callback: (mockEvent: { translationX?: number; translationY?: number }) => void) => {
        gesture._onEnd = callback;
        return gesture;
      },
      onFinalize: (callback: (mockEvent?: unknown) => void) => {
        gesture._onFinalize = callback;
        return gesture;
      },
    };

    return gesture;
  };

  const GestureDetector = ({
    gesture,
    children,
  }: {
    gesture?: ReturnType<typeof createGesture>;
    children: React.ReactElement;
  }) => {
    if (!gesture) {
      return children;
    }

    return React.cloneElement(children, {
      onGestureStart: (mockEvent: unknown) => {
        gesture._onBegin?.(mockEvent);
        gesture._onStart?.(mockEvent);
      },
      onGestureUpdate: (mockEvent: unknown) => {
        gesture._onUpdate?.(mockEvent);
      },
      onGestureEnd: (mockEvent: { translationX?: number; translationY?: number }) => {
        gesture._onEnd?.(mockEvent);
      },
      onGestureFinalize: (mockEvent: unknown) => {
        gesture._onFinalize?.(mockEvent);
      },
    });
  };

  return {
    GestureDetector,
    GestureHandlerRootView: ({ children }: { children: React.ReactNode }) => children,
    Gesture: {
      Pan: createGesture,
    },
  };
});

jest.mock('react-native-reanimated', () => {
  const React = jest.requireActual('react');
  const { Text, View } = jest.requireActual('react-native');

  const AnimatedView = React.forwardRef((props: React.ComponentProps<typeof View>, ref: React.ComponentRef<typeof View>) =>
    React.createElement(View, { ...props, ref })
  );
  const AnimatedText = React.forwardRef((props: React.ComponentProps<typeof Text>, ref: React.ComponentRef<typeof Text>) =>
    React.createElement(Text, { ...props, ref })
  );

  const interpolateValue = (
    value: number,
    inputRange: number[],
    outputRange: number[]
  ) => {
    if (value <= inputRange[0]) {
      return outputRange[0];
    }

    if (value >= inputRange[inputRange.length - 1]) {
      return outputRange[outputRange.length - 1];
    }

    for (let index = 0; index < inputRange.length - 1; index += 1) {
      const inputStart = inputRange[index];
      const inputEnd = inputRange[index + 1];
      if (value >= inputStart && value <= inputEnd) {
        const outputStart = outputRange[index];
        const outputEnd = outputRange[index + 1];
        const progress = (value - inputStart) / (inputEnd - inputStart);
        return outputStart + (outputEnd - outputStart) * progress;
      }
    }

    return outputRange[0];
  };

  return {
    __esModule: true,
    default: {
      View: AnimatedView,
      Text: AnimatedText,
      createAnimatedComponent: (component: unknown) => component,
    },
    Extrapolation: { CLAMP: 'clamp' },
    runOnJS: (fn: (...args: unknown[]) => unknown) => fn,
    useSharedValue: (initial: number) => React.useRef({ value: initial }).current,
    useAnimatedStyle: (updater: () => unknown) => updater(),
    useAnimatedProps: (updater: () => unknown) => updater(),
    useDerivedValue: (updater: () => unknown) => ({ value: updater() }),
    cancelAnimation: jest.fn(),
    withSpring: (
      value: number,
      _config?: unknown,
      callback?: (finished: boolean) => void
    ) => {
      if (callback) {
        callback(true);
      }

      return value;
    },
    withRepeat: (value: number) => value,
    withSequence: (...values: number[]) => values[values.length - 1] ?? 0,
    withDelay: (_delayMs: number, value: number) => value,
    Easing: {
      linear: 'linear',
      ease: 'ease',
      quad: 'quad',
      cubic: 'cubic',
      sin: 'sin',
      circle: 'circle',
      exp: 'exp',
      inOut: (easing: unknown) => easing,
      in: (easing: unknown) => easing,
      out: (easing: unknown) => easing,
      bezier: () => 'bezier',
    },
    withTiming: (
      value: number,
      _config?: unknown,
      callback?: (finished: boolean) => void
    ) => {
      if (callback) {
        callback(true);
      }

      return value;
    },
    interpolate: interpolateValue,
    interpolateColor: (
      value: number,
      inputRange: number[],
      outputRange: string[]
    ) => {
      const midpoint = (inputRange[0] + inputRange[inputRange.length - 1]) / 2;
      return value >= midpoint ? outputRange[outputRange.length - 1] : outputRange[0];
    },
  };
});

jest.mock('./src/i18n/LocaleContext', () => {
  const translations = jest.requireActual('./src/i18n/translations').translations;
  const t = (key: string, params?: Record<string, string>) => {
    const dict = translations['pt-BR'] as Record<string, string>;
    let value = dict[key] ?? key;
    if (params) {
      value = value.replace(/\{(\w+)\}/g, (_: string, k: string) => params[k] ?? `{${k}}`);
    }
    return value;
  };
  return {
    __esModule: true,
    LocaleProvider: ({ children }: { children: unknown }) => children,
    useLocale: () => ({ locale: 'pt-BR', setLocale: jest.fn(), t }),
  };
});

jest.mock('./src/sonicFeedback/SonicFeedbackContext', () => ({
  __esModule: true,
  SonicFeedbackProvider: ({ children }: { children: unknown }) => children,
  useSonicFeedback: () => ({
    isEnabled: true,
    isReady: true,
    setEnabled: jest.fn(async () => true),
  }),
}));

jest.mock('posthog-react-native', () =>
  require('./src/analytics/testing/mockPostHog').createMockPostHogModule()
);

jest.mock('./src/analytics/posthogClient', () => {
  const mocks = require('./src/analytics/testing/mockPostHog');

  return {
    isPostHogEnabled: true,
    posthog: {
      capture: mocks.mockPostHogCapture,
      screen: mocks.mockPostHogScreen,
      reset: mocks.mockPostHogReset,
      register: mocks.mockPostHogRegister,
    },
  };
});
