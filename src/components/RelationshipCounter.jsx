import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Infinity as InfinityIcon } from 'lucide-react';
import { COUPLE_CONFIG } from '../lib/coupleConfig';
import { formatMemoryDate, getRelationshipDuration } from '../lib/dateUtils';

export default function RelationshipCounter({
  startDate = COUPLE_CONFIG.relationshipStartDate,
}) {
  const [duration, setDuration] = useState(() =>
    getRelationshipDuration(startDate, new Date())
  );

  useEffect(() => {
    setDuration(getRelationshipDuration(startDate, new Date()));
    const timer = setInterval(() => {
      setDuration(getRelationshipDuration(startDate, new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, [startDate]);

  const units = [
    { label: 'Years', value: duration.years },
    { label: 'Months', value: duration.months },
    { label: 'Days', value: duration.days },
    { label: 'Hours', value: String(duration.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(duration.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(duration.seconds).padStart(2, '0') },
  ];

  return (
    <section id="counter" className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7 }}
        className="glass-burgundy rounded-3xl p-6 sm:p-10"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-2 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-rosegold-300">
            <InfinityIcon className="h-4 w-4" />
            Every Second Since {formatMemoryDate(startDate)}
          </span>
          <h2 className="font-serif text-3xl font-semibold text-cream-50 sm:text-4xl">
            Time Inside Our Little Universe
          </h2>
          <p className="mt-2 text-sm text-cream-200/70">
            {duration.totalDays.toLocaleString()} sunrises shared together and counting
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {units.map((unit) => (
            <div
              key={unit.label}
              className="flex flex-col items-center justify-center rounded-2xl border border-rosegold-400/20 bg-obsidian/65 px-4 py-5 shadow-inner"
            >
              <span className="font-serif text-3xl font-semibold text-rose-gradient sm:text-4xl">
                {unit.value}
              </span>
              <span className="mt-1.5 text-[11px] uppercase tracking-[0.22em] text-rosegold-300/80">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
