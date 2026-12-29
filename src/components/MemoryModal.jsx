import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pencil,
  Quote,
  Star,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { formatMemoryDate } from '../lib/dateUtils';
import { generateRomanticQuote } from '../lib/quoteGenerator';

export default function MemoryModal({ memory, initialPhotoId = null, onClose }) {
  const { isAuthenticated } = useAuth();
  const photos = memory?.memory_photos || [];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!memory) return;
    if (initialPhotoId) {
      const idx = photos.findIndex((p) => p.id === initialPhotoId);
      setActiveIndex(idx >= 0 ? idx : 0);
    } else {
      setActiveIndex(0);
    }
  }, [memory?.id, initialPhotoId]);

  useEffect(() => {
    if (!memory) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
      if (e.key === 'ArrowRight' && photos.length > 1) {
        setActiveIndex((prev) => (prev + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [memory, photos.length, onClose]);

  if (!memory) return null;

  const activePhoto = photos[activeIndex] || null;
  const displayQuote =
    (memory.romantic_quote || '').trim() ||
    generateRomanticQuote({
      memory_date: memory.memory_date,
      location: memory.location,
      caption: memory.caption,
      title: memory.title,
    });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-romance relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl lg:flex-row"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close memory details"
            className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-rosegold-400/30 bg-obsidian/80 text-cream-100 hover:border-blush-300"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Left: High-res Photo Carousel */}
          {photos.length > 0 && (
            <div className="relative flex flex-col justify-between bg-obsidian/95 lg:w-[58%]">
              <div className="relative flex h-72 items-center justify-center overflow-hidden sm:h-96 lg:h-[520px]">
                <img
                  src={activePhoto?.url || activePhoto?.thumbUrl}
                  alt={memory.title}
                  className="max-h-full w-full object-contain"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (prev) => (prev - 1 + photos.length) % photos.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-obsidian/75 text-cream-100 backdrop-blur-md hover:bg-burgundy-800"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((prev) => (prev + 1) % photos.length)
                      }
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-obsidian/75 text-cream-100 backdrop-blur-md hover:bg-burgundy-800"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-t border-rosegold-400/15 bg-velvet/90 p-3">
                  {photos.map((photo, idx) => (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        idx === activeIndex
                          ? 'border-blush-300 shadow-glow'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.thumbUrl || photo.url}
                        alt=""
                        onError={(e) => {
                          if (photo.url && e.currentTarget.src !== photo.url) {
                            e.currentTarget.src = photo.url;
                          }
                        }}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Right: Story Details */}
          <div
            className={`flex flex-1 flex-col justify-between overflow-y-auto p-6 sm:p-8 ${
              photos.length === 0 ? 'w-full' : ''
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 pr-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-burgundy-900/80 px-3 py-1 text-xs font-medium text-blush-200">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatMemoryDate(memory.memory_date)}
                </span>
                <span className="rounded-full border border-rosegold-400/25 px-3 py-1 text-xs text-rosegold-200">
                  {memory.category}
                </span>
                {memory.is_favourite && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rosegold-500/20 px-2.5 py-1 text-xs text-rosegold-200">
                    <Star className="h-3.5 w-3.5 fill-rosegold-300 text-rosegold-300" />
                    Favourite
                  </span>
                )}
              </div>

              <h3 className="mt-4 font-serif text-3xl font-semibold text-cream-50 sm:text-4xl">
                {memory.title}
              </h3>

              {memory.location && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-rosegold-300">
                  <MapPin className="h-4 w-4" />
                  {memory.location}
                </p>
              )}

              {displayQuote && (
                <blockquote className="mt-4 rounded-r-xl border-l-2 border-rosegold-400/55 bg-burgundy-950/35 py-2.5 pl-4 pr-3">
                  <p className="flex items-start gap-2 font-serif text-lg italic leading-relaxed text-blush-100/95">
                    <Quote className="mt-1 h-4 w-4 shrink-0 text-rosegold-300/75" />
                    <span>{displayQuote}</span>
                  </p>
                </blockquote>
              )}

              {memory.caption && (
                <p className="mt-4 text-sm font-medium text-rosegold-200">
                  {memory.caption}
                </p>
              )}

              <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-cream-200/85 sm:text-base">
                {memory.description || 'A quiet moment kept safely in our universe.'}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-rosegold-400/15 pt-4">
              <span className="text-xs text-rosegold-300/65">
                {photos.length > 0
                  ? `Photo ${activeIndex + 1} of ${photos.length}`
                  : 'Story Memory'}
              </span>
              {isAuthenticated && (
                <Link
                  to={`/studio?edit=${memory.id}`}
                  onClick={onClose}
                  className="btn-ghost-romance px-4 py-2 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit in Studio
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
