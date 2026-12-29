import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, PartyPopper, Sparkles } from 'lucide-react';
import { COUPLE_CONFIG } from '../lib/coupleConfig';
import { getCountdownToDate } from '../lib/dateUtils';

const SPARK_PARTICLES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  angle: (idx * 360) / 24,
  distance: 90 + (idx % 4) * 45,
}));

export default function AnniversaryCelebration({
  anniversaryDate = COUPLE_CONFIG.anniversaryDate,
}) {
  const [countdown, setCountdown] = useState(() =>
    getCountdownToDate(anniversaryDate, new Date())
  );
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    setCountdown(getCountdownToDate(anniversaryDate, new Date()));
    const timer = setInterval(() => {
      setCountdown(getCountdownToDate(anniversaryDate, new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, [anniversaryDate]);

  return (
    <section id="celebration" className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="glass-burgundy relative overflow-hidden rounded-3xl p-8 text-center sm:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-blush-300/15 blur-[90px]"
        />

        <span className="inline-flex items-center gap-2 rounded-full border border-rosegold-300/35 bg-obsidian/65 px-4 py-1.5 text-xs uppercase tracking-[0.24em] text-blush-200">
          <PartyPopper className="h-3.5 w-3.5 text-rosegold-300" />
          10 January 2027 • 2nd Anniversary
        </span>

        <h2 className="mt-5 font-serif text-4xl font-semibold text-rose-gradient sm:text-6xl">
          {countdown.isReached
            ? 'Happy 2nd Anniversary, My Love ❤️'
            : 'Counting Down to Two Years'}
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-cream-200/80 sm:text-base">
          {countdown.isReached
            ? 'Two unforgettable years together—and every memory in this private universe is proof of how brightly we shine together.'
            : 'On 10 January 2027, we celebrate two whole years of building our little universe—one memory, one laugh, and one quiet promise at a time.'}
        </p>

        {!countdown.isReached && (
          <div className="mx-auto mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: 'Days', value: countdown.days },
              { label: 'Hours', value: String(countdown.hours).padStart(2, '0') },
              { label: 'Minutes', value: String(countdown.minutes).padStart(2, '0') },
              { label: 'Seconds', value: String(countdown.seconds).padStart(2, '0') },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-rosegold-400/25 bg-obsidian/70 px-4 py-5"
              >
                <span className="block font-serif text-4xl font-semibold text-rose-gradient">
                  {item.value}
                </span>
                <span className="mt-1 block text-[11px] uppercase tracking-[0.22em] text-rosegold-300">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="relative mt-9 inline-flex items-center justify-center">
          <button
            type="button"
            onClick={() => setBurstKey((k) => k + 1)}
            className="btn-romance relative z-10"
          >
            <Sparkles className="h-4 w-4" />
            Toast Our 2nd Anniversary
          </button>

          <AnimatePresence>
            {burstKey > 0 && (
              <div
                key={burstKey}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
              >
                {SPARK_PARTICLES.map((p) => {
                  const rad = (p.angle * Math.PI) / 180;
                  const x = Math.cos(rad) * p.distance;
                  const y = Math.sin(rad) * p.distance;
                  return (
                    <motion.span
                      key={p.id}
                      initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                      animate={{ x, y, scale: 1.15, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.1, ease: 'easeOut' }}
                      className="absolute text-blush-300"
                    >
                      <Heart className="h-3.5 w-3.5 fill-blush-300" />
                    </motion.span>
                  );
                })}
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
