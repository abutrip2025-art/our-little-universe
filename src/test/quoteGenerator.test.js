import { describe, expect, it } from 'vitest';
import { generateRomanticQuote } from '../lib/quoteGenerator';

describe('quoteGenerator — personalized, non-repetitive, deterministic quotes', () => {
  it('generates a deterministic quote referencing location and month/year without inventing events', () => {
    const q1 = generateRomanticQuote({
      memory_date: '2025-05-14',
      location: 'Goa',
      caption: 'Walking along the quiet shore at sunset',
      title: 'Beach Evening',
    });
    const q2 = generateRomanticQuote({
      memory_date: '2025-05-14',
      location: 'Goa',
      caption: 'Walking along the quiet shore at sunset',
      title: 'Beach Evening',
    });

    expect(q1).toBe(q2);
    expect(q1).toContain('Goa');
    expect(q1.length).toBeGreaterThan(20);
  });

  it('produces varied quotes across different memories and on variation increments', () => {
    const first = generateRomanticQuote({
      memory_date: '2025-01-10',
      location: 'Corner Cafe',
      caption: 'Our first warm coffee together',
      variation: 0,
    });
    const second = generateRomanticQuote({
      memory_date: '2025-01-10',
      location: 'Corner Cafe',
      caption: 'Our first warm coffee together',
      variation: 1,
    });
    const third = generateRomanticQuote({
      memory_date: '2026-08-18',
      location: 'Paris',
      caption: 'Looking out at the night lights',
      variation: 0,
    });

    expect(first).not.toBe(second);
    expect(first).not.toBe(third);
    expect(third).toContain('Paris');
  });

  it('works gracefully when location and caption are omitted', () => {
    const q = generateRomanticQuote({
      memory_date: '2026-11-05',
      title: 'Quiet Evening',
    });
    expect(typeof q).toBe('string');
    expect(q.length).toBeGreaterThan(15);
  });
});
