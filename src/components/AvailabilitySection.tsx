import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { MapPin, Clock, Info, Compass, Phone, MessageCircle } from 'lucide-react';

export const AvailabilitySection: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <section id="availability" className="py-16 sm:py-20 bg-cream-100/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-100 text-agri-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Compass className="w-4 h-4 text-agri-700" />
            <span>{t.availability.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.availability.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-800 leading-relaxed">
            {t.availability.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-agri-200 shadow-soft space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-agri-50 border border-agri-200 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-agri-800" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-agri-700 uppercase tracking-wide">{t.availability.locationLabel}</h3>
                <p className="text-base font-bold text-agri-950 mt-0.5">{t.availability.locationValue}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-4 border-t border-agri-100">
              <div className="w-10 h-10 rounded-xl bg-agri-50 border border-agri-200 flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5 text-agri-800" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-agri-700 uppercase tracking-wide">{t.availability.areaLabel}</h3>
                <p className="text-sm font-semibold text-agri-900 mt-0.5">{t.availability.areaValue}</p>
                <p className="text-xs font-medium text-earth-800 mt-1">{t.availability.trolleyAreaNote}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-agri-200 shadow-soft space-y-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amberGold-50 border border-amberGold-200 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-amberGold-700" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-agri-700 uppercase tracking-wide">{t.availability.hoursLabel}</h3>
                <p className="text-sm font-bold text-agri-950 mt-0.5">{t.availability.hoursValue}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 pt-4 border-t border-agri-100">
              <div className="w-10 h-10 rounded-xl bg-amberGold-50 border border-amberGold-200 flex items-center justify-center shrink-0">
                <Info className="w-5 h-5 text-amberGold-700" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-agri-700 uppercase tracking-wide">{t.availability.quoteLabel}</h3>
                <p className="text-sm text-agri-800 mt-0.5 leading-relaxed">{t.availability.quoteValue}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={businessConfig.phone.telLink}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-sm font-bold shadow-sm transition-all tap-target"
          >
            <Phone className="w-4 h-4 text-amberGold-400" />
            <span>{businessConfig.phone.display}</span>
          </a>
          <a
            href={getWhatsAppGeneralLink(language)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-sm transition-all tap-target"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>{t.hero.ctaWhatsapp}</span>
          </a>
        </div>
      </div>
    </section>
  );
};
