import { createClient } from '@supabase/supabase-js';

// Remplace ces valeurs par tes vraies credentials Supabase
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ton-projet.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'ta-clé-anon-publique';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    // Utiliser le localStorage pour persister la session
    storage: window.localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    // Configuration pour gérer les redirections
    flowType: 'pkce'
  }
});