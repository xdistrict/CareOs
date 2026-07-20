/// <reference types="vite/client" />

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { createClient } from '@supabase/supabase-js';

let supabaseClient: any = null;

export function resetSupabaseClient() {
  supabaseClient = null;
}

export async function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;

  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.warn('Missing Supabase credentials. Local mock data will be used.');
    return null;
  }

  try {
    supabaseClient = createClient(url, key);
    return supabaseClient;
  } catch (error) {
    console.warn('Failed to initialize Supabase client:', error);
    throw error;
  }
}

export async function executeQuery<T>(
  queryFn: () => Promise<{ data: T | null; error: any }>,
  mockFallbackFn: () => T
): Promise<T> {
  const client = await getSupabaseClient();

  const { data, error } = await queryFn();
  if (error) {
    throw error;
  }
  
  if (data !== null && data !== undefined) {
    return data as T;
  }

  return mockFallbackFn();
}
