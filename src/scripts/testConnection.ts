import { createClient } from '@supabase/supabase-js';

async function testConnection() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    console.error('❌ Missing Supabase environment variables.');
    console.error('Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are present in your .env.local file.');
    process.exit(1);
  }

  console.log(`🔄 Testing Supabase connection to: ${url}`);
  const supabase = createClient(url, key);

  try {
    // Attempting a simple read query that doesn't modify data.
    // Selecting zero rows just to test network and key validity.
    const { error } = await supabase.from('campaigns').select('id').limit(0);

    if (error) {
      console.error('❌ Connection failed. Supabase returned an error:');
      console.error(error.message);
      process.exit(1);
    } else {
      console.log('✅ Connection successful!');
      console.log('The database is reachable and the anon key is valid.');
    }
  } catch (err: unknown) {
    console.error('❌ Unexpected connection error:', err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}

testConnection();
