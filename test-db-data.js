const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false }
});

// Create a basic check to read the properties table to see if coordinates are stored.
async function check() {
  const { data, error } = await supabase.from('properties').select('title, latitude, longitude').limit(5);
  console.log("Current properties data in DB:", data);
  if (error) console.error(error);
}
check();
