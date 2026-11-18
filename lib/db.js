import { createClient } from '@supabase/supabase-js';
export const admin = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
export async function notify(to, msg) {
  console.log('[NOTIF]', to, msg);
  if (process.env.FONNTE_TOKEN && to) await fetch('https://api.fonnte.com/send', { method: 'POST', headers: { Authorization: process.env.FONNTE_TOKEN }, body: new URLSearchParams({ target: to, message: msg }) }).catch(() => {});
}
