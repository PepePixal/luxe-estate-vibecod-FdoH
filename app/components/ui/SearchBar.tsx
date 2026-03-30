'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import FiltersModal from './FiltersModal';
import { useTranslation } from '../../i18n/I18nContext';

export default function SearchBar() {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dictionary } = useTranslation();

  const currentType = searchParams.get('type') || 'All';
  const currentLocation = searchParams.get('location') || '';

  const [locationStr, setLocationStr] = useState(currentLocation);

  const handleSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (locationStr) params.set('location', locationStr);
    else params.delete('location');
    params.set('page', '1'); // reset pagination
    router.push(`/?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleTypeSelect = (type: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (type !== 'All') params.set('type', type);
    else params.delete('type');
    params.set('page', '1');
    router.push(`/?${params.toString()}`);
  };

  const typeClasses = (type: string) => 
    `whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all ${
      currentType === type 
      ? 'bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10 hover:-translate-y-0.5' 
      : 'bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5'
    }`;

  // Use raw types for exact matching in dictionary without worrying about spaces and symbols
  return (
    <div className="max-w-3xl mx-auto text-center space-y-8">
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-nordic-dark leading-tight">
        {dictionary.search.titlePrefix} <span className="relative inline-block">
          <span className="relative z-10 font-medium">{dictionary.search.titleHighlight}</span>
          <span className="absolute bottom-2 left-0 w-full h-3 bg-mosque/20 -rotate-1 z-0"></span>
        </span>{dictionary.search.titleSuffix}
      </h1>

      <div className="relative group max-w-2xl mx-auto">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <span className="material-icons text-nordic-muted text-2xl group-focus-within:text-mosque transition-colors">search</span>
        </div>
        <input 
          className="block w-full pl-12 pr-4 py-4 rounded-xl border-none bg-white text-nordic-dark shadow-soft placeholder-nordic-muted/60 focus:outline-none focus:ring-2 focus:ring-mosque transition-all text-lg" 
          placeholder={dictionary.search.placeholder} 
          type="text" 
          value={locationStr}
          onChange={(e) => setLocationStr(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button 
          onClick={handleSearch}
          className="absolute inset-y-2 right-2 px-6 bg-mosque hover:bg-mosque/90 text-white font-medium rounded-lg transition-colors flex items-center justify-center shadow-lg shadow-mosque/20"
        >
          {dictionary.search.button}
        </button>
      </div>

      <div className="flex items-center justify-center gap-3 overflow-x-auto hide-scroll py-2 px-4 -mx-4">
        <button onClick={() => handleTypeSelect('All')} className={typeClasses('All')}>
          {dictionary.search.types.All}
        </button>
        <button onClick={() => handleTypeSelect('House')} className={typeClasses('House')}>
          {dictionary.search.types.House}
        </button>
        <button onClick={() => handleTypeSelect('Apartment')} className={typeClasses('Apartment')}>
          {dictionary.search.types.Apartment}
        </button>
        <button onClick={() => handleTypeSelect('Villa')} className={typeClasses('Villa')}>
          {dictionary.search.types.Villa}
        </button>
        <button onClick={() => handleTypeSelect('Penthouse')} className={typeClasses('Penthouse')}>
          {dictionary.search.types.Penthouse}
        </button>
        <div className="w-px h-6 bg-nordic-dark/10 mx-2"></div>
        <button 
          onClick={() => setIsFiltersOpen(true)}
          className="whitespace-nowrap flex items-center gap-1 px-4 py-2 rounded-full text-nordic-dark font-medium text-sm hover:bg-black/5 transition-colors"
        >
          <span className="material-icons text-base">tune</span> {dictionary.search.filters}
        </button>
      </div>

      <FiltersModal 
        isOpen={isFiltersOpen} 
        onClose={() => setIsFiltersOpen(false)} 
      />
    </div>
  );
}
