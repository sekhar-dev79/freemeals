import { createClient } from '@supabase/supabase-js';
import { SUPABASE_KEY, SUPABASE_URL, hasSupabase } from './env';

/** Used by the admin area only. The storage key matches the old site, so admins stay signed in. */
export const supabase = hasSupabase
  ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storageKey: 'freemeals-admin-session' } })
  : null;
