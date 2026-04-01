'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '../lib/supabase';
import Image from 'next/image';

export default function AdminNavbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string>('');

  useEffect(() => {
    async function getUserData() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('id', session.user.id)
          .single();
        if (roleData) {
          setRole(roleData.role);
        }
      }
    }
    getUserData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser(session.user);
        const { data: roleData } = await supabase
          .from('user_roles')
          .select('role')
          .eq('id', session.user.id)
          .single();
        if (roleData) {
          setRole(roleData.role);
        }
      } else {
        setUser(null);
        setRole('');
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const navItems = [
    { label: 'Dashboard', href: '/admin' },
    { label: 'Properties', href: '/admin/properties' },
    { label: 'Users', href: '/admin/users' },
  ];

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <nav className="bg-white dark:bg-[#152e2a] border-b border-primary/10 dark:border-primary/20 sticky top-0 z-50 backdrop-blur-md bg-opacity-90 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <div className="flex items-center gap-12">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-2xl">apartment</span>
            <span className="font-bold text-lg text-nordic dark:text-white tracking-tight">LuxeEstate</span>
          </Link>
          <div className="hidden md:flex space-x-8">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-1 py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-primary border-b-2 border-primary dark:text-white dark:border-white'
                      : 'text-nordic/60 hover:text-primary border-b-2 border-transparent dark:text-gray-400 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-5 pr-4 border-r border-gray-200 dark:border-primary/20 h-8">
            <button className="text-nordic/60 hover:text-primary transition-colors dark:text-gray-400 dark:hover:text-white">
              <span className="material-symbols-outlined text-xl">search</span>
            </button>
            <button className="text-nordic/60 hover:text-primary transition-colors relative dark:text-gray-400 dark:hover:text-white">
              <span className="material-symbols-outlined text-xl">notifications</span>
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-[#152e2a]"></span>
            </button>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-end">
              <span className="text-[13px] font-bold text-nordic dark:text-white leading-tight">
                {user?.email || '...'}
              </span>
              <span className="text-[11px] font-medium text-nordic/60 dark:text-gray-400 leading-tight">
                {role ? capitalize(role === 'admin' ? 'Administrator' : role) : '...'}
              </span>
            </div>
            <div className="h-9 w-9 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden ring-2 ring-white dark:ring-primary/20 relative">
              <Image 
                src={user?.user_metadata?.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuDOGZK5Jq_Tqk2BeXWfDxdvC2hZTk8NkXNHZOtopr3wzo5wRJePwR6Et_adclI555nmrESUtcgsw4X_Ma93qr0_RpbhJZUwJoP9VlTB7WwH1rht3HXqwi_zi2VLEQKYYZaBo4jhEYrPpHFoX77JHQvI8E2FYvsCWf_zJATSQfBVzGa4e3uMQrTLGzBJZI0D3dpIcWbedg_0ArvWQZGCyPR8Xq5oTrWnb7D7Ge2geZrlnGgv7Fy_lu3486yJYbQ7Z2nt6HyEeUrDwrk"} 
                alt="Profile" 
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
