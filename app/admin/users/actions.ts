'use server';

import { createClient } from '../../lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateUserRole(userId: string, newRole: string) {
  const supabase = await createClient();

  // Validate current user is admin
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { success: false, message: 'Unauthorized' };

  const { data: adminCheck } = await supabase
    .from('user_roles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (adminCheck?.role !== 'admin') {
    return { success: false, message: 'Only admins can change roles' };
  }

  // Update role
  const { error } = await supabase
    .from('user_roles')
    .update({ role: newRole })
    .eq('id', userId);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath('/admin/users');
  return { success: true };
}
