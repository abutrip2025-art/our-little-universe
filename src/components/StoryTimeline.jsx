import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BookHeart, Calendar, Images, MapPin, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatMemoryDate, groupMemoriesByYearAndMonth } from '../lib/dateUtils';

export default function StoryTimeline({ memories = [], onSelectMemory }) {
  const { isAuthenticated } = useAuth();
  const groupedYears = useMemo(
    () => groupMemoriesByYearAndMonth(memories),
    [memories]
  );

  return (
    <section id="story" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-14 text-center">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-rosegold-300">
          <BookHeart className="h-4 w-4" />
          Chronological Love Story
        </span>
        <h2 className="mt-2 font-serif text-4xl font-semibold text-rose-gradient sm:text-5xl">
          Our Story, Chapter by Chapter
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-cream-200/75">
          Automatically arranged from our earliest moment to our latest adventure
          using each memory&apos;s true calendar date.
        </p>
      </div>

      {groupedYears.length === 0 ? (
        <div className="glass-romance mx-auto max-w-xl rounded-3xl p-10 text-center">
          <Sparkles className="mx-auto h-9 w-9 text-rosegold-300" />
          <h3 className="mt-4 font-serif text-2xl text-cream-100">
            Your Timeline Awaits Its First Memory
          </h3>
          <p className="mt-2 text-sm text-cream-200/70">
            {isAuthenticated
              ? 'Open the Memory Studio to upload photographs, pick their real dates, and watch your chronological love story come alive automatically.'
              : 'Our cherished chapters and photographs will appear here chronologically as soon as they are published.'}
          </p>
          {isAuthenticated && (
            <Link to="/studio" className="btn-romance mt-6">
              Open Memory Studio
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-16">
          {groupedYears.map((yearGroup) => (
            <div key={yearGroup.year} className="relative">
              {/* Year Anchor Header */}
              <div className="sticky top-20 z-20 mb-8 flex items-center justify-center">
                <div className="inline-flex items-center gap-3 rounded-full border border-rosegold-400/35 bg-burgundy-950/95 px-6 py-2 shadow-burgundy backdrop-blur-md">
                  <span className="font-serif text-2xl font-semibold text-rose-gradient">
                    {yearGroup.year}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-rosegold-400" />
                  <span className="text-xs uppercase tracking-[0.2em] text-blush-200/80">
                    {yearGroup.totalCount}{' '}
                    {yearGroup.totalCount === 1 ? 'Memory' : 'Memories'}
                  </span>
                </div>
              </div>

              <div className="space-y-12">
                {yearGroup.months.map((monthGroup) => (
                  <div key={monthGroup.key}>
                    <div className="mb-6 flex items-center gap-4">
                      <span className="font-serif text-2xl italic text-rosegold-200">
                        {monthGroup.monthName}
                      </span>
                      <div className="h-px flex-1 bg-gradient-to-r from-rosegold-400/40 via-burgundy-700/40 to-transparent" />
                    </div>

                    <div className="relative space-y-8 pl-6 sm:pl-0">
                      {/* Central / Left Spine */}
                      <div
                        aria-hidden="true"
                        className="absolute bottom-2 left-2 top-2 w-px bg-gradient-to-b from-rosegold-400/60 via-burgundy-700/60 to-rosegold-400/15 sm:left-1/2 sm:-translate-x-px"
                      />

                      {monthGroup.memories.map((memory, idx) => {
                        const isLeft = idx % 2 === 0;
                        const photos = memory.memory_photos || [];
                        const cover = photos[0];

                        return (
                          <motion.article
                            key={memory.id}
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{ duration: 0.55 }}
                            className={`relative flex flex-col sm:flex-row ${
                              isLeft ? 'sm:justify-start' : 'sm:justify-end'
                            }`}
                          >
                            {/* Glowing timeline node */}
                            <span
                              aria-hidden="true"
                              className="absolute -left-[1.22rem] top-7 z-10 flex h-4 w-4 items-center justify-center rounded-full border border-blush-200/70 bg-burgundy-800 shadow-[0_0_16px_rgba(244,194,204,0.75)] sm:left-1/2 sm:-translate-x-1/2"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-cream-50" />
                            </span>

                            <div
                              className={`w-full sm:w-[46%] ${
                                isLeft ? 'sm:pr-2' : 'sm:pl-2'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => onSelectMemory?.(memory)}
                                className="glass-romance group w-full overflow-hidden rounded-2xl text-left transition-all duration-300 hover:-translate-y-1 hover:border-rosegold-300/45 hover:shadow-glow"
                              >
                                {cover?.thumbUrl && (
                                  <div className="relative h-56 w-full overflow-hidden bg-velvet">
                                    <img
                                      src={cover.thumbUrl}
                                      alt={memory.title}
                                      loading="lazy"
                                      onError={(e) => {
                                        if (cover.url && e.currentTarget.src !== cover.url) {
                                          e.currentTarget.src = cover.url;
                                        }
                                      }}
                                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                                    {photos.length > 1 && (
                                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-cream-100/20 bg-obsidian/75 px-3 py-1 text-xs text-cream-100 backdrop-blur-md">
                                        <Images className="h-3.5 w-3.5 text-rosegold-300" />
                                        {photos.length} photos
                                      </span>
                                    )}
                                  </div>
                                )}

                                <div className="p-5 sm:p-6">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-rosegold-300">
                                      <Calendar className="h-3.5 w-3.5" />
                                      {formatMemoryDate(memory.memory_date)}
                                    </span>
                                    <div className="flex items-center gap-2">
                                      <span className="rounded-full border border-rosegold-400/25 bg-burgundy-900/60 px-2.5 py-0.5 text-[11px] text-blush-200">
                                        {memory.category}
                                      </span>
                                      {memory.is_favourite && (
                                        <Star className="h-4 w-4 fill-rosegold-300 text-rosegold-300" />
                                      )}
                                    </div>
                                  </div>

                                  <h3 className="mt-3 font-serif text-2xl font-semibold text-cream-50 transition-colors group-hover:text-blush-200">
                                    {memory.title}
                                  </h3>

                                  {memory.description && (
                                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-cream-200/75">
                                      {memory.description}
                                    </p>
                                  )}

                                  {memory.location && (
                                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-rosegold-300/80">
                                      <MapPin className="h-3.5 w-3.5" />
                                      {memory.location}
                                    </p>
                                  )}
                                </div>
                              </button>
                            </div>
                          </motion.article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
