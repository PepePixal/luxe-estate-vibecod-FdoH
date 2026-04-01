import React from 'react';
import { createClient } from '../lib/supabase/server';
import Link from 'next/link';

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  
  // Fetch statistics
  const { count: propertiesCount } = await supabase
    .from('properties')
    .select('*', { count: 'exact', head: true });
    
  const { count: usersCount } = await supabase
    .from('user_roles')
    .select('*', { count: 'exact', head: true });

  const stats = [
    { 
      label: 'Total Properties', 
      value: propertiesCount || 0, 
      icon: 'apartment', 
      color: 'bg-primary/10 text-primary',
      href: '/admin/properties'
    },
    { 
      label: 'Active Users', 
      value: usersCount || 0, 
      icon: 'group', 
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
      href: '/admin/users'
    },
    { 
      label: 'System Health', 
      value: 'Optimal', 
      icon: 'dns', 
      color: 'bg-hint-green dark:bg-primary/20 text-primary',
      href: '#'
    },
  ];

  return (
    <div className="flex-grow w-full">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-col flex flex-1">
        {/* Welcome Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-nordic dark:text-white tracking-tight">Admin Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Welcome back. Here's what's happening with LuxeEstate today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {stats.map((stat) => (
            <Link 
              key={stat.label} 
              href={stat.href}
              className="bg-white dark:bg-[#152e2a] p-6 rounded-2xl border border-primary/10 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.label}</p>
                  <p className="text-3xl font-bold text-nordic dark:text-white mt-1 group-hover:text-primary transition-colors">
                    {stat.value}
                  </p>
                </div>
                <div className={`h-12 w-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                  <span className="material-icons text-2xl">{stat.icon}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions / Recent Activity Placeholder */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-[#152e2a] rounded-2xl border border-primary/10 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-nordic dark:text-white mb-4 flex items-center gap-2">
              <span className="material-icons text-primary">bolt</span> Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/admin/properties" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-primary/5 hover:bg-primary/10 transition-colors">
                <span className="material-icons text-primary">add_box</span>
                <span className="font-medium text-sm">Add New Property</span>
              </Link>
              <Link href="/admin/users" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-primary/5 hover:bg-primary/10 transition-colors">
                <span className="material-icons text-primary">person_add</span>
                <span className="font-medium text-sm">Manage User Roles</span>
              </Link>
            </div>
          </div>

          <div className="bg-white dark:bg-[#152e2a] rounded-2xl border border-primary/10 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-nordic dark:text-white mb-4 flex items-center gap-2">
              <span className="material-icons text-primary">history</span> System Logs
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-sm border-b border-gray-100 dark:border-primary/10 pb-3">
                <div className="h-2 w-2 mt-1.5 rounded-full bg-primary flex-shrink-0"></div>
                <div>
                  <p className="text-nordic dark:text-gray-200">Database connection synchronized</p>
                  <p className="text-gray-400 text-xs mt-0.5">Just now</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm border-b border-gray-100 dark:border-primary/10 pb-3">
                <div className="h-2 w-2 mt-1.5 rounded-full bg-primary flex-shrink-0"></div>
                <div>
                  <p className="text-nordic dark:text-gray-200">Permissions updated for property editors</p>
                  <p className="text-gray-400 text-xs mt-0.5">2 hours ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-gray-200 dark:border-primary/20 bg-white dark:bg-[#152e2a]">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-400 dark:text-gray-500">© 2026 LuxeEstate Real Estate. Admin Panel.</p>
        </div>
      </footer>
    </div>
  );
}
