import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
// Supabase publishable keys and legacy anon keys are both public client keys.
const publicKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

// Phase 1 is fully usable without Supabase credentials.
export const supabase = url && publicKey ? createClient(url, publicKey) : null
export const hasSupabaseConfig = Boolean(supabase)
