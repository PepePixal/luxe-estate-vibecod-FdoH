import React from'react';
import { createClient } from'../lib/supabase/server';
import Link from'next/link';
import { cookies } from'next/headers';
import { getDictionary, Locale } from'../i18n';

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const locale = (cookieStore.get("NEXT_LOCALE")?.value || "es") as Locale;
  const dictionary = getDictionary(locale);
  
  // Fetch statistics
  const { count: propertiesCount } = await supabase
    .from('properties')
    .select('*', { count: 'exact', head: true });
  
  const { count: usersCount } = await supabase
    .from('user_roles')
    .select('*', { count: 'exact', head: true });

  const stats = [
    { 
      label: dictionary.admin.dashboard.stats.totalProperties, 
      value: propertiesCount || 0, 
      icon: 'apartment', 
      color: 'bg-primary/10 text-primary',
      href: '/admin/properties'
    },
    { 
      label: dictionary.admin.dashboard.stats.activeUsers, 
      value: usersCount || 0, 
      icon: 'group', 
      color: 'bg-blue-100 text-blue-600',
      href: '/admin/users'
    },
    { 
      label: dictionary.admin.dashboard.stats.systemHealth, 
      value: dictionary.admin.dashboard.stats.optimal, 
      icon: 'dns', 
      color: 'bg-hint-green text-primary',
      href: '#'
    },
  ];

  return (
    <div className="flex-grow w-full">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-col flex flex-1">
        {/* Welcome Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-nordic tracking-tight">{dictionary.admin.dashboard.title}</h1>
          <p className="text-gray-500 mt-2">{dictionary.admin.dashboard.welcome}</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {stats.map((stat) => (
            <Link 
              key={stat.label} 
              href={stat.href}
              className="bg-white p-6 rounded-2xl border border-primary/10 shadow-sm hover:shadow-md transition-all group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                  <p className="text-3xl font-bold text-nordic mt-1 group-hover:text-primary transition-colors">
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
          <div className="bg-white rounded-2xl border border-primary/10 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-nordic mb-4 flex items-center gap-2">
              <span className="material-icons text-primary">bolt</span> {dictionary.admin.dashboard.quickActions.title}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/admin/properties" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-primary/10 transition-colors">
                <span className="material-icons text-primary">add_box</span>
                <span className="font-medium text-sm">{dictionary.admin.dashboard.quickActions.addProperty}</span>
              </Link>
              <Link href="/admin/users" className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 hover:bg-primary/10 transition-colors">
                <span className="material-icons text-primary">person_add</span>
                <span className="font-medium text-sm">{dictionary.admin.dashboard.quickActions.manageRoles}</span>
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-primary/10 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-nordic mb-4 flex items-center gap-2">
              <span className="material-icons text-primary">history</span> {dictionary.admin.dashboard.systemLogs.title}
            </h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-sm border-b border-gray-100 pb-3">
                <div className="h-2 w-2 mt-1.5 rounded-full bg-primary flex-shrink-0"></div>
                <div>
                  <p className="text-nordic">{dictionary.admin.dashboard.systemLogs.dbSync}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{dictionary.admin.dashboard.systemLogs.justNow}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm border-b border-gray-100 pb-3">
                <div className="h-2 w-2 mt-1.5 rounded-full bg-primary flex-shrink-0"></div>
                <div>
                  <p className="text-nordic">{dictionary.admin.dashboard.systemLogs.permissionsUpdate}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{dictionary.admin.dashboard.systemLogs.hoursAgo.replace('{count}', '2')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-400">{dictionary.admin.dashboard.footer}</p>
        </div>
      </footer>
    </div>
  );
}
