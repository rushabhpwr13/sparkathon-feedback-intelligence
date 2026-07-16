import { createContext, useContext, useMemo, useState } from 'react';

/**
 * App-wide presentation settings, mirroring the original prototype's
 * editable props (customerName / agentName / playbackSpeed).
 */
const SettingsContext = createContext(null);

const DEFAULTS = {
  customerName: 'Jordan Blake',
  agentName: 'Agent',
  playbackSpeed: 1,
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULTS);

  const value = useMemo(
    () => ({
      ...settings,
      setSettings,
      updateSetting: (key, val) => setSettings((s) => ({ ...s, [key]: val })),
    }),
    [settings],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}
