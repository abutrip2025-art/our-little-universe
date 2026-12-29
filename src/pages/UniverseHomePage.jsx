import { useState } from 'react';
import { Heart, KeyRound, RefreshCw, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import AnniversaryCelebration from '../components/AnniversaryCelebration';
import FloatingMusicBar from '../components/FloatingMusicBar';
import LoveLetterEnvelope from '../components/LoveLetterEnvelope';
import MemoriesGallery from '../components/MemoriesGallery';
import MemoryModal from '../components/MemoryModal';
import MusicPlayerSection from '../components/MusicPlayerSection';
import Navbar from '../components/Navbar';
import OnThisDaySection from '../components/OnThisDaySection';
import RelationshipCounter from '../components/RelationshipCounter';
import SpecialDatesSection from '../components/SpecialDatesSection';
import StarlightBackdrop from '../components/StarlightBackdrop';
import StoryTimeline from '../components/StoryTimeline';
import WelcomeHero from '../components/WelcomeHero';
import { useAuth } from '../hooks/useAuth';
import { useUniverseData } from '../hooks/useUniverseData';

export default function UniverseHomePage() {
  const { isConfigured } = useAuth();
  const { memories, specialDates, loading, error, refreshAll } = useUniverseData();
  const [activeSelection, setActiveSelection] = useState(null);

  const handleSelectMemory = (memory, photoId = null) => {
    setActiveSelection({ memory, photoId });
  };

  return (
    <div className="relative min-h-screen bg-obsidian text-cream-100">
      <StarlightBackdrop />
      <Navbar />

      {!isConfigured && (
        <div className="relative z-20 mx-auto mt-4 flex max-w-4xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-rosegold-400/30 bg-burgundy-950/75 px-5 py-3 text-xs text-cream-100">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-4 w-4 shrink-0 text-rosegold-300" />
            <span>
              Connect your new <strong>our-little-universe</strong> Supabase
              project in <code className="text-blush-200">.env</code> to load
              memories, photos, and music.
            </span>
          </div>
          <Link to="/login" className="btn-ghost-romance px-3.5 py-1.5 text-xs">
            View Setup Steps
          </Link>
        </div>
      )}

      {error && (
        <div className="relative z-20 mx-auto mt-4 flex max-w-4xl items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-950/60 px-5 py-3 text-sm text-red-100">
          <span>{error}</span>
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-red-300/30 px-3 py-1 text-xs hover:bg-red-900/60"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      )}

      <main>
        <WelcomeHero memoryCount={memories.length} />

        {loading && memories.length === 0 && (
          <div className="relative z-10 mx-auto my-6 flex max-w-md items-center justify-center gap-2 rounded-full border border-rosegold-400/20 bg-velvet/80 px-5 py-2.5 text-xs text-rosegold-200">
            <Sparkles className="h-4 w-4 animate-spin text-rosegold-300" />
            Loading your private chapters...
          </div>
        )}

        <RelationshipCounter />
        <OnThisDaySection
          memories={memories}
          onSelectMemory={(m) => handleSelectMemory(m)}
        />
        <StoryTimeline
          memories={memories}
          onSelectMemory={(m) => handleSelectMemory(m)}
        />
        <MemoriesGallery
          memories={memories}
          onSelectMemory={(m, photoId) => handleSelectMemory(m, photoId)}
        />
        <SpecialDatesSection specialDates={specialDates} />
        <LoveLetterEnvelope />
        <MusicPlayerSection />
        <AnniversaryCelebration />
      </main>

      <footer className="relative z-10 border-t border-rosegold-400/15 bg-obsidian/85 py-10 text-center">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-2 px-4">
          <Heart className="h-5 w-5 fill-burgundy-600 text-rosegold-300" />
          <p className="font-serif text-xl text-rose-gradient">
            Our Little Universe
          </p>
          <p className="text-xs text-cream-200/55">
            Celebrated on 10 January 2027 • Crafted with love for Our Little Universe.
          </p>
        </div>
      </footer>

      <MemoryModal
        memory={activeSelection?.memory || null}
        initialPhotoId={activeSelection?.photoId || null}
        onClose={() => setActiveSelection(null)}
      />

      <FloatingMusicBar />
    </div>
  );
}
