import { useCallback } from 'react';
import SoundButton from './SoundButton';
import { useAudioSystem } from '../context/AudioSystemContext';
import { useSettings } from '../context/SettingsContext';
import { QUICK_SOUND_IDS } from '../data/sounds';

/** Grid quick sounds — dipakai di Dashboard & Event Mode. */
export default function QuickSounds({ size = 'lg' }) {
  const { sounds, play, playingIds } = useAudioSystem();
  const { settings } = useSettings();

  const quick = QUICK_SOUND_IDS.map((id) => sounds.find((s) => s.id === id)).filter(Boolean);

  const handlePlay = useCallback((id) => play(id), [play]);

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
      {quick.map((s) => (
        <SoundButton
          key={s.id}
          id={s.id}
          name={s.name}
          emoji={s.emoji}
          category={s.category}
          color={s.color}
          shortcut={settings.shortcuts[s.id]}
          isPlaying={playingIds.includes(s.id)}
          size={size}
          onPlay={handlePlay}
        />
      ))}
    </div>
  );
}
