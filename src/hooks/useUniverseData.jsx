import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchAllMemories, fetchSpecialDates } from '../lib/memoriesApi';
import { listMusicTracks } from '../lib/storage';
import { useAuth } from './useAuth';

const UniverseDataContext = createContext(null);

export function UniverseDataProvider({ children }) {
  const { isConfigured } = useAuth();
  const [memories, setMemories] = useState([]);
  const [specialDates, setSpecialDates] = useState([]);
  const [musicTracks, setMusicTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refreshAll = useCallback(async () => {
    if (!isConfigured) {
      setMemories([]);
      setSpecialDates([]);
      setMusicTracks([]);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const [memData, datesData, tracksData] = await Promise.all([
        fetchAllMemories(),
        fetchSpecialDates(),
        listMusicTracks().catch(() => []),
      ]);
      setMemories(memData);
      setSpecialDates(datesData);
      setMusicTracks(tracksData);
    } catch (err) {
      setError(err?.message || 'Unable to load your private memories.');
    } finally {
      setLoading(false);
    }
  }, [isConfigured]);

  const refreshMemories = useCallback(async () => {
    if (!isConfigured) return;
    const memData = await fetchAllMemories();
    setMemories(memData);
  }, [isConfigured]);

  const refreshSpecialDates = useCallback(async () => {
    if (!isConfigured) return;
    const datesData = await fetchSpecialDates();
    setSpecialDates(datesData);
  }, [isConfigured]);

  const refreshMusicTracks = useCallback(async () => {
    if (!isConfigured) return;
    const tracksData = await listMusicTracks();
    setMusicTracks(tracksData);
  }, [isConfigured]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  return (
    <UniverseDataContext.Provider
      value={{
        memories,
        specialDates,
        musicTracks,
        loading,
        error,
        refreshAll,
        refreshMemories,
        refreshSpecialDates,
        refreshMusicTracks,
      }}
    >
      {children}
    </UniverseDataContext.Provider>
  );
}

export function useUniverseData() {
  const ctx = useContext(UniverseDataContext);
  if (!ctx) {
    throw new Error('useUniverseData must be used inside UniverseDataProvider');
  }
  return ctx;
}
