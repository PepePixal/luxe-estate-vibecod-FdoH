import { supabase, type DbProperty } from './supabase';

export const PAGE_SIZE = 8;

// Property type for the app (camelCase) — maps from DB snake_case
export type Property = {
  id: string;
  title: string;
  location: string;
  price: number;
  type: 'House' | 'Apartment' | 'Villa' | 'Penthouse';
  bedrooms: number;
  bathrooms: number;
  area: number;
  imageUrl: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  forRent: boolean;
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
    imageUrl: row.image_url,
    isFeatured: row.is_featured,
    isNewArrival: row.is_new_arrival,
    forRent: row.for_rent,
  };
}

export type PaginatedProperties = {
  properties: Property[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
};

/** Fetch market properties (non-featured) with server-side pagination. */
export async function getMarketProperties(page: number = 1): Promise<PaginatedProperties> {
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error, count } = await supabase
    .from('properties')
    .select('*', { count: 'exact' })
    .eq('is_featured', false)
    .order('created_at', { ascending: true })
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
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching featured properties:', error);
    return [];
  }

  return (data as DbProperty[]).map(mapProperty);
}
