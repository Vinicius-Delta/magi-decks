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
  const createGesture = () => {
    const gesture = {
      activeOffsetX: () => gesture,
      failOffsetY: () => gesture,
      onBegin: () => gesture,
      onStart: () => gesture,
      onUpdate: () => gesture,
      onEnd: () => gesture,
      onFinalize: () => gesture,
    };

    return gesture;
  };

  return {
    GestureDetector: ({ children }: { children: React.ReactNode }) => children,
    GestureHandlerRootView: ({ children }: { children: React.ReactNode }) => children,
    Gesture: {
      Pan: createGesture,
    },
  };
});

jest.mock('react-native-reanimated', () => {
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');

  const AnimatedView = React.forwardRef((props: React.ComponentProps<typeof View>, ref) =>
    React.createElement(View, { ...props, ref })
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
    },
    Extrapolation: { CLAMP: 'clamp' },
    runOnJS: (fn: (...args: unknown[]) => unknown) => fn,
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedStyle: (updater: () => unknown) => updater(),
    withSpring: (value: number) => value,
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
  };
});