import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, MailOpen, RotateCcw } from 'lucide-react';
import { DEFAULT_LOVE_LETTER } from '../lib/coupleConfig';

export default function LoveLetterEnvelope() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section id="love-letter" className="relative z-10 mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="mb-10 text-center">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-rosegold-300">
          <MailOpen className="h-4 w-4" />
          Sealed For 10 January 2027
        </span>
        <h2 className="mt-2 font-serif text-4xl font-semibold text-rose-gradient sm:text-5xl">
          Our Love Letter
        </h2>
        <p className="mt-2 text-sm text-cream-200/75">
          {isOpen
            ? 'Read slowly, keep forever.'
            : 'Tap the wax seal to unseal this anniversary letter.'}
        </p>
      </div>

      <div className="perspective-1200 relative mx-auto max-w-2xl">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.button
              key="closed-envelope"
              type="button"
              onClick={() => setIsOpen(true)}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, y: -12 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.45 }}
              className="group relative mx-auto flex h-72 w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-rosegold-400/35 bg-gradient-to-br from-burgundy-900/90 via-velvet to-obsidian p-8 shadow-burgundy"
            >
              {/* Envelope diagonal fold lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'linear-gradient(152deg, transparent 49.4%, rgba(212,155,140,0.45) 50%, transparent 50.6%), linear-gradient(208deg, transparent 49.4%, rgba(212,155,140,0.45) 50%, transparent 50.6%)',
                }}
              />

              {/* Wax Seal */}
              <motion.div
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 border-rosegold-300/60 bg-gradient-to-br from-burgundy-600 to-burgundy-950 shadow-[0_0_30px_rgba(183,110,121,0.55)]"
              >
                <Heart className="h-8 w-8 fill-blush-200 text-blush-200 transition-transform duration-300 group-hover:scale-110" />
              </motion.div>

              <p className="relative z-10 mt-6 font-script text-3xl text-rosegold-200">
                For My Forever Person
              </p>
              <span className="relative z-10 mt-2 text-xs uppercase tracking-[0.25em] text-blush-200/80">
                Click Wax Seal to Open
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="open-letter"
              initial={{ opacity: 0, y: 36, rotateX: 12 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="relative rounded-3xl border border-rosegold-300/35 bg-gradient-to-b from-cream-50 to-cream-200 p-7 text-burgundy-950 shadow-[0_28px_80px_rgba(0,0,0,0.65)] sm:p-12"
            >
              <div className="mb-6 flex items-center justify-between border-b border-rosegold-500/25 pb-4">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-burgundy-800/75">
                  10 January 2027 • 2nd Anniversary
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-burgundy-800/25 px-3 py-1 text-xs font-medium text-burgundy-800 transition-colors hover:bg-burgundy-800/10"
                >
                  <RotateCcw className="h-3 w-3" />
                  Fold Envelope
                </button>
              </div>

              <p className="font-script text-3xl text-burgundy-800">
                {DEFAULT_LOVE_LETTER.salutation}
              </p>

              <div className="mt-5 space-y-4 font-serif text-xl leading-relaxed text-burgundy-950/90">
                {DEFAULT_LOVE_LETTER.paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="mt-8 border-t border-rosegold-500/25 pt-5">
                <p className="font-serif text-lg italic text-burgundy-900">
                  {DEFAULT_LOVE_LETTER.closing}
                </p>
                <p className="mt-1 font-script text-3xl text-burgundy-700">
                  {DEFAULT_LOVE_LETTER.signature}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
