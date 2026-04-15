'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '../../lib/supabase/server';

/**
 * Toggles the is_active status of a property.
 * When deactivated the property disappears from all public pages.
 */
export async function togglePropertyActive(propertyId: string, currentIsActive: boolean) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('properties')
    .update({ is_active: !currentIsActive })
    .eq('id', propertyId);

  if (error) {
    console.error('Error toggling property active state:', error);
    throw new Error('Failed to update property status');
  }

  revalidatePath('/admin/properties');
  revalidatePath('/');
}
