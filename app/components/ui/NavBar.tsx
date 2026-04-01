'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useTranslation } from '../../i18n/I18nContext';
import { supabase } from '../../lib/supabase';
import type { Locale } from '../../i18n';

export default function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { dictionary, locale } = useTranslation();

  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const fetchRole = async (userId: string) => {
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('id', userId)
        .single();
      if (data) setRole(data.role);
    } catch (e) {
      // Ignorar errores de red temporales
    }
  };

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return;
      setUser(session?.user ?? null);
      if (session?.user) fetchRole(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return;
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchRole(session.user.id);
      } else {
        setRole('');
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const toggleDropdown = () => {
    const nextState = !isDropdownOpen;
    setIsDropdownOpen(nextState);
    if (nextState && user && !role) {
      fetchRole(user.id);
    }
  };

  // Do not render global NavBar on admin pages
  // Note: This check must happen after all hooks to comply with React rules
  if (pathname.startsWith('/admin')) {
    return null;
  }

  const handleSignOut = async () => {
    setIsDropdownOpen(false);
    setUser(null);
    setRole('');
    try {
      await supabase.auth.signOut();
      router.refresh();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    document.cookie = `NEXT_LOCALE=${e.target.value}; path=/; max-age=31536000`;
    router.refresh();
  };

  return (
    <nav className="sticky top-0 z-50 bg-background-light/95 backdrop-blur-md border-b border-nordic-dark/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-nordic-dark flex items-center justify-center">
              <span className="material-icons text-white text-lg">apartment</span>
            </div>
            <span className="text-xl font-semibold tracking-tight text-nordic-dark">LuxeEstate</span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            <a className="text-mosque font-medium text-sm border-b-2 border-mosque px-1 py-1" href="#">{dictionary.nav.buy}</a>
            <a className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all" href="#">{dictionary.nav.rent}</a>
            <a className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all" href="#">{dictionary.nav.sell}</a>
            <a className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all" href="#">{dictionary.nav.savedHomes}</a>
          </div>

          <div className="flex items-center space-x-6">
            <button className="text-nordic-dark hover:text-mosque transition-colors">
              <span className="material-icons">search</span>
            </button>
            <button className="text-nordic-dark hover:text-mosque transition-colors relative">
              <span className="material-icons">notifications_none</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-background-light"></span>
            </button>
            {user ? (
              <div className="relative">
                <button 
                  onClick={toggleDropdown}
                  className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden ring-2 ring-transparent hover:ring-mosque transition-all ml-2"
                >
                  <img alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" src={user.user_metadata?.avatar_url || "https://lh3.googleusercontent.com/aida-public/AB6AXuCAWhQZ663Bd08kmzjbOPmUk4UIxYooNONShMEFXLR-DtmVi6Oz-TiaY77SPwFk7g0OobkeZEOMvt6v29mSOD0Xm2g95WbBG3ZjWXmiABOUwGU0LOySRfVDo-JTXQ0-gtwjWxbmue0qDm91m-zEOEZwAW6iRFB1qC1bAU-wkjxm67Sbztq8w7srHkFT9bVEC86qG-FzhOBTomhAurNRmx9l8Yfqabk328NfdKuVLckgCdaPsNFE3yN65MeoRi05GA_gXIMwG4YDIeA"} />
                </button>
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg py-1 border border-gray-100 z-50">
                    {role === 'admin' && (
                      <Link 
                        href="/admin"
                        className="block w-full text-left px-4 py-2 text-sm text-nordic-dark hover:bg-gray-50"
                        onClick={() => setIsDropdownOpen(false)}
                      >
                        Administrar
                      </Link>
                    )}
                    <button 
                      onClick={handleSignOut}
                      className="block w-full text-left px-4 py-2 text-sm text-nordic-dark hover:bg-gray-50"
                    >
                      {dictionary.nav.logout}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="ml-2 text-sm font-medium text-white bg-mosque hover:bg-primary-dark px-4 py-2 rounded-lg transition-colors">
                {dictionary.nav.login}
              </Link>
            )}
            <div className="flex items-center gap-2 pl-2 border-l border-nordic-dark/10 ml-2">
              <select 
                value={locale} 
                onChange={handleLanguageChange}
                className="bg-transparent text-sm font-medium text-nordic-dark outline-none cursor-pointer hover:text-mosque transition-colors"
                aria-label="Language selector"
              >
                <option value="es">ES</option>
                <option value="en">EN</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu (initially hidden) */}
      <div className="md:hidden border-t border-nordic-dark/5 bg-background-light overflow-hidden h-0 transition-all duration-300">
        <div className="px-4 py-2 space-y-1">
          <a className="block px-3 py-2 rounded-md text-base font-medium text-mosque bg-mosque/10" href="#">{dictionary.nav.buy}</a>
          <a className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5" href="#">{dictionary.nav.rent}</a>
          <a className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5" href="#">{dictionary.nav.sell}</a>
          <a className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5" href="#">{dictionary.nav.savedHomes}</a>
        </div>
      </div>
    </nav>
  );
}
