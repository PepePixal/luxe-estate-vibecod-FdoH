'use client';

import React, { createContext, useContext } from 'react';
import type { Dictionary, Locale } from './index';

interface I18nContextType {
  dictionary: Dictionary;
  locale: Locale;
}

const I18nContext = createContext<I18nContextType | null>(null);

export const I18nProvider = ({ 
  children, 
  dictionary,
  locale
}: { 
  children: React.ReactNode; 
  dictionary: Dictionary;
  locale: Locale;
}) => {
  return (
    <I18nContext.Provider value={{ dictionary, locale }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};
