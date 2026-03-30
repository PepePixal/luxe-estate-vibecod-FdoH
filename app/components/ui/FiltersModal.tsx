'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from '../../i18n/I18nContext';

interface FiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FiltersModal({ isOpen, onClose }: FiltersModalProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { dictionary } = useTranslation();

  const [location, setLocation] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [type, setType] = useState('Any Type');
  const [bedrooms, setBedrooms] = useState(0);
  const [bathrooms, setBathrooms] = useState(0);

  // Sync state with URL when modal opens
  useEffect(() => {
    if (isOpen) {
      setLocation(searchParams.get('location') || '');
      setMinPrice(searchParams.get('minPrice') || '');
      setMaxPrice(searchParams.get('maxPrice') || '');
      setType(searchParams.get('type') || 'Any Type');
      setBedrooms(parseInt(searchParams.get('bedrooms') || '0', 10));
      setBathrooms(parseInt(searchParams.get('bathrooms') || '0', 10));
    }
  }, [isOpen, searchParams]);

  if (!isOpen) return null;

  const handleApply = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (location) params.set('location', location); else params.delete('location');
    if (minPrice) params.set('minPrice', minPrice.replace(/,/g, '')); else params.delete('minPrice');
    if (maxPrice) params.set('maxPrice', maxPrice.replace(/,/g, '')); else params.delete('maxPrice');
    if (type && type !== 'Any Type' && type !== 'All') params.set('type', type); else params.delete('type');
    if (bedrooms > 0) params.set('bedrooms', bedrooms.toString()); else params.delete('bedrooms');
    if (bathrooms > 0) params.set('bathrooms', bathrooms.toString()); else params.delete('bathrooms');
    
    params.set('page', '1'); // reset pagination
    router.push(`/?${params.toString()}`);
    onClose();
  };

  const handleClear = () => {
    setLocation('');
    setMinPrice('');
    setMaxPrice('');
    setType('Any Type');
    setBedrooms(0);
    setBathrooms(0);
    router.push('/');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Modal Overlay */}
      <div 
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-10 transition-opacity"
        onClick={onClose}
      ></div>

      {/* Main Modal Container */}
      <div className="relative z-20 w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-left">
        
        {/* Header */}
        <header className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-30">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{dictionary.search.filters}</h1>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500"
          >
            <span className="material-icons">close</span>
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar p-8 space-y-10">
          {/* Section 1: Location */}
          <section>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Location</label>
            <div className="relative group">
              <span className="material-icons absolute left-4 top-3.5 text-gray-400 group-focus-within:text-mosque transition-colors">location_on</span>
              <input 
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border-0 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-mosque focus:bg-white transition-all shadow-sm" 
                placeholder={dictionary.search.placeholder} 
                type="text" 
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </section>

          {/* Section 2: Price Range */}
          <section>
            <div className="flex justify-between items-end mb-4">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">{dictionary.filters.priceRange}</label>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">{dictionary.filters.minPrice}</label>
                <div className="flex items-center">
                  {dictionary.currency.position === 'before' && <span className="text-gray-400 mr-1">{dictionary.currency.symbol}</span>}
                  <input 
                    className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm" 
                    type="number" 
                    placeholder="0"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                  {dictionary.currency.position === 'after' && <span className="text-gray-400 ml-1">{dictionary.currency.symbol}</span>}
                </div>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">{dictionary.filters.maxPrice}</label>
                <div className="flex items-center">
                  {dictionary.currency.position === 'before' && <span className="text-gray-400 mr-1">{dictionary.currency.symbol}</span>}
                  <input 
                    className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm" 
                    type="number" 
                    placeholder={dictionary.filters.any}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                  {dictionary.currency.position === 'after' && <span className="text-gray-400 ml-1">{dictionary.currency.symbol}</span>}
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Property Details */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">{dictionary.filters.propertyType}</label>
              <div className="relative">
                <select 
                  className="w-full bg-gray-50 border-0 rounded-lg py-3 pl-4 pr-10 text-gray-900 appearance-none focus:ring-2 focus:ring-mosque cursor-pointer"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="Any Type">{dictionary.filters.allTypes}</option>
                  <option value="House">{dictionary.search.types.House}</option>
                  <option value="Apartment">{dictionary.search.types.Apartment}</option>
                  <option value="Villa">{dictionary.search.types.Villa}</option>
                  <option value="Penthouse">{dictionary.search.types.Penthouse}</option>
                </select>
                <span className="material-icons absolute right-3 top-3 text-gray-400 pointer-events-none">expand_more</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">{dictionary.filters.bedrooms}</span>
                <div className="flex items-center space-x-3 bg-gray-50 rounded-full p-1">
                  <button 
                    onClick={() => setBedrooms(Math.max(0, bedrooms - 1))}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque transition-colors"
                  >
                    <span className="material-icons text-base">remove</span>
                  </button>
                  <span className="text-sm font-semibold w-6 text-center">{bedrooms > 0 ? `${bedrooms}+` : dictionary.filters.any}</span>
                  <button 
                    onClick={() => setBedrooms(bedrooms + 1)}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                  >
                    <span className="material-icons text-base">add</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-900">{dictionary.filters.bathrooms}</span>
                <div className="flex items-center space-x-3 bg-gray-50 rounded-full p-1">
                  <button 
                    onClick={() => setBathrooms(Math.max(0, bathrooms - 1))}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque transition-colors"
                  >
                    <span className="material-icons text-base">remove</span>
                  </button>
                  <span className="text-sm font-semibold w-6 text-center">{bathrooms > 0 ? `${bathrooms}+` : dictionary.filters.any}</span>
                  <button 
                    onClick={() => setBathrooms(bathrooms + 1)}
                    className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors"
                  >
                    <span className="material-icons text-base">add</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Amenities (Visual Only for now) */}
          <section className="opacity-50 pointer-events-none">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
              {dictionary.property.amenities} {/* Coming soon conceptually but can just say amenities */}
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <label className="cursor-pointer group relative">
                <input className="peer sr-only" type="checkbox" disabled />
                <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm flex items-center justify-center gap-2">
                  <span className="material-icons text-lg">pool</span> {dictionary.property.amenityList.pool}
                </div>
              </label>
              <label className="cursor-pointer group relative">
                <input className="peer sr-only" type="checkbox" disabled />
                <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm flex items-center justify-center gap-2">
                  <span className="material-icons text-lg">fitness_center</span> Gym
                </div>
              </label>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-100 px-8 py-6 sticky bottom-0 z-30 flex items-center justify-between">
          <button 
            onClick={handleClear}
            className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors underline decoration-gray-300 underline-offset-4"
          >
            {dictionary.filters.clear}
          </button>
          <button 
            onClick={handleApply}
            className="bg-mosque hover:bg-mosque/90 text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-mosque/30 transition-all hover:shadow-mosque/40 flex items-center gap-2 transform active:scale-95"
          >
            {dictionary.filters.apply}
            <span className="material-icons text-sm">arrow_forward</span>
          </button>
        </footer>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
