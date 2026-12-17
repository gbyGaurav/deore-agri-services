import React, { useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { agriculturalServices } from '../config/services';
import { getServiceRateBadgeText } from '../config/pricing';
import { getWhatsAppServiceLink, businessConfig } from '../config/business';
import { ServiceIcon } from './ServiceIcon';
import type { ServiceCategory, ServiceId } from '../types';
import {
  MessageCircle,
  Phone,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Send,
  IndianRupee,
} from 'lucide-react';
import { AgriVisual } from './illustrations/AgriIllustrations';

interface ServicesSectionProps {
  onRequestService?: (serviceId: ServiceId) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onRequestService }) => {
  const { language, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>('all');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const categories: Array<{ id: 'all' | ServiceCategory; label: string }> = [
    { id: 'all', label: t.services.catAll },
    { id: 'field-prep', label: t.services.catFieldPrep },
    { id: 'cultivation', label: t.services.catCultivation },
    { id: 'transport', label: t.services.catTransport },
  ];

  const filteredServices = agriculturalServices.filter(
    (service) => activeCategory === 'all' || service.category === activeCategory
  );

  return (
    <section id="services" className="py-16 sm:py-20 bg-cream-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-100 text-agri-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-4 h-4 text-agri-700" />
            <span>{t.services.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.services.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-800 leading-relaxed">
            {t.services.subheading}
          </p>

          {/* Accessible Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-7" role="group" aria-label={t.services.badge}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                type="button"
                aria-pressed={activeCategory === cat.id}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm tap-target ${
                  activeCategory === cat.id
                    ? 'bg-agri-800 text-white'
                    : 'bg-white text-agri-900 hover:bg-agri-100 border border-agri-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredServices.map((service) => {
            const isExpanded = !!expandedCards[service.id];
            const waLink = getWhatsAppServiceLink(service.name.mr, service.name.en, language);

            return (
              <article
                key={service.id}
                className="bg-white rounded-2xl overflow-hidden border border-agri-200 shadow-soft hover:shadow-card transition-all duration-300 flex flex-col group"
              >
                {/* Illustration / Optional Photo */}
                <div className="relative h-48 overflow-hidden bg-agri-100 border-b border-agri-200">
                  <AgriVisual
                    serviceId={service.id}
                    imageUrl={service.optionalImageUrl}
                    alt={`${service.name[language]} — ${t.services.illustrationCaption}`}
                  />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-white/95 border border-agri-200 flex items-center justify-center shadow-sm">
                      <ServiceIcon iconName={service.iconName} />
                    </span>
                    {service.popular && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amberGold-400 text-agri-950 text-xs font-bold shadow-sm">
                        {t.services.popularTag}
                      </span>
                    )}
                  </div>

                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-agri-950/75 text-cream-50 text-[10px] font-medium">
                    {t.services.illustrationCaption}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-agri-950 mb-2">
                      {service.name[language]}
                    </h3>

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amberGold-50 border border-amberGold-200 px-3 py-2 mb-3">
                      <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-extrabold text-agri-950">
                        <IndianRupee className="w-3.5 h-3.5 text-amberGold-700 shrink-0" />
                        <span>{getServiceRateBadgeText(service.id, language)}</span>
                      </span>
                      <a
                        href="#pricing"
                        className="text-[11px] font-bold text-earth-800 hover:text-agri-950 underline underline-offset-2"
                      >
                        {t.services.negotiableShort}
                      </a>
                    </div>

                    <p className="text-agri-800 text-sm leading-relaxed mb-4">
                      {service.shortDescription[language]}
                    </p>

                    <div className="mb-4">
                      {isExpanded && (
                        <div className="p-3 rounded-xl bg-agri-50 border border-agri-200 text-xs sm:text-sm text-agri-800 leading-relaxed mb-3 animate-fadeIn">
                          <p>{service.fullDescription[language]}</p>
                        </div>
                      )}
                      <button
                        onClick={() => toggleExpand(service.id)}
                        type="button"
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 text-xs font-bold text-agri-800 hover:text-agri-950 underline-offset-2 hover:underline"
                      >
                        <span>{isExpanded ? t.services.hideDetails : t.services.moreDetails}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    <p className="text-xs font-semibold text-earth-800 bg-cream-100 border border-earth-200 rounded-xl p-3 mb-5">
                      {t.services.quotationNote}
                    </p>
                  </div>

                  {/* Inquiry / WhatsApp / Call CTAs */}
                  <div className="space-y-2.5">
                    {onRequestService && (
                      <button
                        type="button"
                        onClick={() => onRequestService(service.id)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-agri-800 hover:bg-agri-900 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
                      >
                        <Send className="w-4 h-4 text-amberGold-300" />
                        <span>{t.services.inquireBtn}</span>
                      </button>
                    )}

                    <div className="flex gap-2">
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-sm transition-all tap-target"
                      >
                        <MessageCircle className="w-4 h-4 fill-white" />
                        <span>{t.services.bookOnWhatsapp}</span>
                      </a>

                      <a
                        href={businessConfig.phone.telLink}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-agri-100 hover:bg-agri-200 text-agri-950 text-xs sm:text-sm font-bold border border-agri-300 transition-colors tap-target"
                        aria-label={`${t.services.callForDetails}: ${service.name[language]}`}
                      >
                        <Phone className="w-4 h-4 text-agri-800" />
                        <span>{t.services.callForDetails}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
