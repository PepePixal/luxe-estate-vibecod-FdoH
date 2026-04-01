import React from 'react';
import { createClient } from '../../lib/supabase/server';
import Image from 'next/image';
import { cookies } from 'next/headers';
import { getDictionary, Locale } from '../../i18n';

export default async function AdminPropertiesPage() {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const locale = (cookieStore.get("NEXT_LOCALE")?.value || "es") as Locale;
  const dictionary = getDictionary(locale);
  const { data: properties } = await supabase.from('properties').select('*');

  // Fallback properties from HTML if none in DB
  const displayProperties = properties?.length ? properties : [
    {
      id: '1',
      title: 'The Nordic Villa',
      location: '12 Willow Creek Ln, Copenhagen',
      price: 1250000,
      images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuAk2ZSdNOQ0gAXqtE2fb8NByvZ3XDhK1eHyPrIVVzkKRxP--gmwVUs_dFtYH7ySMZBDJ9dUfLhxw1HqhJRxo0T5qrmKZz1GjWXADnSf4hEPvVDRm0aKTl3gRRF5M9S5wRufLo8fKI5Py_un_8jurvEW2rsKLVZXiOt9hZvHtaEHizJmZZC2ncBfdpPfu9UtyE_aFK_1NSxqRUcAyEWvWqLel7QMCA0_DAS7ch6BAEubDCw3iSjElZ-uF5TUlSkdQudUUhJJJ83mUuI'],
      bedrooms: 4,
      bathrooms: 3,
      area: 2450,
      for_rent: false,
      is_featured: false,
      is_new_arrival: false
    },
    {
      id: '2',
      title: 'Sunset Apartments',
      location: '88 Ocean Blvd, Miami',
      price: 850000,
      images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuCvjnJzYkn2uSsE2x2CSp6ta_eTDBXO0CZv61SwICEoMCfPe-cXvPfWieOb9hv9CnQctjbT43Fs4LcDrGOwXm4RhUAmZwiePudeFf6wid2-OWTpcQ1jl4SMOfOe_jSsjtjahG_azMWzAEvQ0Lsznu5nzMuAHgSN7A0vJzviwycaZsVzyYS4tVIpC1QprgwkIuolRTTXvY-OhBEuMuxtXQ4MJJH3k3FpWJX07kPgNzSqclGY5HvlrSlEEBoFvh_8Q9-JZTCFF8ipOWU'],
      bedrooms: 2,
      bathrooms: 2,
      area: 1100,
      for_rent: false,
      is_featured: false,
      is_new_arrival: false
    }
  ];

  return (
    <div className="flex-grow w-full">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-col flex flex-1">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-nordic tracking-tight">{dictionary.admin.properties.title}</h1>
            <p className="text-gray-500 mt-1">{dictionary.admin.properties.subtitle}</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="bg-white border border-gray-200 text-nordic hover:bg-gray-50 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm inline-flex items-center gap-2">
              <span className="material-icons text-base">filter_list</span> {dictionary.admin.properties.filter}
            </button>
            <button className="bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-primary/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2">
              <span className="material-icons text-base">add</span> {dictionary.admin.properties.addNew}
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between pointer-events-none">
            <div>
              <p className="text-sm font-medium text-gray-500">{dictionary.admin.properties.stats.totalListings}</p>
              <p className="text-2xl font-bold text-nordic mt-1">{displayProperties.length}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <span className="material-icons">apartment</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between pointer-events-none">
            <div>
              <p className="text-sm font-medium text-gray-500">{dictionary.admin.properties.stats.activeProperties}</p>
              <p className="text-2xl font-bold text-nordic mt-1">{displayProperties.length}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-hint-green flex items-center justify-center text-primary">
              <span className="material-icons">check_circle</span>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-primary/10 shadow-sm flex items-center justify-between pointer-events-none">
            <div>
              <p className="text-sm font-medium text-gray-500">{dictionary.admin.properties.stats.pendingSale}</p>
              <p className="text-2xl font-bold text-nordic mt-1">0</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
              <span className="material-icons">pending</span>
            </div>
          </div>
        </div>

        {/* Property List Container */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div className="col-span-6">{dictionary.admin.properties.table.details}</div>
            <div className="col-span-2">{dictionary.admin.properties.table.price}</div>
            <div className="col-span-2">{dictionary.admin.properties.table.status}</div>
            <div className="col-span-2 text-right">{dictionary.admin.properties.table.actions}</div>
          </div>

          {/* List Items from DB */}
          {displayProperties.map((property: any) => (
            <div key={property.id} className="group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 border-b border-gray-100 hover:bg-background-light transition-colors items-center">
              <div className="col-span-12 md:col-span-6 flex gap-4 items-center">
                <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                  <Image
                    src={property.images?.[0] || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAk2ZSdNOQ0gAXqtE2fb8NByvZ3XDhK1eHyPrIVVzkKRxP--gmwVUs_dFtYH7ySMZBDJ9dUfLhxw1HqhJRxo0T5qrmKZz1GjWXADnSf4hEPvVDRm0aKTl3gRRF5M9S5wRufLo8fKI5Py_un_8jurvEW2rsKLVZXiOt9hZvHtaEHizJmZZC2ncBfdpPfu9UtyE_aFK_1NSxqRUcAyEWvWqLel7QMCA0_DAS7ch6BAEubDCw3iSjElZ-uF5TUlSkdQudUUhJJJ83mUuI'}
                    alt={property.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-nordic group-hover:text-primary transition-colors cursor-pointer">{property.title}</h3>
                  <p className="text-sm text-gray-500">{property.location}</p>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bed</span> {property.bedrooms} {dictionary.property.beds}</span>
                    <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                    <span className="flex items-center gap-1"><span className="material-icons text-[14px]">bathtub</span> {property.bathrooms} {dictionary.property.baths}</span>
                    {property.area && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                        <span>{property.area} {dictionary.property.sqft}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="col-span-6 md:col-span-2">
                <div className="text-base font-semibold text-nordic">
                  {dictionary.currency.position === 'before' ? dictionary.currency.symbol : ''}
                  {property.price.toLocaleString()}
                  {dictionary.currency.position === 'after' ? ` ${dictionary.currency.symbol}` : ''}
                </div>
                <div className="text-xs text-gray-400">{property.for_rent ? dictionary.admin.properties.table.monthly : dictionary.admin.properties.table.forSale}</div>
              </div>
              <div className="col-span-6 md:col-span-2">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-hint-green text-primary border border-primary/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mr-1.5"></span>
                  {dictionary.admin.properties.table.active}
                </span>
              </div>
              <div className="col-span-12 md:col-span-2 flex items-center justify-end gap-2">
                <button className="p-2 rounded-lg text-gray-400 hover:text-primary hover:bg-hint-green/30 transition-all">
                  <span className="material-icons text-xl">edit</span>
                </button>
                <button className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all">
                  <span className="material-icons text-xl">delete_outline</span>
                </button>
              </div>
            </div>
          ))}

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div className="text-sm text-gray-500">
              {dictionary.admin.properties.pagination.showing} <span className="font-medium text-nordic">1</span> {dictionary.admin.properties.pagination.to} <span className="font-medium text-nordic">{displayProperties.length}</span> {dictionary.admin.properties.pagination.of} <span className="font-medium text-nordic">{displayProperties.length}</span> {dictionary.admin.properties.pagination.results}
            </div>
            <div className="flex gap-2">
              <button disabled className="px-3 py-1 text-sm border border-gray-200 rounded-md text-gray-600 hover:bg-white disabled:opacity-50">{dictionary.pagination.prev}</button>
              <button disabled className="px-3 py-1 text-sm border border-gray-200 rounded-md text-gray-600 hover:bg-white disabled:opacity-50">{dictionary.pagination.next}</button>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-400">© 2026 LuxeEstate Real Estate. {dictionary.admin.navbar.dashboard}.</p>
        </div>
      </footer>
    </div>
  );
}
