import React from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '../lib/supabase/server';
import AdminNavbar from './AdminNavbar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  // Validate session and admin role Server-Side
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: roleData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (roleData?.role !== 'admin') {
    // If not admin, restrict access
    redirect('/');
  }

  return (
    <div className="font-display bg-background-light dark:bg-background-dark text-nordic dark:text-gray-100 min-h-screen flex flex-col antialiased">
      <AdminNavbar />
      {/* Main Content Area */}
      {children}
    </div>
  );
}
