import es from './dictionaries/es.json';
import en from './dictionaries/en.json';

export type Dictionary = typeof es;
export type Locale = 'es' | 'en';

const dictionaries: Record<Locale, Dictionary> = {
  es,
  en,
};

export const getDictionary = (locale: Locale = 'es'): Dictionary => {
  return dictionaries[locale] || dictionaries.es;
};
