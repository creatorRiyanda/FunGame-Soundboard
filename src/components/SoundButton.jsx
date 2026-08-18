import { memo, useCallback, useState } from 'react';
import { colorClasses, categoryLabel } from '../data/sounds';

/**
 * Tombol suara besar — memoized agar memutar satu sound tidak me-render
 * ulang seluruh soundboard.
 */
function SoundButton({ id, name, emoji, category, color, shortcut, isPlaying, size = 'md', showCategory = true, onPlay }) {
  const [rippleKey, setRippleKey] = useState(0);
  const classes = colorClasses(color);

  const handleClick = useCallback(() => {
    setRippleKey((k) => k + 1);
    onPlay(id);
  }, [id, onPlay]);

  const sizeCls =
    size === 'lg'
      ? 'p-4 sm:p-5 gap-2 rounded-2xl min-h-[7.5rem]'
      : 'p-3 gap-1.5 rounded-xl min-h-[5.5rem]';
  const emojiCls = size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-2xl';
  const nameCls = size === 'lg' ? 'text-sm sm:text-base font-semibold' : 'text-xs sm:text-sm font-semibold';

  return (
    <button
      type="button"
      onClick={handleClick}
      title={name}
      className={`group relative flex select-none flex-col items-center justify-center overflow-hidden border text-center transition-all duration-150 active:scale-95 ${sizeCls} ${
        isPlaying ? `${classes.activeBg} ${classes.border} ${classes.glow}` : `bg-surface ${classes.border} ${classes.bgHover} hover:border-border-strong`
      }`}
    >
      {rippleKey > 0 && (
        <span
          key={rippleKey}
          className={`anim-ripple pointer-events-none absolute inset-2 rounded-xl border-2 ${classes.border}`}
        />
      )}
      <span className={`${emojiCls} leading-none drop-shadow`}>{emoji}</span>
      <span className={`px-1 leading-tight text-text ${nameCls}`}>{name}</span>
      {showCategory && (
        <span className={`text-[10px] font-medium uppercase tracking-wide ${classes.text}`}>{categoryLabel(category)}</span>
      )}
      {isPlaying ? (
        <span className={`flex h-4 items-end gap-[3px] ${classes.text}`}>
          <span className="eq-bar h-3" />
          <span className="eq-bar h-4" />
          <span className="eq-bar h-2.5" />
          <span className="eq-bar h-3.5" />
        </span>
      ) : (
        <span className="h-4" />
      )}
      {shortcut && (
        <span className="kbd absolute right-2 top-2 h-6! min-w-[1.5rem]! text-[11px] opacity-80">{shortcut}</span>
      )}
    </button>
  );
}

export default memo(SoundButton);
