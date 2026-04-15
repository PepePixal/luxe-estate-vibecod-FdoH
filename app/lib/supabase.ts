import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);

// Database types matching the properties table
export type DbProperty = {
  id: string;
  title: string;
  location: string;
  price: number;
  type: 'House' | 'Apartment' | 'Villa' | 'Penthouse' | 'Commercial';
  bedrooms: number;
  bathrooms: number;
  area: number;
  images: string[];
  slug: string;
  latitude: number;
  longitude: number;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_active: boolean;
  status?: 'for-sale' | 'for-rent' | 'sold';
  description?: string;
  year_built?: number;
  parking?: number;
  amenities?: string[];
  created_at: string;
};
