import { useContext } from 'react';
import { LanguageContext, type LanguageContextType } from './languageContextStore';

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
