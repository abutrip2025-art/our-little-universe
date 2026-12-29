import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const STORAGE_BUCKET =
  (import.meta.env.VITE_SUPABASE_BUCKET || 'our-private-memories').trim() ||
  'our-private-memories';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('https://') &&
    supabaseAnonKey.length > 20
);

/**
 * Dedicated Supabase client exclusively for the independent "our-little-universe" project.
 * Never uses service-role credentials and never falls back to any other project.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'our-little-universe-auth',
      },
    })
  : null;
