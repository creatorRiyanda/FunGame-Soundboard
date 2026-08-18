import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadJSON, saveJSON } from '../utils/storage';

const LS_SIDEBAR = 'fgsb.sidebarCollapsed';

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [eventMode, setEventMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(() => !!loadJSON(LS_SIDEBAR, false));
  const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    saveJSON(LS_SIDEBAR, sidebarCollapsed);
  }, [sidebarCollapsed]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const setSidebarCollapsed = useCallback((v) => setSidebarCollapsedState(!!v), []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (err) {
      console.warn('[ui] Fullscreen gagal:', err);
    }
  }, []);

  const value = useMemo(
    () => ({
      eventMode,
      setEventMode,
      sidebarCollapsed,
      setSidebarCollapsed,
      sidebarOpenMobile,
      setSidebarOpenMobile,
      isFullscreen,
      toggleFullscreen,
    }),
    [eventMode, sidebarCollapsed, setSidebarCollapsed, sidebarOpenMobile, isFullscreen, toggleFullscreen]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI harus dipakai di dalam UIProvider');
  return ctx;
}
