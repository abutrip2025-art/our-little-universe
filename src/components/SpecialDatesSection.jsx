import { motion } from 'framer-motion';
import { CalendarHeart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatMemoryDate, getDaysDifferenceLabel } from '../lib/dateUtils';

export default function SpecialDatesSection({ specialDates = [] }) {
  const { isAuthenticated } = useAuth();
  return (
    <section id="milestones" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="mb-12 text-center">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-rosegold-300">
          <CalendarHeart className="h-4 w-4" />
          Constellation Markers
        </span>
        <h2 className="mt-2 font-serif text-4xl font-semibold text-rose-gradient sm:text-5xl">
          Our Special Dates
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-cream-200/75">
          The milestones etched into our calendar—past celebrations and future
          anniversaries we are counting down to.
        </p>
      </div>

      {specialDates.length === 0 ? (
        <div className="glass-romance mx-auto max-w-xl rounded-3xl p-8 text-center">
          <Sparkles className="mx-auto h-7 w-7 text-rosegold-300" />
          <p className="mt-3 font-serif text-2xl text-cream-100">
            No Milestones Saved Yet
          </p>
          <p className="mt-2 text-sm text-cream-200/70">
            {isAuthenticated
              ? 'Add your first met date, first trip, and 2nd anniversary inside Memory Studio.'
              : 'Our relationship milestones and anniversary dates will appear here soon.'}
          </p>
          {isAuthenticated && (
            <Link to="/studio?tab=dates" className="btn-ghost-romance mt-5">
              Add Special Dates
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {specialDates.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="glass-burgundy flex flex-col justify-between rounded-2xl p-6 transition-transform duration-300 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium uppercase tracking-[0.2em] text-rosegold-300">
                    {formatMemoryDate(item.event_date)}
                  </span>
                  <span className="rounded-full border border-blush-300/25 bg-obsidian/60 px-3 py-1 text-[11px] font-medium text-blush-200">
                    {getDaysDifferenceLabel(item.event_date)}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-cream-50">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-2 text-sm leading-relaxed text-cream-200/75">
                    {item.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
