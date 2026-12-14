
import { createClient } from '@supabase/supabase-js';

// Supabase Project URL
const SUPABASE_URL = 'https://hfvkggscgxhlzcrkyszf.supabase.co';

// Supabase Publishable Key
const SUPABASE_ANON_KEY = 'sb_publishable_fU7RNasOHviySzHnUonclQ_v39TH0LP';

// Create Supabase Client
export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
