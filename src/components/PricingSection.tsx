import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { fieldServiceRates, trolleyDistanceRates } from '../config/pricing';
import { businessConfig, getWhatsAppContractLink, getWhatsAppServiceLink } from '../config/business';
import { ServiceIcon } from './ServiceIcon';
import type { ServiceId } from '../types';
import {
  MessageCircle,
  AlertCircle,
  Tag,
  Truck,
  Phone,
  Send,
  FileCheck2,
  MapPin,
} from 'lucide-react';

interface PricingSectionProps {
  onRequestService: (serviceId: ServiceId) => void;
  onRequestContract: () => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  onRequestService,
  onRequestContract,
}) => {
  const { language, t } = useLanguage();
  const trolleyWaLink = getWhatsAppServiceLink(
    'कृषी ट्रॉली सेवा (Agricultural Trolley)',
    'Agricultural Trolley Services',
    language
  );

  return (
    <section id="pricing" className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header (c50f80e clean style) */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amberGold-100 text-amberGold-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Tag className="w-4 h-4 text-amberGold-600" />
            <span>{t.pricing.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.pricing.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-700 font-normal leading-relaxed mb-5">
            {t.pricing.subheading}
          </p>
          <div className="inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-900 text-xs sm:text-sm font-extrabold border border-emerald-200">
            <span>{t.pricing.negotiableBadge}</span>
            <span className="text-emerald-600">•</span>
            <span className="inline-flex items-center gap-1 font-bold">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              {t.pricing.fieldServicesScope}
            </span>
          </div>
        </div>

        {/* 5 Field / Cultivation Service Pricing Cards (c50f80e card layout) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {fieldServiceRates.map((item) => (
            <div
              key={item.serviceId}
              className="rounded-2xl p-6 bg-cream-50/70 border border-agri-200/90 shadow-soft hover:shadow-card hover:border-agri-400 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-white border border-agri-200 flex items-center justify-center shrink-0 shadow-sm">
                      <ServiceIcon iconName={item.iconName} className="w-4 h-4 text-agri-800" />
                    </span>
                    <h3 className="text-lg font-bold text-agri-950 leading-snug">
                      {item.serviceName[language]}
                    </h3>
                  </div>
                  <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    {t.pricing.negotiableTag}
                  </span>
                </div>

                <div className="bg-white rounded-xl p-4 border border-agri-100 mb-5 shadow-sm">
                  <div className="flex items-center justify-between text-xs text-agri-700 mb-1">
                    <span>{language === 'mr' ? 'मोजणी एकक' : 'Pricing Unit'}</span>
                    <span className="font-semibold text-agri-900 bg-agri-50 px-2.5 py-0.5 rounded">
                      {item.unit[language]}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-agri-100 flex items-center justify-between">
                    <span className="text-xs text-agri-700 font-medium">
                      {language === 'mr' ? 'दर' : 'Rate'}
                    </span>
                    <span className="text-xl font-extrabold text-agri-950">
                      {item.rateDisplay[language]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onRequestService(item.serviceId)}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
                >
                  <Send className="w-4 h-4 text-amberGold-400" />
                  <span>{t.pricing.enquireBtn}</span>
                </button>
                <a
                  href={businessConfig.phone.telLink}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-white hover:bg-agri-100 text-agri-900 text-xs font-bold border border-agri-200 transition-colors tap-target"
                  aria-label={`${t.pricing.trolleyCallBtn}: ${item.serviceName[language]}`}
                >
                  <Phone className="w-4 h-4 text-agri-700" />
                </a>
              </div>
            </div>
          ))}

          {/* Agricultural Trolley Summary Card inside grid so desktop grid is balanced (6 cards = 3x2!) */}
          <div className="rounded-2xl p-6 bg-cream-50/70 border border-agri-200/90 shadow-soft hover:shadow-card hover:border-agri-400 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-agri-800 text-amberGold-300 flex items-center justify-center shrink-0 shadow-sm">
                    <Truck className="w-4 h-4" />
                  </span>
                  <h3 className="text-lg font-bold text-agri-950 leading-snug">
                    {t.pricing.trolleyTitle}
                  </h3>
                </div>
                <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  {t.pricing.negotiableTag}
                </span>
              </div>

              <span className="inline-block mb-3 px-2.5 py-0.5 rounded bg-amberGold-100 text-amberGold-900 text-[11px] font-bold border border-amberGold-200">
                {t.pricing.trolleyScopeBadge}
              </span>

              <div className="bg-white rounded-xl p-3.5 border border-agri-100 mb-4 shadow-sm divide-y divide-agri-100">
                {trolleyDistanceRates.map((band) => (
                  <div key={band.id} className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-agri-900">{band.distanceLabel[language]}</span>
                    <span
                      className={`text-right font-extrabold ${
                        band.isConfirmedAmount ? 'text-agri-950 text-sm' : 'text-earth-700'
                      }`}
                    >
                      {band.rateText[language]}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-amberGold-900 bg-amber-50 border border-amber-200 rounded-lg p-2.5 mb-4 font-medium leading-relaxed">
                {t.pricing.trolleyNote}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onRequestService('tractor-trolley')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
              >
                <Send className="w-4 h-4 text-amberGold-400" />
                <span>{t.pricing.trolleyCallBtn}</span>
              </button>
              <a
                href={trolleyWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors tap-target"
                aria-label="WhatsApp Trolley Pricing"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
              </a>
            </div>
          </div>
        </div>

        {/* Distinct Contract-Based Pricing Section: ठेका पद्धत (उक्त) */}
        <div className="max-w-5xl mx-auto mb-10 rounded-3xl bg-gradient-to-br from-agri-900 via-agri-900 to-agri-950 text-white p-6 sm:p-8 shadow-card border border-agri-700">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amberGold-400/20 border border-amberGold-400/40 text-amberGold-300 text-xs font-bold mb-3">
                <FileCheck2 className="w-4 h-4 text-amberGold-400 shrink-0" />
                <span>{t.pricing.contractBadge}</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                {t.pricing.contractTerms.map((term) => (
                  <span
                    key={term}
                    className="px-3 py-1 rounded-lg bg-amberGold-400 text-agri-950 text-xs font-extrabold shadow-sm"
                  >
                    {term}
                  </span>
                ))}
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-2.5">
                {t.pricing.contractHeading}
              </h3>

              <p className="text-sm sm:text-base text-agri-100 leading-relaxed mb-3">
                {t.pricing.contractDescription}
              </p>

              <p className="text-xs sm:text-sm text-amberGold-200 font-medium">
                {t.pricing.contractNote}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onRequestContract}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-amberGold-400 hover:bg-amberGold-300 text-agri-950 text-sm font-extrabold shadow-lg transition-all tap-target"
              >
                <Send className="w-4 h-4" />
                <span>{t.pricing.contractCta}</span>
              </button>

              <div className="flex gap-2">
                <a
                  href={businessConfig.phone.telLink}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-agri-800 hover:bg-agri-700 text-white text-xs font-bold border border-agri-600 transition-colors tap-target"
                >
                  <Phone className="w-3.5 h-3.5 text-amberGold-400" />
                  <span>{t.hero.ctaCall}</span>
                </a>
                <a
                  href={getWhatsAppContractLink(language)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors tap-target"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>{t.nav.whatsappBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Negotiable Policy Disclaimer Box (c50f80e Amber Card) */}
        <div className="bg-amber-50/90 border-2 border-amber-300/80 rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-amber-200/80 text-amber-900 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-amber-950 mb-1.5">
                {t.pricing.negotiableBadge}
              </h3>
              <p className="text-sm sm:text-base text-amber-900 leading-relaxed font-medium">
                {t.pricing.negotiableNote}
              </p>

              <div className="mt-4 pt-4 border-t border-amber-200/80 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-amber-800 font-semibold">
                  {t.pricing.footerNote}
                </span>

                <a
                  href={businessConfig.phone.telLink}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition-all"
                >
                  <Phone className="w-4 h-4" />
                  <span>{businessConfig.phone.display}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
