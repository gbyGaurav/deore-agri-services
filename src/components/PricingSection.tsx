import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { fieldServiceRates, trolleyDistanceRates } from '../config/pricing';
import { businessConfig, getWhatsAppContractLink, getWhatsAppServiceLink } from '../config/business';
import { ServiceIcon } from './ServiceIcon';
import type { ServiceId } from '../types';
import {
  IndianRupee,
  Handshake,
  Truck,
  Phone,
  MessageCircle,
  Send,
  FileCheck2,
  MapPin,
  Info,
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
    <section id="pricing" className="py-16 sm:py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amberGold-100 text-amberGold-900 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3 border border-amberGold-300">
            <IndianRupee className="w-4 h-4 text-amberGold-700" />
            <span>{t.pricing.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.pricing.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-800 leading-relaxed">
            {t.pricing.subheading}
          </p>
        </div>

        {/* Negotiable Rates Notice Banner */}
        <div className="max-w-4xl mx-auto mb-10 rounded-2xl bg-amberGold-50 border border-amberGold-300 p-4 sm:p-5 shadow-soft flex flex-col sm:flex-row items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amberGold-400 text-agri-950 flex items-center justify-center shrink-0 shadow-sm">
            <Handshake className="w-6 h-6" />
          </div>
          <div className="flex-1">
            <p className="text-sm sm:text-base font-extrabold text-agri-950">
              {t.pricing.negotiableBadge}
            </p>
            <p className="text-xs sm:text-sm text-agri-900 leading-relaxed mt-0.5">
              {t.pricing.negotiableNote}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amberGold-300 text-xs font-bold text-agri-900 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-agri-700" />
            <span>{t.pricing.fieldServicesScope}</span>
          </span>
        </div>

        {/* Field & Cultivation Service Rates (5 confirmed services) */}
        <div className="mb-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h3 className="text-xl sm:text-2xl font-extrabold text-agri-950">
              {t.pricing.fieldServicesTitle}
            </h3>
            <span className="text-xs font-semibold text-agri-700 bg-agri-50 border border-agri-200 px-3 py-1 rounded-full">
              {t.pricing.fieldServicesScope}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {fieldServiceRates.map((item) => (
              <div
                key={item.serviceId}
                className="rounded-2xl bg-cream-50/70 border border-agri-200 p-5 sm:p-6 shadow-soft hover:shadow-card transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-white border border-agri-200 flex items-center justify-center shadow-sm shrink-0">
                        <ServiceIcon iconName={item.iconName} className="w-5 h-5 text-agri-800" />
                      </span>
                      <h4 className="text-lg font-extrabold text-agri-950 leading-snug">
                        {item.serviceName[language]}
                      </h4>
                    </div>

                    <span className="px-2.5 py-1 rounded-full bg-amberGold-100 border border-amberGold-300 text-[11px] font-bold text-amberGold-900 shrink-0">
                      {t.pricing.negotiableTag}
                    </span>
                  </div>

                  <div className="rounded-xl bg-white border border-agri-200 px-4 py-3.5 mb-4 flex items-baseline justify-between gap-2">
                    <span className="text-2xl sm:text-3xl font-extrabold text-agri-900 tracking-tight">
                      {item.amount}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-earth-800">
                      {item.unit[language]}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onRequestService(item.serviceId)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
                  >
                    <Send className="w-3.5 h-3.5 text-amberGold-300" />
                    <span>{t.pricing.enquireBtn}</span>
                  </button>

                  <a
                    href={businessConfig.phone.telLink}
                    className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-white hover:bg-agri-100 text-agri-950 text-xs sm:text-sm font-bold border border-agri-300 transition-colors tap-target"
                    aria-label={`${t.pricing.trolleyCallBtn}: ${item.serviceName[language]}`}
                  >
                    <Phone className="w-3.5 h-3.5 text-agri-800" />
                    <span>{t.services.callForDetails}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Agricultural Trolley Distance Rates + Contract-Based Pricing Side-by-Side / Stacked */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Agricultural Trolley Card (7 cols) */}
          <div className="lg:col-span-7 rounded-3xl bg-cream-50 border border-agri-200 p-6 sm:p-7 shadow-soft flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-xl bg-agri-800 text-amberGold-300 flex items-center justify-center shadow-sm shrink-0">
                    <Truck className="w-6 h-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-extrabold text-agri-950">
                      {t.pricing.trolleyTitle}
                    </h3>
                    <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-amberGold-100 border border-amberGold-300 text-[11px] font-bold text-amberGold-900">
                      {t.pricing.trolleyScopeBadge}
                    </span>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-full bg-white border border-agri-300 text-xs font-bold text-agri-900">
                  {t.pricing.negotiableTag}
                </span>
              </div>

              {/* Distance Bands List */}
              <div className="rounded-2xl bg-white border border-agri-200 overflow-hidden mb-4">
                <div className="grid grid-cols-2 bg-agri-100/80 px-4 py-2.5 text-xs font-extrabold text-agri-900 uppercase tracking-wide border-b border-agri-200">
                  <span>{t.pricing.trolleyDistanceCol}</span>
                  <span className="text-right">{t.pricing.trolleyRateCol}</span>
                </div>
                <div className="divide-y divide-agri-100">
                  {trolleyDistanceRates.map((band) => (
                    <div
                      key={band.id}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2 px-4 py-3 items-center"
                    >
                      <span className="text-sm font-bold text-agri-950">
                        {band.distanceLabel[language]}
                      </span>
                      <span
                        className={`sm:text-right text-sm font-extrabold ${
                          band.isConfirmedAmount ? 'text-agri-900 text-base' : 'text-earth-800 text-xs sm:text-sm'
                        }`}
                      >
                        {band.rateText[language]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-amberGold-50 border border-amberGold-200 p-3.5 text-xs sm:text-sm text-agri-900 font-medium leading-relaxed flex items-start gap-2.5 mb-5">
                <Info className="w-4 h-4 text-amberGold-700 shrink-0 mt-0.5" />
                <span>{t.pricing.trolleyNote}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onRequestService('tractor-trolley')}
                className="flex-1 min-w-[180px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
              >
                <Send className="w-4 h-4 text-amberGold-300" />
                <span>{t.pricing.trolleyCallBtn}</span>
              </button>

              <a
                href={trolleyWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>{t.services.bookOnWhatsapp}</span>
              </a>

              <a
                href={businessConfig.phone.telLink}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-white hover:bg-agri-100 text-agri-950 text-xs sm:text-sm font-bold border border-agri-300 transition-colors tap-target"
              >
                <Phone className="w-4 h-4 text-agri-800" />
                <span>{t.services.callForDetails}</span>
              </a>
            </div>
          </div>

          {/* Contract-Based Pricing Card: ठेका पद्धत (उक्त) (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-agri-900 via-agri-900 to-agri-950 text-white border border-agri-700 p-6 sm:p-7 shadow-card flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amberGold-400/20 border border-amberGold-400/40 text-amberGold-200 text-xs font-bold mb-4">
                <FileCheck2 className="w-4 h-4 text-amberGold-300 shrink-0" />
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

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
                {t.pricing.contractHeading}
              </h3>

              <p className="text-sm sm:text-base text-agri-100 leading-relaxed mb-4">
                {t.pricing.contractDescription}
              </p>

              <div className="rounded-xl bg-agri-950/70 border border-agri-700 p-3.5 text-xs sm:text-sm text-amberGold-200 leading-relaxed mb-6">
                {t.pricing.contractNote}
              </div>
            </div>

            <div className="space-y-2.5">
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
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-agri-800 hover:bg-agri-700 text-white text-xs sm:text-sm font-bold border border-agri-600 transition-colors tap-target"
                >
                  <Phone className="w-4 h-4 text-amberGold-300" />
                  <span>{t.hero.ctaCall}</span>
                </a>

                <a
                  href={getWhatsAppContractLink(language)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition-colors tap-target"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{t.nav.whatsappBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-7 text-center text-xs sm:text-sm text-agri-700 font-medium max-w-3xl mx-auto">
          {t.pricing.footerNote}
        </p>
      </div>
    </section>
  );
};
