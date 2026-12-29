import { motion } from 'framer-motion';

const STARS = Array.from({ length: 42 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 37) % 100}%`,
  top: `${(idx * 53) % 100}%`,
  size: idx % 5 === 0 ? 3 : idx % 2 === 0 ? 2 : 1.5,
  delay: (idx % 7) * 0.6,
  duration: 3.5 + (idx % 5),
}));

export default function StarlightBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Soft ambient burgundy & rose-gold nebulas */}
      <div className="absolute -top-40 left-1/4 h-[32rem] w-[32rem] rounded-full bg-burgundy-800/20 blur-[130px]" />
      <div className="absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-rosegold-500/10 blur-[120px]" />
      <div className="absolute bottom-0 left-0 h-[26rem] w-[26rem] rounded-full bg-burgundy-900/25 blur-[120px]" />

      {/* Twinkling starlight */}
      {STARS.map((star) => (
        <motion.span
          key={star.id}
          className="absolute rounded-full bg-blush-200"
          style={{
            left: star.left,
            top: star.top,
            width: star.size,
            height: star.size,
            boxShadow: '0 0 8px rgba(244, 194, 204, 0.7)',
          }}
          animate={{
            opacity: [0.15, 0.85, 0.2],
            scale: [0.9, 1.25, 0.9],
          }}
          transition={{
            duration: star.duration,
            repeat: Infinity,
            delay: star.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
