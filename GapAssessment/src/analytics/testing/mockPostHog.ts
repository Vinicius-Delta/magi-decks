export const mockPostHogCapture = jest.fn();
export const mockPostHogScreen = jest.fn();
export const mockPostHogReset = jest.fn();
export const mockPostHogRegister = jest.fn();

export function createMockPostHogModule() {
  const React = require('react');

  const client = {
    capture: mockPostHogCapture,
    screen: mockPostHogScreen,
    reset: mockPostHogReset,
    register: mockPostHogRegister,
  };

  return {
    __esModule: true,
    default: jest.fn().mockImplementation(() => client),
    PostHogProvider: ({ children }: { children: React.ReactNode }) => children,
    usePostHog: () => client,
  };
}

export function resetMockPostHog() {
  mockPostHogCapture.mockClear();
  mockPostHogScreen.mockClear();
  mockPostHogReset.mockClear();
  mockPostHogRegister.mockClear();
}
