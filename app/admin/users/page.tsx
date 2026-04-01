import React from 'react';
import { cookies } from 'next/headers';
import { createClient } from '../../lib/supabase/server';
import { UserCard } from './UserCard';
import { getDictionary, Locale } from '../../i18n';

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const locale = (cookieStore.get("NEXT_LOCALE")?.value || "es") as Locale;
  const dictionary = getDictionary(locale);

  // Fetch users ordered by role (admins first, then others)
  const { data: users } = await supabase
    .from('user_roles')
    .select('*')
    .order('role', { ascending: true }); // 'admin' starts with a, so it goes first usually

  const safeUsers = users || [];

  return (
    <>
      <header className="w-full pt-8 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-nordic">{dictionary.admin.users.title}</h1>
            <p className="text-nordic/60 mt-1 text-sm">{dictionary.admin.users.subtitle}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-icons text-nordic/40 group-focus-within:text-primary text-xl">search</span>
              </div>
              <input
                type="text"
                placeholder={dictionary.admin.users.searchPlaceholder}
                className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-white text-nordic shadow-sm placeholder-nordic/30 focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm"
              />
            </div>
            <button className="inline-flex items-center justify-center px-4 py-2.5 border border-primary text-sm font-medium rounded-lg text-primary bg-transparent hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors whitespace-nowrap">
              <span className="material-icons text-lg mr-2">add</span>
              {dictionary.admin.users.addUser}
            </button>
          </div>
        </div>
        <div className="mt-8 flex gap-6 border-b border-nordic/10 overflow-x-auto">
          <button className="pb-3 text-sm font-semibold text-primary border-b-2 border-primary">{dictionary.admin.users.tabs.all}</button>
          <button className="pb-3 text-sm font-medium text-nordic/60 hover:text-nordic transition-colors">{dictionary.admin.users.tabs.agents}</button>
          <button className="pb-3 text-sm font-medium text-nordic/60 hover:text-nordic transition-colors">{dictionary.admin.users.tabs.brokers}</button>
          <button className="pb-3 text-sm font-medium text-nordic/60 hover:text-nordic transition-colors">{dictionary.admin.users.tabs.admins}</button>
        </div>
      </header>

      <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 space-y-4">
        {/* Table Headers */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-nordic/50 mb-2">
          <div className="col-span-4">{dictionary.admin.users.table.details}</div>
          <div className="col-span-3">{dictionary.admin.users.table.roleStatus}</div>
          <div className="col-span-3">{dictionary.admin.users.table.performance}</div>
          <div className="col-span-2 text-right">{dictionary.admin.users.table.actions}</div>
        </div>

        {/* User Items */}
        {safeUsers.map((u: any) => (
          <UserCard key={u.id} user={u} />
        ))}
      </main>

      {/* Footer / Pagination matching the specific design */}
      <footer className="mt-auto border-t border-nordic/5 bg-background-light py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-nordic/60">
                {dictionary.admin.users.pagination.showing} <span className="font-medium text-nordic">1</span> {dictionary.admin.users.pagination.to} <span className="font-medium text-nordic">{safeUsers.length}</span> {dictionary.admin.users.pagination.of} <span className="font-medium text-nordic">{safeUsers.length}</span> {dictionary.admin.users.pagination.users}
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-none -space-x-px" aria-label="Pagination">
                <button disabled className="relative inline-flex items-center px-2 py-2 rounded-l-md text-sm font-medium text-nordic/50 disabled:opacity-50 hover:text-primary transition-colors">
                  <span className="sr-only">{dictionary.pagination.prev}</span>
                  <span className="material-icons text-xl">chevron_left</span>
                </button>
                <button disabled aria-current="page" className="z-10 bg-primary text-white relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 shadow-sm">
                  1
                </button>
                <button disabled className="relative inline-flex items-center px-2 py-2 rounded-r-md text-sm font-medium text-nordic/50 disabled:opacity-50 hover:text-primary transition-colors">
                  <span className="sr-only">{dictionary.pagination.next}</span>
                  <span className="material-icons text-xl">chevron_right</span>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
