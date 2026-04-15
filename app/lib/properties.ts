import { supabase, type DbProperty } from './supabase';

export const PAGE_SIZE = 8;

// Property type for the app (camelCase) — maps from DB snake_case
export type Property = {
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
  isFeatured: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  status?: 'for-sale' | 'for-rent' | 'sold';
  description?: string;
  yearBuilt?: number;
  parking?: number;
  amenities?: string[];
};

function mapProperty(row: DbProperty): Property {
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    price: row.price,
    type: row.type,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    area: row.area,
    images: row.images,
    slug: row.slug,
    latitude: row.latitude,
    longitude: row.longitude,
    isFeatured: row.is_featured,
    isNewArrival: row.is_new_arrival,
    isActive: row.is_active,
    status: row.status,
    description: row.description,
    yearBuilt: row.year_built,
    parking: row.parking,
    amenities: row.amenities,
  };
}

export type PaginatedProperties = {
  properties: Property[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
};

export type PropertyFilters = {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  type?: string;
  bedrooms?: number;
  bathrooms?: number;
  search?: string;
};

/** Fetch market properties (non-featured) with server-side pagination. */
export async function getMarketProperties(page: number = 1, filters?: PropertyFilters): Promise<PaginatedProperties> {
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from('properties')
    .select('*', { count: 'exact' })
    .eq('is_featured', false)
    .eq('is_active', true);

  if (filters) {
    if (filters.search) {
      // Free-text search: matches title OR location
      query = query.or(`title.ilike.%${filters.search}%,location.ilike.%${filters.search}%`);
    } else if (filters.location) {
      query = query.ilike('location', `%${filters.location}%`);
    }
    if (filters.minPrice) query = query.gte('price', filters.minPrice);
    if (filters.maxPrice) query = query.lte('price', filters.maxPrice);
    if (filters.type && filters.type !== 'All' && filters.type !== 'Any Type') query = query.eq('type', filters.type);
    if (filters.bedrooms) query = query.gte('bedrooms', filters.bedrooms);
    if (filters.bathrooms) query = query.gte('bathrooms', filters.bathrooms);
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    console.error('Error fetching market properties:', error);
    return { properties: [], totalCount: 0, totalPages: 0, currentPage: page };
  }

  const totalCount = count ?? 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return {
    properties: (data as DbProperty[]).map(mapProperty),
    totalCount,
    totalPages,
    currentPage: page,
  };
}

/** Fetch featured properties (no pagination, typically small list). */
export async function getFeaturedProperties(): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('is_featured', true)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .limit(2);

  if (error) {
    console.error('Error fetching featured properties:', error);
    return [];
  }

  return (data as DbProperty[]).map(mapProperty);
}

/** Fetch a single property by its slug. */
export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error || !data) {
    if (error && error.code !== 'PGRST116') { // PGRST116 is code for "no rows returned" in single()
      console.error(`Error fetching property by slug ${slug}:`, error);
    }
    return null;
  }

  return mapProperty(data as DbProperty);
}
