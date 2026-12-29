import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  CalendarHeart,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Music2,
  Pencil,
  Plus,
  Quote,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import FloatingMusicBar from '../components/FloatingMusicBar';
import Navbar from '../components/Navbar';
import StarlightBackdrop from '../components/StarlightBackdrop';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { useUniverseData } from '../hooks/useUniverseData';
import { MEMORY_CATEGORIES } from '../lib/coupleConfig';
import { formatMemoryDate } from '../lib/dateUtils';
import { generateRomanticQuote } from '../lib/quoteGenerator';
import {
  createMemory,
  createSpecialDate,
  deleteMemory,
  deleteSpecialDate,
  toggleMemoryFavourite,
  updateMemory,
  updateSpecialDate,
} from '../lib/memoriesApi';
import {
  deleteMusicTrack,
  uploadMusicTrack,
  validateAudioFile,
  validateImageFile,
} from '../lib/storage';

const INITIAL_MEMORY_FORM = {
  title: '',
  memory_date: '',
  category: MEMORY_CATEGORIES[0],
  location: '',
  caption: '',
  romantic_quote: '',
  description: '',
  is_favourite: false,
};

const INITIAL_DATE_FORM = {
  title: '',
  event_date: '',
  description: '',
};

export default function MemoryStudioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'memories';
  const editParamId = searchParams.get('edit');

  const [activeTab, setActiveTab] = useState(
    ['memories', 'dates', 'music'].includes(initialTab) ? initialTab : 'memories'
  );

  const {
    memories,
    specialDates,
    musicTracks,
    refreshMemories,
    refreshSpecialDates,
    refreshMusicTracks,
  } = useUniverseData();

  const { currentTrack, isPlaying, selectTrack, togglePlay } = useMusicPlayer();

  // Memory form state
  const [editingMemoryId, setEditingMemoryId] = useState(null);
  const [memoryForm, setMemoryForm] = useState(INITIAL_MEMORY_FORM);
  const [existingPhotos, setExistingPhotos] = useState([]);
  const [removedPhotos, setRemovedPhotos] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]); // [{ id, file, previewUrl, progress }]
  const [savingMemory, setSavingMemory] = useState(false);
  const [memoryFeedback, setMemoryFeedback] = useState({ type: '', text: '' });
  const [quoteManuallyEdited, setQuoteManuallyEdited] = useState(false);
  const [quoteVariation, setQuoteVariation] = useState(0);
  const [isDraggingPhotos, setIsDraggingPhotos] = useState(false);
  const pendingFilesRef = useRef([]);
  pendingFilesRef.current = pendingFiles;

  // Memory list search/filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterFavs, setFilterFavs] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Special dates form state
  const [editingDateId, setEditingDateId] = useState(null);
  const [dateForm, setDateForm] = useState(INITIAL_DATE_FORM);
  const [savingDate, setSavingDate] = useState(false);
  const [dateFeedback, setDateFeedback] = useState({ type: '', text: '' });

  // Music upload state
  const [musicUploading, setMusicUploading] = useState(false);
  const [musicProgress, setMusicProgress] = useState(0);
  const [musicFeedback, setMusicFeedback] = useState({ type: '', text: '' });

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      pendingFilesRef.current.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  // Load memory into editor when ?edit=<id> is provided (only when not already editing it)
  useEffect(() => {
    if (!editParamId || memories.length === 0 || editingMemoryId === editParamId) return;
    const match = memories.find((m) => m.id === editParamId);
    if (match) {
      startEditingMemory(match);
    }
  }, [editParamId, memories, editingMemoryId]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSearchParams(tab === 'memories' ? {} : { tab });
  };

  const resetMemoryForm = () => {
    pendingFiles.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    setEditingMemoryId(null);
    setMemoryForm(INITIAL_MEMORY_FORM);
    setQuoteManuallyEdited(false);
    setQuoteVariation(0);
    setExistingPhotos([]);
    setRemovedPhotos([]);
    setPendingFiles([]);
    if (editParamId) setSearchParams({});
  };

  const startEditingMemory = (memory) => {
    pendingFiles.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    });
    const existingQuote = (memory.romantic_quote || '').trim();
    setEditingMemoryId(memory.id);
    setMemoryForm({
      title: memory.title || '',
      memory_date: memory.memory_date || '',
      category: memory.category || MEMORY_CATEGORIES[0],
      location: memory.location || '',
      caption: memory.caption || '',
      romantic_quote:
        existingQuote ||
        generateRomanticQuote({
          memory_date: memory.memory_date,
          location: memory.location,
          caption: memory.caption,
          title: memory.title,
        }),
      description: memory.description || '',
      is_favourite: Boolean(memory.is_favourite),
    });
    setQuoteManuallyEdited(Boolean(existingQuote));
    setQuoteVariation(0);
    setExistingPhotos([...(memory.memory_photos || [])]);
    setRemovedPhotos([]);
    setPendingFiles([]);
    setMemoryFeedback({ type: '', text: '' });
    setActiveTab('memories');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auto-generate personal romantic quote when date/location/caption change unless manually edited
  useEffect(() => {
    if (quoteManuallyEdited) return;
    if (!memoryForm.memory_date && !memoryForm.location.trim() && !memoryForm.caption.trim()) {
      return;
    }
    const generated = generateRomanticQuote({
      memory_date: memoryForm.memory_date,
      location: memoryForm.location,
      caption: memoryForm.caption,
      title: memoryForm.title,
      variation: quoteVariation,
    });
    setMemoryForm((prev) =>
      prev.romantic_quote === generated ? prev : { ...prev, romantic_quote: generated }
    );
  }, [
    memoryForm.memory_date,
    memoryForm.location,
    memoryForm.caption,
    memoryForm.title,
    quoteManuallyEdited,
    quoteVariation,
  ]);

  const handleRegenerateQuote = () => {
    const nextVar = quoteVariation + 1;
    setQuoteManuallyEdited(false);
    setQuoteVariation(nextVar);
    const nextQuote = generateRomanticQuote({
      memory_date: memoryForm.memory_date,
      location: memoryForm.location,
      caption: memoryForm.caption,
      title: memoryForm.title,
      variation: nextVar,
    });
    setMemoryForm((prev) => ({ ...prev, romantic_quote: nextQuote }));
  };

  const queueChosenFiles = (chosen = []) => {
    if (!chosen.length) return;

    const validEntries = [];
    let firstError = '';
    for (const file of chosen) {
      const err = validateImageFile(file);
      if (err) {
        if (!firstError) firstError = err;
        continue;
      }
      validEntries.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        progress: 0,
      });
    }

    if (validEntries.length) {
      setPendingFiles((prev) => [...prev, ...validEntries]);
    }
    setMemoryFeedback(
      firstError ? { type: 'error', text: firstError } : { type: '', text: '' }
    );
  };

  const handleSelectPhotos = (e) => {
    queueChosenFiles(Array.from(e.target.files || []));
    e.target.value = '';
  };

  const handleDropPhotos = (e) => {
    e.preventDefault();
    setIsDraggingPhotos(false);
    queueChosenFiles(Array.from(e.dataTransfer?.files || []));
  };

  const moveItem = (list, setList, index, direction) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    setList(copy);
  };

  const removePendingPhoto = (index) => {
    setPendingFiles((prev) => {
      const item = prev[index];
      if (item?.previewUrl) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((_, i) => i !== index);
    });
  };

  const removeExistingPhoto = (photo) => {
    setExistingPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    setRemovedPhotos((prev) => [...prev, photo]);
  };

  const handleSaveMemory = async (e) => {
    e.preventDefault();
    if (!memoryForm.memory_date) {
      setMemoryFeedback({
        type: 'error',
        text: 'Please choose the actual calendar date of this memory.',
      });
      return;
    }
    if (!memoryForm.title.trim()) {
      setMemoryFeedback({
        type: 'error',
        text: 'Please enter a title for this memory.',
      });
      return;
    }

    setSavingMemory(true);
    setMemoryFeedback({ type: '', text: '' });

    try {
      const onFileProgress = (fileIdx, pct) => {
        setPendingFiles((prev) =>
          prev.map((item, i) => (i === fileIdx ? { ...item, progress: pct } : item))
        );
      };

      if (editingMemoryId) {
        await updateMemory({
          id: editingMemoryId,
          updates: memoryForm,
          orderedExistingPhotos: existingPhotos,
          removedPhotos,
          newFiles: pendingFiles.map((p) => p.file),
          onFileProgress,
        });
        setMemoryFeedback({
          type: 'success',
          text: 'Memory updated and story timeline re-arranged chronologically.',
        });
      } else {
        await createMemory({
          ...memoryForm,
          files: pendingFiles.map((p) => p.file),
          onFileProgress,
        });
        setMemoryFeedback({
          type: 'success',
          text: 'Memory saved! Placed automatically in chronological order.',
        });
      }

      await refreshMemories();
      resetMemoryForm();
    } catch (err) {
      setMemoryFeedback({
        type: 'error',
        text: err?.message || 'Could not save memory. Please try again.',
      });
    } finally {
      setSavingMemory(false);
    }
  };

  const handleConfirmDeleteMemory = async () => {
    if (!deleteTarget) return;
    setDeletingId(deleteTarget.id);
    try {
      await deleteMemory(deleteTarget);
      if (editingMemoryId === deleteTarget.id) {
        resetMemoryForm();
      }
      await refreshMemories();
      setDeleteTarget(null);
    } catch (err) {
      setMemoryFeedback({
        type: 'error',
        text: err?.message || 'Failed to delete memory.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleFav = async (memory) => {
    try {
      await toggleMemoryFavourite(memory.id, !memory.is_favourite);
      await refreshMemories();
    } catch (err) {
      setMemoryFeedback({
        type: 'error',
        text: err?.message || 'Could not update favourite status.',
      });
    }
  };

  const filteredMemories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return memories.filter((m) => {
      if (filterCategory !== 'All' && m.category !== filterCategory) return false;
      if (filterFavs && !m.is_favourite) return false;
      if (q) {
        const hit =
          m.title?.toLowerCase().includes(q) ||
          m.caption?.toLowerCase().includes(q) ||
          m.romantic_quote?.toLowerCase().includes(q) ||
          m.description?.toLowerCase().includes(q) ||
          m.location?.toLowerCase().includes(q) ||
          m.memory_date?.includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [memories, searchQuery, filterCategory, filterFavs]);

  // Special dates handlers
  const handleSaveSpecialDate = async (e) => {
    e.preventDefault();
    if (!dateForm.title.trim() || !dateForm.event_date) return;
    setSavingDate(true);
    setDateFeedback({ type: '', text: '' });
    try {
      if (editingDateId) {
        await updateSpecialDate(editingDateId, dateForm);
        setDateFeedback({ type: 'success', text: 'Milestone updated.' });
      } else {
        await createSpecialDate(dateForm);
        setDateFeedback({ type: 'success', text: 'Milestone added.' });
      }
      setEditingDateId(null);
      setDateForm(INITIAL_DATE_FORM);
      await refreshSpecialDates();
    } catch (err) {
      setDateFeedback({
        type: 'error',
        text: err?.message || 'Unable to save special date.',
      });
    } finally {
      setSavingDate(false);
    }
  };

  const handleDeleteSpecialDate = async (id) => {
    try {
      await deleteSpecialDate(id);
      if (editingDateId === id) {
        setEditingDateId(null);
        setDateForm(INITIAL_DATE_FORM);
      }
      await refreshSpecialDates();
    } catch (err) {
      setDateFeedback({
        type: 'error',
        text: err?.message || 'Unable to delete special date.',
      });
    }
  };

  // Music upload handlers
  const handleMusicUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationErr = validateAudioFile(file);
    if (validationErr) {
      setMusicFeedback({ type: 'error', text: validationErr });
      return;
    }

    setMusicUploading(true);
    setMusicProgress(5);
    setMusicFeedback({ type: '', text: '' });
    try {
      await uploadMusicTrack({
        file,
        onProgress: (pct) => setMusicProgress(pct),
      });
      await refreshMusicTracks();
      setMusicFeedback({
        type: 'success',
        text: `"${file.name}" uploaded to your private music vault.`,
      });
    } catch (err) {
      setMusicFeedback({
        type: 'error',
        text: err?.message || 'Unable to upload music track.',
      });
    } finally {
      setMusicUploading(false);
      setMusicProgress(0);
    }
  };

  const handleDeleteTrack = async (track) => {
    try {
      await deleteMusicTrack(track.storagePath);
      await refreshMusicTracks();
    } catch (err) {
      setMusicFeedback({
        type: 'error',
        text: err?.message || 'Failed to delete audio track.',
      });
    }
  };

  return (
    <div className="relative min-h-screen bg-obsidian text-cream-100">
      <StarlightBackdrop />
      <Navbar />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-rosegold-300">
              <Sparkles className="h-4 w-4" />
              Private Scrapbook Studio
            </span>
            <h1 className="mt-1 font-serif text-4xl font-semibold text-rose-gradient sm:text-5xl">
              Memory Studio
            </h1>
            <p className="mt-1.5 text-sm text-cream-200/75">
              Every date you enter arranges your story chronologically—oldest
              chapter first, newest last.
            </p>
          </div>

          {/* Studio Tabs */}
          <div className="flex flex-wrap gap-2 rounded-2xl border border-rosegold-400/20 bg-velvet/80 p-1.5">
            {[
              { id: 'memories', label: `Memories (${memories.length})`, icon: ImagePlus },
              {
                id: 'dates',
                label: `Special Dates (${specialDates.length})`,
                icon: CalendarHeart,
              },
              { id: 'music', label: `Our Song (${musicTracks.length})`, icon: Music2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-all ${
                    active
                      ? 'bg-burgundy-700 text-cream-50 shadow-glow'
                      : 'text-cream-200/75 hover:text-cream-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* TAB 1: MEMORIES */}
        {activeTab === 'memories' && (
          <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
            {/* Create / Edit Form */}
            <section className="glass-burgundy h-fit rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="font-serif text-2xl font-semibold text-cream-50">
                  {editingMemoryId ? 'Edit Memory' : 'Add a New Memory'}
                </h2>
                {editingMemoryId && (
                  <button
                    type="button"
                    onClick={resetMemoryForm}
                    className="btn-ghost-romance px-3 py-1.5 text-xs"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel Edit
                  </button>
                )}
              </div>

              {memoryFeedback.text && (
                <div
                  role="status"
                  className={`mb-5 flex items-start gap-2 rounded-xl border px-4 py-3 text-xs ${
                    memoryFeedback.type === 'error'
                      ? 'border-red-400/35 bg-red-950/60 text-red-200'
                      : 'border-emerald-400/35 bg-emerald-950/50 text-emerald-200'
                  }`}
                >
                  {memoryFeedback.type === 'success' && (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{memoryFeedback.text}</span>
                </div>
              )}

              <form onSubmit={handleSaveMemory} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="memory-date"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200"
                    >
                      Memory Date (Story Order) *
                    </label>
                    <input
                      id="memory-date"
                      type="date"
                      required
                      value={memoryForm.memory_date}
                      onChange={(e) =>
                        setMemoryForm((f) => ({ ...f, memory_date: e.target.value }))
                      }
                      className="input-romance"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="memory-category"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200"
                    >
                      Category
                    </label>
                    <select
                      id="memory-category"
                      value={memoryForm.category}
                      onChange={(e) =>
                        setMemoryForm((f) => ({ ...f, category: e.target.value }))
                      }
                      className="input-romance"
                    >
                      {MEMORY_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="memory-title"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200"
                  >
                    Memory Title *
                  </label>
                  <input
                    id="memory-title"
                    type="text"
                    required
                    value={memoryForm.title}
                    onChange={(e) =>
                      setMemoryForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="Late-night coffee by the waterfront"
                    className="input-romance"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <label
                      htmlFor="memory-location"
                      className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200"
                    >
                      Location
                    </label>
                    <input
                      id="memory-location"
                      type="text"
                      value={memoryForm.location}
                      onChange={(e) =>
                        setMemoryForm((f) => ({ ...f, location: e.target.value }))
                      }
                      placeholder="Where were we?"
                      className="input-romance"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-rosegold-400/25 bg-obsidian/70 px-4 py-3 text-xs font-medium text-cream-100">
                    <input
                      type="checkbox"
                      checked={memoryForm.is_favourite}
                      onChange={(e) =>
                        setMemoryForm((f) => ({
                          ...f,
                          is_favourite: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-rosegold-400"
                    />
                    <Star
                      className={`h-4 w-4 ${
                        memoryForm.is_favourite
                          ? 'fill-rosegold-300 text-rosegold-300'
                          : 'text-rosegold-300/60'
                      }`}
                    />
                    Mark Favourite
                  </label>
                </div>

                <div>
                  <label
                    htmlFor="memory-caption"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200"
                  >
                    Caption (Optional)
                  </label>
                  <input
                    id="memory-caption"
                    type="text"
                    value={memoryForm.caption}
                    onChange={(e) =>
                      setMemoryForm((f) => ({ ...f, caption: e.target.value }))
                    }
                    placeholder="A short note or subtitle for this memory..."
                    className="input-romance"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="memory-quote"
                      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200"
                    >
                      <Quote className="h-3.5 w-3.5 text-rosegold-300" />
                      Romantic Quote (Saved &amp; Editable)
                    </label>
                    <button
                      type="button"
                      onClick={handleRegenerateQuote}
                      className="inline-flex items-center gap-1 rounded-full border border-rosegold-400/30 bg-obsidian/70 px-2.5 py-1 text-[11px] text-blush-200 transition-colors hover:border-blush-300/60"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Regenerate Quote
                    </button>
                  </div>
                  <textarea
                    id="memory-quote"
                    rows={2}
                    value={memoryForm.romantic_quote}
                    onChange={(e) => {
                      setQuoteManuallyEdited(true);
                      setMemoryForm((f) => ({
                        ...f,
                        romantic_quote: e.target.value,
                      }));
                    }}
                    placeholder="Automatically generated from date, location & caption — or write your own..."
                    className="input-romance resize-y font-serif text-base italic text-blush-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="memory-story"
                    className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200"
                  >
                    Personal Story (Optional)
                  </label>
                  <textarea
                    id="memory-story"
                    rows={4}
                    value={memoryForm.description}
                    onChange={(e) =>
                      setMemoryForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Write what happened, what made you laugh, or what you want to remember years from now..."
                    className="input-romance resize-y"
                  />
                </div>

                {/* Multi-photo bulk upload */}
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.16em] text-rosegold-200">
                    Photographs — Bulk Upload (JPG, JPEG, PNG, WEBP)
                  </label>
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhotos(true);
                    }}
                    onDragLeave={() => setIsDraggingPhotos(false)}
                    onDrop={handleDropPhotos}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-6 text-center transition-colors ${
                      isDraggingPhotos
                        ? 'border-blush-300 bg-burgundy-900/40'
                        : 'border-rosegold-400/35 bg-obsidian/60 hover:border-blush-300/60 hover:bg-obsidian/80'
                    }`}
                  >
                    <Upload className="h-6 w-6 text-rosegold-300" />
                    <span className="mt-2 text-sm font-medium text-cream-100">
                      Drag &amp; drop or choose multiple photographs
                    </span>
                    <span className="mt-0.5 text-xs text-rosegold-300/70">
                      Instant preview &amp; reordering before upload
                    </span>
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleSelectPhotos}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Existing saved photos (when editing) */}
                {existingPhotos.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.16em] text-rosegold-300">
                      Saved Photos Order ({existingPhotos.length})
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {existingPhotos.map((photo, idx) => (
                        <div
                          key={photo.id}
                          className="group relative overflow-hidden rounded-xl border border-rosegold-400/25 bg-obsidian/80"
                        >
                          <img
                            src={photo.thumbUrl || photo.url}
                            alt=""
                            className="h-28 w-full object-cover"
                          />
                          <div className="flex items-center justify-between gap-1 bg-obsidian/90 px-2 py-1.5">
                            <div className="flex gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  moveItem(existingPhotos, setExistingPhotos, idx, -1)
                                }
                                aria-label="Move photo earlier"
                                className="rounded p-1 text-cream-200 hover:bg-burgundy-800 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === existingPhotos.length - 1}
                                onClick={() =>
                                  moveItem(existingPhotos, setExistingPhotos, idx, 1)
                                }
                                aria-label="Move photo later"
                                className="rounded p-1 text-cream-200 hover:bg-burgundy-800 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeExistingPhoto(photo)}
                              aria-label="Remove existing photo"
                              className="rounded p-1 text-red-300 hover:bg-red-950/70"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pending photos to upload */}
                {pendingFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-[0.16em] text-blush-200">
                      Ready to Upload ({pendingFiles.length})
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {pendingFiles.map((item, idx) => (
                        <div
                          key={item.id}
                          className="relative overflow-hidden rounded-xl border border-blush-300/30 bg-obsidian/80"
                        >
                          <img
                            src={item.previewUrl}
                            alt={item.file.name}
                            className="h-28 w-full object-cover"
                          />
                          {savingMemory && (
                            <div className="bg-obsidian/90 px-2 py-1">
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-burgundy-950">
                                <div
                                  className="h-full bg-gradient-to-r from-rosegold-400 to-blush-300 transition-all"
                                  style={{ width: `${item.progress}%` }}
                                />
                              </div>
                              <p className="mt-0.5 text-[10px] text-rosegold-200">
                                {item.progress}%
                              </p>
                            </div>
                          )}
                          {!savingMemory && (
                            <div className="flex items-center justify-between gap-1 bg-obsidian/90 px-2 py-1.5">
                              <div className="flex gap-1">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() =>
                                    moveItem(pendingFiles, setPendingFiles, idx, -1)
                                  }
                                  aria-label="Move upload earlier"
                                  className="rounded p-1 text-cream-200 hover:bg-burgundy-800 disabled:opacity-30"
                                >
                                  <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === pendingFiles.length - 1}
                                  onClick={() =>
                                    moveItem(pendingFiles, setPendingFiles, idx, 1)
                                  }
                                  aria-label="Move upload later"
                                  className="rounded p-1 text-cream-200 hover:bg-burgundy-800 disabled:opacity-30"
                                >
                                  <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => removePendingPhoto(idx)}
                                aria-label="Remove queued photo"
                                className="rounded p-1 text-red-300 hover:bg-red-950/70"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingMemory}
                  className="btn-romance w-full justify-center py-3.5"
                >
                  {savingMemory ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving Memory &amp; Uploading Photos...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      {editingMemoryId ? 'Save Memory Changes' : 'Save to Our Story'}
                    </>
                  )}
                </button>
              </form>
            </section>

            {/* Existing Memories List */}
            <section className="glass-romance rounded-3xl p-6 sm:p-8">
              <div className="mb-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-semibold text-cream-50">
                    Chronological Archive
                  </h2>
                  <span className="text-xs text-rosegold-300">
                    {filteredMemories.length} shown
                  </span>
                </div>

                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-rosegold-300/65" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search memories..."
                    className="input-romance pl-10"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Filter archive by category"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="input-romance w-auto py-2 text-xs"
                  >
                    <option value="All">All Categories</option>
                    {MEMORY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setFilterFavs((f) => !f)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs ${
                      filterFavs
                        ? 'border-rosegold-300 bg-burgundy-800 text-blush-100'
                        : 'border-rosegold-400/20 bg-obsidian/60 text-cream-200/75'
                    }`}
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        filterFavs ? 'fill-rosegold-300 text-rosegold-300' : ''
                      }`}
                    />
                    Favourites
                  </button>
                </div>
              </div>

              {filteredMemories.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-rosegold-400/20 bg-obsidian/50 p-10 text-center text-sm text-cream-200/65">
                  No memories found. Add your first memory on the left!
                </div>
              ) : (
                <div className="max-h-[760px] space-y-3 overflow-y-auto pr-1">
                  {filteredMemories.map((memory) => {
                    const thumb = memory.memory_photos?.[0]?.thumbUrl;
                    return (
                      <div
                        key={memory.id}
                        className={`flex gap-3.5 rounded-2xl border p-3.5 transition-colors ${
                          editingMemoryId === memory.id
                            ? 'border-blush-300/60 bg-burgundy-950/60'
                            : 'border-rosegold-400/20 bg-obsidian/65 hover:border-rosegold-400/40'
                        }`}
                      >
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={memory.title}
                            className="h-20 w-20 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-burgundy-950/70">
                            <Calendar className="h-5 w-5 text-rosegold-300/60" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="text-[11px] uppercase tracking-[0.16em] text-rosegold-300">
                                {formatMemoryDate(memory.memory_date)}
                              </span>
                              <h3 className="truncate font-serif text-xl font-semibold text-cream-50">
                                {memory.title}
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleFav(memory)}
                              aria-label="Toggle favourite"
                              className="shrink-0 p-1"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  memory.is_favourite
                                    ? 'fill-rosegold-300 text-rosegold-300'
                                    : 'text-rosegold-300/40 hover:text-rosegold-300'
                                }`}
                              />
                            </button>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-cream-200/65">
                            <span>{memory.category}</span>
                            {memory.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {memory.location}
                              </span>
                            )}
                            <span>
                              • {memory.memory_photos?.length || 0}{' '}
                              {memory.memory_photos?.length === 1 ? 'photo' : 'photos'}
                            </span>
                          </div>

                          <div className="mt-2.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditingMemory(memory)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rosegold-400/25 px-2.5 py-1 text-xs text-cream-100 hover:bg-burgundy-800/60"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(memory)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-400/25 px-2.5 py-1 text-xs text-red-200 hover:bg-red-950/70"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 2: SPECIAL DATES */}
        {activeTab === 'dates' && (
          <div className="grid gap-8 lg:grid-cols-2">
            <section className="glass-burgundy h-fit rounded-3xl p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-cream-50">
                {editingDateId ? 'Edit Special Date' : 'Add a Special Date'}
              </h2>
              {dateFeedback.text && (
                <div
                  className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
                    dateFeedback.type === 'error'
                      ? 'border-red-400/35 bg-red-950/60 text-red-200'
                      : 'border-emerald-400/35 bg-emerald-950/50 text-emerald-200'
                  }`}
                >
                  {dateFeedback.text}
                </div>
              )}
              <form onSubmit={handleSaveSpecialDate} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-rosegold-200">
                    Milestone Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={dateForm.title}
                    onChange={(e) =>
                      setDateForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="Our 2nd Anniversary"
                    className="input-romance"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-rosegold-200">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={dateForm.event_date}
                    onChange={(e) =>
                      setDateForm((f) => ({ ...f, event_date: e.target.value }))
                    }
                    className="input-romance"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-rosegold-200">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={dateForm.description}
                    onChange={(e) =>
                      setDateForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Why this date belongs in our constellation..."
                    className="input-romance"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={savingDate}
                    className="btn-romance flex-1 justify-center"
                  >
                    {savingDate
                      ? 'Saving...'
                      : editingDateId
                        ? 'Update Special Date'
                        : 'Save Special Date'}
                  </button>
                  {editingDateId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingDateId(null);
                        setDateForm(INITIAL_DATE_FORM);
                      }}
                      className="btn-ghost-romance"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="glass-romance rounded-3xl p-6 sm:p-8">
              <h2 className="mb-5 font-serif text-2xl font-semibold text-cream-50">
                Saved Milestones ({specialDates.length})
              </h2>
              <div className="space-y-3">
                {specialDates.length === 0 ? (
                  <p className="text-sm text-cream-200/65">
                    No special dates recorded yet.
                  </p>
                ) : (
                  specialDates.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-4 rounded-2xl border border-rosegold-400/20 bg-obsidian/65 p-4"
                    >
                      <div>
                        <span className="text-xs uppercase tracking-[0.18em] text-rosegold-300">
                          {formatMemoryDate(item.event_date)}
                        </span>
                        <h3 className="mt-1 font-serif text-xl font-semibold text-cream-50">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="mt-1 text-xs text-cream-200/75">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDateId(item.id);
                            setDateForm({
                              title: item.title,
                              event_date: item.event_date,
                              description: item.description || '',
                            });
                          }}
                          className="rounded-lg border border-rosegold-400/25 p-2 text-cream-200 hover:bg-burgundy-800/60"
                          aria-label="Edit milestone"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSpecialDate(item.id)}
                          className="rounded-lg border border-red-400/25 p-2 text-red-200 hover:bg-red-950/70"
                          aria-label="Delete milestone"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: OUR SONG (MUSIC) */}
        {activeTab === 'music' && (
          <div className="grid gap-8 lg:grid-cols-2">
            <section className="glass-burgundy h-fit rounded-3xl p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-semibold text-cream-50">
                Upload Background Music
              </h2>
              <p className="mt-1.5 text-sm text-cream-200/75">
                Audio files are stored privately inside{' '}
                <code className="text-blush-200">our-private-memories/music/</code>.
              </p>

              {musicFeedback.text && (
                <div
                  className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
                    musicFeedback.type === 'error'
                      ? 'border-red-400/35 bg-red-950/60 text-red-200'
                      : 'border-emerald-400/35 bg-emerald-950/50 text-emerald-200'
                  }`}
                >
                  {musicFeedback.text}
                </div>
              )}

              <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-rosegold-400/35 bg-obsidian/65 px-6 py-10 text-center transition-colors hover:border-blush-300/60">
                <Music2 className="h-8 w-8 text-rosegold-300" />
                <span className="mt-3 text-sm font-medium text-cream-100">
                  {musicUploading
                    ? `Uploading track (${musicProgress}%)...`
                    : 'Choose an audio file (MP3, WAV, M4A, OGG, FLAC)'}
                </span>
                <input
                  type="file"
                  disabled={musicUploading}
                  accept=".mp3,.wav,.ogg,.m4a,.aac,.flac,audio/*"
                  onChange={handleMusicUpload}
                  className="hidden"
                />
              </label>

              {musicUploading && (
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-obsidian">
                  <div
                    className="h-full bg-gradient-to-r from-rosegold-400 to-blush-300 transition-all"
                    style={{ width: `${musicProgress}%` }}
                  />
                </div>
              )}
            </section>

            <section className="glass-romance rounded-3xl p-6 sm:p-8">
              <h2 className="mb-5 font-serif text-2xl font-semibold text-cream-50">
                Your Private Playlist ({musicTracks.length})
              </h2>
              <div className="space-y-3">
                {musicTracks.length === 0 ? (
                  <p className="text-sm text-cream-200/65">
                    No audio tracks uploaded yet.
                  </p>
                ) : (
                  musicTracks.map((track, idx) => {
                    const isCurrent =
                      currentTrack?.storagePath === track.storagePath;
                    return (
                      <div
                        key={track.storagePath}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-rosegold-400/20 bg-obsidian/65 px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium text-cream-100">
                            {track.title}
                          </p>
                          <p className="truncate text-[11px] text-rosegold-300/70">
                            {track.storagePath}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              isCurrent ? togglePlay() : selectTrack(idx)
                            }
                            className="btn-ghost-romance px-3 py-1.5 text-xs"
                          >
                            {isCurrent && isPlaying ? 'Pause' : 'Play'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTrack(track)}
                            aria-label="Delete track"
                            className="rounded-lg border border-red-400/25 p-2 text-red-200 hover:bg-red-950/70"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="glass-burgundy w-full max-w-md rounded-3xl p-6">
            <h3 className="font-serif text-2xl font-semibold text-cream-50">
              Delete This Memory?
            </h3>
            <p className="mt-2 text-sm text-cream-200/80">
              This will permanently remove{' '}
              <strong className="text-blush-200">{deleteTarget.title}</strong> and
              all {deleteTarget.memory_photos?.length || 0} attached photographs
              from private storage.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeleteTarget(null)}
                className="btn-ghost-romance px-4 py-2 text-xs"
              >
                Keep Memory
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={handleConfirmDeleteMemory}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-5 py-2 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-50"
              >
                {deletingId ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      <FloatingMusicBar />
    </div>
  );
}
