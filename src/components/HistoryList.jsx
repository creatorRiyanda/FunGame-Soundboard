import { Volume2, Music, Trophy, Timer as TimerIcon, Sparkles, Library, Settings as SettingsIcon } from 'lucide-react';
import { formatTime, timeAgo } from '../utils/format';

const TYPE_META = {
  sound: { icon: Volume2, cls: 'text-sky-400 bg-sky-500/10' },
  music: { icon: Music, cls: 'text-violet-400 bg-violet-500/10' },
  score: { icon: Trophy, cls: 'text-amber-400 bg-amber-500/10' },
  timer: { icon: TimerIcon, cls: 'text-teal-400 bg-teal-500/10' },
  system: { icon: Sparkles, cls: 'text-fuchsia-400 bg-fuchsia-500/10' },
  library: { icon: Library, cls: 'text-lime-400 bg-lime-500/10' },
  settings: { icon: SettingsIcon, cls: 'text-slate-400 bg-slate-500/10' },
};

export default function HistoryList({ entries, emptyLabel = 'Belum ada aktivitas.' }) {
  if (!entries.length) {
    return <p className="py-8 text-center text-sm text-muted">{emptyLabel}</p>;
  }
  return (
    <ul className="divide-y divide-border">
      {entries.map((e) => {
        const meta = TYPE_META[e.type] || TYPE_META.system;
        const Icon = meta.icon;
        return (
          <li key={e.id} className="anim-fade-up flex items-center gap-3 py-2.5">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${meta.cls}`}>
              <Icon size={15} />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-text">{e.message}</span>
            <span className="shrink-0 text-right">
              <span className="block text-xs font-semibold tabular-nums text-muted">{formatTime(e.ts)}</span>
              <span className="block text-[10px] text-muted/70">{timeAgo(e.ts)}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
