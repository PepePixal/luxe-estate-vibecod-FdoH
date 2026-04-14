const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
  console.log("Attempting insert...");
  const payload = {
    title: "Test Property LatLng",
    price: 100000,
    status: "for-sale",
    type: "Apartment",
    description: "test test",
    location: "Test Location",
    latitude: -34.6,
    longitude: -58.4,
    area: 100,
    year_built: 2020,
    bedrooms: 2,
    bathrooms: 1,
    parking: 1,
    amenities: [],
    images: [],
    slug: "test-" + Date.now()
  };

  const { data, error } = await supabase
    .from('properties')
    .insert([payload]);

  if (error) {
    console.error("Error inserting data:", error);
  } else {
    console.log("Insert successful:", data);
  }
}

check();
