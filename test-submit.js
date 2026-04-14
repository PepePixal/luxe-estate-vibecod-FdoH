const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function check() {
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
    slug: "test-slug-1234"
  };

  try {
     const { data, error } = await supabase.from('properties')
       .insert(payload);
     console.log("Supabase raw return - Data:", data, "Error:", error);
     
     // simulate router.push error?
     // throw new Error("mock error");
     
  } catch (err) {
     console.error("EXCEPTION CAUGHT:", err);
  }
}

check();
