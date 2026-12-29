import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useUniverseData } from './useUniverseData';

const MusicPlayerContext = createContext(null);

export function MusicPlayerProvider({ children }) {
  const { musicTracks } = useUniverseData();
  const audioRef = useRef(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);

  const currentTrack = musicTracks[currentIndex] || null;

  useEffect(() => {
    if (currentIndex >= musicTracks.length && musicTracks.length > 0) {
      setCurrentIndex(0);
    }
    if (musicTracks.length === 0) {
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
    }
  }, [musicTracks.length, currentIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.signedUrl) return;

    audio.src = currentTrack.signedUrl;
    audio.load();
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [currentTrack?.signedUrl]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack?.signedUrl) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  }, [isPlaying, currentTrack?.signedUrl]);

  const selectTrack = useCallback(
    async (index) => {
      if (index < 0 || index >= musicTracks.length) return;
      setCurrentIndex(index);
      setIsPlaying(true);
      setTimeout(() => {
        audioRef.current?.play().catch(() => null);
      }, 40);
    },
    [musicTracks.length]
  );

  const nextTrack = useCallback(() => {
    if (musicTracks.length === 0) return;
    const nextIdx = (currentIndex + 1) % musicTracks.length;
    selectTrack(nextIdx);
  }, [currentIndex, musicTracks.length, selectTrack]);

  const prevTrack = useCallback(() => {
    if (musicTracks.length === 0) return;
    const prevIdx = (currentIndex - 1 + musicTracks.length) % musicTracks.length;
    selectTrack(prevIdx);
  }, [currentIndex, musicTracks.length, selectTrack]);

  const seek = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    audio.currentTime = seconds;
    setCurrentTime(seconds);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      tracks: musicTracks,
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
    }),
    [
      musicTracks,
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
    ]
  );

  return (
    <MusicPlayerContext.Provider value={value}>
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onEnded={() => {
          if (musicTracks.length > 1) {
            nextTrack();
          } else if (audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => setIsPlaying(false));
          }
        }}
      />
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const ctx = useContext(MusicPlayerContext);
  if (!ctx) {
    throw new Error('useMusicPlayer must be used inside MusicPlayerProvider');
  }
  return ctx;
}
