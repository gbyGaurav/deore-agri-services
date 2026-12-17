import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { MessageCircle, Phone, ArrowDownCircle, CheckCircle2, Sparkles, MapPin } from 'lucide-react';
import { HeroFieldIllustration } from './illustrations/AgriIllustrations';

export const Hero: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <section
      id="home"
      className="relative bg-gradient-to-br from-agri-950 via-agri-900 to-agri-800 text-white pt-28 pb-16 sm:pt-32 sm:pb-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Business Message & CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amberGold-500/20 border border-amberGold-400/40 text-amberGold-200 text-xs sm:text-sm font-semibold mb-5">
              <Sparkles className="w-4 h-4 text-amberGold-400 shrink-0" />
              <span>{t.hero.taglineBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
              {t.hero.heading}
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-agri-100 leading-relaxed mb-6 max-w-2xl">
              {t.hero.subheading}
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-agri-950/60 border border-agri-700 text-xs sm:text-sm font-semibold text-amberGold-200 mb-7">
              <MapPin className="w-4 h-4 text-amberGold-400 shrink-0" />
              <span>{t.hero.statLocation}</span>
            </div>

            {/* Primary CTA Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 mb-8">
              <a
                href={businessConfig.phone.telLink}
                className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-cream-100 text-agri-950 font-bold text-base shadow-lg transition-all tap-target"
              >
                <Phone className="w-5 h-5 text-agri-800" />
                <span>{t.hero.ctaCall}</span>
              </a>

              <a
                href={getWhatsAppGeneralLink(language)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base shadow-lg transition-all tap-target"
              >
                <MessageCircle className="w-5 h-5 fill-white" />
                <span>{t.hero.ctaWhatsapp}</span>
              </a>

              <a
                href="#services"
                className="flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-agri-800/80 hover:bg-agri-700 text-white font-semibold text-sm border border-agri-500/50 transition-all tap-target"
              >
                <ArrowDownCircle className="w-4 h-4 text-amberGold-300" />
                <span>{t.hero.ctaServices}</span>
              </a>
            </div>

            {/* Key Assurance Points */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-5 border-t border-agri-700/70">
              <div className="flex items-start gap-2 text-agri-100 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t.hero.statTractor}</span>
              </div>
              <div className="flex items-start gap-2 text-agri-100 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t.hero.statTrolley}</span>
              </div>
              <div className="flex items-start gap-2 text-agri-100 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{t.hero.directContactBadge}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Original Agricultural Illustration Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-cream-50/10 p-3 border border-agri-600/60 shadow-2xl">
              <div className="rounded-2xl overflow-hidden bg-agri-900">
                <HeroFieldIllustration title={t.hero.illustrationLabel} />
              </div>
              <div className="pt-3 px-2 flex items-center justify-between text-xs text-agri-200">
                <span className="font-semibold">{businessConfig.businessName[language]}</span>
                <span className="text-amberGold-200">{t.hero.illustrationLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
