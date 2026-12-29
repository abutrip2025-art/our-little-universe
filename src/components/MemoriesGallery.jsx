import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Search, Star } from 'lucide-react';
import { MEMORY_CATEGORIES } from '../lib/coupleConfig';
import { formatShortDate, parseIsoDate } from '../lib/dateUtils';

export default function MemoriesGallery({ memories = [], onSelectMemory }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [query, setQuery] = useState('');

  const availableYears = useMemo(() => {
    const years = new Set();
    for (const m of memories) {
      const parsed = parseIsoDate(m.memory_date);
      if (parsed?.year) years.add(String(parsed.year));
    }
    return [...years].sort();
  }, [memories]);

  const filteredPhotos = useMemo(() => {
    const lowerQ = query.trim().toLowerCase();
    const items = [];

    for (const memory of memories) {
      if (selectedCategory !== 'All' && memory.category !== selectedCategory) continue;
      if (favouritesOnly && !memory.is_favourite) continue;
      const parsed = parseIsoDate(memory.memory_date);
      if (selectedYear !== 'All' && String(parsed?.year || '') !== selectedYear) {
        continue;
      }

      if (lowerQ) {
        const matchesText =
          memory.title?.toLowerCase().includes(lowerQ) ||
          memory.caption?.toLowerCase().includes(lowerQ) ||
          memory.romantic_quote?.toLowerCase().includes(lowerQ) ||
          memory.description?.toLowerCase().includes(lowerQ) ||
          memory.location?.toLowerCase().includes(lowerQ);
        if (!matchesText) continue;
      }

      for (const photo of memory.memory_photos || []) {
        if (photo.thumbUrl || photo.url) {
          items.push({
            photo,
            memory,
          });
        }
      }
    }

    return items;
  }, [memories, selectedCategory, selectedYear, favouritesOnly, query]);

  return (
    <section id="gallery" className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-rosegold-300">
          <Camera className="h-4 w-4" />
          Curated Visual Archive
        </span>
        <h2 className="mt-2 font-serif text-4xl font-semibold text-rose-gradient sm:text-5xl">
          Our Memories Gallery
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-cream-200/75">
          Every cherished frame captured across our journey, organized by year,
          category, and favourite moments.
        </p>
      </div>

      {/* Filter Controls */}
      <div className="glass-romance mb-8 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rosegold-300/65" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search memories by title, story, or place..."
              className="input-romance pl-10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="input-romance w-auto py-2.5 text-xs"
            >
              <option value="All">All Years</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFavouritesOnly((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-all ${
                favouritesOnly
                  ? 'border-rosegold-300 bg-burgundy-800/80 text-blush-100 shadow-glow'
                  : 'border-rosegold-400/20 bg-obsidian/70 text-cream-200/80 hover:border-rosegold-400/45'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 ${
                  favouritesOnly ? 'fill-rosegold-300 text-rosegold-300' : ''
                }`}
              />
              Favourites Only
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {['All', ...MEMORY_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-burgundy-700 text-cream-50 shadow-glow'
                  : 'border border-rosegold-400/20 bg-obsidian/50 text-cream-200/75 hover:border-rosegold-400/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredPhotos.length === 0 ? (
        <div className="glass-romance rounded-2xl p-12 text-center text-sm text-cream-200/70">
          No photographs match the selected filters yet.
        </div>
      ) : (
        <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
          {filteredPhotos.map(({ photo, memory }) => (
            <motion.button
              key={photo.id}
              type="button"
              initial={{ opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              onClick={() => onSelectMemory?.(memory, photo.id)}
              className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl border border-rosegold-400/20 bg-velvet text-left shadow-lg transition-all duration-300 hover:border-blush-300/45 hover:shadow-glow"
            >
              <img
                src={photo.thumbUrl || photo.url}
                alt={memory.title}
                loading="lazy"
                onError={(e) => {
                  if (photo.url && e.currentTarget.src !== photo.url) {
                    e.currentTarget.src = photo.url;
                  }
                }}
                className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-obsidian/90 via-obsidian/25 to-transparent p-4 opacity-90 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                <span className="text-[11px] uppercase tracking-[0.2em] text-rosegold-300">
                  {formatShortDate(memory.memory_date)}
                </span>
                <h3 className="mt-0.5 font-serif text-xl font-semibold text-cream-50">
                  {memory.title}
                </h3>
                {memory.location && (
                  <p className="text-xs text-blush-200/80">{memory.location}</p>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </section>
  );
}
