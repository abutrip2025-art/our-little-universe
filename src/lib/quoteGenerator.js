import { parseIsoDate } from './dateUtils';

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

const SEASON_PHRASES = {
  1: 'the quiet beginning of January',
  2: 'the gentle hush of February',
  3: 'the soft turning of March',
  4: 'the bright breath of April',
  5: 'the warm promise of May',
  6: 'the golden length of June',
  7: 'the unhurried glow of July',
  8: 'the lingering warmth of August',
  9: 'the amber stillness of September',
  10: 'the crisp calm of October',
  11: 'the tender twilight of November',
  12: 'the quiet wonder of December',
};

function hashSeed(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function cleanPlace(raw = '') {
  return raw.trim().replace(/[.!,;:]+$/, '');
}

function detectMood(text = '') {
  const lower = text.toLowerCase();
  if (/(star|moon|night|midnight|sky|evening|twilight)/.test(lower)) return 'night';
  if (/(sunset|sunrise|golden|morning|dawn|light|sun)/.test(lower)) return 'light';
  if (/(laugh|smile|happy|joy|funny|giggle|grin)/.test(lower)) return 'joy';
  if (/(quiet|peace|calm|still|cozy|home|warm|coffee|tea)/.test(lower)) return 'quiet';
  if (/(trip|travel|road|drive|sea|beach|ocean|hill|mountain|train|flight)/.test(lower)) {
    return 'journey';
  }
  if (/(anniversary|celebrat|birthday|forever|milestone|always)/.test(lower)) {
    return 'milestone';
  }
  return 'timeless';
}

const LOCATION_POOLS = {
  night: [
    ({ place, month }) =>
      `Under ${month}'s evening sky in ${place}, even silence felt like a love letter.`,
    ({ place, year }) =>
      `Long after the lights dimmed in ${place} in ${year}, the warmth of that moment stayed.`,
    ({ place }) =>
      `In ${place}, the night asked for nothing more than the two of us side by side.`,
  ],
  light: [
    ({ place, month }) =>
      `${place} caught the light of ${month}, and my favorite part of the view was you.`,
    ({ place, season }) =>
      `Through ${season}, ${place} gave us an hour bright enough to keep forever.`,
    ({ place }) =>
      `Every golden second in ${place} felt like time pausing just for us.`,
  ],
  joy: [
    ({ place, month }) =>
      `In ${place} that ${month}, your laugh turned an ordinary moment into a treasure.`,
    ({ place }) =>
      `Of everything waiting in ${place}, nothing shone brighter than your smile.`,
    ({ place, year }) =>
      `${place} in ${year} still feels like pure joy whenever I look back at it.`,
  ],
  quiet: [
    ({ place, season }) =>
      `In the gentle pace of ${season}, ${place} felt less like a stop and more like home.`,
    ({ place }) =>
      `There is a quiet magic in ${place} that only makes sense because you were there.`,
    ({ place, month }) =>
      `Some ${month} hours in ${place} stay soft in the heart for years to come.`,
  ],
  journey: [
    ({ place, year }) =>
      `Every mile toward ${place} in ${year} was worth it just to stand there with you.`,
    ({ place, month }) =>
      `${place} became part of our map in ${month}, and part of my heart forever.`,
    ({ place }) =>
      `Anywhere on earth is my favorite destination when ${place} has you beside me.`,
  ],
  milestone: [
    ({ place, month, year }) =>
      `${month} ${year} in ${place} marked one more chapter I never want to outgrow.`,
    ({ place }) =>
      `In ${place}, time reminded us how quietly and deeply our story keeps growing.`,
    ({ place, season }) =>
      `Through ${season}, ${place} held a moment worth celebrating for a lifetime.`,
  ],
  timeless: [
    ({ place, month }) =>
      `In ${place} that ${month}, an ordinary page turned into one of my favorite memories.`,
    ({ place, season }) =>
      `Somewhere inside ${season}, ${place} quietly became a piece of our forever.`,
    ({ place, year }) =>
      `Looking back at ${place} in ${year}, I still remember how effortless it felt to be with you.`,
    ({ place }) =>
      `${place} was only the setting; being there with you is what made it unforgettable.`,
    ({ place, month }) =>
      `A corner of ${place} still holds the gentle echo of our ${month} together.`,
    ({ place }) =>
      `Time moved softly in ${place}, leaving us something tender to hold onto.`,
  ],
};

const DATE_ONLY_POOLS = {
  night: [
    ({ month, year }) =>
      `Some ${month} nights in ${year} linger like a quiet song long after they pass.`,
    ({ season }) =>
      `In ${season}, even the stillness between us spoke louder than words.`,
  ],
  light: [
    ({ month, year }) =>
      `That ${month} day in ${year} left a soft kind of light that never quite fades.`,
    ({ season }) =>
      `In ${season}, a single shared glance felt brighter than the whole day.`,
  ],
  joy: [
    ({ month, year }) =>
      `If I could bottle one feeling from ${month} ${year}, it would be how easily we smiled.`,
    ({ season }) =>
      `In ${season}, your happiness became my favorite part of the day.`,
  ],
  quiet: [
    ({ season }) =>
      `During ${season}, an unhurried moment with you felt like everything I ever needed.`,
    ({ month, year }) =>
      `Quiet days in ${month} ${year} are the ones my heart returns to most often.`,
  ],
  journey: [
    ({ month, year }) =>
      `Wherever ${month} ${year} took us, the best part of the road was walking it together.`,
    ({ season }) =>
      `Every step through ${season} felt lighter simply because you were beside me.`,
  ],
  milestone: [
    ({ month, year }) =>
      `${month} ${year} stands softly on our calendar as a reminder of how far we have come.`,
    ({ season }) =>
      `In ${season}, we added another quiet milestone to the story only we share.`,
  ],
  timeless: [
    ({ month, year }) =>
      `Some moments in ${month} ${year} slip gently into memory and stay warm forever.`,
    ({ season }) =>
      `In ${season}, time gave us a small, luminous chapter worth keeping always.`,
    ({ month }) =>
      `Not every ${month} day is ordinary—some become places the heart lives in.`,
    ({ year }) =>
      `A quiet piece of ${year} that still feels tender every time we revisit it.`,
  ],
};

/**
 * Deterministically generate a short, personal romantic quote anchored ONLY to
 * the provided memory_date, location, and optional caption/title without inventing
 * fictional events or unstated relationship details.
 */
export function generateRomanticQuote({
  memory_date = '',
  location = '',
  caption = '',
  title = '',
  variation = 0,
} = {}) {
  const parsed = parseIsoDate(memory_date);
  const month = parsed ? MONTH_NAMES[parsed.month - 1] : 'this day';
  const year = parsed ? String(parsed.year) : 'our story';
  const season = parsed
    ? SEASON_PHRASES[parsed.month]
    : 'this quiet chapter';

  const place = cleanPlace(location);
  const moodSource = `${caption || ''} ${title || ''}`.trim();
  const mood = detectMood(moodSource);

  const seedInput = `${memory_date}|${place}|${caption}|${title}|${variation}`;
  const hash = hashSeed(seedInput);

  if (place) {
    const moodChoices = LOCATION_POOLS[mood] || [];
    const combined = [...moodChoices, ...LOCATION_POOLS.timeless];
    const index = (hash + variation) % combined.length;
    return combined[index]({ place, month, year, season });
  }

  const moodChoices = DATE_ONLY_POOLS[mood] || [];
  const combined = [...moodChoices, ...DATE_ONLY_POOLS.timeless];
  const index = (hash + variation) % combined.length;
  return combined[index]({ month, year, season });
}
