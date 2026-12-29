import { motion } from 'framer-motion';
import { ArrowDown, CalendarHeart, Camera, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { COUPLE_CONFIG } from '../lib/coupleConfig';

export default function WelcomeHero({ memoryCount = 0 }) {
  const { isAuthenticated } = useAuth();
  return (
    <section
      id="welcome"
      className="relative flex min-h-[88vh] items-center justify-center overflow-hidden px-4 py-20 sm:px-6"
    >
      {/* Orbital rose-gold rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
          className="h-[30rem] w-[30rem] rounded-full border border-rosegold-400/10 sm:h-[42rem] sm:w-[42rem]"
        />
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 65, repeat: Infinity, ease: 'linear' }}
          className="absolute h-[22rem] w-[22rem] rounded-full border border-blush-300/10 sm:h-[30rem] sm:w-[30rem]"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: 'easeOut' }}
        className="relative z-10 mx-auto max-w-3xl text-center"
      >
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-rosegold-400/30 bg-burgundy-950/75 px-4 py-1.5 text-xs uppercase tracking-[0.24em] text-blush-200 shadow-glow">
          <CalendarHeart className="h-3.5 w-3.5 text-rosegold-300" />
          <span>{COUPLE_CONFIG.anniversaryHeadline}</span>
        </div>

        <p className="font-script text-3xl text-rosegold-300 sm:text-4xl">
          Celebrating Two Years of Love
        </p>

        <h1 className="mt-2 font-serif text-5xl font-semibold tracking-tight text-rose-gradient sm:text-7xl">
          {COUPLE_CONFIG.title}
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-cream-200/80 sm:text-lg">
          {COUPLE_CONFIG.subtitle} Every cherished photograph, hand-dated memory,
          and quiet chapter arranged automatically into our eternal love story.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a href="#story" className="btn-romance">
            <Heart className="h-4 w-4 fill-blush-200 text-blush-200" />
            Explore Our Story
          </a>
          {isAuthenticated ? (
            <Link to="/studio" className="btn-ghost-romance">
              <Sparkles className="h-4 w-4 text-rosegold-300" />
              Add a Memory ({memoryCount})
            </Link>
          ) : (
            <a href="#gallery" className="btn-ghost-romance">
              <Camera className="h-4 w-4 text-rosegold-300" />
              View Our Memories ({memoryCount})
            </a>
          )}
        </div>

        <motion.a
          href="#counter"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-14 inline-flex flex-col items-center gap-1.5 text-xs uppercase tracking-[0.24em] text-rosegold-300/75 hover:text-blush-200"
        >
          <span>Scroll our timeline</span>
          <ArrowDown className="h-4 w-4" />
        </motion.a>
      </motion.div>
    </section>
  );
}
