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