import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    isConfigured: true,
    loading: false,
    user: null,
  }),
}));

const mockTogglePlay = vi.fn();
const mockNextTrack = vi.fn();
const mockPrevTrack = vi.fn();
const mockSelectTrack = vi.fn();

vi.mock('../hooks/useMusicPlayer', () => ({
  useMusicPlayer: () => ({
    tracks: [
      {
        name: 'our-first-dance.mp3',
        title: 'Our First Dance',
        storagePath: 'music/our-first-dance.mp3',
        signedUrl: 'https://signed.example.com/song1.mp3',
      },
      {
        name: 'starlight.mp3',
        title: 'Starlight',
        storagePath: 'music/starlight.mp3',
        signedUrl: 'https://signed.example.com/song2.mp3',
      },
    ],
    currentTrack: {
      name: 'our-first-dance.mp3',
      title: 'Our First Dance',
      storagePath: 'music/our-first-dance.mp3',
      signedUrl: 'https://signed.example.com/song1.mp3',
    },
    currentIndex: 0,
    isPlaying: false,
    currentTime: 12,
    duration: 180,
    volume: 0.75,
    isMuted: false,
    togglePlay: mockTogglePlay,
    selectTrack: mockSelectTrack,
    nextTrack: mockNextTrack,
    prevTrack: mockPrevTrack,
    seek: vi.fn(),
    setVolume: vi.fn(),
    toggleMute: vi.fn(),
  }),
}));

import MusicPlayerSection from '../components/MusicPlayerSection';

describe('MusicPlayerSection — Our Song controls', () => {
  it('renders private tracks and triggers play/next/select controls', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MusicPlayerSection />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Our First Dance').length).toBeGreaterThan(0);
    expect(screen.getByText('Starlight')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Play music/i }));
    expect(mockTogglePlay).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Next track/i }));
    expect(mockNextTrack).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /Starlight/i }));
    expect(mockSelectTrack).toHaveBeenCalledWith(1);
  });
});
