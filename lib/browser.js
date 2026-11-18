import { createClient } from '@supabase/supabase-js';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(url && key && url.startsWith('https://'));
export const sb = createClient(isSupabaseConfigured ? url : 'https://example.supabase.co', isSupabaseConfigured ? key : 'missing-key', { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
