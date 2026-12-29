import { motion } from 'framer-motion';
import {
  Disc3,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useMusicPlayer } from '../hooks/useMusicPlayer';

function formatAudioTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function MusicPlayerSection() {
  const { isAuthenticated } = useAuth();
  const {
    tracks,
    currentTrack,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    selectTrack,
    nextTrack,
    prevTrack,
    seek,
    setVolume,
    toggleMute,
  } = useMusicPlayer();

  return (
    <section id="our-song" className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-rosegold-300">
          <Music2 className="h-4 w-4" />
          Our Soundtrack
        </span>
        <h2 className="mt-2 font-serif text-4xl font-semibold text-rose-gradient sm:text-5xl">
          Our Song
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-cream-200/75">
          Press play to listen to the melody of our journey while exploring our
          memories.
        </p>
      </div>

      <div className="glass-burgundy rounded-3xl p-6 sm:p-10">
        {tracks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rosegold-400/25 bg-obsidian/50 p-10 text-center">
            <Disc3 className="mx-auto h-10 w-10 text-rosegold-300/75" />
            <h3 className="mt-4 font-serif text-2xl text-cream-100">
              No Soundtrack Uploaded Yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-cream-200/70">
              {isAuthenticated
                ? 'Upload your special song (MP3, WAV, M4A, or OGG) in Memory Studio so it plays smoothly while you browse your memories.'
                : 'Our special soundtrack is being curated and will be ready to play soon.'}
            </p>
            {isAuthenticated && (
              <Link to="/studio?tab=music" className="btn-romance mt-6">
                <Upload className="h-4 w-4" />
                Upload Our Song
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            {/* Active Vinyl & Controls */}
            <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:gap-7 sm:text-left">
              <motion.div
                animate={{ rotate: isPlaying ? 360 : 0 }}
                transition={{
                  duration: 10,
                  repeat: isPlaying ? Infinity : 0,
                  ease: 'linear',
                }}
                className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-2 border-rosegold-300/40 bg-gradient-to-br from-burgundy-800 via-obsidian to-burgundy-950 shadow-glow"
              >
                <div className="h-9 w-9 rounded-full border border-rosegold-300/50 bg-rosegold-400/20" />
                <Music2 className="absolute h-4 w-4 text-blush-200" />
              </motion.div>

              <div className="mt-4 w-full flex-1 sm:mt-0">
                <p className="text-xs uppercase tracking-[0.22em] text-rosegold-300">
                  {isPlaying ? 'Now Playing' : 'Ready to Play'}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-cream-50">
                  {currentTrack?.title || 'Our Song'}
                </h3>

                {/* Seek bar */}
                <div className="mt-4">
                  <input
                    type="range"
                    aria-label="Audio progress"
                    min={0}
                    max={duration || 100}
                    step={0.5}
                    value={Math.min(currentTime, duration || 100)}
                    onChange={(e) => seek(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer accent-rosegold-400"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-cream-200/60">
                    <span>{formatAudioTime(currentTime)}</span>
                    <span>{formatAudioTime(duration)}</span>
                  </div>
                </div>

                {/* Playback buttons */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevTrack}
                      aria-label="Previous track"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-rosegold-400/25 bg-obsidian/65 text-cream-100 hover:border-rosegold-300/60"
                    >
                      <SkipBack className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label={isPlaying ? 'Pause music' : 'Play music'}
                      className="btn-romance h-11 w-11 rounded-full p-0"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="ml-0.5 h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={nextTrack}
                      aria-label="Next track"
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-rosegold-400/25 bg-obsidian/65 text-cream-100 hover:border-rosegold-300/60"
                    >
                      <SkipForward className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                      className="text-rosegold-300 hover:text-blush-200"
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <input
                      type="range"
                      aria-label="Volume"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      className="h-1 w-20 cursor-pointer accent-rosegold-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Playlist */}
            <div className="rounded-2xl border border-rosegold-400/20 bg-obsidian/55 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.2em] text-rosegold-300">
                  Playlist ({tracks.length})
                </span>
                {isAuthenticated && (
                  <Link
                    to="/studio?tab=music"
                    className="text-xs text-blush-200/80 underline-offset-4 hover:underline"
                  >
                    Manage Tracks
                  </Link>
                )}
              </div>
              <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {tracks.map((track, idx) => {
                  const active = idx === currentIndex;
                  return (
                    <button
                      key={track.storagePath}
                      type="button"
                      onClick={() => selectTrack(idx)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                        active
                          ? 'bg-burgundy-800/75 text-cream-50'
                          : 'text-cream-200/75 hover:bg-burgundy-950/60'
                      }`}
                    >
                      <span className="truncate font-medium">{track.title}</span>
                      {active && isPlaying && (
                        <span className="ml-2 text-[11px] uppercase tracking-wider text-blush-200">
                          Playing
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
