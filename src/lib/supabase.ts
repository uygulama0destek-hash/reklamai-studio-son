import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://sxkbwttvsseruwtsoqqp.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_LMBv-6Btdng7VRA6j2nSPA_4H3x7Qlb';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
