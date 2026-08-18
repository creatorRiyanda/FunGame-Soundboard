import { memo } from 'react';
import { formatTimerParts } from '../utils/format';

/** Display timer besar dengan status warning 5 detik terakhir. */
function TimerDisplay({ remaining, status, size = 'lg' }) {
  const { m, s } = formatTimerParts(remaining);
  const warn = status === 'running' && remaining <= 5.05 && remaining > 0;
  const done = status === 'finished';

  const sizeCls =
    size === 'xl'
      ? 'text-[5.5rem] sm:text-[8rem] lg:text-[10rem]'
      : size === 'md'
        ? 'text-5xl sm:text-6xl'
        : 'text-[3.5rem] sm:text-[5rem]';

  const stateCls = done
    ? 'text-danger anim-pulse-danger rounded-3xl'
    : warn
      ? 'text-danger anim-blink'
      : status === 'running'
        ? 'text-text'
        : 'text-muted';

  return (
    <div className={`flex flex-col items-center justify-center ${done ? 'p-4' : ''}`}>
      <div
        className={`flex items-baseline font-black tabular-nums leading-none tracking-tight ${sizeCls} ${stateCls}`}
        style={{ fontVariantNumeric: 'tabular-nums' }}
      >
        <span>{m}</span>
        <span className={warn ? 'anim-blink' : ''}>:</span>
        <span>{s}</span>
      </div>
      {done && <div className="mt-3 text-lg font-bold uppercase tracking-widest text-danger">Time&apos;s Up!</div>}
      {warn && !done && (
        <div className="mt-2 text-xs font-bold uppercase tracking-widest text-danger">5 detik terakhir…</div>
      )}
    </div>
  );
}

export default memo(TimerDisplay);
