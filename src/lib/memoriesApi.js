import { sortMemoriesChronologically } from './dateUtils';
import { generateRomanticQuote } from './quoteGenerator';
import {
  deleteStoragePhotos,
  getPhotoUrls,
  uploadMemoryPhoto,
} from './storage';
import { supabase } from './supabase';

/**
 * Fetch all memories with their ordered photos and private signed URLs.
 * Always returns memories sorted chronologically (oldest memory_date first).
 */
export async function fetchAllMemories() {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('memories')
    .select(
      `
      id,
      title,
      caption,
      description,
      romantic_quote,
      memory_date,
      category,
      location,
      is_favourite,
      created_at,
      updated_at,
      memory_photos (
        id,
        memory_id,
        storage_path,
        display_order,
        created_at
      )
    `
    )
    .order('memory_date', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;

  const sorted = sortMemoriesChronologically(data || []);
  const allPaths = sorted.flatMap((m) =>
    (m.memory_photos || []).map((p) => p.storage_path)
  );

  const signedMap = await getPhotoUrls(allPaths);

  return sorted.map((memory) => ({
    ...memory,
    memory_photos: (memory.memory_photos || []).map((photo) => {
      const signed = signedMap[photo.storage_path];
      return {
        ...photo,
        url: signed?.url || '',
        thumbUrl: signed?.thumbUrl || signed?.url || '',
      };
    }),
  }));
}

/**
 * Create a new memory record and upload all attached photographs to private storage.
 */
export async function createMemory({
  title,
  caption,
  description,
  romantic_quote,
  memory_date,
  category,
  location,
  is_favourite,
  files = [],
  onFileProgress,
}) {
  if (!supabase) throw new Error('Supabase is not configured.');

  const resolvedQuote =
    (romantic_quote || '').trim() ||
    generateRomanticQuote({
      memory_date,
      location,
      caption,
      title,
    });

  const { data: created, error: insertError } = await supabase
    .from('memories')
    .insert({
      title: title.trim(),
      caption: (caption || '').trim(),
      description: (description || '').trim(),
      romantic_quote: resolvedQuote,
      memory_date,
      category: category || 'Everyday Magic',
      location: (location || '').trim(),
      is_favourite: Boolean(is_favourite),
    })
    .select()
    .single();

  if (insertError) throw insertError;

  const uploadedPaths = [];
  try {
    const photoRows = [];
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      const { storagePath } = await uploadMemoryPhoto({
        memoryId: created.id,
        file,
        onProgress: (pct) => {
          if (typeof onFileProgress === 'function') {
            onFileProgress(i, pct);
          }
        },
      });
      uploadedPaths.push(storagePath);
      photoRows.push({
        memory_id: created.id,
        storage_path: storagePath,
        display_order: i,
      });
    }

    if (photoRows.length > 0) {
      const { error: photoErr } = await supabase
        .from('memory_photos')
        .insert(photoRows);
      if (photoErr) throw photoErr;
    }

    return created;
  } catch (err) {
    // Clean up orphaned storage objects and DB row if photo upload fails partway
    await deleteStoragePhotos(uploadedPaths).catch(() => null);
    await supabase.from('memories').delete().eq('id', created.id).catch(() => null);
    throw err;
  }
}

/**
 * Update an existing memory: metadata, photo ordering, deleted photos, and newly added files.
 */
export async function updateMemory({
  id,
  updates,
  orderedExistingPhotos = [],
  removedPhotos = [],
  newFiles = [],
  onFileProgress,
}) {
  if (!supabase) throw new Error('Supabase is not configured.');

  const resolvedQuote =
    (updates.romantic_quote || '').trim() ||
    generateRomanticQuote({
      memory_date: updates.memory_date,
      location: updates.location,
      caption: updates.caption,
      title: updates.title,
    });

  const { error: updateErr } = await supabase
    .from('memories')
    .update({
      title: updates.title.trim(),
      caption: (updates.caption || '').trim(),
      description: (updates.description || '').trim(),
      romantic_quote: resolvedQuote,
      memory_date: updates.memory_date,
      category: updates.category || 'Everyday Magic',
      location: (updates.location || '').trim(),
      is_favourite: Boolean(updates.is_favourite),
    })
    .eq('id', id);

  if (updateErr) throw updateErr;

  // 1. Delete removed photos from DB and private storage
  if (removedPhotos.length > 0) {
    const removedIds = removedPhotos.map((p) => p.id).filter(Boolean);
    const removedPaths = removedPhotos.map((p) => p.storage_path).filter(Boolean);

    if (removedIds.length > 0) {
      const { error: delPhotoErr } = await supabase
        .from('memory_photos')
        .delete()
        .in('id', removedIds);
      if (delPhotoErr) throw delPhotoErr;
    }

    await deleteStoragePhotos(removedPaths).catch(() => null);
  }

  // 2. Upload any newly added files
  const newlyInsertedRows = [];
  for (let i = 0; i < newFiles.length; i += 1) {
    const file = newFiles[i];
    const { storagePath } = await uploadMemoryPhoto({
      memoryId: id,
      file,
      onProgress: (pct) => {
        if (typeof onFileProgress === 'function') {
          onFileProgress(i, pct);
        }
      },
    });
    newlyInsertedRows.push({
      memory_id: id,
      storage_path: storagePath,
      display_order: orderedExistingPhotos.length + i,
    });
  }

  if (newlyInsertedRows.length > 0) {
    const { error: insErr } = await supabase
      .from('memory_photos')
      .insert(newlyInsertedRows);
    if (insErr) throw insErr;
  }

  // 3. Persist display_order for remaining existing photos
  for (let idx = 0; idx < orderedExistingPhotos.length; idx += 1) {
    const photo = orderedExistingPhotos[idx];
    if (photo.display_order !== idx) {
      const { error: orderErr } = await supabase
        .from('memory_photos')
        .update({ display_order: idx })
        .eq('id', photo.id);
      if (orderErr) throw orderErr;
    }
  }
}

/**
 * Toggle favourite status for a memory.
 */
export async function toggleMemoryFavourite(id, nextValue) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('memories')
    .update({ is_favourite: Boolean(nextValue) })
    .eq('id', id);
  if (error) throw error;
}

/**
 * Delete a memory, cascading its memory_photos rows and deleting its private storage objects.
 */
export async function deleteMemory(memory) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const storagePaths = (memory?.memory_photos || [])
    .map((p) => p.storage_path)
    .filter(Boolean);

  const { error } = await supabase.from('memories').delete().eq('id', memory.id);
  if (error) throw error;

  await deleteStoragePhotos(storagePaths).catch(() => null);
}

/**
 * Special Dates CRUD
 */
export async function fetchSpecialDates() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('special_dates')
    .select('id, title, event_date, description, created_at')
    .order('event_date', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createSpecialDate({ title, event_date, description }) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase
    .from('special_dates')
    .insert({
      title: title.trim(),
      event_date,
      description: (description || '').trim(),
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateSpecialDate(id, { title, event_date, description }) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase
    .from('special_dates')
    .update({
      title: title.trim(),
      event_date,
      description: (description || '').trim(),
    })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteSpecialDate(id) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { error } = await supabase.from('special_dates').delete().eq('id', id);
  if (error) throw error;
}
