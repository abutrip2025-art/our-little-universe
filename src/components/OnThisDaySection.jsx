import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CalendarClock, MapPin, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatMemoryDate, getOnThisDayMemories } from '../lib/dateUtils';

export default function OnThisDaySection({ memories = [], onSelectMemory }) {
  const { isAuthenticated } = useAuth();
  const today = new Date();
  const matches = useMemo(
    () => getOnThisDayMemories(memories, today),
    [memories, today.getFullYear(), today.getMonth(), today.getDate()]
  );

  const todayFormatted = today.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });

  return (
    <section id="on-this-day" className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7 }}
        className="glass-romance rounded-3xl p-6 sm:p-10"
      >
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-rosegold-300">
              <CalendarClock className="h-4 w-4" />
              On This Day • {todayFormatted}
            </span>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-cream-50 sm:text-4xl">
              Echoes From Previous Years
            </h2>
          </div>
          {isAuthenticated && (
            <Link to="/studio" className="btn-ghost-romance self-start text-xs">
              <Sparkles className="h-3.5 w-3.5 text-rosegold-300" />
              Record Today&apos;s Chapter
            </Link>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-rosegold-400/25 bg-obsidian/50 px-6 py-10 text-center">
            <p className="font-serif text-2xl text-cream-100">
              A blank page waiting for {todayFormatted}
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm text-cream-200/70">
              No saved memories fall on {todayFormatted} in an earlier year yet.
              Whenever you add a memory dated {todayFormatted}, it will shimmer here
              automatically every year to come.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {matches.map((memory) => {
              const coverPhoto = memory.memory_photos?.[0];
              return (
                <button
                  key={memory.id}
                  type="button"
                  onClick={() => onSelectMemory?.(memory)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-rosegold-400/25 bg-velvet/80 text-left transition-all duration-300 hover:-translate-y-1 hover:border-blush-300/45 hover:shadow-glow sm:flex-row"
                >
                  {coverPhoto?.thumbUrl ? (
                    <div className="h-48 w-full shrink-0 overflow-hidden sm:h-auto sm:w-44">
                      <img
                        src={coverPhoto.thumbUrl}
                        alt={memory.title}
                        loading="lazy"
                        onError={(e) => {
                          if (coverPhoto.url && e.currentTarget.src !== coverPhoto.url) {
                            e.currentTarget.src = coverPhoto.url;
                          }
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-36 w-full shrink-0 items-center justify-center bg-burgundy-950/60 sm:h-auto sm:w-36">
                      <Sparkles className="h-7 w-7 text-rosegold-300/60" />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-burgundy-800/80 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-blush-200">
                          {memory.yearsAgo}{' '}
                          {memory.yearsAgo === 1 ? 'Year Ago' : 'Years Ago'}
                        </span>
                        {memory.is_favourite && (
                          <Star className="h-4 w-4 fill-rosegold-300 text-rosegold-300" />
                        )}
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-semibold text-cream-50 group-hover:text-blush-200">
                        {memory.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm text-cream-200/75">
                        {memory.description}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-rosegold-300/80">
                      <span>{formatMemoryDate(memory.memory_date)}</span>
                      {memory.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {memory.location}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </motion.div>
    </section>
  );
}
