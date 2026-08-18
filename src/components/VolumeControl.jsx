import { Volume2, VolumeX } from 'lucide-react';

/** Slider volume + tombol mute untuk satu channel. */
export default function VolumeControl({ label, icon: Icon, value, muted, onChange, onToggleMute, compact = false }) {
  return (
    <div className={`flex items-center gap-2 ${compact ? '' : 'w-full'}`}>
      {!compact && Icon && <Icon size={16} className="shrink-0 text-muted" />}
      {!compact && label && <span className="w-24 shrink-0 text-xs font-medium text-muted">{label}</span>}
      <button
        type="button"
        onClick={onToggleMute}
        title={muted ? 'Unmute' : 'Mute'}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition active:scale-90 ${
          muted ? 'border-danger/40 bg-danger/15 text-danger' : 'border-border bg-surface-2 text-muted hover:text-text'
        }`}
      >
        {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
      </button>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={muted ? 0 : value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="h-1.5 w-full min-w-[4rem] flex-1 cursor-pointer"
        aria-label={`${label} volume`}
      />
      <span className="w-9 shrink-0 text-right text-xs font-semibold tabular-nums text-muted">
        {muted ? '—' : `${Math.round(value * 100)}`}
      </span>
    </div>
  );
}
