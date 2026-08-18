import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import EventMode from '../components/EventMode';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useUI } from '../context/UIContext';

export default function AppLayout() {
  useKeyboardShortcuts();
  const { eventMode } = useUI();

  return (
    <div className="flex h-screen overflow-hidden bg-bg text-text">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      {eventMode && <EventMode />}
    </div>
  );
}
