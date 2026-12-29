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

import AnniversaryCelebration from '../components/AnniversaryCelebration';
import LoveLetterEnvelope from '../components/LoveLetterEnvelope';
import MemoriesGallery from '../components/MemoriesGallery';
import OnThisDaySection from '../components/OnThisDaySection';
import StoryTimeline from '../components/StoryTimeline';

const SAMPLE_MEMORIES = [
  {
    id: 'm-later',
    title: 'Paris Rooftop Sunset',
    caption: 'City lights below us',
    romantic_quote: 'Above Paris in August, time slowed down for us.',
    description: 'Golden hour overlooking the city lights.',
    memory_date: '2026-08-18',
    category: 'Adventures & Trips',
    location: 'Paris',
    is_favourite: true,
    created_at: '2026-08-19T10:00:00Z',
    memory_photos: [
      {
        id: 'p-later-1',
        storage_path: 'photos/m-later/1.jpg',
        display_order: 0,
        url: 'https://example.com/paris.jpg',
        thumbUrl: 'https://example.com/paris-thumb.jpg',
      },
      {
        id: 'p-later-2',
        storage_path: 'photos/m-later/2.jpg',
        display_order: 1,
        url: 'https://example.com/paris-2.jpg',
        thumbUrl: 'https://example.com/paris-2-thumb.jpg',
      },
    ],
  },
  {
    id: 'm-earlier',
    title: 'Our First Coffee Date',
    caption: 'Warm cups and easy conversation',
    romantic_quote: 'Corner Cafe gave us a quiet hour I still carry with me.',
    description: 'Two hours felt like ten minutes.',
    memory_date: '2025-02-02',
    category: 'Firsts',
    location: 'Corner Cafe',
    is_favourite: false,
    created_at: '2026-11-01T12:00:00Z', // Uploaded much later!
    memory_photos: [
      {
        id: 'p-earlier-1',
        storage_path: 'photos/m-earlier/1.jpg',
        display_order: 0,
        url: 'https://example.com/coffee.jpg',
        thumbUrl: 'https://example.com/coffee-thumb.jpg',
      },
    ],
  },
];

describe('Timeline, Gallery, On This Day, Envelope & Celebration UI', () => {
  it('renders StoryTimeline strictly oldest-first by manual memory_date', () => {
    render(
      <MemoryRouter>
        <StoryTimeline memories={SAMPLE_MEMORIES} onSelectMemory={vi.fn()} />
      </MemoryRouter>
    );

    const headings = screen
      .getAllByRole('heading', { level: 3 })
      .map((el) => el.textContent);

    expect(headings).toEqual(['Our First Coffee Date', 'Paris Rooftop Sunset']);
    expect(screen.getByText('Our Story...')).toBeInTheDocument();
    expect(screen.getByText('Corner Cafe')).toBeInTheDocument();
    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(
      screen.getByText('Corner Cafe gave us a quiet hour I still carry with me.')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Above Paris in August, time slowed down for us.')
    ).toBeInTheDocument();
    expect(screen.getByAltText('Paris Rooftop Sunset (1)')).toBeInTheDocument();
    expect(screen.getByAltText('Paris Rooftop Sunset (2)')).toBeInTheDocument();
    expect(screen.getByText('2025')).toBeInTheDocument();
    expect(screen.getByText('2026')).toBeInTheDocument();
  });

  it('filters MemoriesGallery by category, favourites, and search text', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <MemoriesGallery memories={SAMPLE_MEMORIES} onSelectMemory={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText('Our First Coffee Date')).toBeInTheDocument();
    expect(screen.getAllByText('Paris Rooftop Sunset')).toHaveLength(2);

    // Filter by Favourites Only
    await user.click(screen.getByRole('button', { name: /Favourites Only/i }));
    expect(screen.queryByText('Our First Coffee Date')).not.toBeInTheDocument();
    expect(screen.getAllByText('Paris Rooftop Sunset')).toHaveLength(2);

    // Toggle Favourites off & filter by category "Firsts"
    await user.click(screen.getByRole('button', { name: /Favourites Only/i }));
    await user.click(screen.getByRole('button', { name: 'Firsts' }));
    expect(screen.getByText('Our First Coffee Date')).toBeInTheDocument();
    expect(screen.queryByText('Paris Rooftop Sunset')).not.toBeInTheDocument();
  });

  it('renders OnThisDaySection matching current calendar date from previous years', () => {
    const now = new Date();
    const prevYear = now.getFullYear() - 1;
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const memories = [
      {
        id: 'otd-1',
        title: 'Midnight Stargazing',
        description: 'We wished on shooting stars.',
        memory_date: `${prevYear}-${month}-${day}`,
        category: 'Cozy Nights',
        location: 'Hilltop',
        is_favourite: true,
        memory_photos: [],
      },
    ];

    render(
      <MemoryRouter>
        <OnThisDaySection memories={memories} onSelectMemory={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText('Midnight Stargazing')).toBeInTheDocument();
    expect(screen.getByText('1 Year Ago')).toBeInTheDocument();
  });

  it('opens the Love Letter envelope on click', async () => {
    const user = userEvent.setup();
    render(<LoveLetterEnvelope />);

    expect(screen.getByText(/Click Wax Seal to Open/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /For My Forever Person/i }));
    expect(await screen.findByText(/My Dearest Love,/i)).toBeInTheDocument();
    expect(screen.getByText(/Happy 2nd Anniversary/i)).toBeInTheDocument();
  });

  it('renders the 2nd Anniversary celebration section', () => {
    render(<AnniversaryCelebration anniversaryDate="2027-01-10" />);
    expect(screen.getAllByText(/10 January 2027/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: /Toast Our 2nd Anniversary/i })
    ).toBeInTheDocument();
  });
});
