import React from 'react';
import { cookies } from 'next/headers';
import { getDictionary, Locale } from '../../../i18n';
import PropertyForm from '../../../components/admin/PropertyForm';

export default async function AddPropertyPage() {
  const cookieStore = await cookies();
  const locale = (cookieStore.get("NEXT_LOCALE")?.value || "es") as Locale;
  const dictionary = getDictionary(locale);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-col flex flex-1">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 pb-8">
        <div className="space-y-4">
           <div>
              <h1 className="text-3xl md:text-4xl font-bold text-nordic tracking-tight mb-2">{dictionary.admin.properties.form.addTitle}</h1>
              <p className="text-base text-gray-500 max-w-2xl font-normal font-sf-pro">
                 {dictionary.admin.properties.form.subtitle}
              </p>
           </div>
        </div>
      </header>
      <PropertyForm dictionary={dictionary} />
    </main>
  );
}
