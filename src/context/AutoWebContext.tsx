import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { SEED_SETTINGS } from '../data/autowebSeed';
import { getCurrentAdmin, getSiteSettings, signOutAdmin } from '../lib/api';
import type { AdminSession, SiteSettings } from '../types/autoweb';

interface AutoWebContextValue {
  settings: SiteSettings;
  admin: AdminSession | null;
  authLoading: boolean;
  refreshSettings: () => Promise<void>;
  setAdminLocal: (a: AdminSession | null) => void;
  logoutAdmin: () => Promise<void>;
}

const AutoWebContext = createContext<AutoWebContextValue | undefined>(undefined);

export const AutoWebProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    const s = await getSiteSettings();
    setSettings(s);
  }, []);

  useEffect(() => {
    refreshSettings();
    getCurrentAdmin()
      .then(setAdmin)
      .finally(() => setAuthLoading(false));
  }, [refreshSettings]);

  const logoutAdmin = useCallback(async () => {
    await signOutAdmin();
    setAdmin(null);
  }, []);

  return (
    <AutoWebContext.Provider
      value={{
        settings,
        admin,
        authLoading,
        refreshSettings,
        setAdminLocal: setAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AutoWebContext.Provider>
  );
};

export function useAutoWeb(): AutoWebContextValue {
  const ctx = useContext(AutoWebContext);
  if (!ctx) throw new Error('useAutoWeb must be used within AutoWebProvider');
  return ctx;
}
