// supabaseClient.js
// -----------------
// Two Supabase clients: read-only for customers, write for admin.
// If env vars are missing (frontend-only dev), exports null safely.
// Hooks check for null and fall back to mock data automatically.

import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL      = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const SUPABASE_SERVICE_KEY = import.meta.env.VITE_SUPABASE_SERVICE_KEY

// True only when real credentials are present
export const SUPABASE_READY =
  Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL !== 'https://your-project-id.supabase.co'
  )

// Customer client — null if not configured
export const supabase = SUPABASE_READY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null

// Admin client — null if not configured
export const supabaseAdmin =
  SUPABASE_READY && SUPABASE_SERVICE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    : null