import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase as baseClient } from './client';
import type { Database as AppDatabase } from './app-schema';

// The app targets the independent CLARA schema (supabase/migrations), which is
// richer than the auto-generated types of the linked preview backend.
export const supabase = baseClient as unknown as SupabaseClient<AppDatabase>;
export type { AppDatabase };
