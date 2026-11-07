import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { MessageCircle, Phone, ArrowDownCircle, CheckCircle2, ShieldCheck, Clock, Award, Sparkles } from 'lucide-react';

export const Hero: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <section id="home" className="relative min-h-[92vh] flex items-center pt-24 pb-16 overflow-hidden">
      {/* Background with optimized overlay and agricultural hero imagery */}
      <div className="absolute inset-0 z-0">
        {/* High-res tractor working in field background */}
        <img
          src="https://images.unsplash.com/photo-1516253593875-bd7ba052fbc5?auto=format&fit=crop&w=1920&q=85"
          alt="Tractor in agricultural field - Deore Tractor Services"
          className="w-full h-full object-cover object-center scale-105 transform animate-subtleZoom filter brightness-95"
        />
        {/* Multi-layer gradient overlay for readability and rich agricultural aesthetic */}
        <div className="absolute inset-0 bg-gradient-to-r from-agri-950/95 via-agri-950/85 to-agri-900/60" />
        <div className="absolute inset-0 bg-gradient-to-t from-cream-50 via-transparent to-agri-950/60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amberGold-500/20 border border-amberGold-400/40 text-amberGold-300 text-xs sm:text-sm font-semibold mb-6 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-amberGold-400 animate-pulse" />
            <span>{t.hero.taglineBadge}</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-tight sm:leading-tight tracking-tight mb-5 drop-shadow-sm">
            {t.hero.heading}
          </h1>

          {/* Subheading */}
          <p className="text-lg sm:text-xl md:text-2xl text-agri-100/90 font-medium leading-relaxed mb-8 max-w-2xl">
            {t.hero.subheading}
          </p>

          {/* Trust Banner Strip */}
          <div className="inline-flex flex-wrap items-center gap-2 sm:gap-4 px-4 py-2.5 rounded-xl bg-agri-900/80 border border-agri-600/60 backdrop-blur-md text-amberGold-300 text-xs sm:text-sm font-bold mb-8 shadow-md">
            <span className="flex items-center gap-1.5 text-white">
              <Clock className="w-4 h-4 text-amberGold-400" />
              {language === 'mr' ? 'वेळेवर सेवा' : 'Timely Service'}
            </span>
            <span className="text-agri-400">•</span>
            <span className="flex items-center gap-1.5 text-white">
              <Award className="w-4 h-4 text-amberGold-400" />
              {language === 'mr' ? 'योग्य दर' : 'Fair Pricing'}
            </span>
            <span className="text-agri-400">•</span>
            <span className="flex items-center gap-1.5 text-white">
              <ShieldCheck className="w-4 h-4 text-amberGold-400" />
              {language === 'mr' ? 'विश्वासार्ह काम' : 'Reliable Work'}
            </span>
          </div>

          {/* Primary CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4 mb-10">
            {/* WhatsApp CTA */}
            <a
              href={getWhatsAppGeneralLink(language)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base shadow-xl hover:shadow-emerald-600/40 hover:-translate-y-0.5 transition-all group tap-target"
            >
              <MessageCircle className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
              <span>{t.hero.ctaWhatsapp}</span>
            </a>

            {/* Direct Call CTA */}
            <a
              href={businessConfig.phone.telLink}
              className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white hover:bg-cream-100 text-agri-950 font-bold text-base shadow-lg hover:shadow-white/20 hover:-translate-y-0.5 transition-all tap-target border-2 border-white/80"
            >
              <Phone className="w-5 h-5 text-agri-700" />
              <span>{t.hero.ctaCall}</span>
            </a>

            {/* Explore Services Link */}
            <a
              href="#services"
              className="flex items-center justify-center gap-2 px-5 py-4 rounded-xl bg-agri-900/60 hover:bg-agri-800 text-agri-100 hover:text-white font-semibold text-sm border border-agri-500/50 backdrop-blur-sm transition-all"
            >
              <ArrowDownCircle className="w-4 h-4 text-amberGold-400" />
              <span>{t.hero.ctaServices}</span>
            </a>
          </div>

          {/* Quick Assurance Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-agri-800/80">
            <div className="flex items-center gap-2.5 text-agri-200 text-xs sm:text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.hero.statTractor}</span>
            </div>
            <div className="flex items-center gap-2.5 text-agri-200 text-xs sm:text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.hero.statTrolley}</span>
            </div>
            <div className="flex items-center gap-2.5 text-agri-200 text-xs sm:text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.hero.directContactBadge}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
