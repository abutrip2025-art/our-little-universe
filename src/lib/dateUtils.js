const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Parse a YYYY-MM-DD date string strictly in calendar coordinates so local
 * timezone offsets never shift a memory by +/- 1 day.
 */
export function parseIsoDate(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Format YYYY-MM-DD as "10 January 2027".
 */
export function formatMemoryDate(dateStr) {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return dateStr || '';
  return `${parsed.day} ${MONTH_NAMES[parsed.month - 1]} ${parsed.year}`;
}

/**
 * Format YYYY-MM-DD as short badge e.g. "Jan 10, 2027".
 */
export function formatShortDate(dateStr) {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return dateStr || '';
  return `${MONTH_NAMES[parsed.month - 1].slice(0, 3)} ${parsed.day}, ${parsed.year}`;
}

/**
 * Deterministic chronological comparator:
 * 1. memory_date ascending (oldest memory first, newest last)
 * 2. created_at ascending for memories sharing the exact same date
 * 3. id ascending as final tie-breaker
 */
export function compareMemoryChronology(a, b) {
  const dateA = a?.memory_date || '';
  const dateB = b?.memory_date || '';
  if (dateA !== dateB) {
    return dateA < dateB ? -1 : 1;
  }

  const createdA = a?.created_at || '';
  const createdB = b?.created_at || '';
  if (createdA !== createdB) {
    return createdA < createdB ? -1 : 1;
  }

  const idA = String(a?.id || '');
  const idB = String(b?.id || '');
  return idA.localeCompare(idB);
}

/**
 * Sort memories oldest-first and ensure each memory's photos are ordered by display_order.
 */
export function sortMemoriesChronologically(memories = []) {
  return [...memories]
    .sort(compareMemoryChronology)
    .map((memory) => ({
      ...memory,
      memory_photos: [...(memory.memory_photos || [])].sort(
        (p1, p2) => (p1.display_order ?? 0) - (p2.display_order ?? 0)
      ),
    }));
}

/**
 * Group chronologically sorted memories by Year -> Month (oldest first).
 */
export function groupMemoriesByYearAndMonth(memories = []) {
  const sorted = sortMemoriesChronologically(memories);
  const yearMap = new Map();

  for (const memory of sorted) {
    const parsed = parseIsoDate(memory.memory_date);
    const year = parsed ? parsed.year : 0;
    const month = parsed ? parsed.month : 0;

    if (!yearMap.has(year)) {
      yearMap.set(year, new Map());
    }
    const monthMap = yearMap.get(year);
    if (!monthMap.has(month)) {
      monthMap.set(month, []);
    }
    monthMap.get(month).push(memory);
  }

  const years = [...yearMap.keys()].sort((a, b) => a - b);
  return years.map((year) => {
    const monthMap = yearMap.get(year);
    const months = [...monthMap.keys()]
      .sort((a, b) => a - b)
      .map((monthNumber) => ({
        monthNumber,
        monthName: monthNumber >= 1 ? MONTH_NAMES[monthNumber - 1] : 'Undated',
        key: `${year}-${String(monthNumber).padStart(2, '0')}`,
        memories: monthMap.get(monthNumber),
      }));

    return {
      year,
      months,
      totalCount: months.reduce((sum, m) => sum + m.memories.length, 0),
    };
  });
}

/**
 * Find memories whose manual memory_date falls on the same calendar month & day
 * in any previous year relative to referenceDate.
 */
export function getOnThisDayMemories(memories = [], referenceDate = new Date()) {
  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  return sortMemoriesChronologically(memories)
    .filter((memory) => {
      const parsed = parseIsoDate(memory.memory_date);
      if (!parsed) return false;
      return parsed.month === refMonth && parsed.day === refDay && parsed.year < refYear;
    })
    .map((memory) => {
      const parsed = parseIsoDate(memory.memory_date);
      return {
        ...memory,
        yearsAgo: refYear - parsed.year,
      };
    });
}

/**
 * Calculate live relationship duration breakdown from a YYYY-MM-DD start date.
 */
export function getRelationshipDuration(startIsoDate, now = new Date()) {
  const parsed = parseIsoDate(startIsoDate);
  if (!parsed) {
    return {
      isFuture: false,
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
    };
  }

  const start = new Date(
    parsed.year,
    parsed.month - 1,
    parsed.day,
    0,
    0,
    0,
    0
  );

  if (now.getTime() < start.getTime()) {
    return {
      isFuture: true,
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalDays: 0,
    };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      0
    ).getDate();
    days += prevMonthLastDay;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.floor(
    (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    isFuture: false,
    years,
    months,
    days,
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    totalDays,
  };
}

/**
 * Countdown or celebration state relative to a target YYYY-MM-DD date.
 */
export function getCountdownToDate(targetIsoDate, now = new Date()) {
  const parsed = parseIsoDate(targetIsoDate);
  if (!parsed) {
    return {
      isReached: false,
      isExactDay: false,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const isExactDay =
    now.getFullYear() === parsed.year &&
    now.getMonth() + 1 === parsed.month &&
    now.getDate() === parsed.day;

  const target = new Date(
    parsed.year,
    parsed.month - 1,
    parsed.day,
    0,
    0,
    0,
    0
  );

  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) {
    return {
      isReached: true,
      isExactDay,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    isReached: false,
    isExactDay,
    days,
    hours,
    minutes,
    seconds,
  };
}

/**
 * Human-readable relative day badge for Special Dates.
 */
export function getDaysDifferenceLabel(eventIsoDate, now = new Date()) {
  const parsed = parseIsoDate(eventIsoDate);
  if (!parsed) return '';

  const todayMidnight = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const eventMidnight = Date.UTC(parsed.year, parsed.month - 1, parsed.day);
  const diffDays = Math.round((eventMidnight - todayMidnight) / 86400000);

  if (diffDays === 0) return 'Today ✨';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1) return `In ${diffDays} days`;
  return `${Math.abs(diffDays)} days ago`;
}
