import React, { useState } from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { CheckCircle, Phone, MessageCircle, Heart, Tractor } from 'lucide-react';
import { AboutFarmIllustration } from './illustrations/AgriIllustrations';

const ABOUT_IMAGE_URL = '/images/about/indian-tractor-field.webp';

export const AboutSection: React.FC = () => {
  const { language, t } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="about" className="py-20 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Authentic agricultural imagery with fallback */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-agri-100">
              {!imgFailed ? (
                <img
                  src={ABOUT_IMAGE_URL}
                  alt={
                    language === 'mr'
                      ? 'भारतीय शेतात ट्रॅक्टरद्वारे जमीन मशागत — देवरे ट्रॅक्टर व कृषी सेवा'
                      : 'Tractor cultivating farmland in India — Deore Tractor & Agricultural Services'
                  }
                  loading="lazy"
                  onError={() => setImgFailed(true)}
                  className="w-full h-[400px] sm:h-[480px] object-cover object-center filter brightness-95"
                />
              ) : (
                <div className="w-full h-[400px] sm:h-[480px]">
                  <AboutFarmIllustration title={t.about.ownerTitle} />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-agri-950/80 via-transparent to-transparent" />

              {/* Overlay card */}
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-agri-200 text-agri-950 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-agri-800 text-amberGold-400 flex items-center justify-center shrink-0">
                    <Tractor className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-agri-950">
                      {businessConfig.businessName[language]}
                    </h4>
                    <p className="text-xs text-agri-700 font-medium">
                      {t.about.ownerTitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative background accent circle */}
            <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-amberGold-400/20 rounded-full blur-3xl -z-10" />
            <div className="absolute -top-6 -left-6 w-48 h-48 bg-agri-400/20 rounded-full blur-3xl -z-10" />
          </div>

          {/* Right Column: About narrative */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-100 text-agri-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-4">
              <Heart className="w-4 h-4 text-emerald-600 fill-emerald-600/20" />
              <span>{t.about.badge}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-6">
              {t.about.heading}
            </h2>

            <div className="p-5 sm:p-6 rounded-2xl bg-cream-50 border-l-4 border-agri-600 mb-6 text-agri-900 leading-relaxed font-medium text-base sm:text-lg">
              "{t.about.p1}"
            </div>

            <p className="text-agri-700 leading-relaxed text-sm sm:text-base mb-8">
              {t.about.p2}
            </p>

            {/* Key feature checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              {t.about.highlights.map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm font-semibold text-agri-900">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* Direct Connect Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-agri-100">
              <a
                href={businessConfig.phone.telLink}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-agri-800 hover:bg-agri-900 text-white font-bold text-sm shadow-md transition-all active:scale-95"
              >
                <Phone className="w-4 h-4 text-amberGold-400" />
                <span>{t.hero.ctaCall}</span>
              </a>

              <a
                href={getWhatsAppGeneralLink(language)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>{t.hero.ctaWhatsapp}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
