import { describe, expect, it } from 'vitest';
import {
  formatMemoryDate,
  getCountdownToDate,
  getOnThisDayMemories,
  getRelationshipDuration,
  groupMemoriesByYearAndMonth,
  parseIsoDate,
  sortMemoriesChronologically,
} from '../lib/dateUtils';

describe('dateUtils — chronological sorting and calendar accuracy', () => {
  it('parses YYYY-MM-DD strictly without timezone shifts', () => {
    expect(parseIsoDate('2025-01-10')).toEqual({ year: 2025, month: 1, day: 10 });
    expect(parseIsoDate('2027-02-29')).toBeNull(); // 2027 is not a leap year
    expect(formatMemoryDate('2027-01-10')).toBe('10 January 2027');
  });

  it('sorts memories oldest-first by memory_date even when older memories are uploaded later', () => {
    const unsorted = [
      {
        id: 'm-new',
        title: 'Second Anniversary Dinner',
        memory_date: '2027-01-10',
        created_at: '2026-12-01T10:00:00Z',
        memory_photos: [],
      },
      {
        id: 'm-old-uploaded-last',
        title: 'First Walk Together',
        memory_date: '2025-01-12',
        created_at: '2027-02-01T18:00:00Z',
        memory_photos: [
          { id: 'p2', display_order: 1 },
          { id: 'p1', display_order: 0 },
        ],
      },
      {
        id: 'm-mid',
        title: 'Summer Picnic',
        memory_date: '2025-07-14',
        created_at: '2025-07-15T09:00:00Z',
        memory_photos: [],
      },
    ];

    const sorted = sortMemoriesChronologically(unsorted);
    expect(sorted.map((m) => m.id)).toEqual([
      'm-old-uploaded-last',
      'm-mid',
      'm-new',
    ]);
    expect(sorted[1 + 0 - 1].memory_photos.map((p) => p.id)).toEqual(['p1', 'p2']);
  });

  it('supports multiple memories on the same date with deterministic ordering', () => {
    const sameDay = [
      {
        id: 'b-evening',
        title: 'Candlelight Dinner',
        memory_date: '2026-01-10',
        created_at: '2026-01-10T21:00:00Z',
      },
      {
        id: 'a-morning',
        title: 'Anniversary Morning Coffee',
        memory_date: '2026-01-10',
        created_at: '2026-01-10T09:00:00Z',
      },
    ];

    const sorted = sortMemoriesChronologically(sameDay);
    expect(sorted.map((m) => m.id)).toEqual(['a-morning', 'b-evening']);
  });

  it('groups memories chronologically by year and month', () => {
    const memories = [
      { id: '3', memory_date: '2026-02-14', title: 'Valentines' },
      { id: '1', memory_date: '2025-01-10', title: 'Day One' },
      { id: '2', memory_date: '2025-01-25', title: 'First Movie' },
    ];

    const grouped = groupMemoriesByYearAndMonth(memories);
    expect(grouped).toHaveLength(2);
    expect(grouped[0].year).toBe(2025);
    expect(grouped[0].months[0].monthName).toBe('January');
    expect(grouped[0].months[0].memories.map((m) => m.id)).toEqual(['1', '2']);
    expect(grouped[1].year).toBe(2026);
    expect(grouped[1].months[0].monthName).toBe('February');
  });

  it('finds On This Day memories from previous years only', () => {
    const memories = [
      { id: 'prev-1', memory_date: '2025-01-10', title: 'First Day' },
      { id: 'prev-2', memory_date: '2026-01-10', title: '1st Anniversary' },
      { id: 'same-yr', memory_date: '2027-01-10', title: '2nd Anniversary' },
      { id: 'other-day', memory_date: '2025-03-15', title: 'Spring Walk' },
    ];

    const ref = new Date(2027, 0, 10, 12, 0, 0);
    const onThisDay = getOnThisDayMemories(memories, ref);
    expect(onThisDay.map((m) => m.id)).toEqual(['prev-1', 'prev-2']);
    expect(onThisDay.map((m) => m.yearsAgo)).toEqual([2, 1]);
  });

  it('calculates exact relationship duration and 2nd anniversary countdown', () => {
    const twoYearDay = new Date(2027, 0, 10, 15, 30, 45);
    const duration = getRelationshipDuration('2025-01-10', twoYearDay);
    expect(duration.years).toBe(2);
    expect(duration.months).toBe(0);
    expect(duration.days).toBe(0);
    expect(duration.hours).toBe(15);

    const beforeDay = new Date(2027, 0, 8, 12, 0, 0);
    const countdown = getCountdownToDate('2027-01-10', beforeDay);
    expect(countdown.isReached).toBe(false);
    expect(countdown.days).toBe(1);
    expect(countdown.hours).toBe(12);

    const onDay = new Date(2027, 0, 10, 0, 5, 0);
    const reached = getCountdownToDate('2027-01-10', onDay);
    expect(reached.isReached).toBe(true);
    expect(reached.isExactDay).toBe(true);
  });
});
