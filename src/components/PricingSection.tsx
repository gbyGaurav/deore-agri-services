import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { agriculturalServices } from '../config/services';
import { getWhatsAppServiceLink, getWhatsAppGeneralLink } from '../config/business';
import { MessageCircle, AlertCircle, Tag } from 'lucide-react';

export const PricingSection: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <section id="pricing" className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amberGold-100 text-amberGold-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Tag className="w-4 h-4 text-amberGold-600" />
            <span>{t.pricing.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.pricing.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-700 font-normal leading-relaxed">
            {t.pricing.subheading}
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {agriculturalServices.map((service) => {
            const waLink = getWhatsAppServiceLink(service.name.mr, service.name.en, language);

            return (
              <div
                key={service.id}
                className="rounded-2xl p-6 bg-cream-50/70 border border-agri-200/90 shadow-soft hover:shadow-card hover:border-agri-400 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Service Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="text-lg font-bold text-agri-950">
                      {service.name[language]}
                    </h3>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      {t.pricing.negotiateBadge}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-agri-700 leading-relaxed mb-4">
                    {service.shortDescription[language]}
                  </p>

                  {/* Unit & Estimated Rate Highlight */}
                  <div className="bg-white rounded-xl p-4 border border-agri-100 mb-6 shadow-sm">
                    <div className="flex items-center justify-between text-xs text-agri-600 mb-1">
                      <span>{t.pricing.colUnit}</span>
                      <span className="font-semibold text-agri-900 bg-agri-50 px-2 py-0.5 rounded">
                        {service.pricingUnit[language]}
                      </span>
                    </div>

                    <div className="mt-3 pt-3 border-t border-agri-100 flex items-center justify-between">
                      <span className="text-xs text-agri-600 font-medium">{t.pricing.colRate}</span>
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-agri-900">
                          {service.pricingPlaceholder[language]}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Direct inquiry CTA */}
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-400" />
                  <span>{t.pricing.contactForRate}</span>
                </a>
              </div>
            );
          })}
        </div>

        {/* IMPORTANT PRICING NOTICE / DISCLAIMER (Strict User Requirement) */}
        <div className="bg-amber-50/90 border-2 border-amber-300/80 rounded-2xl p-6 sm:p-8 max-w-4xl mx-auto shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-amber-200/80 text-amber-900 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base sm:text-lg font-bold text-amber-950 mb-2 flex items-center gap-2">
                <span>{t.pricing.disclaimerTitle}</span>
              </h4>
              <p className="text-sm sm:text-base text-amber-900 leading-relaxed font-medium">
                "{t.pricing.disclaimerNote}"
              </p>

              <div className="mt-4 pt-4 border-t border-amber-200/80 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs sm:text-sm text-amber-800 font-semibold">
                  {language === 'mr'
                    ? 'थेट भारत यशवंत देवरे यांच्याशी फोनवर बोलून आपल्या शेतासाठी योग्य दर ठरवा.'
                    : 'Call owner Bharat Yashwant Deore directly to discuss custom rates for your farm.'}
                </span>

                <a
                  href={getWhatsAppGeneralLink(language)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>{t.pricing.customQuoteBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
