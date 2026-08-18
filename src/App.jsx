import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { SettingsProvider } from './context/SettingsContext';
import { HistoryProvider } from './context/HistoryContext';
import { AudioSystemProvider } from './context/AudioSystemContext';
import { MusicProvider } from './context/MusicContext';
import { TimerProvider } from './context/TimerContext';
import { ScoreboardProvider } from './context/ScoreboardContext';
import { UIProvider } from './context/UIContext';

import ErrorBoundary from './components/ErrorBoundary';
import AppLayout from './layouts/AppLayout';

import Dashboard from './pages/Dashboard';
import SoundboardPage from './pages/SoundboardPage';
import MusicPage from './pages/MusicPage';
import ScoreboardPage from './pages/ScoreboardPage';
import TimerPage from './pages/TimerPage';
import AudioLibraryPage from './pages/AudioLibraryPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <HistoryProvider>
          <AudioSystemProvider>
            <MusicProvider>
              <TimerProvider>
                <ScoreboardProvider>
                  <UIProvider>
                    <BrowserRouter>
                      <Routes>
                        <Route element={<AppLayout />}>
                          <Route index element={<Dashboard />} />
                          <Route path="soundboard" element={<SoundboardPage />} />
                          <Route path="music" element={<MusicPage />} />
                          <Route path="scoreboard" element={<ScoreboardPage />} />
                          <Route path="timer" element={<TimerPage />} />
                          <Route path="library" element={<AudioLibraryPage />} />
                          <Route path="history" element={<HistoryPage />} />
                          <Route path="settings" element={<SettingsPage />} />
                          <Route path="*" element={<Navigate to="/" replace />} />
                        </Route>
                      </Routes>
                      <Toaster
                        position="top-right"
                        gutter={8}
                        toastOptions={{
                          duration: 2600,
                          style: {
                            background: 'var(--c-surface)',
                            color: 'var(--c-text)',
                            border: '1px solid var(--c-border)',
                            borderRadius: '0.75rem',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            boxShadow: '0 10px 30px -10px rgba(0,0,0,0.4)',
                          },
                        }}
                      />
                    </BrowserRouter>
                  </UIProvider>
                </ScoreboardProvider>
              </TimerProvider>
            </MusicProvider>
          </AudioSystemProvider>
        </HistoryProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}
