import React from 'react';
import { useLanguage } from '../context/useLanguage';
import { businessConfig, getWhatsAppGeneralLink } from '../config/business';
import { CheckCircle, Phone, MessageCircle, Heart, Tractor } from 'lucide-react';
import { AboutFarmIllustration } from './illustrations/AgriIllustrations';

export const AboutSection: React.FC = () => {
  const { language, t } = useLanguage();

  return (
    <section id="about" className="py-16 sm:py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Agricultural Illustration */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-card border border-agri-200 bg-agri-50">
              <div className="h-[320px] sm:h-[380px]">
                <AboutFarmIllustration title={t.about.illustrationNote} />
              </div>

              <div className="p-4 bg-white border-t border-agri-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-agri-900 text-amberGold-400 flex items-center justify-center shrink-0">
                    <Tractor className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-agri-950">
                      {businessConfig.businessName[language]}
                    </h3>
                    <p className="text-xs text-agri-700 font-medium">
                      {t.about.ownerTitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs text-agri-600 text-center">{t.about.illustrationNote}</p>
          </div>

          {/* Right Column: About Narrative */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-agri-100 text-agri-800 text-xs sm:text-sm font-bold uppercase tracking-wider mb-4">
              <Heart className="w-4 h-4 text-emerald-700" />
              <span>{t.about.badge}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-agri-950 tracking-tight mb-5">
              {t.about.heading}
            </h2>

            <div className="p-5 sm:p-6 rounded-2xl bg-cream-50 border-l-4 border-agri-700 mb-5 text-agri-950 leading-relaxed font-medium text-base sm:text-lg">
              {t.about.p1}
            </div>

            <p className="text-agri-800 leading-relaxed text-sm sm:text-base mb-7">
              {t.about.p2}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
              {t.about.highlights.map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-sm font-semibold text-agri-900">
                  <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-agri-100">
              <a
                href={businessConfig.phone.telLink}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-agri-800 hover:bg-agri-900 text-white font-bold text-sm shadow-md transition-all tap-target"
              >
                <Phone className="w-4 h-4 text-amberGold-400" />
                <span>{t.hero.ctaCall}</span>
              </a>

              <a
                href={getWhatsAppGeneralLink(language)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md transition-all tap-target"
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
