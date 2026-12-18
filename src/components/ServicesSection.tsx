import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/useLanguage';
import { agriculturalServices } from '../config/services';
import { getServiceRateBadgeText } from '../config/pricing';
import { getWhatsAppServiceLink, businessConfig } from '../config/business';
import { AgriVisual } from './illustrations/AgriIllustrations';
import type { ServiceCategory, ServiceId, ServiceItem } from '../types';
import {
  MessageCircle,
  Phone,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Send,
  Play,
  PlayCircle,
  X,
  ExternalLink,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';

interface ServicesSectionProps {
  onRequestService?: (serviceId: ServiceId) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onRequestService }) => {
  const { language, t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>('all');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activeVideoService, setActiveVideoService] = useState<ServiceItem | null>(null);
  const [videoStatus, setVideoStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [videoOverlayVisible, setVideoOverlayVisible] = useState(false);
  const [videoRetryNonce, setVideoRetryNonce] = useState(0);

  const openVideoModal = (service: ServiceItem) => {
    setVideoStatus('loading');
    setVideoOverlayVisible(true);
    setVideoRetryNonce((n) => n + 1);
    setActiveVideoService(service);
  };

  useEffect(() => {
    if (!activeVideoService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideoService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeVideoService]);

  useEffect(() => {
    if (!activeVideoService || videoStatus !== 'loading') return;
    // Hide our spinner overlay after 3s so Drive's internal buffering UI/player is never obscured
    const timer = window.setTimeout(() => {
      setVideoOverlayVisible(false);
    }, 3_000);
    return () => window.clearTimeout(timer);
  }, [activeVideoService, videoStatus, videoRetryNonce]);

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
    <section id="services" className="py-20 bg-cream-50 relative">
      {/* Decorative top blend */}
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

          {/* Accessible Category Filter Pills */}
          <div
            className="flex flex-wrap items-center justify-center gap-2 mt-8"
            role="group"
            aria-label={t.services.badge}
          >
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                type="button"
                aria-pressed={activeCategory === cat.id}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm tap-target ${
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
            const activePhoto = service.optionalImageUrl || service.imageUrl;
            const showFallbackSvg = !activePhoto || !!failedImages[service.id];

            return (
              <article
                key={service.id}
                className="bg-white rounded-2xl overflow-hidden border border-agri-200/80 shadow-soft hover:shadow-card hover:-translate-y-1 transition-all duration-300 flex flex-col group"
              >
                {/* Service Image Header Container (with graceful SVG fallback) */}
                <div className="relative h-52 sm:h-56 overflow-hidden bg-agri-900">
                  {!showFallbackSvg ? (
                    <img
                      src={activePhoto}
                      alt={service.imageAlt[language]}
                      loading="lazy"
                      onError={() => setFailedImages((prev) => ({ ...prev, [service.id]: true }))}
                      className={`w-full h-full object-cover ${service.imagePosition || 'object-center'} group-hover:scale-105 transition-transform duration-500 filter brightness-95`}
                    />
                  ) : (
                    <AgriVisual serviceId={service.id} alt={service.imageAlt[language]} />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-agri-950/85 via-transparent to-transparent" />

                  {/* Center Play Trigger Overlay when a demo video is available */}
                  {service.demoVideoPreviewUrl && (
                    <button
                      type="button"
                      onClick={() => openVideoModal(service)}
                      aria-label={`${t.services.watchDemoVideo}: ${service.name[language]}`}
                      className="absolute inset-0 z-10 flex items-center justify-center group/play focus:outline-none focus-visible:ring-2 focus-visible:ring-amberGold-400"
                    >
                      <span className="w-12 h-12 rounded-full bg-agri-950/75 group-hover/play:bg-amberGold-500 text-white group-hover/play:text-agri-950 flex items-center justify-center shadow-lg border border-white/40 backdrop-blur-sm transition-all group-hover/play:scale-110">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </button>
                  )}

                  {/* Badges on image */}
                  <div className="absolute top-3 left-3 z-20 flex flex-wrap gap-2">
                    {service.popular && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amberGold-500 text-agri-950 text-xs font-bold shadow-md">
                        <Sparkles className="w-3 h-3" />
                        {t.services.popularTag}
                      </span>
                    )}
                    {service.demoVideoPreviewUrl && (
                      <button
                        type="button"
                        onClick={() => openVideoModal(service)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/95 hover:bg-amberGold-100 text-agri-950 text-xs font-bold shadow-md transition-colors"
                      >
                        <PlayCircle className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{t.services.watchDemoVideo}</span>
                      </button>
                    )}
                  </div>

                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-agri-900/90 text-agri-100 text-xs font-semibold backdrop-blur-sm border border-agri-700">
                      {t.services.negotiableShort}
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
                    <p className="text-agri-800 text-sm leading-relaxed mb-4">
                      {service.shortDescription[language]}
                    </p>

                    <div className="mb-4">
                      {isExpanded && (
                        <div className="p-3 rounded-xl bg-agri-50 border border-agri-200 text-xs text-agri-800 leading-relaxed mb-3 animate-fadeIn">
                          <p>{service.fullDescription[language]}</p>
                        </div>
                      )}
                      <button
                        onClick={() => toggleExpand(service.id)}
                        type="button"
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1 text-xs font-bold text-agri-700 hover:text-agri-950 focus:outline-none"
                      >
                        <span>{isExpanded ? t.services.hideDetails : t.services.moreDetails}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {/* Confirmed Rate Summary Box */}
                    <div className="p-3.5 rounded-xl bg-cream-100/80 border border-earth-200/70 mb-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-agri-700 font-semibold">
                        <span>{language === 'mr' ? 'संदर्भ दर:' : 'Reference Rate:'}</span>
                        <span className="text-sm font-extrabold text-agri-950 text-right">
                          {getServiceRateBadgeText(service.id, language)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-1 rounded text-center border border-emerald-200/60">
                        {t.services.quotationNote}
                      </p>
                    </div>
                  </div>

                  {/* Actions for this service */}
                  <div className="space-y-2 pt-1">
                    {service.demoVideoPreviewUrl && (
                      <button
                        type="button"
                        onClick={() => openVideoModal(service)}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amberGold-100 hover:bg-amberGold-200 text-agri-950 text-xs sm:text-sm font-bold border border-amberGold-300 transition-colors tap-target"
                      >
                        <PlayCircle className="w-4 h-4 text-agri-800" />
                        <span>{t.services.watchDemoVideo}</span>
                      </button>
                    )}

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

                    <div className="flex gap-2.5">
                      <a
                        href={waLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-emerald-600/30 transition-all active:scale-95 tap-target"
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

        {/* Quick Link to Pricing Section */}
        <div className="mt-12 text-center">
          <a
            href="#pricing"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-agri-800 hover:bg-agri-700 text-white text-sm font-bold shadow-md hover:shadow-lg transition-all"
          >
            <span>{t.services.viewAllRates}</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* On-demand Embedded Google Drive Video Player Modal (no autoplay, lazy-loaded only on click) */}
      {activeVideoService && activeVideoService.demoVideoPreviewUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.services.videoModalTitle}
          className="fixed inset-0 z-50 bg-agri-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
          onClick={() => setActiveVideoService(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-agri-300 animate-fadeIn"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3.5 bg-agri-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <PlayCircle className="w-5 h-5 text-amberGold-400 shrink-0" />
                <h3 className="text-sm sm:text-base font-bold truncate">
                  {activeVideoService.name[language]} — {t.services.videoModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoService(null)}
                aria-label={t.services.closeVideoModal}
                className="p-1.5 rounded-lg hover:bg-agri-800 text-agri-100 hover:text-white tap-target flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video bg-agri-950 w-full overflow-hidden">
              {videoStatus !== 'error' && (
                <iframe
                  key={`${activeVideoService.id}-${videoRetryNonce}`}
                  src={activeVideoService.demoVideoPreviewUrl}
                  title={`${activeVideoService.name[language]} — ${t.services.videoModalTitle}`}
                  allow="fullscreen; picture-in-picture"
                  referrerPolicy="strict-origin-when-cross-origin"
                  onLoad={() => {
                    setVideoStatus('loaded');
                    setVideoOverlayVisible(false);
                  }}
                  onError={() => {
                    setVideoOverlayVisible(false);
                    setVideoStatus('error');
                  }}
                  className="w-full h-full border-0"
                />
              )}

              {videoStatus === 'loading' && videoOverlayVisible && (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute inset-0 bg-agri-950/90 flex flex-col items-center justify-center gap-2.5 px-4 text-center text-white pointer-events-none"
                >
                  <Loader2 className="w-8 h-8 text-amberGold-400 animate-spin" />
                  <p className="text-xs sm:text-sm font-semibold">{t.services.videoLoadingText}</p>
                </div>
              )}

              {videoStatus === 'error' && (
                <div
                  role="alert"
                  className="absolute inset-0 bg-agri-950 flex flex-col items-center justify-center gap-3 px-5 py-4 text-center text-white"
                >
                  <AlertCircle className="w-8 h-8 text-amberGold-400 shrink-0" />
                  <div className="space-y-1 max-w-md">
                    <p className="text-sm sm:text-base font-bold">{t.services.videoErrorTitle}</p>
                    <p className="text-xs text-agri-200 leading-relaxed">{t.services.videoErrorDesc}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setVideoStatus('loading');
                        setVideoOverlayVisible(true);
                        setVideoRetryNonce((n) => n + 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amberGold-500 hover:bg-amberGold-400 text-agri-950 text-xs font-bold shadow-sm"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t.services.videoRetryBtn}</span>
                    </button>
                    {activeVideoService.demoVideoUrl && (
                      <a
                        href={activeVideoService.demoVideoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/25"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-amberGold-300" />
                        <span>{t.services.openVideoFallback}</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 sm:px-5 py-3 bg-cream-50 border-t border-agri-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-agri-700 font-medium">
                {businessConfig.businessName[language]} • {t.services.videoModalHint}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setVideoStatus('loading');
                    setVideoOverlayVisible(true);
                    setVideoRetryNonce((n) => n + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-agri-100 text-agri-900 text-xs font-semibold border border-agri-300"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.services.videoRetryBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveVideoService(null)}
                  className="px-4 py-2 rounded-lg bg-agri-800 hover:bg-agri-900 text-white text-xs font-bold"
                >
                  {t.services.closeVideoModal}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
