import { createClient } from '@supabase/supabase-js';

// Singleton for client-side usage to avoid recreating the client on every render
let clientInstance: ReturnType<typeof createClient> | null = null;

export const createBrowserClient = () => {
  if (clientInstance) return clientInstance;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Supabase configuration is missing. Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are defined in your environment variables.'
    );
  }

  clientInstance = createClient(supabaseUrl, supabaseAnonKey);
  return clientInstance;
};
