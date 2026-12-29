import { Music2, Pause, Play, SkipForward } from 'lucide-react';
import { useMusicPlayer } from '../hooks/useMusicPlayer';

export default function FloatingMusicBar() {
  const { tracks, currentTrack, isPlaying, togglePlay, nextTrack } =
    useMusicPlayer();

  if (!tracks.length || !currentTrack) return null;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-3 rounded-full border border-rosegold-400/35 bg-obsidian/90 px-3.5 py-2 shadow-burgundy backdrop-blur-xl">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy-800/80 text-blush-200">
        <Music2 className={`h-4 w-4 ${isPlaying ? 'animate-pulse' : ''}`} />
      </div>
      <div className="max-w-[140px]">
        <p className="truncate text-xs font-medium text-cream-100">
          {currentTrack.title}
        </p>
        <p className="text-[10px] uppercase tracking-wider text-rosegold-300/80">
          {isPlaying ? 'Playing' : 'Paused'}
        </p>
      </div>
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-burgundy-700 text-cream-50 hover:bg-burgundy-600"
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="ml-0.5 h-3.5 w-3.5" />
        )}
      </button>
      {tracks.length > 1 && (
        <button
          type="button"
          onClick={nextTrack}
          aria-label="Next song"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-rosegold-400/25 text-cream-200 hover:text-blush-200"
        >
          <SkipForward className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
