import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { MessageCircle, Phone } from 'lucide-react';

export const FloatingActions: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <>
      {/* Mobile Bottom Sticky Bar (< 640px) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-agri-200 p-2.5 sm:hidden shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div className="grid grid-cols-2 gap-2 max-w-md mx-auto">
          <a
            href={businessConfig.phone.telLink}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 text-white font-bold text-sm shadow-sm transition-all tap-target"
          >
            <Phone className="w-4 h-4 text-amberGold-400" />
            <span>{t.floating.call}</span>
          </a>

          <a
            href={getWhatsAppGeneralLink(language)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all tap-target"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>{t.floating.whatsapp}</span>
          </a>
        </div>
      </div>

      {/* Desktop / Tablet Floating WhatsApp Button (>= 640px) */}
      <div className="hidden sm:block fixed bottom-6 left-6 z-40">
        <a
          href={getWhatsAppGeneralLink(language)}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl transition-all"
          aria-label="Contact on WhatsApp"
        >
          <MessageCircle className="w-5 h-5 fill-white" />
          <span>{t.contact.whatsappChatBtn}</span>
        </a>
      </div>
    </>
  );
};
