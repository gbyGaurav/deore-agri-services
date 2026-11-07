import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { MessageCircle, Phone } from 'lucide-react';

export const FloatingActions: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <>
      {/* =========================================================
          1. MOBILE BOTTOM STICKY BAR (Visible on screens < 640px)
          Designed specifically for farmers on smartphones.
          Provides immediate 1-tap call and 1-tap WhatsApp access.
         ========================================================= */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-agri-200/90 p-2.5 sm:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
          {/* Direct Call Button */}
          <a
            href={businessConfig.phone.telLink}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 active:scale-95 text-white font-bold text-sm shadow-sm transition-all"
          >
            <Phone className="w-4 h-4 text-amberGold-400" />
            <span>{t.floating.call}</span>
          </a>

          {/* WhatsApp Direct Button */}
          <a
            href={getWhatsAppGeneralLink(language)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-sm shadow-md transition-all"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>{t.floating.whatsapp}</span>
          </a>
        </div>
      </div>

      {/* =========================================================
          2. DESKTOP / TABLET FLOATING WHATSAPP BUTTON (>= 640px)
          Bottom-right corner with pulse indicator and tooltip.
         ========================================================= */}
      <div className="hidden sm:block fixed bottom-6 right-6 z-40">
        <a
          href={getWhatsAppGeneralLink(language)}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-2xl hover:shadow-emerald-600/50 hover:scale-105 active:scale-95 transition-all duration-300"
          aria-label="Contact on WhatsApp"
        >
          <div className="relative">
            <MessageCircle className="w-6 h-6 fill-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amberGold-400 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amberGold-400 rounded-full" />
          </div>
          <span className="pr-1 tracking-wide">
            {language === 'mr' ? 'WhatsApp वर बोला' : 'Chat on WhatsApp'}
          </span>
        </a>
      </div>
    </>
  );
};
