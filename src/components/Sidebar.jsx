import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  LayoutGrid,
  Music,
  Trophy,
  Timer,
  Library,
  History,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  PartyPopper,
  X,
} from 'lucide-react';
import { useUI } from '../context/UIContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/soundboard', label: 'Soundboard', icon: LayoutGrid },
  { to: '/music', label: 'Music', icon: Music },
  { to: '/scoreboard', label: 'Quiz / Scoreboard', icon: Trophy },
  { to: '/timer', label: 'Timer', icon: Timer },
  { to: '/library', label: 'Audio Library', icon: Library },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, sidebarOpenMobile, setSidebarOpenMobile } = useUI();

  const collapsed = sidebarCollapsed;

  const navList = (
    <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setSidebarOpenMobile(false)}
          title={label}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
              isActive
                ? 'bg-accent/15 text-accent-text'
                : 'text-muted hover:bg-surface-2 hover:text-text'
            } ${collapsed ? 'justify-center px-2' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={19} className={isActive ? 'text-accent-text' : 'text-muted group-hover:text-text'} />
              {!collapsed && <span className="truncate">{label}</span>}
              {!collapsed && isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent-text" />}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  const brand = (
    <div className={`flex h-16 items-center border-b border-border px-4 ${collapsed ? 'justify-center px-2' : ''}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-lg shadow-lg shadow-indigo-500/25">
        <PartyPopper size={18} className="text-white" />
      </span>
      {!collapsed && (
        <div className="ml-3 min-w-0">
          <div className="truncate text-sm font-black leading-tight tracking-tight text-text">Fun Game Soundboard</div>
          <div className="truncate text-[10px] font-medium uppercase tracking-widest text-muted">Event Control</div>
        </div>
      )}
    </div>
  );

  const footer = (
    <div className={`border-t border-border p-3 ${collapsed ? 'flex justify-center' : ''}`}>
      <button
        type="button"
        onClick={() => setSidebarCollapsed(!collapsed)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2 text-xs font-semibold text-muted transition hover:text-text"
        title={collapsed ? 'Buka sidebar' : 'Ciutkan sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
        {!collapsed && 'Ciutkan Sidebar'}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-border bg-bg-soft transition-all duration-200 md:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        }`}
      >
        {brand}
        {navList}
        {footer}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpenMobile(false)} />
          <aside className="anim-fade-up absolute left-0 top-0 flex h-full w-72 flex-col border-r border-border bg-bg-soft">
            <div className="flex h-16 items-center justify-between border-b border-border pl-4 pr-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500">
                  <PartyPopper size={18} className="text-white" />
                </span>
                <div className="text-sm font-black text-text">Fun Game Soundboard</div>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpenMobile(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted"
              >
                <X size={18} />
              </button>
            </div>
            {navList}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
