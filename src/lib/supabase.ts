import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://uetzuybqqcnjuzdcszcb.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_7ZBK1OoZnkEGC1OHGnWXWw_64PaFzot';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
