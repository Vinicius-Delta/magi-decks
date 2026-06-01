import React, { createContext, useContext } from 'react';

export type AppSessionContextValue = {
  requestUserDataReset: () => Promise<void>;
};

const AppSessionContext = createContext<AppSessionContextValue | null>(null);

export function AppSessionProvider({
  value,
  children,
}: React.PropsWithChildren<{ value: AppSessionContextValue }>) {
  return <AppSessionContext.Provider value={value}>{children}</AppSessionContext.Provider>;
}

export function useAppSession(): AppSessionContextValue {
  const context = useContext(AppSessionContext);
  if (!context) {
    throw new Error('useAppSession must be used within an AppSessionProvider');
  }

  return context;
}
