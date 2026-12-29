import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProtectedRoute from '../components/ProtectedRoute';
import LoginPage from '../pages/LoginPage';
import UniverseHomePage from '../pages/UniverseHomePage';

const mockSignIn = vi.fn();
const mockSignOut = vi.fn();

let mockAuthState = {
  isAuthenticated: false,
  isConfigured: true,
  loading: false,
  user: null,
  signIn: mockSignIn,
  signOut: mockSignOut,
};

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => mockAuthState,
}));

vi.mock('../hooks/useUniverseData', () => ({
  useUniverseData: () => ({
    memories: [
      {
        id: 'pub-1',
        title: 'Public Anniversary Memory',
        description: 'A story everyone can celebrate.',
        memory_date: '2025-01-10',
        category: 'Firsts',
        location: 'Waterfront',
        is_favourite: true,
        memory_photos: [],
      },
    ],
    specialDates: [
      {
        id: 'sd-1',
        title: '2nd Anniversary',
        event_date: '2027-01-10',
        description: 'Two years together.',
      },
    ],
    musicTracks: [],
    loading: false,
    error: '',
    refreshAll: vi.fn(),
  }),
}));

vi.mock('../hooks/useMusicPlayer', () => ({
  useMusicPlayer: () => ({
    tracks: [],
    currentTrack: null,
    currentIndex: 0,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 0.75,
    isMuted: false,
    togglePlay: vi.fn(),
    selectTrack: vi.fn(),
    nextTrack: vi.fn(),
    prevTrack: vi.fn(),
    seek: vi.fn(),
    setVolume: vi.fn(),
    toggleMute: vi.fn(),
  }),
}));

describe('Public Viewing & Admin-Only Memory Studio Authentication', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuthState = {
      isAuthenticated: false,
      isConfigured: true,
      loading: false,
      user: null,
      signIn: mockSignIn,
      signOut: mockSignOut,
    };
  });

  it('allows public visitors to view the main homepage without logging in', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<UniverseHomePage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Public Anniversary Memory')).toBeInTheDocument();
    expect(screen.getByText('2nd Anniversary')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Admin Studio/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Sign Out/i })).not.toBeInTheDocument();
  });

  it('blocks unauthenticated visitors from /studio and redirects to /login', () => {
    render(
      <MemoryRouter initialEntries={['/studio']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/studio"
            element={
              <ProtectedRoute>
                <div>Admin Memory Studio</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.queryByText('Admin Memory Studio')).not.toBeInTheDocument();
    expect(screen.getByText(/Admin Access • Public Signups Disabled/i)).toBeInTheDocument();
    expect(screen.queryByText(/sign up/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Enter Memory Studio/i })).toBeInTheDocument();
  });

  it('submits admin email and password on login', async () => {
    const user = userEvent.setup();
    mockSignIn.mockResolvedValueOnce({ session: { user: { email: 'admin@example.com' } } });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/Admin Email/i), 'admin@example.com');
    await user.type(screen.getByLabelText(/Password/i), 'secret-pass-123');
    await user.click(screen.getByRole('button', { name: /Enter Memory Studio/i }));

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledWith('admin@example.com', 'secret-pass-123');
    });
  });

  it('allows authenticated admin to access /studio', () => {
    mockAuthState.isAuthenticated = true;
    mockAuthState.user = { email: 'admin@example.com' };

    render(
      <MemoryRouter initialEntries={['/studio']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/studio"
            element={
              <ProtectedRoute>
                <div>Admin Memory Studio</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Memory Studio')).toBeInTheDocument();
  });
});
