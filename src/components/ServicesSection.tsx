import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { agriculturalServices } from '../config/services';
import { getWhatsAppServiceLink, businessConfig } from '../config/business';
import { MessageCircle, Phone, Sparkles, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';

export const ServicesSection: React.FC = () => {
  const { language, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<'all' | 'field-prep' | 'cultivation' | 'transport'>('all');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const categories = [
    { id: 'all', label: language === 'mr' ? 'सर्व सेवा' : 'All Services' },
    { id: 'field-prep', label: language === 'mr' ? 'जमीन मशागत व बेड' : 'Land Prep & Beds' },
    { id: 'cultivation', label: language === 'mr' ? 'नांगरणी व टिलर' : 'Ploughing & Tillage' },
    { id: 'transport', label: language === 'mr' ? 'ट्रॉली वाहतूक' : 'Trolley Transport' },
  ];

  const filteredServices = agriculturalServices.filter(
    (service) => activeCategory === 'all' || service.category === activeCategory
  );

  return (
    <section id="services" className="py-20 bg-cream-50 relative">
      {/* Decorative background accents */}
      <div className="absolute top-0 inset-x-0 h-12 bg-gradient-to-b from-cream-100 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-100 text-agri-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-4 h-4 text-agri-600" />
            <span>{t.services.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-4">
            {t.services.heading}
          </h2>
          <p className="text-base sm:text-lg text-agri-700 font-normal leading-relaxed">
            {t.services.subheading}
          </p>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                type="button"
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm ${
                  activeCategory === cat.id
                    ? 'bg-agri-800 text-white shadow-agri-800/20'
                    : 'bg-white text-agri-800 hover:bg-agri-100 border border-agri-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredServices.map((service) => {
            const isExpanded = !!expandedCards[service.id];
            const waLink = getWhatsAppServiceLink(service.name.mr, service.name.en, language);

            return (
              <div
                key={service.id}
                className="bg-white rounded-2xl overflow-hidden border border-agri-200/80 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col group"
              >
                {/* Service Image Container */}
                <div className="relative h-52 sm:h-56 overflow-hidden bg-agri-900">
                  <img
                    src={service.imageUrl}
                    alt={service.name[language]}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 filter brightness-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-agri-950/80 via-transparent to-transparent" />

                  {/* Badges on image */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                    {service.popular && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amberGold-500 text-agri-950 text-xs font-bold shadow-md">
                        <Sparkles className="w-3 h-3" />
                        {language === 'mr' ? 'लोकप्रिय सेवा' : 'Popular'}
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-agri-900/90 text-agri-200 text-xs font-semibold backdrop-blur-sm border border-agri-700">
                      {t.services.negotiableTag}
                    </span>
                  </div>

                  {/* Service Name overlay */}
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <h3 className="text-xl font-bold tracking-tight text-white drop-shadow-sm">
                      {service.name[language]}
                    </h3>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Short Description */}
                    <p className="text-agri-800 text-sm leading-relaxed mb-4">
                      {service.shortDescription[language]}
                    </p>

                    {/* Expandable Technical / Extra Details */}
                    {service.fullDescription && (
                      <div className="mb-4">
                        {isExpanded && (
                          <div className="p-3 rounded-xl bg-agri-50 border border-agri-200 text-xs text-agri-700 leading-relaxed mb-3 animate-fadeIn">
                            <p>{service.fullDescription[language]}</p>
                          </div>
                        )}
                        <button
                          onClick={() => toggleExpand(service.id)}
                          type="button"
                          className="inline-flex items-center gap-1 text-xs font-bold text-agri-700 hover:text-agri-900 focus:outline-none"
                        >
                          <span>{isExpanded ? t.services.hideDetails : t.services.moreDetails}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}

                    {/* Pricing Box (Placeholder requirement handled cleanly) */}
                    <div className="p-3.5 rounded-xl bg-cream-100/80 border border-earth-200/60 mb-5">
                      <div className="flex items-center justify-between text-xs text-earth-700 font-medium mb-1">
                        <span>{t.services.unitLabel}</span>
                        <span className="font-bold text-agri-900 bg-white px-2 py-0.5 rounded border border-agri-200">
                          {service.pricingUnit[language]}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-earth-200/50">
                        <span className="text-xs text-agri-600 font-semibold">{t.services.startingFrom}</span>
                        <span className="text-xs sm:text-sm font-extrabold text-agri-950">
                          {service.pricingPlaceholder[language]}
                        </span>
                      </div>
                      {service.pricingNote && (
                        <div className="mt-1.5 text-[11px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-1 rounded text-center border border-emerald-200/60">
                          {service.pricingNote[language]}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions for this service */}
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-emerald-600/30 transition-all active:scale-95"
                    >
                      <MessageCircle className="w-4 h-4 fill-white" />
                      <span>{t.services.bookOnWhatsapp}</span>
                    </a>

                    <a
                      href={businessConfig.phone.telLink}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-agri-100 hover:bg-agri-200 text-agri-900 text-xs sm:text-sm font-bold border border-agri-300 transition-colors"
                      title={t.services.callForDetails}
                    >
                      <Phone className="w-4 h-4 text-agri-700" />
                      <span className="sm:hidden">{t.services.callForDetails}</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick Link to Pricing Section */}
        <div className="mt-14 text-center">
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-agri-800 hover:bg-agri-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all"
          >
            <span>{t.services.viewAllBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
