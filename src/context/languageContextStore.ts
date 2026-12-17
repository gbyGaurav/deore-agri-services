import { createContext } from 'react';
import type { Language } from '../types';
import { translations } from '../config/translations';

export interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: typeof translations.mr;
}

export const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
