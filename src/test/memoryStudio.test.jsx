import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockCreateMemory = vi.fn();
const mockUpdateMemory = vi.fn();
const mockDeleteMemory = vi.fn();
const mockRefreshMemories = vi.fn();
const mockRefreshSpecialDates = vi.fn();
const mockRefreshMusicTracks = vi.fn();

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: { email: 'partner1@example.com' },
    isAuthenticated: true,
    isConfigured: true,
    signOut: vi.fn(),
  }),
}));

const sampleMemories = [
  {
    id: 'mem-1',
    title: 'Beach Sunset',
    caption: 'Barefoot along the waves',
    romantic_quote: 'In Goa, time moved softly beside the water.',
    description: 'Walked barefoot along the shore.',
    memory_date: '2025-05-14',
    category: 'Adventures & Trips',
    location: 'Goa',
    is_favourite: true,
    memory_photos: [
      {
        id: 'ph-1',
        memory_id: 'mem-1',
        storage_path: 'photos/mem-1/1.jpg',
        display_order: 0,
        url: 'https://example.com/1.jpg',
        thumbUrl: 'https://example.com/1-thumb.jpg',
      },
    ],
  },
];

vi.mock('../hooks/useUniverseData', () => ({
  useUniverseData: () => ({
    memories: sampleMemories,
    specialDates: [],
    musicTracks: [],
    refreshMemories: mockRefreshMemories,
    refreshSpecialDates: mockRefreshSpecialDates,
    refreshMusicTracks: mockRefreshMusicTracks,
  }),
}));

vi.mock('../hooks/useMusicPlayer', () => ({
  useMusicPlayer: () => ({
    tracks: [],
    currentTrack: null,
    isPlaying: false,
    selectTrack: vi.fn(),
    togglePlay: vi.fn(),
    nextTrack: vi.fn(),
  }),
}));

vi.mock('../lib/memoriesApi', () => ({
  createMemory: (...args) => mockCreateMemory(...args),
  updateMemory: (...args) => mockUpdateMemory(...args),
  deleteMemory: (...args) => mockDeleteMemory(...args),
  toggleMemoryFavourite: vi.fn(),
  createSpecialDate: vi.fn(),
  updateSpecialDate: vi.fn(),
  deleteSpecialDate: vi.fn(),
}));

import MemoryStudioPage from '../admin/MemoryStudioPage';

describe('Memory Studio — create, preview/reorder photos, edit date, delete', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateMemory.mockResolvedValue({ id: 'mem-new' });
    mockUpdateMemory.mockResolvedValue();
    mockDeleteMemory.mockResolvedValue();
  });

  it('creates a new memory with manual date, multiple photos, and reordered photos', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter>
        <MemoryStudioPage />
      </MemoryRouter>
    );

    await user.type(screen.getByLabelText(/Memory Date/i), '2025-01-10');
    await user.type(screen.getByLabelText(/Memory Title/i), 'The Day We Met');
    await user.type(screen.getByLabelText(/Location/i), 'Botanical Garden');
    await user.type(
      screen.getByLabelText(/Caption \(Optional\)/i),
      'Shared an umbrella under the trees'
    );
    await user.type(
      screen.getByLabelText(/Personal Story/i),
      'It rained lightly and we shared an umbrella.'
    );

    const quoteInput = screen.getByLabelText(/Romantic Quote/i);
    expect(quoteInput.value).toContain('Botanical Garden');
    await user.clear(quoteInput);
    await user.type(quoteInput, 'Botanical Garden was where our forever began.');

    const fileInput = container.querySelector('input[type="file"]');
    const file1 = new File(['img1'], 'first.jpg', { type: 'image/jpeg' });
    const file2 = new File(['img2'], 'second.png', { type: 'image/png' });
    await user.upload(fileInput, [file1, file2]);

    // Previews rendered for both queued files
    expect(screen.getByAltText('first.jpg')).toBeInTheDocument();
    expect(screen.getByAltText('second.png')).toBeInTheDocument();

    // Reorder: move second photo earlier
    const moveEarlierBtns = screen.getAllByLabelText(/Move upload earlier/i);
    await user.click(moveEarlierBtns[1]);

    await user.click(screen.getByRole('button', { name: /Save to Our Story/i }));

    await waitFor(() => {
      expect(mockCreateMemory).toHaveBeenCalledTimes(1);
    });

    const callArg = mockCreateMemory.mock.calls[0][0];
    expect(callArg.memory_date).toBe('2025-01-10');
    expect(callArg.title).toBe('The Day We Met');
    expect(callArg.caption).toBe('Shared an umbrella under the trees');
    expect(callArg.romantic_quote).toBe(
      'Botanical Garden was where our forever began.'
    );
    expect(callArg.files.map((f) => f.name)).toEqual(['second.png', 'first.jpg']);
    expect(mockRefreshMemories).toHaveBeenCalled();
  });

  it('edits an existing memory date and saves changes', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MemoryStudioPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /^Edit$/i }));

    const dateInput = screen.getByLabelText(/Memory Date/i);
    await user.clear(dateInput);
    await user.type(dateInput, '2025-05-15');

    await user.click(screen.getByRole('button', { name: /Save Memory Changes/i }));

    await waitFor(() => {
      expect(mockUpdateMemory).toHaveBeenCalledTimes(1);
    });

    expect(mockUpdateMemory.mock.calls[0][0].id).toBe('mem-1');
    expect(mockUpdateMemory.mock.calls[0][0].updates.memory_date).toBe('2025-05-15');
  });

  it('deletes a memory after confirmation', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MemoryStudioPage />
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /^Delete$/i }));
    expect(screen.getByText(/Delete This Memory\?/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Delete Permanently/i }));

    await waitFor(() => {
      expect(mockDeleteMemory).toHaveBeenCalledWith(sampleMemories[0]);
      expect(mockRefreshMemories).toHaveBeenCalled();
    });
  });
});
