'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { supabase } from '../lib/supabase';
import Image from 'next/image';
import { useTranslation } from '../i18n/I18nContext';

export default function AdminNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { dictionary } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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
    { label: dictionary.admin.navbar.dashboard, href: '/admin' },
    { label: dictionary.admin.navbar.properties, href: '/admin/properties' },
    { label: dictionary.admin.navbar.users, href: '/admin/users' },
  ];

  const handleSignOut = async () => {
    setIsDropdownOpen(false);
    setUser(null);
    setRole('');
    try {
      await supabase.auth.signOut();
      router.push('/');
      router.refresh();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <nav className="bg-white border-b border-primary/10 sticky top-0 z-50 backdrop-blur-md bg-opacity-90 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <div className="flex items-center gap-12">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-2xl">apartment</span>
            <span className="font-bold text-lg text-nordic tracking-tight">LuxeEstate</span>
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
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-nordic/60 hover:text-primary border-b-2 border-transparent'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-5 pr-4 border-r border-gray-200 h-8">
            <button className="text-nordic/60 hover:text-primary transition-colors">
              <span className="material-symbols-outlined text-xl">search</span>
            </button>
            <button className="text-nordic/60 hover:text-primary transition-colors relative">
              <span className="material-symbols-outlined text-xl">notifications</span>
              <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
          </div>

          <div className="relative">
            <div 
              className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={toggleDropdown}
            >
              <div className="flex flex-col items-end">
                <span className="text-[13px] font-bold text-nordic leading-tight">
                  {user?.email || '...'}
                </span>
                <span className="text-[11px] font-medium text-nordic/60 leading-tight">
                  {role ? (role === 'admin' ? dictionary.admin.navbar.administrator : capitalize(role)) : '...'}
                </span>
              </div>
              <div className="h-9 w-9 rounded-full bg-gray-200 overflow-hidden ring-2 ring-white relative">
                <Image 
                  src={user?.user_metadata?.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuDOGZK5Jq_Tqk2BeXWfDxdvC2hZTk8NkXNHZOtopr3wzo5wRJePwR6Et_adclI555nmrESUtcgsw4X_Ma93qr0_RpbhJZUwJoP9VlTB7WwH1rht3HXqwi_zi2VLEQKYYZaBo4jhEYrPpHFoX77JHQvI8E2FYvsCWf_zJATSQfBVzGa4e3uMQrTLGzBJZI0D3dpIcWbedg_0ArvWQZGCyPR8Xq5oTrWnb7D7Ge2geZrlnGgv7Fy_lu3486yJYbQ7Z2nt6HyEeUrDwrk"} 
                  alt="Profile"
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
            </div>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg py-1 border border-gray-100 z-50">
                <button 
                  onClick={handleSignOut}
                  className="block w-full text-left px-4 py-2 text-sm text-nordic hover:bg-gray-50 transition-colors"
                >
                  {dictionary.nav.logout}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
