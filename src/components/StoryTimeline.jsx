import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BookHeart, Calendar, Images, MapPin, Quote, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatMemoryDate, groupMemoriesByYearAndMonth } from '../lib/dateUtils';
import { generateRomanticQuote } from '../lib/quoteGenerator';

function ScrapbookPhotoGroup({ photos = [], title = '', onSelectPhoto }) {
  if (!photos.length) return null;

  if (photos.length === 1) {
    const photo = photos[0];
    return (
      <div className="p-3 pb-0">
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelectPhoto?.(photo.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelectPhoto?.(photo.id);
            }
          }}
          className="group/photo relative overflow-hidden rounded-xl border border-rosegold-300/25 bg-obsidian/80 p-1.5 shadow-inner"
        >
          <div className="relative h-60 w-full overflow-hidden rounded-lg bg-velvet">
            <img
              src={photo.thumbUrl || photo.url}
              alt={title}
              loading="lazy"
              onError={(e) => {
                if (photo.url && e.currentTarget.src !== photo.url) {
                  e.currentTarget.src = photo.url;
                }
              }}
              className="h-full w-full object-cover transition-transform duration-700 group-hover/photo:scale-105"
            />
          </div>
        </div>
      </div>
    );
  }

  if (photos.length === 2) {
    return (
      <div className="grid grid-cols-2 gap-2.5 p-3 pb-0">
        {photos.map((photo, idx) => (
          <div
            key={photo.id}
            role="button"
            tabIndex={0}
            onClick={() => onSelectPhoto?.(photo.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectPhoto?.(photo.id);
              }
            }}
            className="group/photo overflow-hidden rounded-xl border border-rosegold-300/25 bg-obsidian/80 p-1.5"
          >
            <div className="h-44 w-full overflow-hidden rounded-lg bg-velvet">
              <img
                src={photo.thumbUrl || photo.url}
                alt={`${title} (${idx + 1})`}
                loading="lazy"
                onError={(e) => {
                  if (photo.url && e.currentTarget.src !== photo.url) {
                    e.currentTarget.src = photo.url;
                  }
                }}
                className="h-full w-full object-cover transition-transform duration-700 group-hover/photo:scale-105"
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const cover = photos[0];
  const rest = photos.slice(1, 4);
  const extraCount = photos.length - 4;

  return (
    <div className="space-y-2.5 p-3 pb-0">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectPhoto?.(cover.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectPhoto?.(cover.id);
          }
        }}
        className="group/photo relative overflow-hidden rounded-xl border border-rosegold-300/25 bg-obsidian/80 p-1.5"
      >
        <div className="relative h-52 w-full overflow-hidden rounded-lg bg-velvet">
          <img
            src={cover.thumbUrl || cover.url}
            alt={title}
            loading="lazy"
            onError={(e) => {
              if (cover.url && e.currentTarget.src !== cover.url) {
                e.currentTarget.src = cover.url;
              }
            }}
            className="h-full w-full object-cover transition-transform duration-700 group-hover/photo:scale-105"
          />
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full border border-cream-100/20 bg-obsidian/80 px-2.5 py-1 text-[11px] text-cream-100 backdrop-blur-md">
            <Images className="h-3 w-3 text-rosegold-300" />
            {photos.length} photos
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {rest.map((photo, idx) => {
          const isLastWithMore = idx === rest.length - 1 && extraCount > 0;
          return (
            <div
              key={photo.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectPhoto?.(photo.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectPhoto?.(photo.id);
                }
              }}
              className="group/photo relative overflow-hidden rounded-lg border border-rosegold-300/20 bg-obsidian/80 p-1"
            >
              <div className="relative h-20 w-full overflow-hidden rounded bg-velvet">
                <img
                  src={photo.thumbUrl || photo.url}
                  alt={`${title} (${idx + 2})`}
                  loading="lazy"
                  onError={(e) => {
                    if (photo.url && e.currentTarget.src !== photo.url) {
                      e.currentTarget.src = photo.url;
                    }
                  }}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover/photo:scale-105"
                />
                {isLastWithMore && (
                  <div className="absolute inset-0 flex items-center justify-center bg-obsidian/70 font-serif text-base font-semibold text-blush-100">
                    +{extraCount}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
          Chronological Romantic Scrapbook
        </span>
        <h2 className="mt-2 font-script text-5xl text-rose-gradient sm:text-6xl">
          Our Story...
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-cream-200/75">
          Every cherished chapter arranged chronologically from our earliest
          memory to our newest page.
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

                    <div className="relative space-y-10 pl-7 md:pl-0">
                      {/* Mobile-first left spine -> centered alternating spine on md+ */}
                      <div
                        aria-hidden="true"
                        className="absolute bottom-2 left-2.5 top-2 w-px bg-gradient-to-b from-rosegold-400/65 via-burgundy-700/65 to-rosegold-400/15 md:left-1/2 md:-translate-x-px"
                      />

                      {monthGroup.memories.map((memory, idx) => {
                        const isLeft = idx % 2 === 0;
                        const photos = memory.memory_photos || [];
                        const displayQuote =
                          (memory.romantic_quote || '').trim() ||
                          generateRomanticQuote({
                            memory_date: memory.memory_date,
                            location: memory.location,
                            caption: memory.caption,
                            title: memory.title,
                          });

                        return (
                          <motion.article
                            key={memory.id}
                            initial={{ opacity: 0, y: 22 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{ duration: 0.55 }}
                            className={`relative flex flex-col md:flex-row ${
                              isLeft ? 'md:justify-start' : 'md:justify-end'
                            }`}
                          >
                            {/* Glowing timeline node */}
                            <span
                              aria-hidden="true"
                              className="absolute -left-[1.45rem] top-8 z-10 flex h-4 w-4 items-center justify-center rounded-full border border-blush-200/75 bg-burgundy-800 shadow-[0_0_16px_rgba(244,194,204,0.75)] md:left-1/2 md:-translate-x-1/2"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-cream-50" />
                            </span>

                            <div
                              className={`w-full md:w-[46.5%] ${
                                isLeft ? 'md:pr-2' : 'md:pl-2'
                              }`}
                            >
                              <div className="glass-romance group overflow-hidden rounded-3xl border border-rosegold-400/25 transition-all duration-300 hover:-translate-y-1 hover:border-rosegold-300/45 hover:shadow-glow">
                                {/* Grouped photographs belonging to this memory */}
                                <ScrapbookPhotoGroup
                                  photos={photos}
                                  title={memory.title}
                                  onSelectPhoto={(photoId) =>
                                    onSelectMemory?.(memory, photoId)
                                  }
                                />

                                <div
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => onSelectMemory?.(memory)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      onSelectMemory?.(memory);
                                    }
                                  }}
                                  className="cursor-pointer p-5 sm:p-6"
                                >
                                  {/* Date & Location */}
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-300">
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

                                  {memory.location && (
                                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-blush-200/90">
                                      <MapPin className="h-3.5 w-3.5 shrink-0 text-rosegold-300" />
                                      <span>{memory.location}</span>
                                    </p>
                                  )}

                                  {/* Romantic Quote below Date & Location */}
                                  {displayQuote && (
                                    <blockquote className="mt-3.5 rounded-r-xl border-l-2 border-rosegold-400/55 bg-burgundy-950/35 py-2 pl-3.5 pr-3">
                                      <p className="flex items-start gap-2 font-serif text-base italic leading-relaxed text-blush-100/95 sm:text-lg">
                                        <Quote className="mt-1 h-3.5 w-3.5 shrink-0 text-rosegold-300/75" />
                                        <span>{displayQuote}</span>
                                      </p>
                                    </blockquote>
                                  )}

                                  <h3 className="mt-4 font-serif text-2xl font-semibold text-cream-50 transition-colors group-hover:text-blush-200">
                                    {memory.title}
                                  </h3>

                                  {memory.caption && (
                                    <p className="mt-1.5 text-xs font-medium tracking-wide text-rosegold-200/90">
                                      {memory.caption}
                                    </p>
                                  )}

                                  {memory.description && (
                                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-cream-200/75">
                                      {memory.description}
                                    </p>
                                  )}
                                </div>
                              </div>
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
